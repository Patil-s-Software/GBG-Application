package com.patil.gbg.service;

import com.patil.gbg.dto.InitiateSettlementDto;
import com.patil.gbg.dto.SettlementResponseDto;
import com.patil.gbg.entities.Settlement;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.enums.PaymentMode;
import com.patil.gbg.enums.PaymentStatus;
import com.patil.gbg.repository.SettlementRepository;
import com.patil.gbg.repository.SplitRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.ConvertDto;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class SettlementService {

    @Autowired private SettlementRepository settlementRepository;
    @Autowired private SplitRepository splitRepository;
    @Autowired private UserRepository userRepository;

    // ----------------------------------------------------------------
    // 1. INITIATE: Calculates Exact Total Debt
    // ----------------------------------------------------------------
    @Transactional
    public Settlement initiateSettlement(InitiateSettlementDto dto) {
        Long payerId = LoggedInUserProvider.getUserId();

        User payer = userRepository.findById(payerId)
                .orElseThrow(() -> new RuntimeException("Payer not found"));
        User payee = userRepository.findById(dto.getPayeeId())
                .orElseThrow(() -> new RuntimeException("Payee not found"));

        // ENFORCE FULL SETTLEMENT: Calculate total active debt
        List<Split> debts = splitRepository.findActiveSplitsBetweenUsers(payerId, payee.getId());

        if (debts.isEmpty()) {
            throw new RuntimeException("You don't owe anything to " + payee.getFull_name());
        }

        // Sum up all split amounts
        BigDecimal totalDebt = debts.stream()
                .map(Split::getAmountOwed)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Settlement tx = new Settlement();
        tx.setPayer(payer);
        tx.setPayee(payee);
        tx.setAmount(totalDebt); // System calculated, not User input
        tx.setMode(PaymentMode.CASH);
        tx.setReferenceId(dto.getNote());

        // Status is automatically set to PENDING by @PrePersist in Entity

        return settlementRepository.save(tx);
    }

    // ----------------------------------------------------------------
    // 2. APPROVE: Security Check + Ledger Update
    // ----------------------------------------------------------------
    @Transactional
    public void approveSettlement(UUID transactionId) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Settlement tx = settlementRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        // Security Checks
        if (!tx.getPayee().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized: You are not the receiver.");
        }
        if (tx.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Transaction is already " + tx.getStatus());
        }

        // 1. Mark Transaction as APPROVED
        tx.setStatus(PaymentStatus.APPROVED);
        settlementRepository.save(tx);

        // 2. SECURE SETTLEMENT LOGIC
        // Only settle debts up to the transaction amount!
        settleDebtsInLedger(tx.getPayer().getId(), currentUserId, tx.getAmount());
    }

    // --- The Core Logic ---
    private void settleDebtsInLedger(Long payerId, Long payeeId, BigDecimal amountAvailable) {
        // Fetch active splits sorted by ID (Oldest first)
        List<Split> debts = splitRepository.findActiveSplitsBetweenUsers(payerId, payeeId);

        BigDecimal remainingMoney = amountAvailable;

        for (Split split : debts) {
            // If we have used up all the settlement money, STOP.
            // This protects the "new splits created in between" scenario.
            if (remainingMoney.compareTo(BigDecimal.ZERO) <= 0) {
                break;
            }

            BigDecimal splitAmount = split.getAmountOwed();

            if (remainingMoney.compareTo(splitAmount) >= 0) {
                // Case A: Full Settlement of this split
                // We have enough money to cover this entire debt.
                split.setIsSettled(true);
                remainingMoney = remainingMoney.subtract(splitAmount);
            } else {
                // Case B: Partial Settlement (Rare, but possible if manual amounts allowed)
                // We have some money left (e.g. 50), but the debt is larger (e.g. 100).
                // We reduce the debt amount.
                split.setAmountOwed(splitAmount.subtract(remainingMoney));
                remainingMoney = BigDecimal.ZERO;
                // We do NOT mark it as settled, because they still owe the difference.
            }
        }

        // Save changes to the ledger
        splitRepository.saveAll(debts);
    }

    // ----------------------------------------------------------------
    // 3. REJECT
    // ----------------------------------------------------------------
    @Transactional
    public void rejectSettlement(UUID transactionId) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Settlement tx = settlementRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        if (!tx.getPayee().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized");
        }

        tx.setStatus(PaymentStatus.REJECTED);
        settlementRepository.save(tx);
    }

    public List<SettlementResponseDto> getMyPendingApprovals() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        List<Settlement> settlements = settlementRepository.findByPayeeIdAndStatus(currentUserId, PaymentStatus.PENDING);
        return settlements.stream()
                .map(ConvertDto::settlementToDto)
                .toList();
    }
}