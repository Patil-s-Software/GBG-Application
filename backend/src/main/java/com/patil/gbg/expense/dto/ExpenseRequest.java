package com.patil.gbg.expense.dto;

import com.patil.gbg.dto.SplitDTO;
import com.patil.gbg.enums.ExpenseCategory;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseRequest {
    private String description;
    private BigDecimal amount;
    private UUID groupId;
    private String payerEmail;
    private ExpenseCategory expenseCategory;
    private String category;
    private List<ExpenseSplitDto> splits;
}
