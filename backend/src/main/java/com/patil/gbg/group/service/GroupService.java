package com.patil.gbg.group.service;

import com.patil.gbg.enums.GroupCategory;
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

    public GroupService(GroupRepository groupRepository, GroupMemberRepository groupMemberRepository,
                        UserRepository userRepository, HistoryService historyService) {
        this.groupRepository = groupRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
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

        return GroupResponse.build(savedGroup, savedMembers);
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
            return GroupResponse.build(group, members);
        }).collect(Collectors.toList());
    }

    // ========================================================================
    // 3. GET SINGLE GROUP BY ID
    // ========================================================================
    @Transactional(readOnly = true)
    public GroupResponse getGroupById(UUID groupId) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId).orElseThrow();

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Security: Ensure user is in the group
        if (!groupMemberRepository.existsByUserAndGroup(currentUser, group)) {
            throw new RuntimeException("You do not have permission to view this group.");
        }

        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        return GroupResponse.build(group, members);
    }

    // ========================================================================
    // 4. ADD MEMBERS TO EXISTING GROUP
    // ========================================================================
    @Transactional
    public GroupResponse addMembers(UUID groupId, List<String> emails) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        User currentUser = userRepository.findById(currentUserId).orElseThrow();

        Group group = groupRepository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Security: Ensure user is in the group
        if (!groupMemberRepository.existsByUserAndGroup(currentUser, group)) {
            throw new RuntimeException("You do not have permission to modify this group.");
        }

        boolean newlyAdded = false;

        for (String email : emails) {
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                // Check if they are already a member via the DB constraint logic
                if (!groupMemberRepository.existsByUserAndGroup(user, group)) {
                    GroupMember newMember = new GroupMember();
                    newMember.setGroup(group);
                    newMember.setUser(user);
                    newMember.setIsAdmin(false);
                    groupMemberRepository.save(newMember);
                    newlyAdded = true;
                }
            }
        }

        if (newlyAdded) {
            historyService.logAction(group.getId(), History.ReferenceType.GROUP, null, History.Action.UPDATED, BigDecimal.ZERO);
        }

        // Return updated group
        List<GroupMember> allMembers = groupMemberRepository.findByGroup(group);
        return GroupResponse.build(group, allMembers);
    }
}
