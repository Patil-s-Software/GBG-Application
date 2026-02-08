package com.patil.gbg.service;

import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.ConvertDto;
import com.patil.gbg.util.LoggedInUserProvider;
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

    @Transactional
    @Override
    public List<String> addUsers(List<String> emails, Long groupId) {


        Group group = groupRepository.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("Group", "id", groupId));


        Long loggedInUserId = LoggedInUserProvider.getUserId();
        boolean isAdmin = groupMemberRepository.existsByGroupIdAndUserIdAndIsAdminTrue(groupId, loggedInUserId);

        if (!isAdmin) {
            throw new AccessDeniedException("Only admin can add users to group");
        }


        List<User> existingUsers = userRepository.findByEmailIn(emails);


        List<String> existingEmails = existingUsers.stream().map(User::getEmail).toList();


        List<String> nonExistingEmails = emails.stream().filter(email -> !existingEmails.contains(email)).toList();


        if (!nonExistingEmails.isEmpty()) {
            // sendInviteEmail(nonExistingEmails, group);  // 📩 TODO: implement later
        }


        List<Long> existingMemberIds = groupMemberRepository.findUserIdsByGroupId(groupId);


        List<GroupMember> membersToSave = existingUsers.stream().filter(user -> !existingMemberIds.contains(user.getId())).map(user -> {
            GroupMember member = new GroupMember();
            member.setGroup(group);
            member.setUser(user);
            member.setIsAdmin(false);
            return member;
        }).toList();

        if (membersToSave.isEmpty()) {
            throw new RuntimeException("All valid users are already members of this group");
        }


        groupMemberRepository.saveAll(membersToSave);
        return existingUsers.stream().map(User::getEmail).toList();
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
