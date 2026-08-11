package com.patil.gbg.expense.service;

import com.patil.gbg.expense.dto.ExpenseRequest;
import com.patil.gbg.expense.dto.ExpenseSplitDto;
import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.entities.Split;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.service.HistoryService;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final HistoryService historyService;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository, HistoryService historyService) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
    }

    // ========================================================================
    // 1. CREATE EXPENSE
    // ========================================================================
    @Transactional
    public Expense createExpense(ExpenseRequest request) {
        // Backend handles the creator securely via the login token
        Long currentUserId = LoggedInUserProvider.getUserId();
        User creator = fetchUserOrElseThrow(currentUserId, "Creator");

        // Fetch payer by the email sent from the frontend
        User payer = fetchUserByEmailOrElseThrow(request.getPayerEmail(), "Payer");

        validateSplitAmounts(request.getSplits(), request.getAmount());

        Expense expense = new Expense();
        expense.setCreator(creator);
        expense.setCreatedBy(currentUserId);
        expense.setTime(LocalDateTime.now());

        updateExpenseFields(expense, request, payer, currentUserId);
        buildAndAttachSplits(expense, request.getSplits());

        Expense savedExpense = expenseRepository.save(expense);

        historyService.logAction(savedExpense.getGroupId(), History.ReferenceType.EXPENSE, savedExpense.getId(), History.Action.CREATED, savedExpense.getAmount());

        return savedExpense;
    }

    // ========================================================================
    // 2. UPDATE EXPENSE
    // ========================================================================
    @Transactional
    public Expense updateExpense(Long expenseId, ExpenseRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Expense expense = expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or deleted"));

        // Fetch payer by the email sent from the frontend
        User payer = fetchUserByEmailOrElseThrow(request.getPayerEmail(), "Payer");

        validateSplitAmounts(request.getSplits(), request.getAmount());

        // Update basic fields
        updateExpenseFields(expense, request, payer, currentUserId);

        // Magic of Hibernate: clearing the list will delete old splits due to orphanRemoval=true
        expense.getSplits().clear();

        // Attach the new splits
        buildAndAttachSplits(expense, request.getSplits());

        Expense updatedExpense = expenseRepository.save(expense);

        historyService.logAction(updatedExpense.getGroupId(), History.ReferenceType.EXPENSE, updatedExpense.getId(), History.Action.UPDATED, updatedExpense.getAmount());

        return updatedExpense;
    }

    // ========================================================================
    // 3. DELETE EXPENSE (Soft Delete)
    // ========================================================================
    @Transactional
    public void deleteExpense(Long expenseId) {
        Expense expense = expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or already deleted"));

        // Set the soft delete flag
        expense.setDeleted(true);
        expenseRepository.save(expense);

        historyService.logAction(expense.getGroupId(), History.ReferenceType.EXPENSE, expense.getId(), History.Action.DELETED, expense.getAmount());
    }

    // ========================================================================
    // 4. GET SINGLE EXPENSE
    // ========================================================================
    @Transactional(readOnly = true)
    public Expense getExpenseById(Long expenseId) {
        return expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or deleted"));
    }

    // ========================================================================
    // REUSABLE HELPER METHODS
    // ========================================================================

    private User fetchUserOrElseThrow(Long userId, String roleName) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException(roleName + " not found with ID: " + userId));
    }

    private User fetchUserByEmailOrElseThrow(String email, String roleName) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(roleName + " not found with email: " + email));
    }

    private void validateSplitAmounts(List<ExpenseSplitDto> splits, BigDecimal totalAmount) {
        BigDecimal totalSplitAmount = splits.stream()
                .map(ExpenseSplitDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalSplitAmount.subtract(totalAmount).abs().compareTo(new BigDecimal("0.10")) > 0) {
            throw new RuntimeException("The split amounts do not add up to the total expense amount.");
        }
    }

    private void updateExpenseFields(Expense expense, ExpenseRequest request, User payer, Long currentUserId) {
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setGroupId(request.getGroupId());
        expense.setPayer(payer);
        expense.setUpdatedBy(currentUserId);
        expense.setExpenseCategory(request.getExpenseCategory());
        expense.setTypeCategory(request.getCategory());
        expense.setDeleted(false);
    }

    private void buildAndAttachSplits(Expense expense, List<ExpenseSplitDto> splitDtos) {
        for (ExpenseSplitDto splitDto : splitDtos) {
            if (splitDto.getAmount().compareTo(BigDecimal.ZERO) == 0) {
                continue;
            }

            // Fetching by Email
            User splitUser = fetchUserByEmailOrElseThrow(splitDto.getEmail(), "Split User");

            Split split = new Split();
            split.setExpense(expense);
            split.setForPaidUser(splitUser);
            split.setAmount(splitDto.getAmount());

            expense.getSplits().add(split);
        }
    }
}