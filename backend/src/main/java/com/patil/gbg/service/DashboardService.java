package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Group;
import com.patil.gbg.repository.*;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired private SplitRepository splitRepository;
    @Autowired private GroupRepository groupRepository;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private ExpenseRepository expenseRepository;

    public DashboardResponse getDashboardSummary() {
        Long userId = LoggedInUserProvider.getUserId();
        DashboardResponse response = new DashboardResponse();

        // -----------------------------
        // 1. CALCULATE GLOBAL BALANCE
        // -----------------------------
        BigDecimal totalOwe = splitRepository.getTotalIOwe(userId);
        BigDecimal totalOwedToMe = splitRepository.getTotalOwedToMe(userId);
        BigDecimal netBalance = totalOwedToMe.subtract(totalOwe);

        DashboardResponse.BalanceStats balanceStats = new DashboardResponse.BalanceStats();
        balanceStats.setTotalOwe(totalOwe);
        balanceStats.setTotalOwed(totalOwedToMe);
        balanceStats.setNet(netBalance);
        response.setBalance(balanceStats);

        // -----------------------------
        // 2. GROUPS SUMMARY
        // -----------------------------
        List<Group> myGroups = groupRepository.findGroupsByUserId(userId);

        List<DashboardResponse.GroupSummary> groupSummaries = myGroups.stream().map(group -> {
            DashboardResponse.GroupSummary summary = new DashboardResponse.GroupSummary();
            summary.setId(group.getId());
            summary.setName(group.getName());
            summary.setDescription(group.getDescription());
            summary.setCategory(group.getGroupCategory()); // Hardcoded for now, can be dynamic

            // Get Member Count
            Integer memberCount = groupMemberRepository.countMembersByGroupId(group.getId());
            summary.setMemberCount(memberCount);

            // Get User's Balance in this specific group
            BigDecimal groupBalance = splitRepository.getUserNetBalanceInGroup(userId, group.getId());
            summary.setUserBalance(groupBalance != null ? groupBalance : BigDecimal.ZERO);

            return summary;
        }).collect(Collectors.toList());

        response.setGroups(groupSummaries);

        // -----------------------------
        // 3. RECENT ACTIVITY
        // -----------------------------
        // We fetch the last 5 expenses
        List<Expense> recentExpenses = expenseRepository.findRecentActivityForUser(userId);

        List<DashboardResponse.ActivityLog> activities = recentExpenses.stream().map(exp -> {
            DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();
            log.setId(exp.getId());

            // Format: "Alice added 'Dinner'"
            // Since we stored payer_id, we might need to fetch the name or just show description
            // For MVP, we use the description directly
            log.setDescription(exp.getDescription());
            log.setGroupName(groupRepository.findById(exp.getGroup_id()).map(Group::getName).orElse("Unknown Group"));

            // Conversion Date -> LocalDateTime
            log.setTimestamp(exp.getCreated_at().toInstant()
                    .atZone(ZoneId.systemDefault())
                    .toLocalDateTime());

            log.setType("EXPENSE"); // You can verify category to change this to "SETTLEMENT"
            return log;
        }).collect(Collectors.toList());

        response.setRecentActivity(activities);

        // -----------------------------
        // 4. DEBTS LIST (Simplified)
        // -----------------------------
        // For now, we return an empty list or we can implement a global "Friend Balance" query later.
        // Doing global debt simplification is complex, so we leave this empty for MVP
        // or mock it if strictly needed.
        response.setDebts(new ArrayList<>());

        return response;
    }
}