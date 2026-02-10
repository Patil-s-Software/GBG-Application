package com.patil.gbg.service;

import com.patil.gbg.dto.ExpenseRequest;
import com.patil.gbg.dto.ExpenseResponse;
import com.patil.gbg.entities.Expense;

import java.util.List;

public interface ExpenseService {
    ExpenseResponse createExpense(ExpenseRequest expenseRequest);
    List<ExpenseResponse> getExpensesByGroup(Long groupId);
}
