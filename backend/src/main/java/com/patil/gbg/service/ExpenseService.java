package com.patil.gbg.service;

import com.patil.gbg.dto.ExpenseRequest;
import com.patil.gbg.dto.ExpenseResponse;

import java.util.List;

public interface ExpenseService {
    void createExpense(ExpenseRequest expenseRequest);
    List<ExpenseResponse> getExpensesByGroup(Long groupId);
}
