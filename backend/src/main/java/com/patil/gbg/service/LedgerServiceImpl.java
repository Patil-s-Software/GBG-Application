package com.patil.gbg.service;

import com.patil.gbg.entities.*;
import com.patil.gbg.repository.GroupLedgerPostingRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LedgerServiceImpl implements LedgerService {

    private final GroupLedgerPostingRepository ledgerRepository;
    private final UserRepository userRepository;
    private final GroupRepository groupRepository;

    @Override
    @Transactional
    public void createLedgerPostingsForExpense(Expense expense) {
        Group group = groupRepository.findById(expense.getGroup_id())
                .orElseThrow(() -> new RuntimeException("Group not found"));
        User payer = userRepository.findById(expense.getPayer_id())
                .orElseThrow(() -> new RuntimeException("Payer not found"));

        // Credit the payer
        GroupLedgerPosting payerCredit = new GroupLedgerPosting();
        payerCredit.setGroup(group);
        payerCredit.setUser(payer);
        payerCredit.setTransactionId(UUID.randomUUID()); // Or a more specific transaction ID
        payerCredit.setAmount(expense.getAmount());
        ledgerRepository.save(payerCredit);

        // Debit each participant
        for (Split split : expense.getSplits()) {
            User participant = userRepository.findById(split.getUserId())
                    .orElseThrow(() -> new RuntimeException("Participant not found"));
            GroupLedgerPosting participantDebit = new GroupLedgerPosting();
            participantDebit.setGroup(group);
            participantDebit.setUser(participant);
            participantDebit.setTransactionId(payerCredit.getTransactionId()); // Use the same transaction ID
            participantDebit.setAmount(split.getAmountOwed().negate());
            ledgerRepository.save(participantDebit);
        }
    }

    @Override
    @Transactional
    public void createLedgerPostingsForSettlement(Settlement settlement) {
        if (!"APPROVED".equals(settlement.getStatus().toString())) {
            return; // Only process approved settlements
        }

        Group group = settlement.getGroup();
        if (group == null) {
            throw new RuntimeException("Group not set for settlement");
        }

        // Debit the payer
        GroupLedgerPosting payerDebit = new GroupLedgerPosting();
        payerDebit.setGroup(group);
        payerDebit.setUser(settlement.getPayer());
        payerDebit.setTransactionId(settlement.getId());
        payerDebit.setAmount(settlement.getAmount().negate());
        ledgerRepository.save(payerDebit);

        // Credit the payee
        GroupLedgerPosting payeeCredit = new GroupLedgerPosting();
        payeeCredit.setGroup(group);
        payeeCredit.setUser(settlement.getPayee());
        payeeCredit.setTransactionId(settlement.getId());
        payeeCredit.setAmount(settlement.getAmount());
        ledgerRepository.save(payeeCredit);
    }
}
