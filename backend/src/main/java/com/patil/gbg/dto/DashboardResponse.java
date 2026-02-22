package com.patil.gbg.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
public class DashboardResponse {
    private BalanceStats balance;
    private List<DebtDetail> debts;
    private List<GroupSummary> groups;
    private List<ActivityLog> recentActivity;

    @Data
    public static class BalanceStats {
        private BigDecimal net;        // Overall Rich/Poor status
        private BigDecimal totalOwed;  // Money coming in
        private BigDecimal totalOwe;   // Money going out
    }

    @Data
    public static class DebtDetail {
        private Long userId;
        private String name;
        private BigDecimal amount; // Positive = They owe you, Negative = You owe them
        private String avatar;
        private String type;
    }

    @Data
    public static class GroupSummary {
        private UUID id;
        private String name;
        private String description;
        private String category = "INR";
        private Integer memberCount;
        private BigDecimal userBalance;
    }

    @Data
    public static class ActivityLog {
        private Long id;
        private String description;
        private String groupName;
        private LocalDateTime timestamp;
        private String type; // "EXPENSE", "SETTLEMENT", "SYSTEM"
        private String status;
        private BigDecimal amount;
    }
}
