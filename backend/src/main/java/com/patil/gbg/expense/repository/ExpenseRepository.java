package com.patil.gbg.expense.repository;

import com.patil.gbg.entities.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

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
}