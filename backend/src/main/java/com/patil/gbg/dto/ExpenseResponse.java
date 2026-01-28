package com.patil.gbg.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ExpenseResponse {

    private Long id;
    private String description;
    private BigDecimal amount;
    private String payerName;
    private LocalDateTime date;
    private String category;

}
