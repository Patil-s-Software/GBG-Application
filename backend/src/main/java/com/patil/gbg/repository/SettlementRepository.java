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

    List<Settlement> findByPayeeIdAndStatus(Long payeeId, PaymentStatus status);

    List<Settlement> findByPayerId(Long payerId);

    boolean existsByPayerIdAndPayeeIdAndStatus(Long payerId, Long payeeId, PaymentStatus status);

    // FIXED: Using Spring Data's native 'Top5' syntax to avoid JPQL "LIMIT" crash
    List<Settlement> findTop5ByPayerIdOrPayeeIdOrderByCreatedAtDesc(Long payerId, Long payeeId);
}