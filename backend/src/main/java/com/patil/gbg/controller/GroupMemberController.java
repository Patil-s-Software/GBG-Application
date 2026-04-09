package com.patil.gbg.controller;

import com.patil.gbg.dto.ApiResponse;
import com.patil.gbg.dto.GroupActionResponse;
import com.patil.gbg.dto.GroupMembersDto;
import com.patil.gbg.service.GroupMemberService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;


@RestController
@RequestMapping("/groupmembers")
public class GroupMemberController {

    @Autowired
    private GroupMemberService groupMemberService;

    @PostMapping("/group/{groupId}/members")
    public ResponseEntity<ApiResponse> addUserInGroup(
            @PathVariable UUID groupId,
            @RequestBody Map<String, String> payload) { // Changed to String

        String email = payload.get("emails");
        GroupActionResponse result = groupMemberService.addUsers(email, groupId);

        // We wrap the result in your existing ApiResponse wrapper
        return new ResponseEntity<>(
                new ApiResponse(
                        String.format("%s %s Status : %s", result.getEmail(), result.getMessage(), result.getStatus()),
                        true
                ),
                HttpStatus.OK
        );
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
