package com.patil.gbg.expense.service;

import com.patil.gbg.expense.dto.AddExpenseDto;
import com.patil.gbg.expense.dto.ExpenseRequest;
import com.patil.gbg.expense.dto.ExpenseSplitDto;
import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.expense.repository.ExpenseRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Expense createExpense(ExpenseRequest dto) {
        Long currentUserId = LoggedInUserProvider.getUserId();

        // 1. Fetch Creator and Payer
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Creator not found"));
        User payer = userRepository.findById(dto.getPayerId())
                .orElseThrow(() -> new RuntimeException("Payer not found"));

        // 2. Validate Split Math
        BigDecimal totalSplitAmount = dto.getSplits().stream()
                .map(ExpenseSplitDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Allow a tiny margin of error for frontend rounding (e.g., 100 / 3 = 33.33)
        if (totalSplitAmount.subtract(dto.getAmount()).abs().compareTo(new BigDecimal("0.10")) > 0) {
            throw new RuntimeException("The split amounts do not add up to the total expense amount.");
        }

        // 3. Build the Expense Entity
        Expense expense = new Expense();
        expense.setAmount(dto.getAmount());
        expense.setDescription(dto.getDescription());
        expense.setGroupId(dto.getGroupId());
        expense.setPayer(payer);
        expense.setCreator(creator);
        expense.setCreatedBy(currentUserId);
        expense.setUpdatedBy(currentUserId);
        expense.setTime(LocalDateTime.now());
        expense.setExpenseCategory(dto.getExpenseCategory());
        expense.setTypeCategory(dto.getCategory());
        expense.setDeleted(false);

        // 4. Build the Splits
        for (ExpenseSplitDto splitDto : dto.getSplits()) {
            // Optimization: If a user's split is 0, don't save it to the DB
            if (splitDto.getAmount().compareTo(BigDecimal.ZERO) == 0) {
                continue;
            }

            User splitUser = userRepository.findById(splitDto.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found in split: " + splitDto.getUserId()));

            Split split = new Split();
            split.setExpense(expense);
            split.setForPaidUser(splitUser);
            split.setAmount(splitDto.getAmount());

            // Link split to the expense's internal list so CascadeType.ALL saves them together
            expense.getSplits().add(split);
        }

        // 5. Save everything (Expense + Splits) in one shot
        Expense savedExpense = expenseRepository.save(expense);

        // Optional: If you created a HistoryRepository, you can log the creation event here.
        // historyService.logHistory(savedExpense.getGroupId(), ReferenceType.EXPENSE, savedExpense.getId(), Action.CREATED, savedExpense.getAmount());

        return savedExpense;
    }
}