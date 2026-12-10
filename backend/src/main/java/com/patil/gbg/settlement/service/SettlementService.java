package com.patil.gbg.settlement.service;

import com.patil.gbg.auth.dto.SettlementStatus;
import com.patil.gbg.settlement.entities.Settlement;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.service.HistoryService;
import com.patil.gbg.settlement.repository.SettlementRepository;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.settlement.dto.SettlementRequest;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SettlementService {

    private final SettlementRepository settlementRepository;
    private final UserRepository userRepository;
    private final HistoryService historyService;

    public SettlementService(SettlementRepository settlementRepository, UserRepository userRepository, HistoryService historyService) {
        this.settlementRepository = settlementRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
    }

    // ========================================================================
    // 1. RECORD A NEW SETTLEMENT (Payment)
    // ========================================================================
    @Transactional
    public Settlement recordSettlement(SettlementRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        // 1. Fetch Users
        User payer = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Logged in user not found"));

        User receiver = userRepository.findByEmail(request.getReceiverEmail())
                .orElseThrow(() -> new RuntimeException("Receiver not found with email: " + request.getReceiverEmail()));

        // 2. Validate
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Settlement amount must be greater than zero.");
        }

        if (payer.getId().equals(receiver.getId())) {
            throw new RuntimeException("You cannot settle with yourself.");
        }

        // 3. Build & Save Ledger Entry
        Settlement settlement = new Settlement();
        settlement.setWho(payer);
        settlement.setForWhom(receiver);
        settlement.setAmount(request.getAmount());
        settlement.setTime(LocalDateTime.now());

        Settlement savedSettlement = settlementRepository.save(settlement);

        // 4. Log to History Feed (Null group ID because peer-to-peer)
        historyService.logAction(
                null,
                History.ReferenceType.SETTLEMENT,
                savedSettlement.getId(),
                History.Action.CREATED,
                savedSettlement.getAmount()
        );

        return savedSettlement;
    }

    // ========================================================================
    // 2. FETCH USER'S SETTLEMENT HISTORY
    // ========================================================================
    @Transactional(readOnly = true)
    public List<Settlement> getMySettlements() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        return settlementRepository.findAllSettlementsForUser(currentUserId);
    }

    // ========================================================================
    // 3. FETCH SINGLE SETTLEMENT BY ID
    // ========================================================================
    @Transactional(readOnly = true)
    public Settlement getSettlementById(Long settlementId) {
        return settlementRepository.findById(settlementId)
                .orElseThrow(() -> new RuntimeException("Settlement not found"));
    }

    @Transactional(readOnly = true)
    public List<Settlement> getPendingApprovals() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        return settlementRepository.findPendingRequestsForMe(currentUserId);
    }

    @Transactional
    public Settlement approveSettlement(Long settlementId) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        Settlement settlement = getSettlementById(settlementId);

        // Security check: Only the receiver can approve
        if (!settlement.getForWhom().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized: Only the receiver can approve this payment.");
        }

        if (settlement.getStatus() != SettlementStatus.PENDING) {
            throw new RuntimeException("This settlement has already been processed.");
        }

        settlement.setStatus(SettlementStatus.APPROVED);
        Settlement savedSettlement = settlementRepository.save(settlement);

        historyService.logAction(null, History.ReferenceType.SETTLEMENT, savedSettlement.getId(), History.Action.UPDATED, savedSettlement.getAmount());
        return savedSettlement;
    }

    @Transactional
    public Settlement rejectSettlement(Long settlementId) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        Settlement settlement = getSettlementById(settlementId);

        // Security check: Only the receiver can reject
        if (!settlement.getForWhom().getId().equals(currentUserId)) {
            throw new RuntimeException("Unauthorized: Only the receiver can reject this payment.");
        }

        if (settlement.getStatus() != SettlementStatus.PENDING) {
            throw new RuntimeException("This settlement has already been processed.");
        }

        settlement.setStatus(SettlementStatus.REJECTED);
        Settlement savedSettlement = settlementRepository.save(settlement);

        historyService.logAction(null, History.ReferenceType.SETTLEMENT, savedSettlement.getId(), History.Action.DELETED, savedSettlement.getAmount());
        return savedSettlement;
    }
}
