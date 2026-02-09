package com.patil.gbg.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import java.util.Date;
import java.util.List;

@Data
public class ExpenseResponse {
    private Long id;
    private String description;
    private BigDecimal amount;
    private String category; // Enum as String
    private String payerName; // "Alice" instead of ID 5
    private String payerEmail;
    private Date createdAt;

    // Nested List for details
    private List<SplitResponse> splits;

    @Data
    public static class SplitResponse {
        private String userName;
        private String userEmail;
        private BigDecimal amountOwed;
        private Boolean isSettled;
    }
}