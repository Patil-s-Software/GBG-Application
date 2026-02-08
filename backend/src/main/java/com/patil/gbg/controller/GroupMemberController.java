package com.patil.gbg.controller;

import com.patil.gbg.dto.ApiResponse;
import com.patil.gbg.dto.GroupMembersDto;
import com.patil.gbg.service.GroupMemberService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/groupmembers")
public class GroupMemberController {

    @Autowired
    private GroupMemberService groupMemberService;

    @PostMapping("/group/{groupId}/members")
    public ResponseEntity<List<String>> addUserInGroup(@PathVariable Long groupId, @RequestBody Map<String, List<String>> payload){
        System.out.println(payload.get("emails"));
        List<String> result = groupMemberService.addUsers(payload.get("emails"),groupId);
        return new ResponseEntity<>(result, HttpStatus.CREATED);
    }


    //IN future we will active this feature
//    @DeleteMapping("/group/{groupId}/member/{email}")
//    public ResponseEntity<ApiResponse> deleteGroupMember(
//            @PathVariable Long groupId,
//            @PathVariable String email) {
//
//        groupMemberService.removeUserFromGroup(groupId, email);
//
//        return new ResponseEntity<>(
//                new ApiResponse("User removed from group", true), HttpStatus.CREATED);
//    }


}
