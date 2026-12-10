package com.patil.gbg.group.service;

import com.patil.gbg.enums.GroupCategory;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.group.dto.GroupRequest;
import com.patil.gbg.group.dto.GroupResponse;
import com.patil.gbg.group.entities.Group;
import com.patil.gbg.group.entities.GroupMember;
import com.patil.gbg.group.repository.GroupMemberRepository;
import com.patil.gbg.group.repository.GroupRepository;
import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.service.HistoryService;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;
    private final HistoryService historyService;
    private final ExpenseRepository expenseRepository;

    public GroupService(GroupRepository groupRepository, GroupMemberRepository groupMemberRepository,
                        UserRepository userRepository, HistoryService historyService, ExpenseRepository expenseRepository) {
        this.groupRepository = groupRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
        this.expenseRepository = expenseRepository;
    }

    // ========================================================================
    // 1. CREATE GROUP
    // ========================================================================
    @Transactional
    public GroupResponse createGroup(GroupRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Logged in user not found"));

        // 1. Create & Save the Group
        Group group = new Group();
        group.setName(request.getName());
        group.setDescription(request.getDescription());
        group.setGroupCategory(GroupCategory.valueOf(request.getGroupCategory()));
        group.setCreatedBy(currentUserId);
        Group savedGroup = groupRepository.save(group);

        List<GroupMember> savedMembers = new ArrayList<>();

        // 2. Add Creator as Admin
        GroupMember creatorMember = new GroupMember();
        creatorMember.setGroup(savedGroup);
        creatorMember.setUser(creator);
        creatorMember.setIsAdmin(true);
        savedMembers.add(groupMemberRepository.save(creatorMember));

        // 3. Add Invited Members (Non-Admins)
        if (request.getMemberEmails() != null) {
            for (String email : request.getMemberEmails()) {
                userRepository.findByEmail(email).ifPresent(user -> {
                    // Prevent creator from being added twice if they included their own email
                    if (!user.getId().equals(currentUserId)) {
                        GroupMember member = new GroupMember();
                        member.setGroup(savedGroup);
                        member.setUser(user);
                        member.setIsAdmin(false);
                        savedMembers.add(groupMemberRepository.save(member));
                    }
                });
            }
        }

        historyService.logAction(savedGroup.getId(), History.ReferenceType.GROUP, null, History.Action.CREATED, BigDecimal.ZERO);

        return GroupResponse.build(savedGroup, savedMembers, BigDecimal.valueOf(0));
    }

    // ========================================================================
    // 2. GET MY GROUPS
    // ========================================================================
    @Transactional(readOnly = true)
    public List<GroupResponse> getMyGroups() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        List<Group> groups = groupRepository.findAllByUserIdAndIsDeletedFalse(currentUserId);

        // Map each group to a response along with its members
        return groups.stream().map(group -> {
            List<GroupMember> members = groupMemberRepository.findByGroup(group);
            return GroupResponse.build(group, members, BigDecimal.ZERO);
        }).collect(Collectors.toList());
    }

    // ========================================================================
    // 3. GET SINGLE GROUP BY ID
    // ========================================================================
    // Ensure you have ExpenseRepository injected into this service!

    @Transactional(readOnly = true)
    public GroupResponse getGroupById(UUID groupId, Integer months) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId).orElseThrow();

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Security: Ensure user is in the group
        if (!groupMemberRepository.existsByUserAndGroup(currentUser, group)) {
            throw new RuntimeException("You do not have permission to view this group.");
        }

        // --- NEW: Calculate Total Spend based on timeframe ---
        BigDecimal totalSpent;
        if (months != null && months > 0) {
            LocalDateTime sinceDate = LocalDateTime.now().minusMonths(months);
            totalSpent = expenseRepository.getTotalSpentForGroupSince(groupId, sinceDate);
        } else {
            // If months is 0, fetch for all time
            totalSpent = expenseRepository.getTotalSpentForGroupAllTime(groupId);
        }

        // Handle null if there are no expenses yet
        if (totalSpent == null) {
            totalSpent = BigDecimal.ZERO;
        }

        List<GroupMember> members = groupMemberRepository.findByGroup(group);

        // --- UPDATED: Pass the calculated totalSpent to your response builder ---
        return GroupResponse.build(group, members, totalSpent);
    }

    // ========================================================================
// 4. ADD MEMBER TO EXISTING GROUP
// ========================================================================
    @Transactional
    public GroupResponse addMember(UUID groupId, String email) {

        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Security: Ensure current user is already a member of the group
        if (!groupMemberRepository.existsByUserAndGroup(currentUser, group)) {
            throw new RuntimeException("You do not have permission to modify this group.");
        }

        // Find user by email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Check if user is already a member
        if (groupMemberRepository.existsByUserAndGroup(user, group)) {
            throw new RuntimeException("User is already a member of this group.");
        }

        // Add new member
        GroupMember newMember = new GroupMember();
        newMember.setGroup(group);
        newMember.setUser(user);
        newMember.setIsAdmin(false);

        groupMemberRepository.save(newMember);

        // Log history
        historyService.logAction(
                group.getId(),
                History.ReferenceType.GROUP,
                null,
                History.Action.UPDATED,
                BigDecimal.ZERO
        );

        // Return updated group
        List<GroupMember> allMembers = groupMemberRepository.findByGroup(group);

        return GroupResponse.build(
                group,
                allMembers,
                BigDecimal.ZERO
        );
    }

    private boolean checkPermissionForGroupEditAndDelete(User currentUser, Group group) {
        // Security: Ensure current user is an admin of the group
        GroupMember currentMember = groupMemberRepository.findByUserAndGroup(currentUser, group)
                .orElseThrow(() -> new RuntimeException("You do not have permission to modify this group."));

        if (!currentMember.getIsAdmin()) {
            throw new RuntimeException("Only admins can update the group.");
        }

        return true;
    }

    @Transactional
    public GroupResponse updateGroup(UUID groupId, GroupRequest request) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Have permission checks to ensure only admins can update group details
        if (!checkPermissionForGroupEditAndDelete(currentUser, group)) {
            throw new RuntimeException("You do not have permission to update this group.");
        }
        // Update group details
        group.setName(request.getName());
        group.setDescription(request.getDescription());
        group.setGroupCategory(GroupCategory.valueOf(request.getGroupCategory()));
        Group updatedGroup = groupRepository.save(group);

        // Log history
        historyService.logAction(
                updatedGroup.getId(),
                History.ReferenceType.GROUP,
                null,
                History.Action.UPDATED,
                BigDecimal.ZERO
        );

        List<GroupMember> allMembers = groupMemberRepository.findByGroup(updatedGroup);

        return GroupResponse.build(
                updatedGroup,
                allMembers,
                BigDecimal.ZERO
        );
    }

    @Transactional
    public void deleteGroup(UUID groupId) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Security: Ensure current user is an admin of the group
        GroupMember currentMember = groupMemberRepository.findByUserAndGroup(currentUser, group)
                .orElseThrow(() -> new RuntimeException("You do not have permission to delete this group."));

        if (!currentMember.getIsAdmin()) {
            throw new RuntimeException("Only admins can delete the group.");
        }

        // Soft delete the group
        group.setDeleted(true);
        groupRepository.save(group);

        // Log history
        historyService.logAction(
                group.getId(),
                History.ReferenceType.GROUP,
                null,
                History.Action.DELETED,
                BigDecimal.ZERO
        );
    }
}
