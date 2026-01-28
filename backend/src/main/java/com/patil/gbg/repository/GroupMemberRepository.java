package com.patil.gbg.repository;

import com.patil.gbg.entities.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {
    void deleteByGroupId(Long groupId);

    @Query("""
            select count(gm)
            from GroupMember gm
            where gm.group.id = :groupId
            """)
    Integer countMembersByGroupId(Long groupId);
}
