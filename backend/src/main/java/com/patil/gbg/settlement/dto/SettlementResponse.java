package com.patil.gbg.settlement.dto;

import com.patil.gbg.settlement.entities.Settlement;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class SettlementResponse {
    private Long id;
    private BigDecimal amount;

    private String status;

    // The person who paid
    private Long payerId;
    private String payerName;
    private String payerEmail;

    // The person who received the money
    private Long receiverId;
    private String receiverName;
    private String receiverEmail;

    private LocalDateTime time;

    // --- Static Mapper ---
    public static SettlementResponse fromEntity(Settlement settlement) {
        if (settlement == null) return null;

        return SettlementResponse.builder()
                .id(settlement.getId())
                .amount(settlement.getAmount())

                // Map the Enum to a String (PENDING, APPROVED, or REJECTED)
                .status(settlement.getStatus() != null ? settlement.getStatus().name() : "PENDING")

                .payerId(settlement.getWho() != null ? settlement.getWho().getId() : null)
                .payerName(settlement.getWho() != null ? settlement.getWho().getFull_name() : null)
                .payerEmail(settlement.getWho() != null ? settlement.getWho().getEmail() : null)

                .receiverId(settlement.getForWhom() != null ? settlement.getForWhom().getId() : null)
                .receiverName(settlement.getForWhom() != null ? settlement.getForWhom().getFull_name() : null)
                .receiverEmail(settlement.getForWhom() != null ? settlement.getForWhom().getEmail() : null)

                .time(settlement.getTime())
                .build();
    }
}
