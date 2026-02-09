package com.patil.gbg.repository;

import com.patil.gbg.entities.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    // Efficiently fetch expenses for a group
    // "JOIN FETCH e.splits" ensures we get splits in the same query
    @Query("SELECT e FROM Expense e LEFT JOIN FETCH e.splits s WHERE e.group_id = :groupId ORDER BY e.created_at DESC")
    List<Expense> findByGroupId(@Param("groupId") Long groupId);
}
