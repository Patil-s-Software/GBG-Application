package com.patil.gbg.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class GroupMembersDto {
        @NotNull
        private Long groupId;

        @NotEmpty(message = "Please add at least one user")
        private List<String> emails;

}
