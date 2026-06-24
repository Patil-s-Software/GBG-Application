package com.patil.gbg.service;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.*;
import com.patil.gbg.repository.*;
import com.patil.gbg.repository.GroupLedgerPostingRepository.GroupBalance;
import com.patil.gbg.repository.GroupLedgerPostingRepository.UserGroupBalance;
import com.patil.gbg.util.LoggedInUserProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);

    @Autowired private GroupLedgerPostingRepository groupLedgerPostingRepository;
    @Autowired private GroupRepository groupRepository;
    @Autowired private GroupMemberRepository groupMemberRepository;
    @Autowired private ExpenseRepository expenseRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private SettlementRepository settlementRepository;

    public DashboardResponse getDashboardSummary() {
        Long currentUserId = LoggedInUserProvider.getUserId();
        logger.info("Generating Ledger-backed Dashboard summary for userId={}", currentUserId);

        DashboardResponse response = new DashboardResponse();

        // Fetch User's Groups
        List<Group> myGroups = groupRepository.findGroupsByUserId(currentUserId);
        List<UUID> groupIds = myGroups.stream().map(Group::getId).collect(Collectors.toList());

        // -------------------------------------------------------------
        // 1 & 2. CALCULATE GLOBAL BALANCES & GROUP SUMMARY (Type-Safe!)
        // -------------------------------------------------------------
        Map<UUID, BigDecimal> groupBalanceMap = new HashMap<>();
        BigDecimal totalOwedToMe = BigDecimal.ZERO;
        BigDecimal totalIOwe = BigDecimal.ZERO;

        if (!groupIds.isEmpty()) {
            // FIXED: Catching the safe 'GroupBalance' projection interface
            List<GroupBalance> rawGroupBalances = groupLedgerPostingRepository.findGroupBalancesByUserId(currentUserId);

            for (GroupBalance row : rawGroupBalances) {
                UUID gId = row.getGroupId();
                BigDecimal gBal = row.getBalance() != null ? row.getBalance() : BigDecimal.ZERO;
                groupBalanceMap.put(gId, gBal);

                if (gBal.compareTo(BigDecimal.ZERO) > 0) {
                    totalOwedToMe = totalOwedToMe.add(gBal);
                } else if (gBal.compareTo(BigDecimal.ZERO) < 0) {
                    totalIOwe = totalIOwe.add(gBal.abs());
                }
            }
        }

        DashboardResponse.BalanceStats balanceStats = new DashboardResponse.BalanceStats();
        balanceStats.setTotalOwed(totalOwedToMe);
        balanceStats.setTotalOwe(totalIOwe);
        balanceStats.setNet(totalOwedToMe.subtract(totalIOwe));
        response.setBalance(balanceStats);

        // Map Groups Summary
        List<DashboardResponse.GroupSummary> groupSummaries = myGroups.stream().map(group -> {
            DashboardResponse.GroupSummary summary = new DashboardResponse.GroupSummary();
            summary.setId(group.getId());
            summary.setName(group.getName());
            summary.setDescription(group.getDescription());
            summary.setCategory(group.getGroupCategory());
            summary.setMemberCount(groupMemberRepository.countMembersByGroupId(group.getId()));
            summary.setUserBalance(groupBalanceMap.getOrDefault(group.getId(), BigDecimal.ZERO));
            return summary;
        }).collect(Collectors.toList());

        response.setGroups(groupSummaries);

        // -------------------------------------------------------------
        // 3. RECENT ACTIVITY
        // -------------------------------------------------------------
        List<DashboardResponse.ActivityLog> allActivities = new ArrayList<>();

        // FIXED: Passed PageRequest.of(0,5) to satisfy Top-K Pageable requirement
        for (Expense exp : expenseRepository.findRecentActivityForUser(currentUserId, PageRequest.of(0, 5))) {
            DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();
            log.setId(exp.getId());
            log.setDescription(exp.getDescription());
            log.setGroupName(groupRepository.findById(exp.getGroup_id()).map(Group::getName).orElse("Unknown Group"));
            log.setTimestamp(exp.getCreated_at().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
            log.setType("EXPENSE");
            log.setAmount(exp.getAmount());
            allActivities.add(log);
        }

        for (Settlement set : settlementRepository.findTop5ByPayerIdOrPayeeIdOrderByCreatedAtDesc(currentUserId, currentUserId)) {
            allActivities.add(getActivityLog(set));
        }

        allActivities.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));
        response.setRecentActivity(allActivities.stream().limit(5).collect(Collectors.toList()));

        // -------------------------------------------------------------
        // 4. DEBTS LIST (Greedy Debt Simplification Engine)
        // -------------------------------------------------------------
        response.setDebts(calculatePairwiseDebts(currentUserId, groupIds));

        logger.info("Dashboard generated successfully for userId={}", currentUserId);
        return response;
    }

    /**
     * Executes the Greedy Settlement Algorithm across all user groups to determine pairwise debts.
     */
    private List<DashboardResponse.DebtDetail> calculatePairwiseDebts(Long currentUserId, List<UUID> groupIds) {
        if (groupIds.isEmpty()) return new ArrayList<>();

        // FIXED: Catching the safe 'UserGroupBalance' projection interface
        List<UserGroupBalance> allLedgerRows = groupLedgerPostingRepository.findAllUserBalancesInGroups(groupIds);

        // Group rows by GroupID -> List of Member Balances
        Map<UUID, List<MemberBalance>> groupMembersMap = new HashMap<>();

        for (UserGroupBalance row : allLedgerRows) {
            UUID groupId = row.getGroupId();
            Long uId = row.getUserId();
            BigDecimal bal = row.getBalance() != null ? row.getBalance() : BigDecimal.ZERO;

            groupMembersMap.computeIfAbsent(groupId, k -> new ArrayList<>())
                    .add(new MemberBalance(uId, bal));
        }

        Map<Long, BigDecimal> netPairwiseDebts = new HashMap<>();

        for (List<MemberBalance> members : groupMembersMap.values()) {
            List<MemberBalance> creditors = new ArrayList<>();
            List<MemberBalance> debtors = new ArrayList<>();

            for (MemberBalance mb : members) {
                if (mb.balance.compareTo(BigDecimal.ZERO) > 0) creditors.add(mb);
                else if (mb.balance.compareTo(BigDecimal.ZERO) < 0) debtors.add(mb);
            }

            creditors.sort((a, b) -> b.balance.compareTo(a.balance));
            debtors.sort((a, b) -> a.balance.compareTo(b.balance));

            int cIdx = 0, dIdx = 0;
            while (cIdx < creditors.size() && dIdx < debtors.size()) {
                MemberBalance c = creditors.get(cIdx);
                MemberBalance d = debtors.get(dIdx);

                BigDecimal debtAmount = d.balance.abs();
                BigDecimal settledAmount = c.balance.min(debtAmount);

                if (d.userId.equals(currentUserId)) {
                    netPairwiseDebts.merge(c.userId, settledAmount.negate(), BigDecimal::add);
                } else if (c.userId.equals(currentUserId)) {
                    netPairwiseDebts.merge(d.userId, settledAmount, BigDecimal::add);
                }

                c.balance = c.balance.subtract(settledAmount);
                d.balance = d.balance.add(settledAmount);

                if (c.balance.compareTo(BigDecimal.ZERO) == 0) cIdx++;
                if (d.balance.compareTo(BigDecimal.ZERO) == 0) dIdx++;
            }
        }

        Set<Long> friendIds = netPairwiseDebts.keySet();
        Map<Long, User> friendMap = userRepository.findAllById(friendIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));

        List<DashboardResponse.DebtDetail> debtDetails = new ArrayList<>();
        for (Map.Entry<Long, BigDecimal> entry : netPairwiseDebts.entrySet()) {
            BigDecimal netAmount = entry.getValue().setScale(2, RoundingMode.HALF_UP);
            if (netAmount.compareTo(BigDecimal.ZERO) == 0) continue;

            User friend = friendMap.get(entry.getKey());
            if (friend == null) continue;

            DashboardResponse.DebtDetail detail = new DashboardResponse.DebtDetail();
            detail.setUserId(friend.getId());
            detail.setName(friend.getFull_name());
            detail.setAvatar(friend.getAvatar_url());
            detail.setAmount(netAmount.abs());

            if (netAmount.compareTo(BigDecimal.ZERO) > 0) {
                detail.setType("OWED"); // Green: They owe me
            } else {
                detail.setType("OWE");  // Red: I owe them
            }
            debtDetails.add(detail);
        }

        return debtDetails;
    }

    private static DashboardResponse.ActivityLog getActivityLog(Settlement set) {
        DashboardResponse.ActivityLog log = new DashboardResponse.ActivityLog();
        log.setDescription(set.getPayer().getFull_name() + " paid ₹" + set.getAmount() + " to " + set.getPayee().getFull_name());
        log.setGroupName("Settle Up");
        log.setTimestamp(set.getCreatedAt());
        log.setType("SETTLEMENT");
        log.setStatus(set.getStatus().name());
        log.setAmount(set.getAmount());
        return log;
    }

    private static class MemberBalance {
        final Long userId;
        BigDecimal balance;

        MemberBalance(Long userId, BigDecimal balance) {
            this.userId = userId;
            this.balance = balance;
        }
    }
}