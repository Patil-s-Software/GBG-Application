package com.patil.gbg.expense.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ExpenseSplitDto {
    private String email;
    private BigDecimal amount;
}