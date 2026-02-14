package com.patil.gbg.repository;

import com.patil.gbg.entities.Split;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface SplitRepository extends JpaRepository<Split, Long> {

    // Calculates: (Total I lent) - (Total I borrowed)
    @Query("SELECT " +
            "COALESCE(SUM(CASE WHEN e.payer_id = :userId AND s.userId != :userId THEN s.amountOwed ELSE 0 END), 0) - " +
            "COALESCE(SUM(CASE WHEN s.userId = :userId AND e.payer_id != :userId THEN s.amountOwed ELSE 0 END), 0) " +
            "FROM Split s JOIN s.expense e " +
            "WHERE e.group_id = :groupId " +
            "AND s.isSettled = false")
    BigDecimal getUserNetBalanceInGroup(@Param("userId") Long userId, @Param("groupId") UUID groupId);

    // SplitRepository.java
    @Query("SELECT s FROM Split s JOIN FETCH s.expense e WHERE e.group_id = :groupId AND s.isSettled = false")
    List<Split> findAllUnsettledForGroup(@Param("groupId") UUID groupId);

    // 1. Calculate Total Amount I OWE to others (Global)
    @Query("SELECT COALESCE(SUM(s.amountOwed), 0) FROM Split s " +
            "WHERE s.userId = :userId AND s.isSettled = false " +
            "AND s.expense.payer_id != :userId") // Exclude self-splits
    BigDecimal getTotalIOwe(@Param("userId") Long userId);

    // 2. Calculate Total Amount Others Owe ME (Global)
    @Query("SELECT COALESCE(SUM(s.amountOwed), 0) FROM Split s " +
            "JOIN s.expense e " +
            "WHERE e.payer_id = :userId AND s.isSettled = false " +
            "AND s.userId != :userId") // Exclude self-splits
    BigDecimal getTotalOwedToMe(@Param("userId") Long userId);

    // SplitRepository.java
    @Query("SELECT s FROM Split s WHERE s.userId = :userId OR s.expense.payer_id = :userId AND s.isSettled = false")
    List<Split> findAllSplitsInvolvingUser(@Param("userId") Long userId);

    // Fetch active debts where user 'payerId' owes money to user 'payeeId'
    @Query("SELECT s FROM Split s WHERE s.userId = :payerId AND s.expense.payer_id = :payeeId AND s.isSettled = false ORDER BY s.id ASC")
    List<Split> findActiveSplitsBetweenUsers(@Param("payerId") Long payerId, @Param("payeeId") Long payeeId);

//    // 3. Existing Group Balance Query (Keep this)
//    @Query("SELECT " +
//            "COALESCE(SUM(CASE WHEN e.payer_id = :userId AND s.userId != :userId THEN s.amountOwed ELSE 0 END), 0) - " +
//            "COALESCE(SUM(CASE WHEN s.userId = :userId AND e.payer_id != :userId THEN s.amountOwed ELSE 0 END), 0) " +
//            "FROM Split s JOIN s.expense e " +
//            "WHERE e.group_id = :groupId AND s.isSettled = false")
//    BigDecimal getUserNetBalanceInGroup(@Param("userId") Long userId, @Param("groupId") Long groupId);
}