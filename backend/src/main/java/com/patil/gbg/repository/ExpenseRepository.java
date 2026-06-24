package com.patil.gbg.repository;

import com.patil.gbg.entities.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    @Query("SELECT e FROM Expense e LEFT JOIN FETCH e.splits s WHERE e.group_id = :groupId ORDER BY e.created_at DESC")
    List<Expense> findByGroupId(@Param("groupId") UUID groupId);

    // FIXED: Pushed the 'LIMIT 5' into a Spring Pageable request
    @Query("SELECT e FROM Expense e JOIN GroupMember gm ON e.group_id = gm.group.id WHERE gm.user.id = :userId ORDER BY e.created_at DESC")
    List<Expense> findRecentActivityForUser(@Param("userId") Long userId, Pageable pageable);
}