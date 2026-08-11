package com.patil.gbg.settlement.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SettlementRequest {
    private String receiverEmail; // The person receiving the money
    private BigDecimal amount;
}
