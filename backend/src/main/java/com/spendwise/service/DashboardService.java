package com.spendwise.service;

import com.spendwise.model.dto.*;
import com.spendwise.model.entity.AccountType;
import com.spendwise.repository.AccountRepository;
import com.spendwise.repository.JournalEntryRepository;
import com.spendwise.util.CurrencyUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;

/**
 * Service for dashboard aggregation queries.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final JournalEntryRepository journalEntryRepository;
    private final AccountRepository accountRepository;

    /**
     * Computes the monthly summary (total income, total expense, net savings)
     * for a given month and year.
     *
     * @param userId the authenticated user's UUID
     * @param year   the year
     * @param month  the month (1-12)
     * @return dashboard summary with formatted INR values
     */
    @Transactional(readOnly = true)
    public DashboardSummaryDto getMonthlySummary(UUID userId, int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        List<Object[]> rows = journalEntryRepository.findMonthlyTotalsByType(userId, startDate, endDate);

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;

        for (Object[] row : rows) {
            AccountType type;
            if (row[2] instanceof AccountType) {
                type = (AccountType) row[2];
            } else {
                type = AccountType.valueOf(row[2].toString());
            }
            BigDecimal amount = toBigDecimal(row[3]);

            if (type == AccountType.INCOME) {
                totalIncome = totalIncome.add(amount);
            } else if (type == AccountType.EXPENSE) {
                totalExpense = totalExpense.add(amount);
            }
        }

        BigDecimal netSavings = totalIncome.subtract(totalExpense);

        return new DashboardSummaryDto(
                year, month,
                totalIncome, totalExpense, netSavings,
                CurrencyUtils.formatINR(totalIncome),
                CurrencyUtils.formatINR(totalExpense),
                CurrencyUtils.formatINR(netSavings)
        );
    }

    /**
     * Computes category-level expense breakdown for a given month.
     *
     * @param userId the authenticated user's UUID
     * @param year   the year
     * @param month  the month (1-12)
     * @return list of category breakdowns sorted by amount descending
     */
    @Transactional(readOnly = true)
    public List<CategoryBreakdownDto> getCategoryBreakdown(UUID userId, int year, int month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        List<Object[]> rows = journalEntryRepository.findCategoryBreakdown(userId, startDate, endDate);

        // Calculate total for percentage computation
        BigDecimal grandTotal = rows.stream()
                .map(row -> toBigDecimal(row[3]))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return rows.stream()
                .map(row -> {
                    String categoryName = row[0] != null ? (String) row[0] : "Uncategorized";
                    String icon = row[1] != null ? (String) row[1] : "help-circle";
                    String color = row[2] != null ? (String) row[2] : "#808080";
                    BigDecimal amount = toBigDecimal(row[3]);

                    double percentage = grandTotal.compareTo(BigDecimal.ZERO) > 0
                            ? amount.divide(grandTotal, 4, RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100))
                                    .doubleValue()
                            : 0.0;

                    return new CategoryBreakdownDto(
                            categoryName, icon, color,
                            amount,
                            CurrencyUtils.formatINR(amount),
                            percentage
                    );
                })
                .toList();
    }

    /**
     * Returns monthly income and expense totals for the last N months
     * for trend visualization.
     *
     * @param userId the authenticated user's UUID
     * @param months number of months to look back (e.g. 6, 12)
     * @return list of monthly trend data points
     */
    @Transactional(readOnly = true)
    public List<MonthlyTrendDto> getSpendingTrend(UUID userId, int months) {
        LocalDate since = LocalDate.now().minusMonths(months - 1).withDayOfMonth(1);
        LocalDate endDate = LocalDate.now();

        List<Object[]> monthlyTotals = journalEntryRepository.findMonthlyTotalsByType(
                userId, since, endDate);

        // Group by year-month
        Map<String, BigDecimal[]> grouped = new LinkedHashMap<>();

        // Pre-populate all months
        LocalDate cursor = since;
        while (!cursor.isAfter(endDate)) {
            String key = cursor.getYear() + "-" + cursor.getMonthValue();
            grouped.put(key, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO}); // [income, expense]
            cursor = cursor.plusMonths(1);
        }

        for (Object[] row : monthlyTotals) {
            int yr = ((Number) row[0]).intValue();
            int mo = ((Number) row[1]).intValue();
            AccountType type;
            if (row[2] instanceof AccountType) {
                type = (AccountType) row[2];
            } else {
                type = AccountType.valueOf(row[2].toString());
            }
            BigDecimal amount = toBigDecimal(row[3]);

            String key = yr + "-" + mo;
            BigDecimal[] pair = grouped.get(key);
            if (pair != null) {
                if (type == AccountType.INCOME) {
                    pair[0] = pair[0].add(amount);
                } else if (type == AccountType.EXPENSE) {
                    pair[1] = pair[1].add(amount);
                }
            }
        }

        return grouped.entrySet().stream()
                .map(e -> {
                    String[] parts = e.getKey().split("-");
                    int yr = Integer.parseInt(parts[0]);
                    int mo = Integer.parseInt(parts[1]);
                    BigDecimal income = e.getValue()[0];
                    BigDecimal expense = e.getValue()[1];
                    String label = Month.of(mo).getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                            + " " + yr;

                    return new MonthlyTrendDto(
                            yr, mo, label,
                            income, expense,
                            CurrencyUtils.formatINR(income),
                            CurrencyUtils.formatINR(expense)
                    );
                })
                .toList();
    }

    /**
     * Returns the balance for every account belonging to the user.
     *
     * @param userId the authenticated user's UUID
     * @return list of account balances
     */
    @Transactional(readOnly = true)
    public List<AccountBalanceDto> getAccountBalances(UUID userId) {
        List<Object[]> rows = accountRepository.findAccountBalancesByUserId(userId);

        return rows.stream()
                .map(row -> {
                    UUID accountId = (UUID) row[0];
                    String name = (String) row[1];
                    AccountType type = (AccountType) row[2];
                    BigDecimal balance = toBigDecimal(row[3]);

                    return new AccountBalanceDto(
                            accountId, name, type.name(),
                            balance,
                            CurrencyUtils.formatINR(balance)
                    );
                })
                .toList();
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) return BigDecimal.ZERO;
        if (value instanceof BigDecimal bd) return bd;
        if (value instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return new BigDecimal(value.toString());
    }
}
