package com.spendwise.service;

import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.dto.BudgetStatusDto;
import com.spendwise.model.dto.UpsertBudgetRequest;
import com.spendwise.model.entity.Budget;
import com.spendwise.model.entity.Category;
import com.spendwise.model.entity.User;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.JournalEntryRepository;
import com.spendwise.repository.UserRepository;
import com.spendwise.util.CurrencyUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

/**
 * Service for managing monthly category budgets, real-time burn tracking, and overrun alerts.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final JournalEntryRepository journalEntryRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<BudgetStatusDto> getBudgetsForMonth(UUID userId, int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        Map<UUID, BigDecimal> spendByCategory = loadCategorySpendMap(userId, startDate, endDate);
        List<Budget> budgets = budgetRepository.findAllByUserIdOrderByCreatedAtDesc(userId);

        LocalDate today = LocalDate.now();
        boolean isCurrentMonth = (today.getYear() == year && today.getMonthValue() == month);
        int daysElapsed = isCurrentMonth ? Math.max(1, today.getDayOfMonth()) : startDate.lengthOfMonth();
        int totalDays = startDate.lengthOfMonth();

        return budgets.stream()
                .filter(b -> !Boolean.TRUE.equals(b.getCategory().getArchived()))
                .map(b -> toStatusDto(b, spendByCategory.getOrDefault(b.getCategory().getId(), BigDecimal.ZERO), daysElapsed, totalDays))
                .sorted(Comparator.comparingDouble(BudgetStatusDto::percentUsed).reversed())
                .toList();
    }

    @Transactional
    public BudgetStatusDto upsertBudget(UUID userId, UpsertBudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Category category = categoryRepository.findByIdAndUserIdAndArchivedFalse(request.categoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.categoryId()));

        int threshold = request.alertThresholdPct() != null ? request.alertThresholdPct() : 80;

        Budget budget = budgetRepository.findByUserIdAndCategoryId(userId, category.getId())
                .orElseGet(() -> Budget.builder()
                        .user(user)
                        .category(category)
                        .build());

        budget.setMonthlyLimit(request.monthlyLimit());
        budget.setAlertThresholdPct(threshold);
        budget = budgetRepository.save(budget);

        log.info("Upserted budget {} for category {} limit {} user {}",
                budget.getId(), category.getName(), budget.getMonthlyLimit(), userId);

        LocalDate now = LocalDate.now();
        LocalDate startDate = now.withDayOfMonth(1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        Map<UUID, BigDecimal> spendMap = loadCategorySpendMap(userId, startDate, endDate);
        BigDecimal spent = spendMap.getOrDefault(category.getId(), BigDecimal.ZERO);

        return toStatusDto(budget, spent, Math.max(1, now.getDayOfMonth()), startDate.lengthOfMonth());
    }

    @Transactional
    public void deleteBudget(UUID userId, UUID budgetId) {
        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));
        budgetRepository.delete(budget);
        log.info("Deleted budget {} for user {}", budgetId, userId);
    }

    private Map<UUID, BigDecimal> loadCategorySpendMap(UUID userId, LocalDate startDate, LocalDate endDate) {
        List<Object[]> rows = journalEntryRepository.findCategorySpendForPeriod(userId, startDate, endDate);
        Map<UUID, BigDecimal> map = new HashMap<>();
        for (Object[] row : rows) {
            UUID catId = (UUID) row[0];
            BigDecimal amount = row[1] instanceof BigDecimal bd ? bd : new BigDecimal(row[1].toString());
            map.put(catId, amount);
        }
        return map;
    }

    private BudgetStatusDto toStatusDto(Budget b, BigDecimal spent, int daysElapsed, int totalDays) {
        BigDecimal limit = b.getMonthlyLimit();
        BigDecimal remaining = limit.subtract(spent);
        double pct = limit.compareTo(BigDecimal.ZERO) > 0
                ? spent.multiply(BigDecimal.valueOf(100))
                        .divide(limit, 1, RoundingMode.HALF_UP)
                        .doubleValue()
                : 0.0;

        BigDecimal projected = daysElapsed > 0
                ? spent.multiply(BigDecimal.valueOf(totalDays))
                        .divide(BigDecimal.valueOf(daysElapsed), 2, RoundingMode.HALF_UP)
                : spent;

        String status;
        if (spent.compareTo(limit) > 0) {
            status = "EXCEEDED";
        } else if (pct >= b.getAlertThresholdPct()) {
            status = "WARNING";
        } else {
            status = "HEALTHY";
        }

        Category cat = b.getCategory();
        return new BudgetStatusDto(
                b.getId(),
                cat.getId(),
                cat.getName(),
                cat.getIcon(),
                cat.getColor(),
                limit,
                CurrencyUtils.formatINR(limit),
                spent,
                CurrencyUtils.formatINR(spent),
                remaining,
                CurrencyUtils.formatINR(remaining.abs()),
                pct,
                projected,
                CurrencyUtils.formatINR(projected),
                b.getAlertThresholdPct(),
                status
        );
    }
}
