package com.patil.gbg.service;

import com.patil.gbg.dto.InitiateSettlementDto;
import com.patil.gbg.dto.SettlementResponseDto;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Settlement;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.enums.PaymentMode;
import com.patil.gbg.enums.PaymentStatus;
import com.patil.gbg.repository.SettlementRepository;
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
    @Autowired private UserRepository userRepository;
    @Autowired private LedgerService ledgerService;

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

        // This logic will be replaced by a direct query to the ledger
        BigDecimal netDebt = BigDecimal.TEN; // Placeholder

        if (netDebt.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("You do not owe a net balance to " + payee.getFull_name() + ". They should pay you!");
        }

        Settlement tx = new Settlement();
        tx.setPayer(payer);
        tx.setPayee(payee);
        tx.setAmount(netDebt);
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

        tx.setStatus(PaymentStatus.APPROVED);
        settlementRepository.saveAndFlush(tx);

        ledgerService.createLedgerPostingsForSettlement(tx);
    }

    // ----------------------------------------------------------------
    // Helper & Reject/Pending logic
    // ----------------------------------------------------------------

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