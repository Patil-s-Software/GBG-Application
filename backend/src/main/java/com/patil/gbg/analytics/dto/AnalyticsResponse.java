package com.patil.gbg.analytics.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class AnalyticsResponse {
    private BigDecimal totalSpent;
    private List<MonthlyTrend> monthlyTrend;
    private List<CategorySpend> categoryData;
    private List<GroupSpend> groupSpend;
    private List<SubCategorySpend> subCategoryData;

    @Data
    @Builder
    public static class MonthlyTrend {
        private String month;
        private BigDecimal amount;
    }

    @Data
    @Builder
    public static class CategorySpend {
        private String name;
        private BigDecimal value;
        private String color;
    }

    @Data
    @Builder
    public static class GroupSpend {
        private String groupName;
        private BigDecimal amount;
    }

    @Data
    @Builder
    public static class SubCategorySpend {
        private String name;
        private BigDecimal amount;
    }
}