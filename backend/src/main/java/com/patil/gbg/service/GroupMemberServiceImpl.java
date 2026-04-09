package com.patil.gbg.service;

import com.patil.gbg.dto.GroupActionResponse;
import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.event.EmailEvent;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.GroupRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import com.patil.gbg.email.util.NameExtractorUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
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
    public GroupActionResponse addUsers(String email, UUID groupId) {
        // 1. Fetch Group
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", "id", String.valueOf(groupId)));

        // 2. Check Permissions
        Long loggedInUserId = LoggedInUserProvider.getUserId();
        boolean isAdmin = groupMemberRepository.existsByGroupIdAndUserIdAndIsAdminTrue(groupId, loggedInUserId);

        if (!isAdmin) {
            throw new AccessDeniedException("Only admin can add users to group");
        }
        // 3. Check if User exists in the system
        Optional<User> userOptional = userRepository.findByEmail(email);
        // 4. Case: User exists, check if already in group
        User existingUser = null;
        if (userOptional.isPresent()) {
            existingUser = userOptional.get();
            boolean alreadyMember = groupMemberRepository.existsByGroupIdAndUserId(groupId, existingUser.getId());
            if (alreadyMember) {
                return new GroupActionResponse(email, "ALREADY_MEMBER", " is Already in this group.");
            }
        }

        if (userOptional.isEmpty()) {
            // CASE: User not registered -> Send Invite
            User inviter = userRepository.getUserById(loggedInUserId);

            InviteEmailRequest request = InviteEmailRequest.builder()
                    .to(email)
                    .subject("Join our group: " + group.getName())
                    .fromName("GBG Team")
                    .websiteLink("http://gbg-react.s3-website-us-east-1.amazonaws.com/dashboard/" + group.getId())
                    .invitedUserName(NameExtractorUtil.extractNameFromEmail(email))
                    .inviterName(inviter.getFull_name())
                    .message(inviter.getFull_name() + " invited you to " + group.getName())
                    .build();

            eventPublisher.publishEvent(new EmailEvent(this, request));

            return new GroupActionResponse(email, "INVITED", " is not registered. Invitation Mail Send!");
        }


        // 5. Case: User exists and not in group -> Add them
        GroupMember member = new GroupMember();
        member.setGroup(group);
        member.setUser(existingUser);
        member.setIsAdmin(false);
        groupMemberRepository.save(member);

        return new GroupActionResponse(email, "ADDED", " added to the group successfully.");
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
