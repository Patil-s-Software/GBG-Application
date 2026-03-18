package com.patil.gbg.service;

import com.patil.gbg.entities.Group;

import java.util.List;
import java.util.UUID;

public interface GroupMemberService {
    void addGroupAdmim(Group group, Long createdBy);
    void deleteAllMemberInAGroup(UUID groupId);

    String addUsers(List<String> emails, UUID groupId);

    void removeUserFromGroup(UUID groupId, String email);
}
