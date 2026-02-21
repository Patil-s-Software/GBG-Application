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
    // 1. INITIATE: Calculate NET Debt (My Debts - Their Debts)
    // ----------------------------------------------------------------
    @Transactional
    public Settlement initiateSettlement(InitiateSettlementDto dto) {
        Long payerId = LoggedInUserProvider.getUserId();

        User payer = userRepository.findById(payerId)
                .orElseThrow(() -> new RuntimeException("Payer not found"));
        User payee = userRepository.findById(dto.getPayeeId())
                .orElseThrow(() -> new RuntimeException("Payee not found"));

        // Duplicate Check
        boolean alreadyPending = settlementRepository.existsByPayerIdAndPayeeIdAndStatus(
                payerId, payee.getId(), PaymentStatus.PENDING);

        if (alreadyPending) {
            throw new RuntimeException("You already have a pending settlement request with " + payee.getFull_name());
        }

        // Fetch Both Directions
        List<Split> iOweThemList = splitRepository.findActiveSplitsBetweenUsers(payerId, payee.getId());
        List<Split> theyOweMeList = splitRepository.findActiveSplitsBetweenUsers(payee.getId(), payerId);

        BigDecimal iOweThem = sumSplits(iOweThemList);
        BigDecimal theyOweMe = sumSplits(theyOweMeList);

        // NET CALCULATION: (10 - 5 = 5)
        BigDecimal netDebt = iOweThem.subtract(theyOweMe);

        if (netDebt.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("You do not owe a net balance to " + payee.getFull_name() + ". They should pay you!");
        }

        Settlement tx = new Settlement();
        tx.setPayer(payer);
        tx.setPayee(payee);
        tx.setAmount(netDebt); // System sets it to 5, not 10!
        tx.setMode(PaymentMode.CASH);
        tx.setReferenceId(dto.getNote());

        return settlementRepository.save(tx);
    }

    // ----------------------------------------------------------------
    // 2. APPROVE: Ledger Safeguard + Mutual Debt Cancellation
    // ----------------------------------------------------------------
    @Transactional
    public void approveSettlement(UUID transactionId) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Settlement tx = settlementRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        if (!tx.getPayee().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized");
        }
        if (tx.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Already processed");
        }

        // Fetch current snapshot of both directions
        List<Split> payerOwesPayeeList = splitRepository.findActiveSplitsBetweenUsers(tx.getPayer().getId(), currentUserId);
        List<Split> payeeOwesPayerList = splitRepository.findActiveSplitsBetweenUsers(currentUserId, tx.getPayer().getId());

        BigDecimal payerOwesPayee = sumSplits(payerOwesPayeeList);
        BigDecimal payeeOwesPayer = sumSplits(payeeOwesPayerList);

        // Safeguard: Ensure Net Debt hasn't dropped below the payment amount
        BigDecimal currentNetDebt = payerOwesPayee.subtract(payeeOwesPayer);
        if (currentNetDebt.compareTo(tx.getAmount()) < 0) {
            throw new RuntimeException("Cannot approve! The debt amount has decreased since this payment was initiated. Please 'Reject' this request.");
        }

        tx.setStatus(PaymentStatus.APPROVED);
        settlementRepository.saveAndFlush(tx);

        // Apply Mutual Settlement
        settleDebtsInLedger(payerOwesPayeeList, payeeOwesPayerList, tx.getAmount());
    }

    // --- The Mutual Settlement Logic ---
    private void settleDebtsInLedger(List<Split> payerOwesPayeeList, List<Split> payeeOwesPayerList, BigDecimal cashAmount) {

        // Step 1: Payer forgives what Payee owed them (A owes B is wiped clean)
        BigDecimal forgivenDebtAmount = sumSplits(payeeOwesPayerList);
        for (Split s : payeeOwesPayerList) {
            s.setIsSettled(true);
            s.setAmountOwed(BigDecimal.ZERO);
        }
        splitRepository.saveAll(payeeOwesPayerList);

        // Step 2: Total Clearing Power = Cash Paid (5) + Debt Forgiven (5) = 10
        BigDecimal totalClearingPower = cashAmount.add(forgivenDebtAmount);

        // Step 3: Clear the Payer's debts using the 10 Clearing Power
        for (Split split : payerOwesPayeeList) {
            if (totalClearingPower.compareTo(BigDecimal.ZERO) <= 0) break;

            BigDecimal splitAmount = split.getAmountOwed();

            if (totalClearingPower.compareTo(splitAmount) >= 0) {
                // Fully Settle this split
                split.setIsSettled(true);
                split.setAmountOwed(BigDecimal.ZERO);
                totalClearingPower = totalClearingPower.subtract(splitAmount);
            } else {
                // Partially Settle
                split.setAmountOwed(splitAmount.subtract(totalClearingPower));
                totalClearingPower = BigDecimal.ZERO;
            }
        }
        splitRepository.saveAll(payerOwesPayeeList);
    }

    // ----------------------------------------------------------------
    // Helper & Reject/Pending logic
    // ----------------------------------------------------------------

    private BigDecimal sumSplits(List<Split> splits) {
        return splits.stream()
                .map(Split::getAmountOwed)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Transactional
    public void rejectSettlement(UUID transactionId) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        Settlement tx = settlementRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        if (!tx.getPayee().getId().equals(currentUserId)) throw new RuntimeException("Unauthorized");
        if (tx.getStatus() != PaymentStatus.PENDING) throw new RuntimeException("Transaction already processed");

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