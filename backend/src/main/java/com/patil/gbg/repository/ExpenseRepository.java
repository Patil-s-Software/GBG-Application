package com.patil.gbg.repository;

import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Settlement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    // Efficiently fetch expenses for a group
    // "JOIN FETCH e.splits" ensures we get splits in the same query
    @Query("SELECT e FROM Expense e LEFT JOIN FETCH e.splits s WHERE e.group_id = :groupId ORDER BY e.created_at DESC")
    List<Expense> findByGroupId(@Param("groupId") UUID groupId);

    // Fetch top 5 recent expenses from groups where the user is a member
    @Query("SELECT e FROM Expense e " +
            "JOIN GroupMember gm ON e.group_id = gm.group.id " +
            "WHERE gm.user.id = :userId " +
            "ORDER BY e.created_at DESC LIMIT 5")
    List<Expense> findRecentActivityForUser(@Param("userId") Long userId);
}
