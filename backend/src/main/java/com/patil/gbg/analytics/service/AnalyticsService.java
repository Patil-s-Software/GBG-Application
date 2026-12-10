package com.patil.gbg.analytics.service;

import com.patil.gbg.analytics.dto.AnalyticsResponse;
import com.patil.gbg.expense.entities.Expense;
import com.patil.gbg.entities.Split;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.group.repository.GroupRepository;
import com.patil.gbg.group.entities.Group;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final ExpenseRepository expenseRepository;
     private final GroupRepository groupRepository;

    public AnalyticsService(ExpenseRepository expenseRepository, GroupRepository groupRepository) {
        this.expenseRepository = expenseRepository;
         this.groupRepository = groupRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsResponse getDashboardAnalytics(String timeSpan, String viewType) {
        Long currentUserId = LoggedInUserProvider.getUserId();
        LocalDateTime startDate = calculateStartDate(timeSpan);

        // Fetches only non-deleted expenses for the user from the specified date
        List<Expense> expenses = expenseRepository.findUserExpensesSince(currentUserId, startDate);

        BigDecimal totalSpent = BigDecimal.ZERO;

        Map<String, BigDecimal> categoryMap = new HashMap<>();
        Map<String, BigDecimal> subCategoryMap = new HashMap<>();
        Map<String, BigDecimal> groupMap = new HashMap<>();
        Map<String, BigDecimal> monthlyMap = initializeMonthlyMap(timeSpan);

        for (Expense e : expenses) {
            BigDecimal applicableAmount = calculateApplicableAmount(e, currentUserId, viewType);

            if (applicableAmount.compareTo(BigDecimal.ZERO) <= 0) continue;

            totalSpent = totalSpent.add(applicableAmount);

            // 1. Group by Main Category (Using your MainCategory Enum)
            String category = e.getMainCategory() != null ? e.getMainCategory().name() : "MISCELLANEOUS";
            categoryMap.put(category, categoryMap.getOrDefault(category, BigDecimal.ZERO).add(applicableAmount));

            // 2. Group by Sub-Category (Using your SubCategory Enum)
            String subCategory = e.getSubCategory() != null ? e.getSubCategory().name() : "OTHER";
            subCategoryMap.put(subCategory, subCategoryMap.getOrDefault(subCategory, BigDecimal.ZERO).add(applicableAmount));

            // 3. Group by Group Name (Using UUID)
            String groupName = "Non-Group Expenses";
            if (e.getGroupId() != null) {
                // To show real group names instead of UUIDs, uncomment the repository lookup:
                 groupName = groupRepository.findById(e.getGroupId()).map(Group::getName).orElse("Unknown Group");

                // Fallback display if not using group repository yet:
//                groupName = "Group " + e.getGroupId().toString().substring(0, 4).toUpperCase();
            }
            groupMap.put(groupName, groupMap.getOrDefault(groupName, BigDecimal.ZERO).add(applicableAmount));

            // 4. Group by Month (Trend)
            String monthKey = e.getTime().format(DateTimeFormatter.ofPattern("MMM"));
            if ("ALL".equalsIgnoreCase(timeSpan)) {
                monthKey = e.getTime().format(DateTimeFormatter.ofPattern("MMM yy"));
            }
            monthlyMap.put(monthKey, monthlyMap.getOrDefault(monthKey, BigDecimal.ZERO).add(applicableAmount));
        }

        return AnalyticsResponse.builder()
                .totalSpent(totalSpent)
                .monthlyTrend(formatMonthlyTrend(monthlyMap))
                .categoryData(formatCategoryData(categoryMap))
                .subCategoryData(formatSubCategoryData(subCategoryMap))
                .groupSpend(formatGroupSpend(groupMap))
                .build();
    }


    // ==========================================
    // HELPER METHODS: CALCULATION & FILTERING
    // ==========================================

    private BigDecimal calculateApplicableAmount(Expense expense, Long userId, String viewType) {
        if ("TOTAL_BILL".equalsIgnoreCase(viewType)) {
            return expense.getAmount();
        } else {
            // MY_SHARE: Find splits specifically linked to the logged-in user via forPaidUser
            return expense.getSplits().stream()
                    .filter(s -> s.getForPaidUser() != null && s.getForPaidUser().getId().equals(userId))
                    .map(Split::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private LocalDateTime calculateStartDate(String timeSpan) {
        LocalDateTime now = LocalDateTime.now();
        switch (timeSpan.toUpperCase()) {
            case "1M": return now.minusMonths(1);
            case "3M": return now.minusMonths(3);
            case "6M": return now.minusMonths(6);
            case "1Y": return now.minusYears(1);
            case "ALL": return LocalDateTime.of(2000, 1, 1, 0, 0);
            default: return now.minusMonths(6);
        }
    }

    private Map<String, BigDecimal> initializeMonthlyMap(String timeSpan) {
        // LinkedHashMap keeps the chronological order for the React chart
        Map<String, BigDecimal> map = new LinkedHashMap<>();
        if ("ALL".equalsIgnoreCase(timeSpan)) return map;

        int monthsToGoBack = 6;
        if ("1M".equalsIgnoreCase(timeSpan)) monthsToGoBack = 1;
        if ("3M".equalsIgnoreCase(timeSpan)) monthsToGoBack = 3;
        if ("1Y".equalsIgnoreCase(timeSpan)) monthsToGoBack = 12;

        LocalDateTime current = LocalDateTime.now().minusMonths(monthsToGoBack - 1);
        for (int i = 0; i < monthsToGoBack; i++) {
            map.put(current.format(DateTimeFormatter.ofPattern("MMM")), BigDecimal.ZERO);
            current = current.plusMonths(1);
        }
        return map;
    }


    // ==========================================
    // HELPER METHODS: DTO FORMATTING & SORTING
    // ==========================================

    private List<AnalyticsResponse.MonthlyTrend> formatMonthlyTrend(Map<String, BigDecimal> map) {
        return map.entrySet().stream()
                .map(e -> AnalyticsResponse.MonthlyTrend.builder().month(e.getKey()).amount(e.getValue()).build())
                .collect(Collectors.toList());
    }

    private List<AnalyticsResponse.CategorySpend> formatCategoryData(Map<String, BigDecimal> map) {
        return map.entrySet().stream()
                .map(e -> AnalyticsResponse.CategorySpend.builder()
                        .name(formatEnumString(e.getKey()))
                        .value(e.getValue())
                        .color(getCategoryColor(e.getKey()))
                        .build())
                .sorted((a, b) -> b.getValue().compareTo(a.getValue())) // Sort largest to smallest
                .collect(Collectors.toList());
    }

    private List<AnalyticsResponse.SubCategorySpend> formatSubCategoryData(Map<String, BigDecimal> map) {
        return map.entrySet().stream()
                .map(e -> AnalyticsResponse.SubCategorySpend.builder()
                        .name(formatSubCategoryString(e.getKey()))
                        .amount(e.getValue())
                        .build())
                .sorted((a, b) -> b.getAmount().compareTo(a.getAmount())) // Sort largest to smallest
                .limit(5) // Only take the Top 5 biggest drains on the wallet
                .collect(Collectors.toList());
    }

    private List<AnalyticsResponse.GroupSpend> formatGroupSpend(Map<String, BigDecimal> map) {
        return map.entrySet().stream()
                .map(e -> AnalyticsResponse.GroupSpend.builder()
                        .groupName(e.getKey())
                        .amount(e.getValue())
                        .build())
                .sorted((a, b) -> b.getAmount().compareTo(a.getAmount())) // FIXED: using getAmount()
                .limit(5) // Only take top 5 groups
                .collect(Collectors.toList());
    }


    // ==========================================
    // HELPER METHODS: UI DISPLAY MAPPING
    // ==========================================

    private String formatEnumString(String str) {
        if (str == null) return "Unknown";
        switch (str.toUpperCase()) {
            case "HEALTH_AND_MEDICAL": return "Health & Medical";
            case "TRANSPORTATION": return "Transportation";
            case "MISCELLANEOUS": return "Miscellaneous";
            case "FOOD_AND_BEVERAGES": return "Food & Bev";
            case "HOUSING": return "Housing";
            case "LIFESTYLE_AND_ENTERTAINMENT": return "Lifestyle & Ent.";
            default: return str;
        }
    }

    private String formatSubCategoryString(String str) {
        if (str == null) return "Other";
        String[] words = str.split("_");
        return Arrays.stream(words)
                .map(w -> w.substring(0, 1).toUpperCase() + w.substring(1).toLowerCase())
                .collect(Collectors.joining(" "))
                .replace("And", "&"); // E.g., "Dining Out And Delivery" -> "Dining Out & Delivery"
    }

    private String getCategoryColor(String category) {
        if (category == null) return "#6c757d";
        switch (category.toUpperCase()) {
            case "FOOD_AND_BEVERAGES": return "#ffc107"; // Yellow (Bootstrap Warning)
            case "HOUSING": return "#0d6efd";            // Blue (Bootstrap Primary)
            case "TRANSPORTATION": return "#198754";     // Green (Bootstrap Success)
            case "LIFESTYLE_AND_ENTERTAINMENT": return "#0dcaf0"; // Cyan (Bootstrap Info)
            case "HEALTH_AND_MEDICAL": return "#dc3545"; // Red (Bootstrap Danger)
            case "MISCELLANEOUS": return "#6c757d";      // Gray (Bootstrap Secondary)
            default: return "#adb5bd";                   // Light Gray
        }
    }
}