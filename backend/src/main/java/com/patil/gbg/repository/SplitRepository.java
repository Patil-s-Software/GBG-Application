package com.patil.gbg.repository;

import com.patil.gbg.entities.Split;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface SplitRepository extends JpaRepository<Split, Long> {

    // 1. GLOBAL DEBTS LIST (Corrected)
    // Added Parentheses ( ... OR ... ) to ensure 'isSettled' applies to BOTH conditions
    @Query("SELECT s FROM Split s " +
            "JOIN FETCH s.expense e " +       // Use JOIN FETCH for performance (Avoids N+1)
            "WHERE (s.userId = :userId OR e.payer_id = :userId) " +
            "AND s.isSettled = false")
    List<Split> findAllSplitsInvolvingUser(@Param("userId") Long userId);

    // ---------------------------------------------------------

    // 2. TOTAL I OWE (Keep as is)
    @Query("SELECT COALESCE(SUM(s.amountOwed), 0) FROM Split s " +
            "WHERE s.userId = :userId AND s.isSettled = false " +
            "AND s.expense.payer_id != :userId")
    BigDecimal getTotalIOwe(@Param("userId") Long userId);

    // SplitRepository.java
    @Query("SELECT s FROM Split s JOIN FETCH s.expense e WHERE e.group_id = :groupId AND s.isSettled = false")
    List<Split> findAllUnsettledForGroup(@Param("groupId") UUID groupId);

    // 3. TOTAL OWED TO ME (Keep as is)
    @Query("SELECT COALESCE(SUM(s.amountOwed), 0) FROM Split s " +
            "JOIN s.expense e " +
            "WHERE e.payer_id = :userId AND s.isSettled = false " +
            "AND s.userId != :userId")
    BigDecimal getTotalOwedToMe(@Param("userId") Long userId);

    // 4. GROUP BALANCE (Keep as is)
    @Query("SELECT " +
            "COALESCE(SUM(CASE WHEN e.payer_id = :userId AND s.userId != :userId THEN s.amountOwed ELSE 0 END), 0) - " +
            "COALESCE(SUM(CASE WHEN s.userId = :userId AND e.payer_id != :userId THEN s.amountOwed ELSE 0 END), 0) " +
            "FROM Split s JOIN s.expense e " +
            "WHERE e.group_id = :groupId " +
            "AND s.isSettled = false")
    BigDecimal getUserNetBalanceInGroup(@Param("userId") Long userId, @Param("groupId") UUID groupId);

    // 5. SETTLEMENT LOGIC (Strict One-Way)
    @Query("SELECT s FROM Split s " +
            "JOIN s.expense e " +
            "WHERE s.userId = :payerId " +
            "AND e.payer_id = :payeeId " +
            "AND s.isSettled = false " +
            "ORDER BY s.id ASC")
    List<Split> findActiveSplitsBetweenUsers(@Param("payerId") Long payerId,
                                             @Param("payeeId") Long payeeId);
}