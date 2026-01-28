package com.patil.gbg.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class GroupMembersDto {
    @NotEmpty(message = "Email list cannot be empty")
    private List<
            @Email(message = "Invalid email format")
                    String
            > emails;

}
