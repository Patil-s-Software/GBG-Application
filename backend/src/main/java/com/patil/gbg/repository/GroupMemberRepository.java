package com.patil.gbg.repository;

import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long > {

    @Modifying
    @Query("DELETE FROM GroupMember gm WHERE gm.group.id = :groupId")
    void deleteAllByGroupId(@Param("groupId") UUID groupId);

    boolean existsByGroupIdAndUserIdAndIsAdminTrue(UUID groupId, Long loggedInUserId);

    @Query("""
    select gm.user.id
    from GroupMember gm
    where gm.group.id = :groupId
    """)
    List<Long> findUserIdsByGroupId(UUID groupId);

    Optional<GroupMember> findByGroupAndUser(Group group, User user);

    @Query("""
            select count(gm)
            from GroupMember gm
            where gm.group.id = :groupId
            """)
    Integer countMembersByGroupId(UUID groupId);

    // efficient check: counts how many of these users are actually in the group
    @Query("SELECT COUNT(gm) FROM GroupMember gm WHERE gm.group.id = :groupId AND gm.user.id IN :userIds")
    Long countMembersInGroup(@Param("groupId") UUID groupId, @Param("userIds") List<Long> userIds);

    boolean existsByUserIdAndGroupId(Long currentUserId, UUID id);

    boolean existsByGroupIdAndUserId(UUID groupId, Long id);
}
