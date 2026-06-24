package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.*;
import com.patil.gbg.repository.GroupLedgerPostingRepository.GroupBalance;
import com.patil.gbg.repository.GroupLedgerPostingRepository.UserGroupBalance;
import com.patil.gbg.util.ConvertDto;
import com.patil.gbg.util.LoggedInUserProvider;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.patil.gbg.util.ConvertDto.groupEntityToDto;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GroupServiceImpl implements GroupService {

    @Autowired private GroupRepository groupRepo;
    @Autowired private GroupMemberService groupMemberService;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ExpenseService expenseService;
    @Autowired private GroupLedgerPostingRepository groupLedgerPostingRepository;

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

    public GroupDto updateGroupInfo(GroupDto dto, UUID groupId) {
        Group group = groupRepo.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("group", "GroupId", String.valueOf(groupId)));

        if (dto.getGroupName() != null) group.setName(dto.getGroupName());
        if (dto.getGroupDescription() != null) group.setDescription(dto.getGroupDescription());
        if (dto.getGroupCategory() != null) group.setGroupCategory(dto.getGroupCategory());

        return groupEntityToDto(groupRepo.save(group));
    }

    @Transactional
    public void deleteGroup(UUID groupId) {
        Group group = groupRepo.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not exist", "Group id", String.valueOf(groupId)));

        Long loggedInUserId = LoggedInUserProvider.getUserId();
        if (!group.getCreatedBy().equals(loggedInUserId)) {
            throw new AccessDeniedException("You are not allowed to modify this group");
        }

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
        if (groups == null || groups.isEmpty()) return List.of();

        // UPGRADE: Grab all group balances for this user in 1 fast SQL query
        Map<UUID, BigDecimal> userBalances = groupLedgerPostingRepository.findGroupBalancesByUserId(loggedInUserId)
                .stream()
                .collect(Collectors.toMap(
                        GroupBalance::getGroupId,
                        b -> b.getBalance() != null ? b.getBalance() : BigDecimal.ZERO
                ));

        return groups.stream().map(group -> {
            GroupResponseDto dto = new GroupResponseDto();
            dto.setId(group.getId());
            dto.setGroupName(group.getName());
            dto.setGroupCategory(group.getGroupCategory());
            dto.setBalance(userBalances.getOrDefault(group.getId(), BigDecimal.ZERO));
            dto.setMembers(groupMemberRepository.countMembersByGroupId(group.getId()));
            return dto;
        }).toList();
    }

    @Override
    public GroupDetailsResponse getGroupDetails(UUID id) {
        GroupDetailsResponse response = new GroupDetailsResponse();
        Long currentUserId = LoggedInUserProvider.getUserId();

        if (currentUserId == null || currentUserId <= 0) throw new IllegalArgumentException("Invalid user ID");
        if (!groupMemberRepository.existsByUserIdAndGroupId(currentUserId, id)) {
            throw new ResourceNotFoundException("User", "id", currentUserId);
        }

        Group group = groupRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Group", "Id", String.valueOf(id)));

        response.setName(group.getName());
        response.setDescription(group.getDescription());
        response.setId(group.getId());
        response.setCategory(group.getGroupCategory());

        // FIXED: Uses restored repository method
        BigDecimal myBalance = groupLedgerPostingRepository.sumAmountByUserIdAndGroupId(currentUserId, id);
        response.setUserTotalBalance(myBalance != null ? myBalance : BigDecimal.ZERO);

        Long adminId = group.getCreatedBy();
        List<UserDto> users = groupMemberRepository.findUserIdsByGroupId(id).stream()
                .map(uId -> {
                    // Note: Changed getUserById -> standard findById().orElseThrow() for JPA safety
                    User user = userRepository.findById(uId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(uId)));
                    UserDto userDto = ConvertDto.userToUserdto(user);
                    if (user.getId().equals(adminId)) userDto.setAdmin(true);
                    return userDto;
                }).toList();

        response.setMembers(users);
        response.setExpenses(expenseService.getExpensesByGroup(id));
        response.setBalances(calculateSimplifiedDebts(id));

        return response;
    }

    private List<BalanceResponse> calculateSimplifiedDebts(UUID groupId) {
        // FIXED: Properly catching the safe 'UserGroupBalance' projection interface
        List<UserGroupBalance> memberRows = groupLedgerPostingRepository.findAllUserBalancesInGroups(Collections.singletonList(groupId));
        if (memberRows.isEmpty()) return Collections.emptyList();

        List<MemberBalance> creditors = new ArrayList<>();
        List<MemberBalance> debtors = new ArrayList<>();
        Set<Long> activeUserIds = new HashSet<>();

        for (UserGroupBalance row : memberRows) {
            Long uId = row.getUserId();
            BigDecimal bal = row.getBalance() != null ? row.getBalance() : BigDecimal.ZERO;
            activeUserIds.add(uId);

            if (bal.compareTo(BigDecimal.ZERO) > 0) creditors.add(new MemberBalance(uId, bal));
            else if (bal.compareTo(BigDecimal.ZERO) < 0) debtors.add(new MemberBalance(uId, bal));
        }

        if (creditors.isEmpty() || debtors.isEmpty()) return Collections.emptyList();

        Map<Long, String> userNames = userRepository.findAllById(activeUserIds).stream()
                .collect(Collectors.toMap(User::getId, User::getFull_name));

        creditors.sort((a, b) -> b.balance.compareTo(a.balance));
        debtors.sort((a, b) -> a.balance.compareTo(b.balance));

        List<BalanceResponse> result = new ArrayList<>();
        int cIdx = 0, dIdx = 0;

        while (cIdx < creditors.size() && dIdx < debtors.size()) {
            MemberBalance c = creditors.get(cIdx);
            MemberBalance d = debtors.get(dIdx);

            BigDecimal debtAmount = d.balance.abs();
            BigDecimal transferAmount = c.balance.min(debtAmount);

            BalanceResponse response = new BalanceResponse();
            response.setFrom(userNames.getOrDefault(d.userId, "User ID " + d.userId));
            response.setTo(userNames.getOrDefault(c.userId, "User ID " + c.userId));
            response.setAmount(transferAmount.setScale(2, RoundingMode.HALF_UP));
            result.add(response);

            c.balance = c.balance.subtract(transferAmount);
            d.balance = d.balance.add(transferAmount);

            if (c.balance.compareTo(BigDecimal.ZERO) == 0) cIdx++;
            if (d.balance.compareTo(BigDecimal.ZERO) == 0) dIdx++;
        }

        return result;
    }

    private static class MemberBalance {
        final Long userId;
        BigDecimal balance;

        MemberBalance(Long userId, BigDecimal balance) {
            this.userId = userId;
            this.balance = balance;
        }
    }
}