package com.patil.gbg.service;

import com.patil.gbg.dto.InitiateSettlementDto;
import com.patil.gbg.entities.Settlement;
import com.patil.gbg.entities.User;
import com.patil.gbg.repository.SettlementRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class SettlementService {

    @Autowired
    private SettlementRepository settlementRepository;

    @Autowired
    private UserRepository userRepository;

    // ----------------------------------------------------------------
    // 1. RECORD SETTLEMENT (Instant Peer-to-Peer Transfer)
    // ----------------------------------------------------------------
    @Transactional
    public Settlement recordSettlement(InitiateSettlementDto dto) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        // 1. Fetch the user making the payment
        User who = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Payer not found"));

        // 2. Fetch the user receiving the payment
        User forWhom = userRepository.findById(dto.getPayeeId())
                .orElseThrow(() -> new RuntimeException("Payee not found"));

        // 3. Validate that a valid amount was provided
//        if (dto.getAmount() == null || dto.getAmount().doubleValue() <= 0) {
//            throw new RuntimeException("Settlement amount must be greater than zero.");
//        }

        // 4. Create the instant ledger entry
        Settlement tx = new Settlement();
        tx.setWho(who);
        tx.setForWhom(forWhom);
//        tx.setAmount(dto.getAmount());
        tx.setTime(LocalDateTime.now());

        // Note: Because we are using a dynamic ledger architecture, we DO NOT
        // mutate or update the Splits. The JPQL balance queries in
        // SplitRepository handle the math automatically by subtracting
        // these Settlement records from the Expense Split records!

        return settlementRepository.save(tx);
    }
}