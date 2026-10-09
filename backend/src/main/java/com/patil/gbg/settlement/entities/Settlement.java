package com.patil.gbg.settlement.entities;

import com.patil.gbg.auth.dto.SettlementStatus;
import com.patil.gbg.user.entities.User;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "settlements")
@NoArgsConstructor
@Data
public class Settlement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "settlement_id")
    private Long id;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    // Who is making the payment (Debtor)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "who_id", nullable = false)
    private User who;

    // Who is receiving the payment (Creditor)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "for_whom_id", nullable = false)
    private User forWhom;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SettlementStatus status = SettlementStatus.PENDING;

    @Column(name = "time", nullable = false)
    private LocalDateTime time;
}
