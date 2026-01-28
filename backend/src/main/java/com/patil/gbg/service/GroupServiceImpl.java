package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.Group;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.ConvertDto;
import com.patil.gbg.util.LoggedInUserProvider;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.patil.gbg.util.ConvertDto.groupEntityToDto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class GroupServiceImpl implements GroupService{

    @Autowired
    private GroupRepository groupRepo;

    @Autowired
    private GroupMemberService groupMemberService;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    UserRepository userRepository;

    public static GroupDto toDto(Group group) {

        GroupDto dto = new GroupDto();
        dto.setGroupName(group.getName());
        dto.setGroupDescription(group.getDescription());

        return dto;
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
        group.setGroupCategory(dto.getGroupCategory());
        group.setCreatedBy(LoggedInUserProvider.getUserId());

        return groupRepo.save(group);

    }

    public GroupDto updateGroupInfo(GroupDto dto, Long groupId) {

        Group group = groupRepo.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("group", "GroupId", groupId));

        if (dto.getGroupName() != null) group.setName(dto.getGroupName());

        if (dto.getGroupDescription() != null) group.setDescription(dto.getGroupDescription());

        if (dto.getGroupCategory() != null)
            group.setGroupCategory(dto.getGroupCategory());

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
            return List.of();
        }
        return groups.stream().map(group -> {
            GroupResponseDto dto = new GroupResponseDto();

            dto.setId(group.getId());
            dto.setGroupName(group.getName());
            dto.setGroupCategory(group.getGroupCategory()); // or from entity later
            dto.setBalance(BigDecimal.ZERO); // TODO
            dto.setMembers(groupMemberRepository.countMembersByGroupId(group.getId()));

            return dto;
        }).toList();
    }

    @Override
    public GroupDetailsResponse getGroupDetails(Long id) {
        GroupDetailsResponse response = new GroupDetailsResponse();

        Group group = groupRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Group", "Id", id));
        response.setName(group.getName());
        response.setDescription(group.getDescription());
        response.setId(group.getId());
        response.setCategory(group.getGroupCategory());
        response.setUserTotalBalance(BigDecimal.valueOf(1500));

        List<UserDto> users = groupMemberRepository
                .findUserIdsByGroupId(id)
                .stream()
                .map((uId) -> userRepository.getUserById(uId))
                .map(ConvertDto::userToUserdto)
                .toList();

        response.setMembers(users);

//        TODO
//        Create logic for get Expense response and Balance Response

        BalanceResponse balanceResponse = new BalanceResponse();
        balanceResponse.setTo("Bhushan");
        balanceResponse.setFrom("GOGO");
        balanceResponse.setAmount(BigDecimal.valueOf(1000));

        List<BalanceResponse> balanses = new ArrayList<>();
        balanses.add(balanceResponse);

        ExpenseResponse expenseResponse = new ExpenseResponse();
        expenseResponse.setAmount(BigDecimal.valueOf(1000));
        expenseResponse.setId(1L);
        expenseResponse.setCategory("Test");
        expenseResponse.setPayerName("Bhushan");

        List<ExpenseResponse> expenses = new ArrayList<>();
        expenses.add(expenseResponse);
        
        response.setBalances(balanses);
        response.setExpenses(expenses);

        return response;
    }

}
