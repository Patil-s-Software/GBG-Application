package com.patil.gbg.history.repository;

import com.patil.gbg.history.entities.History;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface HistoryRepository extends JpaRepository<History, Long> {

    @Query("SELECT h FROM History h " +
            "WHERE h.isDeleted = false " +
            "AND (:groupId IS NULL OR h.groupId = :groupId) " +
            "AND (:type IS NULL OR h.type = :type) " +
            "AND (:action IS NULL OR h.action = :action) " +
            "AND (:startDate IS NULL OR h.time >= :startDate) " +
            "AND (:endDate IS NULL OR h.time <= :endDate)")
    Page<History> findFilteredHistory(
            @Param("groupId") UUID groupId,
            @Param("type") History.ReferenceType type,
            @Param("action") History.Action action,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable
    );

    @Query("SELECT h FROM History h WHERE h.groupId IN " +
            "(SELECT gm.group.id FROM GroupMember gm WHERE gm.user.id = :userId) " +
            "ORDER BY h.time DESC")
    List<History> findRecentActivityForUser(@Param("userId") Long userId, Pageable pageable);
}
