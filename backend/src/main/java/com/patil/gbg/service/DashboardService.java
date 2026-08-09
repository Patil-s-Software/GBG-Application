package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.*;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.repository.*;
import com.patil.gbg.util.LoggedInUserProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);

    @Autowired private SplitRepository splitRepository;
    @Autowired private GroupRepository groupRepository;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private ExpenseRepository expenseRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private SettlementRepository settlementRepository;
    public DashboardResponse getDashboardSummary() {
        Long currentUserId = LoggedInUserProvider.getUserId();

        logger.info("Generating Dashboard summary for userId={}", currentUserId);

        DashboardResponse response = new DashboardResponse();

        // -----------------------------
        // 1. CALCULATE GLOBAL BALANCE
        // -----------------------------

        logger.debug("Fetching total balances for userId={}",currentUserId);

        BigDecimal totalOwe = splitRepository.getTotalIOwe(currentUserId);
        BigDecimal totalOwedToMe = splitRepository.getTotalOwedToMe(currentUserId);

        logger.debug("Raw Balances -> totalOwe={}, totalOwedToMe={}", totalOwe, totalOwedToMe);

        totalOwe = totalOwe != null ? totalOwe : BigDecimal.ZERO;
        totalOwedToMe = totalOwedToMe != null ? totalOwedToMe : BigDecimal.ZERO;

        DashboardResponse.BalanceStats balanceStats = new DashboardResponse.BalanceStats();
        balanceStats.setTotalOwe(totalOwe);
        balanceStats.setTotalOwed(totalOwedToMe);
        balanceStats.setNet(totalOwedToMe.subtract(totalOwe));
        response.setBalance(balanceStats);

        // -----------------------------
        // 2. GROUPS SUMMARY
        // -----------------------------
        List<Group> myGroups = groupRepository.findGroupsByUserId(currentUserId);

        logger.info("User {} belongs to {} groups", currentUserId, myGroups.size());

        List<DashboardResponse.GroupSummary> groupSummaries = myGroups.stream().map(group -> {
            DashboardResponse.GroupSummary summary = new DashboardResponse.GroupSummary();
            summary.setId(group.getId());
            summary.setName(group.getName());
            summary.setDescription(group.getDescription());
            summary.setCategory(group.getGroupCategory());
            summary.setMemberCount(groupMemberRepository.countMembersByGroupId(group.getId()));

            BigDecimal groupBalance = splitRepository.getUserNetBalanceInGroup(currentUserId, group.getId());
            summary.setUserBalance(groupBalance != null ? groupBalance : BigDecimal.ZERO);
            return summary;
        }).collect(Collectors.toList());

        response.setGroups(groupSummaries);

        // -----------------------------
        // 3. RECENT ACTIVITY
        // -----------------------------
        List<DashboardResponse.ActivityLog> allActivities = new ArrayList<>();

        // A. Fetch & Map Expenses
        List<Expense> recentExpenses = expenseRepository.findRecentActivityForUser(currentUserId);

        logger.debug("Fetched {} recent expenses", recentExpenses.size());

        for (Expense exp : recentExpenses) {
            DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();
            log.setId(exp.getId());
            log.setDescription(exp.getDescription());
//            log.setGroupName(groupRepository.findById(exp.getGroup_id()).map(Group::getName).orElse("Unknown Group"));

            // Convert Date to LocalDateTime
//            log.setTimestamp(exp.getCreated_at().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
            log.setType("EXPENSE");
            log.setAmount(exp.getAmount());

            allActivities.add(log);
        }

        // B. Fetch & Map Settlements
        List<Settlement> recentSettlements = settlementRepository.findRecentSettlementsForUser(currentUserId);

        logger.debug("Fetched {} recent settlements", recentSettlements.size());

        for (Settlement set : recentSettlements) {
            DashboardResponse.ActivityLog log = getActivityLog(set);
            allActivities.add(log);
        }

        // C. Sort combined list by Timestamp (Newest first)
        allActivities.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));

        // D. Keep only the top 5 most recent overall
        List<DashboardResponse.ActivityLog> top5Activities = allActivities.stream()
                .limit(5)
                .collect(Collectors.toList());

        response.setRecentActivity(top5Activities);


        // -----------------------------
        // 4. DEBTS LIST (Corrected Aggregation)
        // -----------------------------
        // Now this returns ONLY active (unsettled) splits
        List<Split> allSplits = splitRepository.findAllSplitsInvolvingUser(currentUserId);

        logger.debug("Processing {} splits fot debt calculation", allSplits.size());

        Map<Long, BigDecimal> friendBalances = new HashMap<>();

        for (Split split : allSplits) {
            // Note: Ensure your Expense entity has getPayer_id() or change to getPayer().getId()
//            Long payerId = split.getExpense().getPayer_id();
//            Long borrowerId = split.getUserId();
//            BigDecimal amount = split.getAmountOwed();

//            if (payerId.equals(currentUserId)) {
//                // I PAID -> They owe me (+)
//                if (!borrowerId.equals(currentUserId)) {
//                    friendBalances.merge(borrowerId, amount, BigDecimal::add);
//                }
//            } else if (borrowerId.equals(currentUserId)) {
//                // THEY PAID -> I owe them (-)
//                friendBalances.merge(payerId, amount.negate(), BigDecimal::add);
//            }
        }

        // Fetch user details for the debts
        List<User> friends = userRepository.findAllById(friendBalances.keySet());
        Map<Long, User> friendMap = friends.stream().collect(Collectors.toMap(User::getId, u -> u));

        List<DashboardResponse.DebtDetail> debts = new ArrayList<>();

        for (Map.Entry<Long, BigDecimal> entry : friendBalances.entrySet()) {
            BigDecimal balance = entry.getValue();

            // Only show if debt is NOT zero
            if (balance.compareTo(BigDecimal.ZERO) != 0) {
                Long friendId = entry.getKey();
                User friend = friendMap.get(friendId);

                if (friend == null) continue;

                DashboardResponse.DebtDetail debt = new DashboardResponse.DebtDetail();
                debt.setUserId(friendId);
                debt.setName(friend.getFull_name());
                debt.setAvatar(friend.getAvatar_url());
                debt.setAmount(balance.abs());

                if (balance.compareTo(BigDecimal.ZERO) > 0) {
                    debt.setType("OWED"); // Green
                } else {
                    debt.setType("OWE");  // Red
                }
                debts.add(debt);
            }
        }

        response.setDebts(debts);

        logger.info("Dashboard generated successfully for userId={}", currentUserId);

        return response;
    }

    private static DashboardResponse.ActivityLog getActivityLog(Settlement set) {
        DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();

        // Format a nice readable description
//        String desc = set.getPayer().getFull_name() + " paid ₹" + set.getAmount() + " to " + set.getPayee().getFull_name();

//        log.setDescription(desc);
        log.setGroupName("Settle Up");
//        log.setTimestamp(set.getCreatedAt());
        log.setType("SETTLEMENT");
//        log.setStatus(set.getStatus().name());

        log.setAmount(set.getAmount());
        return log;
    }
}