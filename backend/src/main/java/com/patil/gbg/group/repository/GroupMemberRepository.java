package com.patil.gbg.group.repository;

import com.patil.gbg.user.entities.User;
import com.patil.gbg.group.entities.Group;
import com.patil.gbg.group.entities.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {

    // Fetch all members for a specific group
    List<GroupMember> findByGroup(Group group);

    // Check if a specific user is in a group
    boolean existsByUserAndGroup(User user, Group group);
}