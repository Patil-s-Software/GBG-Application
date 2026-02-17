package com.patil.gbg.service;

import com.patil.gbg.dto.GroupDetailsResponse;
import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.GroupResponseDto;
import com.patil.gbg.entities.Group;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

public interface GroupService {
    boolean checkSameGroupNameForLogedInUser(String trim);

    Group createGroup(GroupDto dto);

    GroupDto updateGroupInfo( GroupDto dto, UUID groupId);

    void deleteGroup(UUID groupId);

    List<GroupResponseDto> getAllGroupsOfLoginUser();

    GroupDetailsResponse getGroupDetails(UUID id);
}
