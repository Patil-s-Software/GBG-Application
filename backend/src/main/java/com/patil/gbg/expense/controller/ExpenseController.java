package com.patil.gbg.expense.controller;

import com.patil.gbg.expense.dto.*;
import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.expense.service.ExpenseService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    // 1. CREATE EXPENSE
    @PostMapping
    public ResponseEntity<?> createExpense(@RequestBody ExpenseRequest request) {
        try {
            Expense newExpense = expenseService.createExpense(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(ExpenseResponse.fromEntity(newExpense));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // 2. GET SINGLE EXPENSE
    @GetMapping("/{id}")
    public ResponseEntity<?> getExpenseById(@PathVariable Long id) {
        try {
            Expense expense = expenseService.getExpenseById(id);
            return ResponseEntity.ok(ExpenseResponse.fromEntity(expense));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    // 3. UPDATE EXPENSE
    @PutMapping("/{id}")
    public ResponseEntity<?> updateExpense(@PathVariable Long id, @RequestBody ExpenseRequest request) {
        try {
            Expense updatedExpense = expenseService.updateExpense(id, request);
            return ResponseEntity.ok(ExpenseResponse.fromEntity(updatedExpense));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // 4. DELETE EXPENSE
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long id) {
        try {
            expenseService.deleteExpense(id);
            return ResponseEntity.ok("Expense deleted successfully.");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // 5. Bulk upload

    @PostMapping("/bulk")
    public ResponseEntity<?> createBulkExpenses(@RequestBody BulkExpenseRequest bulkRequest) {
        try {
            // Basic validation to prevent empty arrays
            if (bulkRequest.getExpenses() == null || bulkRequest.getExpenses().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Expense list cannot be empty");
            }

            List<Expense> newExpenses = expenseService.createBulkExpenses(bulkRequest);

            // Map the saved entities back to your response DTOs
            List<ExpenseResponse> responseList = newExpenses.stream()
                    .map(ExpenseResponse::fromEntity)
                    .collect(Collectors.toList());

            return ResponseEntity.status(HttpStatus.CREATED).body(responseList);

        } catch (RuntimeException e) {
            // If ANY expense in the array fails, the whole transaction rolls back
            // and this single error message is sent back to React.
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/group/{groupId}")
    public ResponseEntity<Page<ExpenseDto>> getGroupExpenses(
            @PathVariable UUID groupId, // Use String if your DB uses Strings for Group IDs
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<ExpenseDto> expenses = expenseService.getGroupExpenses(groupId, page, size);
        return ResponseEntity.ok(expenses);
    }
}