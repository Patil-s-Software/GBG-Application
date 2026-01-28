package com.patil.gbg.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GroupDto {
    @NotBlank(message = "Please Enter Group Name")
    private String groupName;

    @NotBlank(message = "Please Enter Group Type")
    private String groupCategory;

    @NotBlank(message = "Please Enter Group Description")
    private String groupDescription;
}
