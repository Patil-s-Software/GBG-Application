package com.patil.gbg.repository;

import com.patil.gbg.dashboard.projection.UserAmountMapping;
import com.patil.gbg.entities.Split;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface SplitRepository extends JpaRepository<Split, Long> {

    // 1. GLOBAL DEBTS LIST
    @Query("SELECT s FROM Split s " +
            "JOIN FETCH s.expense e " +
            "WHERE (s.forPaidUser.id = :userId OR e.payer.id = :userId) " +
            "AND e.isDeleted = false")
    List<Split> findAllSplitsInvolvingUser(@Param("userId") Long userId);

    // ---------------------------------------------------------

    // 2. TOTAL I OWE
    @Query("SELECT COALESCE(SUM(s.amount), 0) FROM Split s " +
            "WHERE s.forPaidUser.id = :userId AND s.expense.isDeleted = false " +
            "AND s.expense.payer.id != :userId")
    BigDecimal getTotalIOwe(@Param("userId") Long userId);

    // 2b. FIND UNSETTLED FOR GROUP
    @Query("SELECT s FROM Split s JOIN FETCH s.expense e WHERE e.groupId = :groupId AND e.isDeleted = false")
    List<Split> findAllUnsettledForGroup(@Param("groupId") UUID groupId);

    // 3. TOTAL OWED TO ME
    @Query("SELECT COALESCE(SUM(s.amount), 0) FROM Split s " +
            "JOIN s.expense e " +
            "WHERE e.payer.id = :userId AND e.isDeleted = false " +
            "AND s.forPaidUser.id != :userId")
    BigDecimal getTotalOwedToMe(@Param("userId") Long userId);

    // 4. GROUP BALANCE
    @Query("SELECT " +
            "COALESCE(SUM(CASE WHEN e.payer.id = :userId AND s.forPaidUser.id != :userId THEN s.amount ELSE 0 END), 0) - " +
            "COALESCE(SUM(CASE WHEN s.forPaidUser.id = :userId AND e.payer.id != :userId THEN s.amount ELSE 0 END), 0) " +
            "FROM Split s JOIN s.expense e " +
            "WHERE e.groupId = :groupId " +
            "AND e.isDeleted = false")
    BigDecimal getUserNetBalanceInGroup(@Param("userId") Long userId, @Param("groupId") UUID groupId);

    // 5. SETTLEMENT LOGIC (Strict One-Way)
    @Query("SELECT s FROM Split s " +
            "JOIN s.expense e " +
            "WHERE s.forPaidUser.id = :payerId " +
            "AND e.payer.id = :payeeId " +
            "AND e.isDeleted = false " +
            "ORDER BY s.id ASC")
    List<Split> findActiveSplitsBetweenUsers(@Param("payerId") Long payerId,
                                             @Param("payeeId") Long payeeId);


    // 1. What I owe others (I am the split user, someone else paid the expense)
    @Query("SELECT e.payer.id as userId, SUM(s.amount) as amount FROM Split s JOIN s.expense e " +
            "WHERE s.forPaidUser.id = :myId AND e.payer.id != :myId AND e.isDeleted = false " +
            "GROUP BY e.payer.id")
    List<UserAmountMapping> getSplitsIOweThem(@Param("myId") Long myId);

    // 2. What others owe me (I paid the expense, they are the split user)
    @Query("SELECT s.forPaidUser.id as userId, SUM(s.amount) as amount FROM Split s JOIN s.expense e " +
            "WHERE e.payer.id = :myId AND s.forPaidUser.id != :myId AND e.isDeleted = false " +
            "GROUP BY s.forPaidUser.id")
    List<UserAmountMapping> getSplitsTheyOweMe(@Param("myId") Long myId);
}