package com.patil.gbg.repository;

import com.patil.gbg.entities.GroupLedgerPosting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Repository
public interface GroupLedgerPostingRepository extends JpaRepository<GroupLedgerPosting, Long> {

    interface GroupBalance {
        UUID getGroupId();
        BigDecimal getBalance();
    }

    interface UserGroupBalance {
        UUID getGroupId();
        Long getUserId();
        BigDecimal getBalance();
    }

    // 1. Get user's net balance inside every group they belong to in one query
    @Query("SELECT glp.group.id AS groupId, SUM(glp.amount) AS balance " +
            "FROM GroupLedgerPosting glp " +
            "WHERE glp.user.id = :userId " +
            "GROUP BY glp.group.id")
    List<GroupBalance> findGroupBalancesByUserId(@Param("userId") Long userId);

    // 2. Get net balances of ALL members across specified groups
    @Query("SELECT glp.group.id AS groupId, glp.user.id AS userId, SUM(glp.amount) AS balance " +
            "FROM GroupLedgerPosting glp " +
            "WHERE glp.group.id IN :groupIds " +
            "GROUP BY glp.group.id, glp.user.id " +
            "HAVING SUM(glp.amount) <> 0")
    List<UserGroupBalance> findAllUserBalancesInGroups(@Param("groupIds") List<UUID> groupIds);

    // 3. RESTORED: Get a user's net balance inside ONE specific group
    @Query("SELECT SUM(glp.amount) FROM GroupLedgerPosting glp WHERE glp.user.id = :userId AND glp.group.id = :groupId")
    BigDecimal sumAmountByUserIdAndGroupId(@Param("userId") Long userId, @Param("groupId") UUID groupId);
}