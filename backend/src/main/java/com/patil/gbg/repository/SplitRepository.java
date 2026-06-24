package com.patil.gbg.repository;

import com.patil.gbg.entities.Split;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SplitRepository extends JpaRepository<Split, Long> {

    // 1. Used strictly for "View Expense Details" screen
    List<Split> findByExpenseId(Long expenseId);

    // 2. Used strictly if a user asks: "Show me every itemized split I was ever tagged in"
    List<Split> findByUserId(Long userId);

    /* ALL MATH QUERIES (getTotalIOwe, getUserNetBalanceInGroup, etc.)
       HAVE BEEN EVICTED. THEY LIVE IN GroupLedgerPostingRepository NOW.
    */
}