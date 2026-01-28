package com.patil.gbg.service;

import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.apache.coyote.BadRequestException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GroupMemberServiceImpl implements GroupMemberService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Override
    public void addGroupAdmim(Group group, Long createdBy) {
        GroupMember groupMember = new GroupMember();
        groupMember.setGroup(group);
        groupMember.setUser(userRepository.getUserById(createdBy));
        groupMember.setIsAdmin(true);

        groupMemberRepository.save(groupMember);

    }

    @Transactional
    public void deleteAllMemberInAGroup(Long groupId){
        groupMemberRepository.deleteAllByGroupId(groupId);
    }

    @Override
    public void addUsers(List<String> emails, Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group" ,"ID",groupId));

        Long loggedInUserId = LoggedInUserProvider.getUserId();

        boolean isAdmin = groupMemberRepository
                .existsByGroupIdAndUserIdAndIsAdminTrue(groupId, loggedInUserId);

        if (!isAdmin) {
            throw new AccessDeniedException("Only admin can add users to group");
        }

        List<User> users = userRepository.findByEmailIn(emails);

        if (users.size() != emails.size()) {
            throw new RuntimeException("Some users already in group");
        }

        List<Long> existingUserIds =
                groupMemberRepository.findUserIdsByGroupId(groupId);

        List<GroupMember> membersToSave = users.stream()
                .filter(user -> !existingUserIds.contains(user.getId()))
                .map(user -> {
                    GroupMember gm = new GroupMember();
                    gm.setGroup(group);
                    gm.setUser(user);
                    gm.setIsAdmin(false);
                    return gm;
                })
                .toList();

        if (membersToSave.isEmpty()) {
            throw new RuntimeException("All users are already members of this group");
        }

        groupMemberRepository.saveAll(membersToSave);
    }

    @Override
    public void removeUserFromGroup(Long groupId, String email) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Group", "id", groupId)
                );

        User user = (User) userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "email", email)
                );

        GroupMember member = groupMemberRepository
                .findByGroupAndUser(group, user)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "GroupMember",
                                "email",
                                email
                        )
                );

        if (member.getIsAdmin()) {
            throw new IllegalStateException("Admin cannot be removed");
        }

        groupMemberRepository.delete(member);
    }

}
