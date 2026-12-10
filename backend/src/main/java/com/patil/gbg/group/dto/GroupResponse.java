package com.patil.gbg.group.dto;

import com.patil.gbg.group.entities.Group;
import com.patil.gbg.group.entities.GroupMember;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
@Builder
public class GroupResponse {
    private UUID id;
    private String name;
    private String description;
    private String groupCategory;
    private Date createdAt;
    private List<MemberDto> members;

    // The field we will use for the dynamic UI spend box
    private BigDecimal totalSpentTimeframe;

    @Data
    @Builder
    public static class MemberDto {
        private Long userId;
        private String name;
        private String email;
        private Boolean isAdmin;
        private Date joinedAt;
    }

    // Maps the Group, its members, and the calculated spend into a single clean DTO
    public static GroupResponse build(Group group, List<GroupMember> groupMembers, BigDecimal totalSpent) {
        if (group == null) return null;

        List<MemberDto> memberDtos = groupMembers.stream()
                .map(gm -> MemberDto.builder()
                        .userId(gm.getUser().getId())
                        .name(gm.getUser().getFull_name()) // Matching your User entity field
                        .email(gm.getUser().getEmail())
                        .isAdmin(gm.getIsAdmin())
                        .joinedAt(gm.getJoinedAt())
                        .build())
                .collect(Collectors.toList());

        return GroupResponse.builder()
                .id(group.getId())
                .name(group.getName())
                .description(group.getDescription())
                .groupCategory(String.valueOf(group.getGroupCategory()))
                .createdAt(group.getCreatedAt())
                .members(memberDtos)
                .totalSpentTimeframe(totalSpent)
                .build();
    }
}