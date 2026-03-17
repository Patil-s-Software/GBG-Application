package com.patil.gbg.service;

import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.event.EmailEvent;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.EmailService;
import com.patil.gbg.util.LoggedInUserProvider;
import com.patil.gbg.util.NameExtractorUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class GroupMemberServiceImpl implements GroupMemberService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    private GroupRepository groupRepository;

    private final ApplicationEventPublisher eventPublisher;

    public GroupMemberServiceImpl(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Override
    public void addGroupAdmim(Group group, Long createdBy) {
        GroupMember groupMember = new GroupMember();
        groupMember.setGroup(group);
        groupMember.setUser(userRepository.getUserById(createdBy));
        groupMember.setIsAdmin(true);

        groupMemberRepository.save(groupMember);

    }

    @Transactional
    public void deleteAllMemberInAGroup(UUID groupId){
        groupMemberRepository.deleteAllByGroupId(groupId);
    }

    @Transactional
    @Override
    public String addUsers(List<String> emails, UUID groupId) {


        Group group = groupRepository.findById(groupId).orElseThrow(() -> new ResourceNotFoundException("Group", "id", String.valueOf(groupId)));


        Long loggedInUserId = LoggedInUserProvider.getUserId();
        boolean isAdmin = groupMemberRepository.existsByGroupIdAndUserIdAndIsAdminTrue(groupId, loggedInUserId);

        if (!isAdmin) {
            throw new AccessDeniedException("Only admin can add users to group");
        }


        List<User> existingUsers = userRepository.findByEmailIn(emails);


        List<String> existingEmails = existingUsers.stream().map(User::getEmail).toList();


        List<String> nonExistingEmails = emails.stream().filter(email -> !existingEmails.contains(email)).toList();

        User userDetail = userRepository.getUserById(loggedInUserId);

        if (!nonExistingEmails.isEmpty()) {

            for (String toEmail : nonExistingEmails) {

                InviteEmailRequest request = InviteEmailRequest.builder()
                        .to(toEmail)
                        .subject("You are invited to join group " + group.getName())
                        //TODO: Need to be dynamic for different approches like dev and prod
                        .fromName("GBG Team")
                        .websiteLink("http://gbg-react.s3-website-us-east-1.amazonaws.com/dashboard" + group.getId())
                        .invitedUserName(NameExtractorUtil.extractNameFromEmail(toEmail))
                        .inviterName(userDetail.getFull_name())
                        .message(userDetail.getFull_name() + " invited you to join the group " + group.getName())
                        .build();

                eventPublisher.publishEvent(new EmailEvent(this, request));
            }

            return "Invitation Email Sent!";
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

        return "User Add in group";
    }

    @Override
    public void removeUserFromGroup(UUID groupId, String email) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Group", "id", String.valueOf(groupId))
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
