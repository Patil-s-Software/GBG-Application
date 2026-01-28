package com.patil.gbg.service;

import com.patil.gbg.entities.Group;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

import java.util.List;

public interface GroupMemberService {
    void addGroupAdmim(Group group, Long createdBy);
    public void deleteAllMemberInAGroup(Long groupId);

    void addUsers(@NotEmpty(message = "Please add at least one user") List<String> emails, @NotNull Long groupId);

    void removeUserFromGroup(Long groupId, String email);
}
