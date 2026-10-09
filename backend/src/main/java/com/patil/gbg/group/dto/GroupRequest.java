package com.patil.gbg.group.dto;

import lombok.Data;
import java.util.List;

@Data
public class GroupRequest {
    private String name;
    private String description;
    private String groupCategory; // Added to match your entity
    private List<String> memberEmails;
}