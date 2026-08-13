package com.patil.gbg.history.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;

import java.math.BigDecimal;
import java.sql.Types;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@Entity
@Table(name = "history")
public class History {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @JdbcTypeCode(Types.VARCHAR)
    @Column(name = "group_id", nullable = true)
    private UUID groupId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReferenceType type; // SETTLEMENT or EXPENSE

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    // Holds the primary key ID of either the Expense or the Settlement and null for Group
    @Column(name = "id_ref_type", nullable = true)
    private Long idRefType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Action action; // CREATED, UPDATED, DELETED

    @Column(name = "is_deleted", nullable = false)
    private boolean isDeleted = false;

    @CreationTimestamp
    @Column(name = "time", nullable = false, updatable = false)
    private LocalDateTime time;

    public enum ReferenceType {
        EXPENSE,
        GROUP, SETTLEMENT
    }

    public enum Action {
        CREATED,
        UPDATED,
        DELETED
    }
}