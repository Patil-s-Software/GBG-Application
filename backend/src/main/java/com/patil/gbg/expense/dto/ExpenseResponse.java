package com.patil.gbg.expense.dto;

import com.patil.gbg.enums.MainCategory;
import com.patil.gbg.enums.SubCategory;
import com.patil.gbg.expense.entities.Expense;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
@Builder
public class ExpenseResponse {
    private Long id;
    private String description;
    private BigDecimal amount;
    private UUID groupId;

    // Added Emails for frontend convenience
    private Long payerId;
    private String payerName;
    private String payerEmail;

    private Long creatorId;
    private String creatorName;
    private String creatorEmail;

    // New Hierarchical Categories
    private MainCategory mainCategory;
    private SubCategory subCategory;
    private String receiptItems;

    private LocalDateTime time;

    private List<ExpenseSplitResponse> splits;

    public static ExpenseResponse fromEntity(Expense expense) {
        if (expense == null) return null;

        List<ExpenseSplitResponse> splitResponses = null;

        if (expense.getSplits() != null) {
            splitResponses = expense.getSplits().stream()
                    .map(ExpenseSplitResponse::fromEntity)
                    .collect(Collectors.toList());
        }

        return ExpenseResponse.builder()
                .id(expense.getId())
                .description(expense.getDescription())
                .amount(expense.getAmount())
                .groupId(expense.getGroupId())

                // Mapping Payer details safely
                .payerId(expense.getPayer() != null ? expense.getPayer().getId() : null)
                .payerName(expense.getPayer() != null ? expense.getPayer().getFull_name() : null)
                .payerEmail(expense.getPayer() != null ? expense.getPayer().getEmail() : null)

                // Mapping Creator details safely
                .creatorId(expense.getCreator() != null ? expense.getCreator().getId() : null)
                .creatorName(expense.getCreator() != null ? expense.getCreator().getFull_name() : null)
                .creatorEmail(expense.getCreator() != null ? expense.getCreator().getEmail() : null)

                // Removed the legacy category, keeping the new ones
                .mainCategory(expense.getMainCategory())
                .subCategory(expense.getSubCategory())
                .receiptItems(expense.getReceiptItems())

                .time(expense.getTime())
                .splits(splitResponses)
                .build();
    }
}