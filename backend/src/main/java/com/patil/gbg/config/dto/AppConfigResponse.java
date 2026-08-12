package com.patil.gbg.config.dto;

import com.patil.gbg.enums.GroupCategory;
import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class AppConfigResponse {
    // Maps MainCategory -> List of its SubCategories
    private Map<String, List<String>> expenseCategories;

    // List of Group Categories
    private List<GroupCategory> groupCategories;

    // You can add other global configs here later
    // e.g., private String currencySymbol = "₹";
    // e.g., private int maxGroupMembers = 50;
}