package com.patil.gbg.entities;

import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.user.entities.User;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Setter
@Getter
@NoArgsConstructor
@Table(name = "splits")
public class Split {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "split_id")
    private Long id;

    // Many Splits belong to one Expense
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expense_id", nullable = false)
    private Expense expense;

    // Links to for_paid_user_id in splits table -> user_id in users table
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "for_paid_user_id", nullable = false)
    private User forPaidUser;

    @Column(name = "amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;
}
