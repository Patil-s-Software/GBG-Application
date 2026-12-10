package com.patil.gbg.expense.dto;

import lombok.Data;
import java.util.List;

@Data
public class BulkExpenseRequest {
    private List<ExpenseRequest> expenses;
}