package com.patil.gbg.expense.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ExpenseSplitDto {
    private Long userId; // Who owes a share
    private BigDecimal amount; // Exact amount they owe
}