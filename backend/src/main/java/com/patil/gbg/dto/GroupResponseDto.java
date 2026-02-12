package com.patil.gbg.dto;

import lombok.Builder;
import lombok.Data;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class GroupResponseDto {
    private UUID id;
    private String groupName;
    private String groupCategory;
    private BigDecimal balance = BigDecimal.ZERO;
    private Integer members;
}
