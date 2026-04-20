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
import com.patil.gbg.util.ConvertDto;
import jakarta.transaction.Transactional;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ExpenseServiceImpl implements ExpenseService {

    private static final Logger log = LoggerFactory.getLogger(ExpenseServiceImpl.class);

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Override
    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest expenseRequest) {

        log.info("Creating expense groupId={} payerEmail={} amount={}",
                expenseRequest.getGroupId(),
                expenseRequest.getPayerEmail(),
                expenseRequest.getAmount());

        // 1. Validate Group Existence
        Group group = groupRepository.findById(expenseRequest.getGroupId())
                .orElseThrow(() -> {
                    log.error("Group not found groupId={}", expenseRequest.getGroupId());
                    return new ResourceNotFoundException("Group", "Id", String.valueOf(expenseRequest.getGroupId()));
                });

        // 2. Fetch Payer (User who paid)
        User payer = userRepository.findByEmail(expenseRequest.getPayerEmail())
                .orElseThrow(() -> {
                    log.error("Payer not found payerId={}", expenseRequest.getPayerEmail());
                    return new ResourceNotFoundException("User", "Email", expenseRequest.getPayerEmail());
                });

        // 3. Extract Emails from Split List
        List<String> splitEmails = expenseRequest.getSplits()
                .stream()
                .map(SplitDTO::getEmailId)
                .collect(Collectors.toList());

        // 4. Fetch All Users Involved in Splits
        // Note: this returns a list of User objects
        List<User> splitUsers = userRepository.findByEmailIn(splitEmails);

        if (splitUsers.size() != splitEmails.size()) {
            log.error("Some split user not found emails={}", splitEmails);
            throw new ResourceNotFoundException("One or more users in the split list not found", "Emails", "check list");
        }

        // 5. VALIDATION: Check Group Membership
        // USE A SET to avoid duplicate IDs (e.g., if Payer is also in Split list)
        Set<Long> uniqueUserIdsToCheck = new HashSet<>();
        uniqueUserIdsToCheck.add(payer.getId());
        splitUsers.forEach(u -> uniqueUserIdsToCheck.add(u.getId()));

        // Convert Set back to List for the Repository Query
        List<Long> idsToCheck = new ArrayList<>(uniqueUserIdsToCheck);

        // Efficient Query: Count how many of these UNIQUE IDs are actually in the group
        Long validMemberCount = groupMemberRepository.countMembersInGroup(group.getId(), idsToCheck);

        // Compare DB Count with UNIQUE List Size
        if (validMemberCount != uniqueUserIdsToCheck.size()) {
            log.error("User not part of group groupId={} userIds={}", group.getId(), idsToCheck);
            throw new RuntimeException("One or more users (including payer) are not members of this group");
        }

        // 6. Create a Map for O(1) Access: Email -> User
        Map<String, User> userMap = splitUsers.stream()
                .collect(Collectors.toMap(User::getEmail, user -> user));

        // 7. Initialize Expense Entity
        Expense expense = new Expense();
        expense.setAmount(expenseRequest.getAmount());
        expense.setDescription(expenseRequest.getDescription());
        expense.setGroup_id(group.getId()); // Setting ID directly as per your Entity
        expense.setPayer_id(payer.getId()); // Setting ID directly as per your Entity

        // Enum Conversion (String -> Enum)
        try {
            expense.setExpenseCategory(ExpenseCategory.valueOf(expenseRequest.getCategory().toUpperCase()));
        } catch (IllegalArgumentException e) {
            // Default or Error handling if category string is invalid
            log.warn("Invalid category: {}", expenseRequest.getCategory());
            expense.setExpenseCategory(ExpenseCategory.OTHERS);
        }

        // 8. Create Split Entities
        List<Split> splits = new ArrayList<>();

        for (SplitDTO splitDTO : expenseRequest.getSplits()) {
            User borrower = userMap.get(splitDTO.getEmailId());

            Split split = new Split();
            split.setExpense(expense); // Link back to parent (Important for Cascade)
            split.setUserId(borrower.getId()); // Setting ID directly as per your Entity
            split.setAmountOwed(splitDTO.getAmount());

            // LOGIC: If I owe money to myself, it is automatically "Settled"
            // Payer ID == Borrower ID -> Settled = true
            if (borrower.getId().equals(payer.getId())) {
                split.setIsSettled(true);
            } else {
                split.setIsSettled(false);
            }

            splits.add(split);
        }

        // 9. Assign Splits to Expense
        expense.setSplits(splits);

        log.info("Expense created expenseId={} groupId={}", expense.getId(), group.getId());

        // 10. Save (Cascade will save all Splits automatically)
        Expense savedExpense = expenseRepository.save(expense);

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

        // 1. Fetch Expenses (and Splits via Join Fetch)
        log.info("Fetching expenses groupId={}", groupId);

        List<Expense> expenses = expenseRepository.findByGroupId(groupId);

        if (expenses.isEmpty()) {
            log.warn("No expenses found groupId={}", groupId);
            return new ArrayList<>();
        }

        log.debug("Total expenses found: {}", expenses.size());

        // 2. Collect ALL User IDs (Payers + Borrowers) to fetch names in bulk
        Set<Long> userIds = new HashSet<>();
        for (Expense e : expenses) {
            userIds.add(e.getPayer_id());
            for (Split s : e.getSplits()) {
                userIds.add(s.getUserId());
            }
        }

        // 3. Fetch Users Map (ID -> User Object)
        // This makes looking up names O(1) instant
        Map<Long, User> userMap = userRepository.findAllById(userIds)
                .stream()
                .collect(Collectors.toMap(User::getId, user -> user));

        // 4. Map Entity -> DTO
        return expenses.stream().map(e -> {
            ExpenseResponse dto = new ExpenseResponse();
            dto.setId(e.getId());
            dto.setDescription(e.getDescription());
            dto.setAmount(e.getAmount());
            dto.setCategory(e.getExpenseCategory().name());
            dto.setCreatedAt(e.getCreated_at()); // Ensure conversion if needed

            // Map Payer Details
            User payer = userMap.get(e.getPayer_id());
            if (payer != null) {
                dto.setPayerName(payer.getFull_name()); // Assuming User has getName()
                dto.setPayerEmail(payer.getEmail());
            }

            // Map Splits
            List<ExpenseResponse.SplitResponse> splitDTOs = e.getSplits().stream().map(s -> {
                ExpenseResponse.SplitResponse sDto = new ExpenseResponse.SplitResponse();
                sDto.setAmountOwed(s.getAmountOwed());
                sDto.setIsSettled(s.getIsSettled());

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