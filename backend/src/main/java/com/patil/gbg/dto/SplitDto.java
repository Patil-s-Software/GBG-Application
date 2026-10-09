package com.patil.gbg.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class SplitDto {
    private Long id;
    private String email;
    private String userName;
    private BigDecimal amount;
}
