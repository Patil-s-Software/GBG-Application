package com.patil.gbg.service;

import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.GroupMember;
import com.patil.gbg.repository.GroupMemberRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.ConvertDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroupMemberServiceImpl implements GroupMemberService {
    @Autowired
    private UserServiceImpl userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;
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
        groupMemberRepository.deleteByGroupId(groupId);
    }
}
