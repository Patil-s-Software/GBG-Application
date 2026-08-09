package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.SplitRepository;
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
import java.util.*;
import java.util.stream.Collectors;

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

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private SplitRepository splitRepository;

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

        Group group = groupRepo.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("group", "GroupId", String.valueOf(groupId)));

        if (dto.getGroupName() != null) group.setName(dto.getGroupName());

        if (dto.getGroupDescription() != null) group.setDescription(dto.getGroupDescription());

        if (dto.getGroupCategory() != null)
            group.setGroupCategory(dto.getGroupCategory());

        return groupEntityToDto(groupRepo.save(group));
    }

    @Transactional
    public void deleteGroup(UUID groupId) {

        Group group =   groupRepo.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not exiest","Grop id", String.valueOf(groupId)));

        Long loggedInUserId = LoggedInUserProvider.getUserId();

        if (!group.getCreatedBy().equals(loggedInUserId)) {
            throw new AccessDeniedException("You are not allowed to modify this group");
        }

        groupRepo.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("Group not exiest", "Grop id", String.valueOf(groupId)));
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

            BigDecimal myBalance = splitRepository.getUserNetBalanceInGroup(loggedInUserId, group.getId());

            // If query returns null (no expenses yet), default to ZERO
            dto.setBalance(myBalance != null ? myBalance : BigDecimal.ZERO);

            dto.setMembers(groupMemberRepository.countMembersByGroupId(group.getId()));

            return dto;
        }).toList();
    }

    @Override
    public GroupDetailsResponse getGroupDetails(UUID id) {
        GroupDetailsResponse response = new GroupDetailsResponse();

        Long currentUserId = LoggedInUserProvider.getUserId();
        if (currentUserId == null || currentUserId <= 0) {
            throw new IllegalArgumentException("Invalid user ID");
        }
        if (!groupMemberRepository.existsByUserIdAndGroupId(currentUserId,id)) {
            throw new ResourceNotFoundException("User", "id", currentUserId);
        }

        // 1. Fetch Basic Group Info
        Group group = groupRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Group", "Id", String.valueOf(id)));

        response.setName(group.getName());
        response.setDescription(group.getDescription());
        response.setId(group.getId());
        response.setCategory(group.getGroupCategory());

        // Calculate balance dynamically based on splits

        BigDecimal myBalance = splitRepository.getUserNetBalanceInGroup(currentUserId, id);

        // If query returns null (no expenses yet), default to ZERO
        response.setUserTotalBalance(myBalance != null ? myBalance : BigDecimal.ZERO);

        // 2. Fetch Members
        Long adminId = group.getCreatedBy();
        List<UserDto> users = groupMemberRepository
                .findUserIdsByGroupId(id)
                .stream()
                .map((uId) -> {
                    User user = userRepository.getUserById(uId);
                    UserDto userDto = ConvertDto.userToUserdto(user);
                    if (user.getId().equals(adminId)) {
                        userDto.setAdmin(true);
                    }
                    return userDto;
                })
                .toList();

        response.setMembers(users);

        // 3. FETCH REAL EXPENSES (The Integration)
        // We call the method we created in the previous step
        List<ExpenseResponse> realExpenses = expenseService.getExpensesByGroup(id);
        response.setExpenses(realExpenses);

        // 4. Balances

        List<BalanceResponse> simplifiedBalances = calculateSimplifiedDebts(id);
        response.setBalances(simplifiedBalances);

        return response;
    }


    // Add this helper method inside GroupServiceImpl.java

    private List<BalanceResponse> calculateSimplifiedDebts(UUID groupId) {

        List<Split> splits = splitRepository.findAllUnsettledForGroup(groupId);

        // Step 1: Aggregate Borrower -> Payer
        Map<Long, Map<Long, BigDecimal>> debtMap = new HashMap<>();

        for (Split split : splits) {

//            Long payerId = split.getExpense().getPayer_id();
//            Long borrowerId = split.getUserId();
//            BigDecimal amount = split.getAmountOwed();

//            if (payerId.equals(borrowerId)) continue;
//
//            debtMap
//                    .computeIfAbsent(borrowerId, k -> new HashMap<>())
//                    .merge(payerId, amount, BigDecimal::add);
        }

        // Step 2: Pairwise Netting
        Set<String> processedPairs = new HashSet<>();
        List<BalanceResponse> result = new ArrayList<>();

        // Collect all user IDs for name lookup
        Set<Long> allUserIds = new HashSet<>();
        debtMap.forEach((b, map) -> {
            allUserIds.add(b);
            allUserIds.addAll(map.keySet());
        });

        Map<Long, String> userNames = userRepository.findAllById(allUserIds)
                .stream()
                .collect(Collectors.toMap(User::getId, User::getFull_name));

        for (Long userA : debtMap.keySet()) {

            for (Map.Entry<Long, BigDecimal> entry : debtMap.get(userA).entrySet()) {

                Long userB = entry.getKey();
                BigDecimal amountAB = entry.getValue();

                String pairKey = userA + "-" + userB;
                String reverseKey = userB + "-" + userA;

                if (processedPairs.contains(pairKey) ||
                        processedPairs.contains(reverseKey)) {
                    continue;
                }

                BigDecimal amountBA = BigDecimal.ZERO;

                if (debtMap.containsKey(userB)) {
                    amountBA = debtMap.get(userB)
                            .getOrDefault(userA, BigDecimal.ZERO);
                }

                int compare = amountAB.compareTo(amountBA);

                if (compare > 0) {
                    // A owes B
                    BalanceResponse response = new BalanceResponse();
                    response.setFrom(userNames.get(userA));
                    response.setTo(userNames.get(userB));
                    response.setAmount(amountAB.subtract(amountBA));
                    result.add(response);

                } else if (compare < 0) {
                    // B owes A
                    BalanceResponse response = new BalanceResponse();
                    response.setFrom(userNames.get(userB));
                    response.setTo(userNames.get(userA));
                    response.setAmount(amountBA.subtract(amountAB));
                    result.add(response);
                }

                processedPairs.add(pairKey);
                processedPairs.add(reverseKey);
            }
        }

        return result;
    }
}
