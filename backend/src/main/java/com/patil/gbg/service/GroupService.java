package com.patil.gbg.service;

import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.GroupResponseDto;
import com.patil.gbg.entities.Group;
import jakarta.validation.Valid;

import java.util.List;

public interface GroupService {
    boolean checkSameGroupNameForLogedInUser(String trim);

    Group createGroup(@Valid GroupDto dto);

    GroupDto updateGroupInfo(@Valid GroupDto dto, Long groupId);

    void deleteGroup(Long groupId);

    List<GroupResponseDto> getAllGroupsOfLoginUser();
}
