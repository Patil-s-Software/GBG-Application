package com.patil.gbg.enums;

public enum PaymentStatus {
    PENDING,   // Created, waiting for receiver to confirm
    APPROVED,  // Receiver confirmed (Debt is cleared)
    REJECTED   // Receiver denied (Debt remains)
}