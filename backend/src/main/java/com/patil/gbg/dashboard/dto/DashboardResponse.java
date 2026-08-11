package com.patil.gbg.dashboard.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class DashboardResponse {
    private GlobalSummary globalSummary;
    private List<FriendBalance> friendBalances;
    private List<GroupActivity> groupActivity;

    @Data
    @Builder
    public static class GlobalSummary {
        private BigDecimal totalIOwe;
        private BigDecimal totalOwedToMe;
        private BigDecimal netBalance;
    }

    @Data
    @Builder
    public static class FriendBalance {
        private Long friendId;
        private String friendName;
        private String friendEmail;
        private BigDecimal amount; // Always positive
        private String status;     // "YOU_OWE" or "OWES_YOU"
    }

    @Data
    @Builder
    public static class GroupActivity {
        private UUID groupId;
        private String groupName;
        private Long expenseCount;
        private BigDecimal totalSpent;
    }
}