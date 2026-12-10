package com.patil.gbg.dto;

import com.patil.gbg.enums.PaymentMode;
import com.patil.gbg.enums.PaymentStatus;
import com.patil.gbg.user.dto.UserDto;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class SettlementResponseDto {
    private UUID id;
    private BigDecimal amount;
    private PaymentMode mode;
    private PaymentStatus status;
    private String referenceId;
    private LocalDateTime createdAt;

    // Use the safe DTOs here
    private UserDto payer;
    private UserDto payee;
}