package com.patil.gbg.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BalanceResponse {

    private String from;
    private String to;
    private BigDecimal amount;

}
