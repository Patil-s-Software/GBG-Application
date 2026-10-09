package com.patil.gbg.expense.dto;

import com.patil.gbg.enums.MainCategory;
import com.patil.gbg.enums.SubCategory;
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

    private MainCategory mainCategory;
    private SubCategory subCategory;
    private String receiptItems;       // e.g., "Aata, Tomato, Soap"

    private List<ExpenseSplitDto> splits;
}
