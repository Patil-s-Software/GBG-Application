package com.patil.gbg.expense.dto;

import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.enums.ExpenseCategory;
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

    private Long payerId;
    private String payerName;

    private Long creatorId;
    private String creatorName;

    private ExpenseCategory expenseCategory;
    private String category;
    private LocalDateTime time;

    private List<ExpenseSplitResponse> splits;

    // --- THIS IS THE METHOD YOUR CONTROLLER IS LOOKING FOR ---
    public static ExpenseResponse fromEntity(Expense expense) {
        if (expense == null) return null;

        List<ExpenseSplitResponse> splitResponses = null;

        // Safely map splits if they exist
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
                .payerId(expense.getPayer() != null ? expense.getPayer().getId() : null)
                .payerName(expense.getPayer() != null ? expense.getPayer().getFull_name() : null)
                .creatorId(expense.getCreator() != null ? expense.getCreator().getId() : null)
                .creatorName(expense.getCreator() != null ? expense.getCreator().getFull_name() : null)
                .expenseCategory(expense.getExpenseCategory())
                .category(expense.getTypeCategory())
                .time(expense.getTime())
                .splits(splitResponses)
                .build();
    }
}