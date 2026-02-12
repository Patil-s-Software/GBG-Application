package com.patil.gbg.service;

import com.patil.gbg.dto.ExpenseRequest;
import com.patil.gbg.dto.ExpenseResponse;
import com.patil.gbg.entities.Expense;

import java.util.List;
import java.util.UUID;

public interface ExpenseService {
    ExpenseResponse createExpense(ExpenseRequest expenseRequest);
    List<ExpenseResponse> getExpensesByGroup(UUID groupId);
}
