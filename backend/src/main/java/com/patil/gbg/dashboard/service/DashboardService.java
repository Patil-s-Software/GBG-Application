package com.patil.gbg.dashboard.service;

import com.patil.gbg.dashboard.projection.GroupActivityMapping;
import com.patil.gbg.dashboard.projection.UserAmountMapping;
import com.patil.gbg.dashboard.dto.DashboardResponse;
import com.patil.gbg.group.entities.Group;
import com.patil.gbg.user.entities.User;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.settlement.repository.SettlementRepository;
import com.patil.gbg.repository.SplitRepository;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.repository.HistoryRepository;
import com.patil.gbg.group.repository.GroupRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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
    private final HistoryRepository historyRepository;
    private final GroupRepository groupRepository;

    public DashboardService(SplitRepository splitRepository, SettlementRepository settlementRepository,
                            ExpenseRepository expenseRepository, UserRepository userRepository,
                            HistoryRepository historyRepository, GroupRepository groupRepository) {
        this.splitRepository = splitRepository;
        this.settlementRepository = settlementRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.historyRepository = historyRepository;
        this.groupRepository = groupRepository;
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

        applyToMap(netBalances, theyOweMeSplits, true);
        applyToMap(netBalances, theyPaidMe, false);

        applyToMap(netBalances, iOweThemSplits, false);
        applyToMap(netBalances, iPaidThem, true);

        // 3. Process the results to build FriendBalances and GlobalSummary
        BigDecimal globalTotalIOwe = BigDecimal.ZERO;
        BigDecimal globalTotalOwedToMe = BigDecimal.ZERO;
        List<DashboardResponse.FriendBalance> friendBalances = new ArrayList<>();

        List<User> friends = userRepository.findAllById(netBalances.keySet());
        Map<Long, User> userMap = friends.stream().collect(Collectors.toMap(User::getId, u -> u));

        for (Map.Entry<Long, BigDecimal> entry : netBalances.entrySet()) {
            Long friendId = entry.getKey();
            BigDecimal netAmount = entry.getValue();
            User friend = userMap.get(friendId);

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
                        .category(g.getCategory() != null ? g.getCategory() : "OTHER")
                        .memberCount(g.getMemberCount() != null ? g.getMemberCount() : 1)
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
                .recentActivity(fetchRecentActivity(myId)) // <-- Added Recent Activity Call
                .build();
    }

    // ========================================================================
    // HELPER: BUILD RECENT ACTIVITY FEED
    // ========================================================================
    private List<DashboardResponse.ActivityDto> fetchRecentActivity(Long userId) {
        Pageable topFive = PageRequest.of(0, 5);
        List<History> historyList = historyRepository.findRecentActivityForUser(userId, topFive);

        return historyList.stream().map(h -> {

            // 1. Resolve Group Name safely (Handle nulls for P2P expenses)
            String gName = "Personal";
            if (h.getGroupId() != null) {
                gName = groupRepository.findById(h.getGroupId())
                        .map(Group::getName)
                        .orElse("Unknown Group");
            }

            // 2. Resolve Human-Readable Description
            String description = "";
            String status = "APPROVED";

            if (h.getType() == History.ReferenceType.EXPENSE) {
                description = expenseRepository.findById(h.getIdRefType())
                        .map(e -> e.getCreator().getFull_name() + " added '" + e.getDescription() + "'")
                        .orElse("Expense was " + h.getAction().name().toLowerCase());

            } else if (h.getType() == History.ReferenceType.SETTLEMENT) {
                description = settlementRepository.findById(h.getIdRefType())
                        .map(s -> s.getWho().getFull_name() + " paid " + s.getForWhom().getFull_name())
                        .orElse("Settlement recorded");

            } else if (h.getType() == History.ReferenceType.GROUP) {
                description = "Group was " + h.getAction().name().toLowerCase();
            }

            // 3. Build the DTO
            return DashboardResponse.ActivityDto.builder()
                    .id(h.getId())
                    .type(h.getType().name())
                    .action(h.getAction().name())
                    .status(status)
                    .groupName(gName)
                    .amount(h.getAmount())
                    .timestamp(h.getTime())
                    .description(description)
                    .build();

        }).collect(Collectors.toList());
    }

    // ========================================================================
    // HELPER: PROCESS MAPS
    // ========================================================================
    private void applyToMap(Map<Long, BigDecimal> map, List<UserAmountMapping> mappings, boolean isPositive) {
        for (UserAmountMapping m : mappings) {
            BigDecimal current = map.getOrDefault(m.getUserId(), BigDecimal.ZERO);
            BigDecimal amount = isPositive ? m.getAmount() : m.getAmount().negate();
            map.put(m.getUserId(), current.add(amount));
        }
    }
}