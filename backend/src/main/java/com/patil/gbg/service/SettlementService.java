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
    // 1. INITIATE: Calculate ONE-WAY Debt Only
    // ----------------------------------------------------------------
    @Transactional
    public Settlement initiateSettlement(InitiateSettlementDto dto) {
        Long payerId = LoggedInUserProvider.getUserId();

        User payer = userRepository.findById(payerId)
                .orElseThrow(() -> new RuntimeException("Payer not found"));
        User payee = userRepository.findById(dto.getPayeeId())
                .orElseThrow(() -> new RuntimeException("Payee not found"));

        List<Split> debts = splitRepository.findActiveSplitsBetweenUsers(payerId, payee.getId());

        if (debts.isEmpty()) {
            throw new RuntimeException("You don't have any active debts to settle with " + payee.getFull_name());
        }

        BigDecimal totalDebt = debts.stream()
                .map(Split::getAmountOwed)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Settlement tx = new Settlement();
        tx.setPayer(payer);
        tx.setPayee(payee);
        tx.setAmount(totalDebt);
        tx.setMode(PaymentMode.CASH);
        tx.setReferenceId(dto.getNote());
        // status set to PENDING by @PrePersist

        return settlementRepository.save(tx);
    }

    // ----------------------------------------------------------------
    // 2. APPROVE: Settle the exact debts fetched
    // ----------------------------------------------------------------
    @Transactional
    public void approveSettlement(UUID transactionId) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Settlement tx = settlementRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        // Only Payee can approve
        if (!tx.getPayee().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized");
        }
        if (tx.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Already processed");
        }

        tx.setStatus(PaymentStatus.APPROVED);
        settlementRepository.save(tx);

        // Apply the money to the splits
        settleDebtsInLedger(tx.getPayer().getId(), currentUserId, tx.getAmount());
    }

    private void settleDebtsInLedger(Long payerId, Long payeeId, BigDecimal amountAvailable) {
        // Fetch strictly one-way debts (Oldest First)
        List<Split> debts = splitRepository.findActiveSplitsBetweenUsers(payerId, payeeId);

        BigDecimal remainingMoney = amountAvailable;

        for (Split split : debts) {
            if (remainingMoney.compareTo(BigDecimal.ZERO) <= 0) break;

            BigDecimal splitAmount = split.getAmountOwed();

            if (remainingMoney.compareTo(splitAmount) >= 0) {
                // FULL SETTLE
                split.setIsSettled(true);
                remainingMoney = remainingMoney.subtract(splitAmount);
            } else {
                // PARTIAL SETTLE (Update the amount owed)
                split.setAmountOwed(splitAmount.subtract(remainingMoney));
                remainingMoney = BigDecimal.ZERO;
            }
        }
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