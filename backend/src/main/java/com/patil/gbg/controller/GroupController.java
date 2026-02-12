package com.patil.gbg.controller;

import com.patil.gbg.dto.ApiResponse;
import com.patil.gbg.dto.GroupDetailsResponse;
import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.GroupResponseDto;
import com.patil.gbg.entities.Group;
import com.patil.gbg.exceptions.DuplicateResourceException;
import com.patil.gbg.service.GroupMemberService;
import com.patil.gbg.service.GroupService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/group")
public class GroupController {

    @Autowired
    private GroupService groupService;

    @Autowired
    private GroupMemberService groupMemberService;

    @PostMapping
    public ResponseEntity<Group> createGroup(@Valid @RequestBody GroupDto dto) {

            if (groupService.checkSameGroupNameForLogedInUser(dto.getGroupName().trim())) {
                throw new DuplicateResourceException("Group", dto.getGroupName());
            }

        Group newGroup = groupService.createGroup(dto);
        groupMemberService.addGroupAdmim(newGroup, newGroup.getCreatedBy());
        return new ResponseEntity<>(newGroup, HttpStatus.CREATED);
    }

//    @PutMapping("/update/{groupId}")
//    public ResponseEntity<GroupDto> updateGroupInfo(@RequestBody GroupDto dto, @PathVariable Long groupId){
//        try {
//            if (groupId == null){
//                throw new ResourceNotFoundException("group","Group id", groupId);
//            }
//            GroupDto updateGroupDto = groupService.updateGroupInfo(dto , groupId);
//            return new ResponseEntity<>(updateGroupDto, HttpStatus.CREATED);
//        } catch (Exception e) {
//            throw new RuntimeException(e);
//        }
//    }

    @PutMapping("/update/{groupId}")
    public ResponseEntity<GroupDto> updateGroupInfo(@Valid @RequestBody GroupDto dto, @PathVariable UUID groupId) {

        GroupDto updatedGroup = groupService.updateGroupInfo(dto, groupId);
        return ResponseEntity.ok(updatedGroup); // 200 OK
    }

    @DeleteMapping("/delete/{groupId}")
    public ResponseEntity<ApiResponse> deleteGroup(@PathVariable UUID groupId) {
        groupService.deleteGroup(groupId);
        return new ResponseEntity<ApiResponse>(new ApiResponse("Group Deleted !", true), HttpStatus.OK);
    }

    @GetMapping()
    public List<GroupResponseDto> getAllGroups() {
        return groupService.getAllGroupsOfLoginUser();
    }

    @GetMapping("/{id}")
    public ResponseEntity<GroupDetailsResponse> getGroupDetails(@PathVariable UUID id){
        return new ResponseEntity<>(groupService.getGroupDetails(id), HttpStatus.OK);
    }

}
