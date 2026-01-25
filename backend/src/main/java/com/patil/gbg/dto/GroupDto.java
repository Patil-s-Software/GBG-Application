package com.patil.gbg.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GroupDto {
    @NotBlank(message = "Please Enter Group Name")
    private String groupName;

    private String cover_photo_url;

    private Enum groupType;

    @NotBlank(message = "Please Enter Group Description")
    private String groupDescription;
}
