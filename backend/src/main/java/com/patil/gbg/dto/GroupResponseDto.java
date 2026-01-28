package com.patil.gbg.dto;

import lombok.Builder;
import lombok.Data;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.math.BigDecimal;

@Data
public class GroupResponseDto {
    private Long id;
    private String groupName;
    private String groupCategory;
    private BigDecimal balance = BigDecimal.ZERO;
    private Integer members;
}
