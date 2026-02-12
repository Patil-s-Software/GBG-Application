package com.patil.gbg.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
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
    @NotBlank(message = "Description is required")
    @Size(max = 255, message = "Description must be within 255 characters")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull(message = "GroupId is required")
    private UUID groupId;

    @NotBlank(message = "Payer email is required")
    @Email(message = "Invalid payer email format")
    private String payerEmail;

    @NotBlank(message = "Split type is required")
    private String splitType;

    @NotBlank(message = "Category is required")
    private String category;

    @NotEmpty(message = "Splits cannot be empty")
    @Valid
    private List<SplitDTO> splits;
}
