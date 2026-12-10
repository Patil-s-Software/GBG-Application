package com.patil.gbg.group.controller;

import com.patil.gbg.group.dto.GroupRequest;
import com.patil.gbg.group.dto.GroupResponse;
import com.patil.gbg.group.service.GroupService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    @PostMapping
    public ResponseEntity<?> createGroup(@RequestBody GroupRequest request) {
        try {
            log.info("Received request to create group with data: {}", request);
            GroupResponse response = groupService.createGroup(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<GroupResponse>> getMyGroups() {
        return ResponseEntity.ok(groupService.getMyGroups());
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<?> getGroupDetails(
            @PathVariable UUID groupId,
            @RequestParam(required = false, defaultValue = "1") Integer months) {

        return ResponseEntity.ok(groupService.getGroupById(groupId, months));
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<?> addMembers(@PathVariable UUID id, @RequestBody Map<String, String> email) {
        try {
            return ResponseEntity.ok(groupService.addMember(id, email.get("email")));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateGroup(@PathVariable UUID id, @RequestBody GroupRequest request) {
        try {
            return ResponseEntity.ok(groupService.updateGroup(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGroup(@PathVariable UUID id) {
        try {
            groupService.deleteGroup(id);
            return ResponseEntity.ok("Group deleted successfully.");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

}
