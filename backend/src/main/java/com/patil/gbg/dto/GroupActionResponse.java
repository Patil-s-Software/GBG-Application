package com.patil.gbg.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GroupActionResponse {
    private String email;
    private String status; // e.g., "ADDED", "INVITED", "ALREADY_MEMBER"
    private String message;
}
