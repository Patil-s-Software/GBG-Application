package com.patil.gbg.email.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.util.Date;

@Data
@Entity
public class EmailOtp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String otpHash;

    @Column(nullable = false)
    private Date expiresAt;

    @Column(nullable = false)
    private boolean isUsed = false;

    @Column(nullable = false)
    private int attempts  = 0;

    @CreationTimestamp
    @Column(nullable = false)
    private Date createdAt;

}
