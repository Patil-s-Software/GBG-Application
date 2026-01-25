package com.patil.gbg.repository;

import com.patil.gbg.entities.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long > {
   public void deleteByGroupId(Long groupId);
}
