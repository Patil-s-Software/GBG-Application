package com.patil.gbg.expense.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class ExpenseDto {
    private Long id;
    private String description;
    private BigDecimal amount;
    private String mainCategory;
    private String subCategory;
    private String payerName;
    private LocalDateTime time;
}