package com.patil.gbg.expense.controller;

import com.patil.gbg.expense.dto.AddExpenseDto;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.expense.dto.ExpenseRequest;
import com.patil.gbg.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @PostMapping
    public ResponseEntity<?> addExpense(@RequestBody ExpenseRequest addExpenseDto) {
        try {
            Expense newExpense = expenseService.createExpense(addExpenseDto);
            // You can map this to an ExpenseResponseDto here if you want to hide entity details
            return ResponseEntity.status(HttpStatus.CREATED).body(newExpense);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
