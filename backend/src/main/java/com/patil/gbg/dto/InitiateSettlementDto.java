package com.patil.gbg.dto;

import com.patil.gbg.enums.PaymentMode;
import lombok.Data;

@Data
public class InitiateSettlementDto {
    private Long payeeId;
    private PaymentMode mode;
    private String note;
}