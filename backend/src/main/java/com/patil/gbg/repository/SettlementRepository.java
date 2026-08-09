package com.patil.gbg.repository;

import com.patil.gbg.entities.Settlement;
import com.patil.gbg.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, Long> { // FIXED: UUID -> Long

    // Fetch inbox for Payee (payee is now 'forWhom')
    // NOTE: 'status' was dropped from the entity, so we just fetch all received settlements
    List<Settlement> findByForWhomId(Long forWhomId);

    // Fetch sent requests for Payer (payer is now 'who')
    List<Settlement> findByWhoId(Long whoId);

    // Check for existing settlements between two users
    // (Removed 'status' since pending/approved states were dropped)
    boolean existsByWhoIdAndForWhomId(Long whoId, Long forWhomId);

    // FIXED: payer -> who | payee -> forWhom | createdAt -> time
    @Query("SELECT s FROM Settlement s " +
            "WHERE s.who.id = :userId OR s.forWhom.id = :userId " +
            "ORDER BY s.time DESC LIMIT 5")
    List<Settlement> findRecentSettlementsForUser(@Param("userId") Long userId);
}