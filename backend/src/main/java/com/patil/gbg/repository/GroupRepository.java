package com.patil.gbg.repository;

import com.patil.gbg.entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    boolean existsByCreatedByAndNameIgnoreCase(Long createdBy, String groupName);

    @Query("""
                select gm.group 
                from GroupMember gm 
                where gm.user.id = :userId
            """)
    List<Group> findGroupsByUserId(Long userId);

    Optional<Group> findById(UUID id);

    void deleteById(UUID groupId);
}
