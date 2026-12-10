package com.patil.gbg.expense.dto;

import com.patil.gbg.entities.Split;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ExpenseSplitResponse {
    private Long splitId;
    private Long userId;
    private String userName;
    private BigDecimal amount;

    // --- Static Mapper to convert Entity to DTO ---
    public static ExpenseSplitResponse fromEntity(Split split) {
        if (split == null) return null;

        return ExpenseSplitResponse.builder()
                .splitId(split.getId())
                .userId(split.getForPaidUser().getId())
                .userName(split.getForPaidUser().getFull_name()) // adjust field name if necessary
                .amount(split.getAmount())
                .build();
    }
}
