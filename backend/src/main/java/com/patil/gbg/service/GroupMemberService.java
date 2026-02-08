package com.patil.gbg.service;

import com.patil.gbg.entities.Group;

import java.util.List;

public interface GroupMemberService {
    void addGroupAdmim(Group group, Long createdBy);
    public void deleteAllMemberInAGroup(Long groupId);

    List<String> addUsers(List<String> emails, Long groupId);

    void removeUserFromGroup(Long groupId, String email);
}
