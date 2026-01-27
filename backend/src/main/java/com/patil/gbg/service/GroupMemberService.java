package com.patil.gbg.service;

import com.patil.gbg.entities.Group;

import java.util.List;

public interface GroupMemberService {
    void addGroupAdmim(Group group, Long createdBy);

    void deleteAllMemberInAGroup(Long groupId);

}
