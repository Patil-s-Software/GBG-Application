package com.patil.gbg.service;

import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.GroupResponseDto;
import com.patil.gbg.entities.Group;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.patil.gbg.util.ConvertDto.groupEntityToDto;

import java.math.BigDecimal;
import java.util.List;

@Service
public class GroupServiceImpl implements GroupService {

    @Autowired
    private GroupRepository groupRepo;

    @Autowired
    private GroupMemberService groupMemberService;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    public static GroupDto toDto(Group group) {

        GroupDto dto = new GroupDto();
        dto.setGroupName(group.getName());
        dto.setGroupDescription(group.getDescription());
        dto.setCover_photo_url(group.getCover_photo_url());

        return dto;
    }

    public static Group toEntity(GroupDto dto, Long createdBy) {

        Group group = new Group();
        group.setName(dto.getGroupName());
        group.setDescription(dto.getGroupDescription());
        group.setCover_photo_url(dto.getCover_photo_url());
        group.setCreatedBy(createdBy);

        // id & created_at are auto handled by JPA
        return group;
    }

    public boolean checkSameGroupNameForLogedInUser(String groupName) {

        Long userID = LoggedInUserProvider.getUserId();
        if (userID == null) {
            throw new ResourceNotFoundException("user not logged in", "please login", 0);
        } else {
            return groupRepo.existsByCreatedByAndNameIgnoreCase(userID, groupName);
        }

    }

    public Group createGroup(@Valid GroupDto dto) {

        Group group = new Group();
        group.setName(dto.getGroupName());
        group.setDescription(dto.getGroupDescription());
        group.setCover_photo_url("Default.png");
        group.setCreatedBy(LoggedInUserProvider.getUserId());

        return groupRepo.save(group);

    }

    public GroupDto updateGroupInfo(GroupDto dto, Long groupId) {

        Group group = groupRepo.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("group", "GroupId", groupId));

        if (dto.getGroupName() != null) group.setName(dto.getGroupName());

        if (dto.getGroupDescription() != null) group.setDescription(dto.getGroupDescription());

        if (dto.getCover_photo_url() != null) group.setCover_photo_url(dto.getCover_photo_url());

        return groupEntityToDto(groupRepo.save(group));
    }

    @Transactional
    public void deleteGroup(Long groupId) {

        Group group =   groupRepo.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not exiest","Grop id", groupId));

        Long loggedInUserId = LoggedInUserProvider.getUserId();

        if (!group.getCreatedBy().equals(loggedInUserId)) {
            throw new AccessDeniedException("You are not allowed to modify this group");
        }

        groupRepo.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("Group not exiest", "Grop id", groupId));
        groupMemberService.deleteAllMemberInAGroup(groupId);
        groupRepo.deleteById(groupId);
    }

    @Override
    public List<GroupResponseDto> getAllGroupsOfLoginUser() {
        Long loggedInUserId = LoggedInUserProvider.getUserId();
        if (loggedInUserId == null || loggedInUserId <= 0) {
            throw new ResourceNotFoundException("User", "login", loggedInUserId);
        }
        List<Group> groups = groupRepo.findGroupsByUserId(loggedInUserId);
        if (groups == null || groups.isEmpty()) {
            throw new ResourceNotFoundException("Group", "userId", loggedInUserId);
        }
        return groups.stream().map(group -> {
            GroupResponseDto dto = new GroupResponseDto();

            dto.setId(group.getId());
            dto.setGroupName(group.getName());
            dto.setGroupCategory("default"); // or from entity later
            dto.setBalance(BigDecimal.ZERO); // static value
            dto.setMembers(groupMemberRepository.countMembersByGroupId(group.getId()).intValue());

            return dto;
        }).toList();
    }

}
