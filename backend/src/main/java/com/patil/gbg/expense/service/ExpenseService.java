package com.patil.gbg.expense.service;

import com.patil.gbg.dto.SplitDto;
import com.patil.gbg.expense.dto.*;
import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.entities.Split;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.service.HistoryService;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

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
    // 1. CREATE EXPENSE (Single)
    // ========================================================================
    @Transactional
    public Expense createExpense(ExpenseRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        // Use the shared core logic to save
        Expense savedExpense = saveExpenseCore(request, currentUserId);

        historyService.logAction(
                savedExpense.getGroupId(),
                History.ReferenceType.EXPENSE,
                savedExpense.getId(),
                History.Action.CREATED,
                savedExpense.getAmount()
        );

        return savedExpense;
    }

    // ========================================================================
    // 2. CREATE BULK EXPENSES (Forced Separation / Mixed Bills)
    // ========================================================================
    @Transactional
    public List<Expense> createBulkExpenses(BulkExpenseRequest bulkRequest) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        List<Expense> savedExpenses = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;
        UUID groupId = null;

        for (ExpenseRequest request : bulkRequest.getExpenses()) {
            Expense savedExpense = saveExpenseCore(request, currentUserId);
            savedExpenses.add(savedExpense);

            totalAmount = totalAmount.add(savedExpense.getAmount());
            if (groupId == null) {
                groupId = savedExpense.getGroupId();
            }
        }

        // Log one clean history event for the entire mixed bill
        historyService.logAction(
                groupId,
                History.ReferenceType.EXPENSE,
                null, // Null reference ID because this represents multiple rows
                History.Action.CREATED,
                totalAmount
        );

        return savedExpenses;
    }

    // ========================================================================
    // 3. UPDATE EXPENSE
    // ========================================================================
    @Transactional
    public Expense updateExpense(Long expenseId, ExpenseRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        Expense expense = expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or deleted"));

        // Fetch payer by the email sent from the frontend
        User payer = fetchUserByEmailOrElseThrow(request.getPayerEmail(), "Payer");

        validateSplitAmounts(request.getSplits(), request.getAmount());

        // Update basic fields (now includes Main/Sub categories)
        updateExpenseFields(expense, request, payer, currentUserId);

        // Clear and rebuild splits
        expense.getSplits().clear();

        // Attach the new splits
        buildAndAttachSplits(expense, request.getSplits());

        Expense updatedExpense = expenseRepository.save(expense);

        historyService.logAction(updatedExpense.getGroupId(), History.ReferenceType.EXPENSE, updatedExpense.getId(), History.Action.UPDATED, updatedExpense.getAmount());

        return updatedExpense;
    }

    // ========================================================================
    // 4. DELETE EXPENSE (Soft Delete)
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
    // 5. GET SINGLE EXPENSE
    // ========================================================================
    @Transactional(readOnly = true)
    public Expense getExpenseById(Long expenseId) {
        return expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or deleted"));
    }

    public Page<ExpenseDto> getGroupExpenses(UUID groupId, int page, int size) {
        // Create the pagination request
        Pageable pageable = PageRequest.of(page, size);

        // Fetch from DB
        Page<Expense> expensePage = expenseRepository.findByGroupIdAndIsDeletedFalseOrderByTimeDesc(groupId, pageable);

        // Map Entity to DTO so the React frontend gets exactly what it needs
        return expensePage.map(expense -> ExpenseDto.builder()
                .id(expense.getId())
                .description(expense.getDescription())
                .amount(expense.getAmount())
                .mainCategory(expense.getMainCategory() != null ? expense.getMainCategory().name() : "MISCELLANEOUS")
                .subCategory(expense.getSubCategory() != null ? expense.getSubCategory().name() : "OTHER")
                .payerName(expense.getPayer() != null ? expense.getPayer().getFull_name() : "Unknown")
                .time(expense.getTime())
                .build()
        );
    }

    // --- UPDATED: Fetch Full Expense Details ---
    public ExpenseDetailsDto getExpenseDetails(Long expenseId) {

        Expense expense = expenseRepository.findByIdAndIsDeletedFalse(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found or deleted"));

        // FIXED: Using getForPaidUser() instead of getUser()
        List<SplitDto> splitDtos = expense.getSplits().stream().map(split ->
                SplitDto.builder()
                        .id(split.getId())
                        .email(split.getForPaidUser().getEmail())
                        .userName(split.getForPaidUser().getFull_name())
                        .amount(split.getAmount())
                        .build()
        ).collect(Collectors.toList());

        return ExpenseDetailsDto.builder()
                .id(expense.getId())
                .description(expense.getDescription())
                .amount(expense.getAmount())
                .mainCategory(expense.getMainCategory() != null ? expense.getMainCategory().name() : "MISCELLANEOUS")
                .subCategory(expense.getSubCategory() != null ? expense.getSubCategory().name() : "OTHER")
                .receiptItems(expense.getReceiptItems())
                .payerName(expense.getPayer() != null ? expense.getPayer().getFull_name() : "Unknown")
                .creatorName(expense.getCreator() != null ? expense.getCreator().getFull_name() : expense.getPayer().getFull_name())
                .time(expense.getTime())
                .splits(splitDtos)
                .build();
    }

    // ========================================================================
    // REUSABLE HELPER METHODS
    // ========================================================================

    private Expense saveExpenseCore(ExpenseRequest request, Long currentUserId) {
        User creator = fetchUserOrElseThrow(currentUserId, "Creator");
        User payer = fetchUserByEmailOrElseThrow(request.getPayerEmail(), "Payer");

        validateSplitAmounts(request.getSplits(), request.getAmount());

        Expense expense = new Expense();
        expense.setCreator(creator);
        expense.setCreatedBy(currentUserId);
        expense.setTime(LocalDateTime.now());

        // Delegate field setting to keep logic unified between Create and Update
        updateExpenseFields(expense, request, payer, currentUserId);
        buildAndAttachSplits(expense, request.getSplits());

        return expenseRepository.save(expense);
    }

    private void updateExpenseFields(Expense expense, ExpenseRequest request, User payer, Long currentUserId) {
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setGroupId(request.getGroupId());
        expense.setPayer(payer);
        expense.setUpdatedBy(currentUserId);

        // Replaced old categories with the new hierarchical approach
        expense.setMainCategory(request.getMainCategory());
        expense.setSubCategory(request.getSubCategory());
        expense.setReceiptItems(request.getReceiptItems());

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
}