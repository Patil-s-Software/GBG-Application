package com.patil.gbg.expense.controller;

import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.expense.dto.ExpenseRequest;
import com.patil.gbg.expense.dto.ExpenseResponse;
import com.patil.gbg.expense.service.ExpenseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
}