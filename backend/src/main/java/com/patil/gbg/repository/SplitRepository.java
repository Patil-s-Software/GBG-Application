package com.patil.gbg.repository;

import com.patil.gbg.entities.Split;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface SplitRepository extends JpaRepository<Split, Long> {

    // Calculates: (Total I lent) - (Total I borrowed)
    @Query("SELECT " +
            "COALESCE(SUM(CASE WHEN e.payer_id = :userId AND s.userId != :userId THEN s.amountOwed ELSE 0 END), 0) - " +
            "COALESCE(SUM(CASE WHEN s.userId = :userId AND e.payer_id != :userId THEN s.amountOwed ELSE 0 END), 0) " +
            "FROM Split s JOIN s.expense e " +
            "WHERE e.group_id = :groupId " +
            "AND s.isSettled = false")
    BigDecimal getUserNetBalanceInGroup(@Param("userId") Long userId, @Param("groupId") Long groupId);

    // SplitRepository.java
    @Query("SELECT s FROM Split s JOIN FETCH s.expense e WHERE e.group_id = :groupId AND s.isSettled = false")
    List<Split> findAllUnsettledForGroup(@Param("groupId") Long groupId);
}