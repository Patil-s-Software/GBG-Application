package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.*;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired private SplitRepository splitRepository;
    @Autowired private GroupRepository groupRepository;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private ExpenseRepository expenseRepository;
    @Autowired private UserRepository userRepository; // Added to fetch names

    public DashboardResponse getDashboardSummary() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        DashboardResponse response = new DashboardResponse();

        // -----------------------------
        // 1. CALCULATE GLOBAL BALANCE
        // -----------------------------
        BigDecimal totalOwe = splitRepository.getTotalIOwe(currentUserId);
        BigDecimal totalOwedToMe = splitRepository.getTotalOwedToMe(currentUserId);

        // Handle nulls safely
        totalOwe = totalOwe != null ? totalOwe : BigDecimal.ZERO;
        totalOwedToMe = totalOwedToMe != null ? totalOwedToMe : BigDecimal.ZERO;
        BigDecimal netBalance = totalOwedToMe.subtract(totalOwe);

        DashboardResponse.BalanceStats balanceStats = new DashboardResponse.BalanceStats();
        balanceStats.setTotalOwe(totalOwe);
        balanceStats.setTotalOwed(totalOwedToMe);
        balanceStats.setNet(netBalance);
        response.setBalance(balanceStats);

        // -----------------------------
        // 2. GROUPS SUMMARY (Existing)
        // -----------------------------
        List<Group> myGroups = groupRepository.findGroupsByUserId(currentUserId);

        List<DashboardResponse.GroupSummary> groupSummaries = myGroups.stream().map(group -> {
            DashboardResponse.GroupSummary summary = new DashboardResponse.GroupSummary();
            summary.setId(group.getId());
            summary.setName(group.getName());
            summary.setDescription(group.getDescription());
            summary.setCategory(group.getGroupCategory());

            Integer memberCount = groupMemberRepository.countMembersByGroupId(group.getId());
            summary.setMemberCount(memberCount);

            BigDecimal groupBalance = splitRepository.getUserNetBalanceInGroup(currentUserId, group.getId());
            summary.setUserBalance(groupBalance != null ? groupBalance : BigDecimal.ZERO);

            return summary;
        }).collect(Collectors.toList());

        response.setGroups(groupSummaries);

        // -----------------------------
        // 3. RECENT ACTIVITY
        // -----------------------------
        List<Expense> recentExpenses = expenseRepository.findRecentActivityForUser(currentUserId);

        List<DashboardResponse.ActivityLog> activities = recentExpenses.stream().map(exp -> {
            DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();
            log.setId(exp.getId());
            log.setDescription(exp.getDescription());
            log.setGroupName(groupRepository.findById(exp.getGroup_id()).map(Group::getName).orElse("Unknown Group"));
            log.setTimestamp(exp.getCreated_at().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
            log.setType("EXPENSE");
            return log;
        }).collect(Collectors.toList());

        response.setRecentActivity(activities);

        // -----------------------------
        // 4. DEBTS LIST (Global Aggregation)
        // -----------------------------
        List<Split> allSplits = splitRepository.findAllSplitsInvolvingUser(currentUserId);

        // Map<FriendId, Balance> -> Positive means Friend owes Me, Negative means I owe Friend
        Map<Long, BigDecimal> friendBalances = new HashMap<>();

        for (Split split : allSplits) {
            Long payerId = split.getExpense().getPayer_id();
            Long borrowerId = split.getUserId();
            BigDecimal amount = split.getAmountOwed();

            if (payerId.equals(currentUserId)) {
                // I paid, so Borrower owes ME (+)
                // Skip if I paid for myself
                if (!borrowerId.equals(currentUserId)) {
                    friendBalances.merge(borrowerId, amount, BigDecimal::add);
                }
            } else if (borrowerId.equals(currentUserId)) {
                // Someone else paid, I owe THEM (-)
                friendBalances.merge(payerId, amount.negate(), BigDecimal::add);
            }
        }

        // Convert Map to List<Debt>
        List<DashboardResponse.DebtDetail> debts = new ArrayList<>();

        for (Map.Entry<Long, BigDecimal> entry : friendBalances.entrySet()) {
            BigDecimal balance = entry.getValue();

            // Filter out settled debts (approx 0)
            if (balance.compareTo(BigDecimal.ZERO) != 0) {
                Long friendId = entry.getKey();
                User friend = userRepository.findById(friendId).orElseThrow(() -> new ResourceNotFoundException("User", "Id", friendId));

                DashboardResponse.DebtDetail debt = new DashboardResponse.DebtDetail();
                debt.setUserId(friendId);
                debt.setName(friend.getFull_name());
                debt.setAvatar(friend.getAvatar_url());
                debt.setAmount(balance.abs()); // Always show positive amount

//                // Determine direction
//                if (balance.compareTo(BigDecimal.ZERO) > 0) {
//                    debt.set("OWED"); // Green (They owe me)
//                } else {
//                    debt.setType("OWE");  // Red (I owe them)
//                }

                debts.add(debt);
            }
        }

        response.setDebts(debts);

        return response;
    }
}