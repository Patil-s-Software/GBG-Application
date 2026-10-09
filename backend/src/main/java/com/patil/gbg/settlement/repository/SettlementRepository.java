package com.patil.gbg.settlement.repository;

import com.patil.gbg.dashboard.projection.UserAmountMapping;
import com.patil.gbg.settlement.entities.Settlement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, Long> {

    // Fetches all settlements where the user is either the payer or the receiver
    @Query("SELECT s FROM Settlement s " +
            "WHERE s.who.id = :userId OR s.forWhom.id = :userId " +
            "ORDER BY s.time DESC")
    List<Settlement> findAllSettlementsForUser(@Param("userId") Long userId);

    // 1. What I have paid them (ONLY APPROVED)
    @Query("SELECT s.forWhom.id as userId, SUM(s.amount) as amount FROM Settlement s " +
            "WHERE s.who.id = :myId AND s.status = 'APPROVED' GROUP BY s.forWhom.id")
    List<UserAmountMapping> getSettlementsIPaidThem(@Param("myId") Long myId);

    // 2. What they have paid me (ONLY APPROVED)
    @Query("SELECT s.who.id as userId, SUM(s.amount) as amount FROM Settlement s " +
            "WHERE s.forWhom.id = :myId AND s.status = 'APPROVED' GROUP BY s.who.id")
    List<UserAmountMapping> getSettlementsTheyPaidMe(@Param("myId") Long myId);

    @Query("SELECT s FROM Settlement s " +
            "WHERE s.forWhom.id = :userId AND s.status = 'PENDING' " +
            "ORDER BY s.time DESC")
    List<Settlement> findPendingRequestsForMe(@Param("userId") Long userId);
}
