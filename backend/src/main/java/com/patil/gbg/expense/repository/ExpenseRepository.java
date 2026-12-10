package com.patil.gbg.expense.repository;

import com.patil.gbg.dashboard.projection.GroupActivityMapping;
import com.patil.gbg.expense.entities.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Efficiently fetch expenses for a group
    // FIXED: e.group_id -> e.groupId | e.created_at -> e.createdAt
    // ADDED: e.isDeleted = false
    @Query("SELECT e FROM Expense e LEFT JOIN FETCH e.splits s " +
            "WHERE e.groupId = :groupId AND e.isDeleted = false " +
            "ORDER BY e.createdAt DESC")
    List<Expense> findByGroupId(@Param("groupId") UUID groupId);

    // Fetch top 5 recent expenses from groups where the user is a member
    // FIXED: e.group_id -> e.groupId | e.created_at -> e.createdAt
    // ADDED: e.isDeleted = false
    @Query("SELECT e FROM Expense e " +
            "JOIN GroupMember gm ON e.groupId = gm.group.id " +
            "WHERE gm.user.id = :userId AND e.isDeleted = false " +
            "ORDER BY e.createdAt DESC LIMIT 5")
    List<Expense> findRecentActivityForUser(@Param("userId") Long userId);

    // Fetch a single expense, ensuring it isn't soft-deleted
    Optional<Expense> findByIdAndIsDeletedFalse(Long id);


    // Group Activity tracking (Counts expenses and sums amounts grouped by Group)
    // Only includes groups where the user is active (payer, creator, or in splits)
    @Query("SELECT e.groupId as groupId, " +
            "g.name as groupName, " +
            "g.groupCategory as category, " + // FIXED: matches your entity field name
            "0L as memberCount, " +           // SAFE FALLBACK: Group entity has no member mapping
            "COUNT(e) as expenseCount, " +
            "SUM(e.amount) as totalSpent " +
            "FROM Expense e JOIN Group g ON e.groupId = g.id " +
            "WHERE g.isDeleted = false " +
            "AND e.groupId IS NOT NULL AND e.time >= :sinceDate AND e.isDeleted = false " +
            "AND (e.payer.id = :userId OR e.creator.id = :userId OR EXISTS (SELECT 1 FROM Split s WHERE s.expense = e AND s.forPaidUser.id = :userId)) " +
            "GROUP BY e.groupId, g.name, g.groupCategory") // Must group by the selected fields
    List<GroupActivityMapping> getGroupActivityForUserSince(@Param("userId") Long userId, @Param("sinceDate") java.time.LocalDateTime sinceDate);

    Page<Expense> findByGroupIdAndIsDeletedFalseOrderByTimeDesc(UUID groupId, Pageable pageable);

    // Existing 30-day query
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.groupId = :groupId AND e.time >= :sinceDate AND e.isDeleted = false")
    BigDecimal getTotalSpentForGroupSince(@Param("groupId") UUID groupId, @Param("sinceDate") java.time.LocalDateTime sinceDate);

    // NEW: All-time query
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.groupId = :groupId AND e.isDeleted = false")
    BigDecimal getTotalSpentForGroupAllTime(@Param("groupId") UUID groupId);

    // For Reports
    @Query("SELECT DISTINCT e FROM Expense e LEFT JOIN e.splits s " +
            "WHERE (s.forPaidUser.id = :userId OR e.payer.id = :userId) " +
            "AND e.time >= :startDate " +
            "AND e.isDeleted = false " +
            "ORDER BY e.time ASC")
    List<Expense> findUserExpensesSince(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);}
