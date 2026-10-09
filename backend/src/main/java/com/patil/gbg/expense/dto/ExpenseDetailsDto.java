package com.patil.gbg.expense.dto;

import com.patil.gbg.dto.SplitDto;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ExpenseDetailsDto {
    private Long id;
    private String description;
    private BigDecimal amount;
    private String mainCategory;
    private String subCategory;
    private String receiptItems;
    private String payerName;
    private String creatorName;
    private LocalDateTime time;
    private List<SplitDto> splits;
}