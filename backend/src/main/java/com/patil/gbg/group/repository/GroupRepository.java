package com.patil.gbg.group.repository;

import com.patil.gbg.group.entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GroupRepository extends JpaRepository<Group, UUID> {

    Optional<Group> findByIdAndIsDeletedFalse(UUID id);

    // Queries through the GroupMember entity to find the user's groups
    @Query("SELECT gm.group FROM GroupMember gm WHERE gm.user.id = :userId AND gm.group.isDeleted = false ORDER BY gm.group.createdAt DESC")
    List<Group> findAllByUserIdAndIsDeletedFalse(@Param("userId") Long userId);
}