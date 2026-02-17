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
        List<UserDto> users = groupMemberRepository
                .findUserIdsByGroupId(id)
                .stream()
                .map((uId) -> userRepository.getUserById(uId)) // Ensure this method exists or use findById
                .map(ConvertDto::userToUserdto)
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
        // 1. Fetch all raw debts
        List<Split> splits = splitRepository.findAllUnsettledForGroup(groupId);

        // 2. Calculate Net Balance for each user
        // (Positive = Owed money, Negative = Owes money)
        Map<Long, BigDecimal> netBalances = new HashMap<>();

        for (Split split : splits) {
            Long payerId = split.getExpense().getPayer_id();
            Long borrowerId = split.getUserId();
            BigDecimal amount = split.getAmountOwed();

            // Payer gets +Amount
            netBalances.merge(payerId, amount, BigDecimal::add);
            // Borrower gets -Amount
            netBalances.merge(borrowerId, amount.negate(), BigDecimal::add);
        }

        // 3. Separate into Debtors (Negative) and Creditors (Positive)
        // We filter out ZERO balances because they are already settled
        List<Long> debtors = new ArrayList<>();
        List<Long> creditors = new ArrayList<>();

        for (Map.Entry<Long, BigDecimal> entry : netBalances.entrySet()) {
            if (entry.getValue().compareTo(BigDecimal.ZERO) < 0) {
                debtors.add(entry.getKey());
            } else if (entry.getValue().compareTo(BigDecimal.ZERO) > 0) {
                creditors.add(entry.getKey());
            }
        }

        // 4. Match them up (Greedy Approach)
        List<BalanceResponse> simplifiedDebts = new ArrayList<>();

        // Need a way to map IDs to Names for the response
        // Fetch all relevant users in one query for performance
        Set<Long> allUserIds = new HashSet<>();
        allUserIds.addAll(debtors);
        allUserIds.addAll(creditors);
        Map<Long, String> userNames = userRepository.findAllById(allUserIds)
                .stream().collect(Collectors.toMap(User::getId, User::getFull_name));

        int i = 0; // Iterator for debtors
        int j = 0; // Iterator for creditors

        while (i < debtors.size() && j < creditors.size()) {
            Long debtorId = debtors.get(i);
            Long creditorId = creditors.get(j);

            BigDecimal debtAmount = netBalances.get(debtorId).abs();
            BigDecimal creditAmount = netBalances.get(creditorId);

            BigDecimal settledAmount = debtAmount.min(creditAmount);

            // Record the transaction
            BalanceResponse response = new BalanceResponse();
            response.setFrom(userNames.get(debtorId));
            response.setTo(userNames.get(creditorId));
            response.setAmount(settledAmount);
            simplifiedDebts.add(response);

            // Adjust remaining balances
            netBalances.put(debtorId, netBalances.get(debtorId).add(settledAmount));
            netBalances.put(creditorId, netBalances.get(creditorId).subtract(settledAmount));

            // Move pointers if fully settled
            // Using compareTo with a small epsilon is safer for BigDecimal,
            // but checking against ZERO is usually fine for currency if scale is consistent.
            if (netBalances.get(debtorId).compareTo(BigDecimal.ZERO) == 0) {
                i++;
            }
            if (netBalances.get(creditorId).compareTo(BigDecimal.ZERO) == 0) {
                j++;
            }
        }

        return simplifiedDebts;
    }

}
