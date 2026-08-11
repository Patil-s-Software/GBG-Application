package com.patil.gbg.dashboard.service;

import com.patil.gbg.dashboard.projection.GroupActivityMapping;
import com.patil.gbg.dashboard.projection.UserAmountMapping;
import com.patil.gbg.dashboard.dto.DashboardResponse;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.settlement.repository.SettlementRepository;
import com.patil.gbg.repository.SplitRepository;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final SplitRepository splitRepository;
    private final SettlementRepository settlementRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public DashboardService(SplitRepository splitRepository, SettlementRepository settlementRepository,
                            ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.splitRepository = splitRepository;
        this.settlementRepository = settlementRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboardData(int months) {
        Long myId = LoggedInUserProvider.getUserId();

        // 1. Fetch raw aggregated data
        List<UserAmountMapping> iOweThemSplits = splitRepository.getSplitsIOweThem(myId);
        List<UserAmountMapping> theyOweMeSplits = splitRepository.getSplitsTheyOweMe(myId);
        List<UserAmountMapping> iPaidThem = settlementRepository.getSettlementsIPaidThem(myId);
        List<UserAmountMapping> theyPaidMe = settlementRepository.getSettlementsTheyPaidMe(myId);

        // 2. Map data into a single Net Balance per Friend
        Map<Long, BigDecimal> netBalances = new HashMap<>();

        // Helper function to safely add/subtract from map
        applyToMap(netBalances, theyOweMeSplits, true);  // Positive: they owe me
        applyToMap(netBalances, theyPaidMe, false);      // Negative: they paid me (reduces debt)

        applyToMap(netBalances, iOweThemSplits, false);  // Negative: I owe them
        applyToMap(netBalances, iPaidThem, true);        // Positive: I paid them (reduces my debt)

        // 3. Process the results to build FriendBalances and GlobalSummary
        BigDecimal globalTotalIOwe = BigDecimal.ZERO;
        BigDecimal globalTotalOwedToMe = BigDecimal.ZERO;
        List<DashboardResponse.FriendBalance> friendBalances = new ArrayList<>();

        // Fetch User details in bulk for performance
        List<User> friends = userRepository.findAllById(netBalances.keySet());
        Map<Long, User> userMap = friends.stream().collect(Collectors.toMap(User::getId, u -> u));

        for (Map.Entry<Long, BigDecimal> entry : netBalances.entrySet()) {
            Long friendId = entry.getKey();
            BigDecimal netAmount = entry.getValue();
            User friend = userMap.get(friendId);

            // Skip zero balances (perfectly settled) or missing users
            if (netAmount.compareTo(BigDecimal.ZERO) == 0 || friend == null) continue;

            String status = netAmount.compareTo(BigDecimal.ZERO) > 0 ? "OWES_YOU" : "YOU_OWE";
            BigDecimal absoluteAmount = netAmount.abs();

            if (status.equals("OWES_YOU")) {
                globalTotalOwedToMe = globalTotalOwedToMe.add(absoluteAmount);
            } else {
                globalTotalIOwe = globalTotalIOwe.add(absoluteAmount);
            }

            friendBalances.add(DashboardResponse.FriendBalance.builder()
                    .friendId(friendId)
                    .friendName(friend.getFull_name())
                    .friendEmail(friend.getEmail())
                    .amount(absoluteAmount)
                    .status(status)
                    .build());
        }

        // 4. Fetch Group Activity based on timeframe
        LocalDateTime sinceDate = LocalDateTime.now().minusMonths(months);
        List<GroupActivityMapping> groupMappings = expenseRepository.getGroupActivityForUserSince(myId, sinceDate);

        List<DashboardResponse.GroupActivity> groupActivity = groupMappings.stream()
                .map(g -> DashboardResponse.GroupActivity.builder()
                        .groupId(g.getGroupId())
                        .groupName(g.getGroupName())
                        .expenseCount(g.getExpenseCount())
                        .totalSpent(g.getTotalSpent())
                        .build())
                .collect(Collectors.toList());

        // 5. Build and return the final response
        return DashboardResponse.builder()
                .globalSummary(DashboardResponse.GlobalSummary.builder()
                        .totalIOwe(globalTotalIOwe)
                        .totalOwedToMe(globalTotalOwedToMe)
                        .netBalance(globalTotalOwedToMe.subtract(globalTotalIOwe))
                        .build())
                .friendBalances(friendBalances)
                .groupActivity(groupActivity)
                .build();
    }

    // --- Reusable Helper to process maps ---
    private void applyToMap(Map<Long, BigDecimal> map, List<UserAmountMapping> mappings, boolean isPositive) {
        for (UserAmountMapping m : mappings) {
            BigDecimal current = map.getOrDefault(m.getUserId(), BigDecimal.ZERO);
            BigDecimal amount = isPositive ? m.getAmount() : m.getAmount().negate();
            map.put(m.getUserId(), current.add(amount));
        }
    }
}