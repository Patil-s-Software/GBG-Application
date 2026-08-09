package com.patil.gbg.service;

import com.patil.gbg.expense.dto.ExpenseRequest;
import com.patil.gbg.dto.ExpenseResponse;

import java.util.List;
import java.util.UUID;

public interface ExpenseService {
    ExpenseResponse createExpense(ExpenseRequest expenseRequest);
    List<ExpenseResponse> getExpensesByGroup(UUID groupId);
}
