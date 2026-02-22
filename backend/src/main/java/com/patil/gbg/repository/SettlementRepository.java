package com.patil.gbg.repository;

import com.patil.gbg.entities.Settlement;
import com.patil.gbg.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, UUID> {
    // Fetch inbox for Payee
    List<Settlement> findByPayeeIdAndStatus(Long payeeId, PaymentStatus status);

    // Fetch sent requests for Payer
    List<Settlement> findByPayerId(Long payerId);

    // Check for existing pending requests to prevent duplicates
    boolean existsByPayerIdAndPayeeIdAndStatus(Long payerId, Long payeeId, PaymentStatus status);

    @Query("SELECT s FROM Settlement s " +
            "WHERE s.payer.id = :userId OR s.payee.id = :userId " +
            "ORDER BY s.createdAt DESC LIMIT 5")
    List<Settlement> findRecentSettlementsForUser(@Param("userId") Long userId);
}
