package com.patil.gbg.service;

import com.patil.gbg.entities.Group;

public interface GroupMemberService{
    void addGroupAdmim(Group group, Long createdBy);
    public void deleteAllMemberInAGroup(Long groupId);
}
