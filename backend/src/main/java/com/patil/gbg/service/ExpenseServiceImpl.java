package com.patil.gbg.service;

import com.patil.gbg.dto.ExpenseRequest;
import com.patil.gbg.dto.ExpenseResponse;
import com.patil.gbg.dto.SplitDTO;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.enums.ExpenseCategory;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.ExpenseRepository;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.transaction.annotation.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ExpenseServiceImpl implements ExpenseService {

    @Autowired private GroupRepository groupRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ExpenseRepository expenseRepository;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private LedgerService ledgerService;

    @Override
    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest expenseRequest) {

        Group group = groupRepository.findById(expenseRequest.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group", "Id", String.valueOf(expenseRequest.getGroupId())));

        User payer = userRepository.findByEmail(expenseRequest.getPayerEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "Email", expenseRequest.getPayerEmail()));

        List<String> splitEmails = expenseRequest.getSplits().stream()
                .map(SplitDTO::getEmailId)
                .collect(Collectors.toList());

        List<User> splitUsers = userRepository.findByEmailIn(splitEmails);

        if (splitUsers.size() != splitEmails.size()) {
            throw new ResourceNotFoundException("One or more users in the split list not found", "Emails", "check list");
        }

        Set<Long> uniqueUserIdsToCheck = new HashSet<>();
        uniqueUserIdsToCheck.add(payer.getId());
        splitUsers.forEach(u -> uniqueUserIdsToCheck.add(u.getId()));

        Long validMemberCount = groupMemberRepository.countMembersInGroup(group.getId(), new ArrayList<>(uniqueUserIdsToCheck));
        if (validMemberCount != uniqueUserIdsToCheck.size()) {
            throw new RuntimeException("One or more users (including payer) are not members of this group");
        }

        Map<String, User> userMap = splitUsers.stream().collect(Collectors.toMap(User::getEmail, user -> user));

        Expense expense = new Expense();
        expense.setAmount(expenseRequest.getAmount());
        expense.setDescription(expenseRequest.getDescription());
        expense.setGroup_id(group.getId());
        expense.setPayer_id(payer.getId());
        expense.setCreatedBy(LoggedInUserProvider.getUserId());
        expense.setUpdatedBy(LoggedInUserProvider.getUserId());

        try {
            expense.setExpenseCategory(ExpenseCategory.valueOf(expenseRequest.getCategory().toUpperCase()));
        } catch (IllegalArgumentException e) {
            expense.setExpenseCategory(ExpenseCategory.OTHERS);
        }

        List<Split> splits = new ArrayList<>();
        for (SplitDTO splitDTO : expenseRequest.getSplits()) {
            User borrower = userMap.get(splitDTO.getEmailId());
            Split split = new Split();
            split.setExpense(expense);
            split.setUserId(borrower.getId());
            split.setAmountOwed(splitDTO.getAmount());
            splits.add(split);
        }

        expense.setSplits(splits);
        Expense savedExpense = expenseRepository.save(expense);

        // THE HAND-OFF TO THE LEDGER
        ledgerService.createLedgerPostingsForExpense(savedExpense);

        ExpenseResponse response = new ExpenseResponse();
        response.setPayerName(payer.getFull_name());
        response.setCreatedAt(savedExpense.getCreated_at());
        response.setCategory(savedExpense.getExpenseCategory().toString());
        response.setAmount(savedExpense.getAmount());
        response.setDescription(savedExpense.getDescription());
        return response;
    }

    @Override
    public List<ExpenseResponse> getExpensesByGroup(UUID groupId) {
        List<Expense> expenses = expenseRepository.findByGroupId(groupId);
        if (expenses.isEmpty()) return new ArrayList<>();

        // UPGRADE: Grab Creators, Updaters, Payers, and Borrowers in one single memory dictionary
        Set<Long> userIds = new HashSet<>();
        for (Expense e : expenses) {
            userIds.add(e.getPayer_id());
            userIds.add(e.getCreatedBy());
            userIds.add(e.getUpdatedBy());
            for (Split s : e.getSplits()) userIds.add(s.getUserId());
        }

        Map<Long, User> userMap = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, user -> user));

        return expenses.stream().map(e -> {
            ExpenseResponse dto = new ExpenseResponse();
            dto.setId(e.getId());
            dto.setDescription(e.getDescription());
            dto.setAmount(e.getAmount());
            dto.setCategory(e.getExpenseCategory().name());
            dto.setCreatedAt(e.getCreated_at());
            dto.setUpdatedAt(e.getCreated_at());

            // Dynamically pulled from RAM map instead of hitting DB or hardcoding!
            User creator = userMap.get(e.getCreatedBy());
            if (creator != null) {
                dto.setCreaterName(creator.getFull_name());
                dto.setCreaterEmail(creator.getEmail());
            }

            User updater = userMap.get(e.getUpdatedBy());
            if (updater != null) {
                dto.setUpdaterName(updater.getFull_name());
                dto.setUpdaterEmail(updater.getEmail());
            }

            User payer = userMap.get(e.getPayer_id());
            if (payer != null) {
                dto.setPayerName(payer.getFull_name());
                dto.setPayerEmail(payer.getEmail());
            }

            List<ExpenseResponse.SplitResponse> splitDTOs = e.getSplits().stream().map(s -> {
                ExpenseResponse.SplitResponse sDto = new ExpenseResponse.SplitResponse();
                sDto.setAmountOwed(s.getAmountOwed());
                User borrower = userMap.get(s.getUserId());
                if (borrower != null) {
                    sDto.setUserName(borrower.getFull_name());
                    sDto.setUserEmail(borrower.getEmail());
                }
                return sDto;
            }).collect(Collectors.toList());

            dto.setSplits(splitDTOs);
            return dto;
        }).collect(Collectors.toList());
    }
}