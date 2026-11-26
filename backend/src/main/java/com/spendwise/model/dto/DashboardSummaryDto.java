package com.spendwise.model.dto;

import java.math.BigDecimal;

/**
 * Dashboard summary for a given month: total income, total expense, net savings.
 */
public record DashboardSummaryDto(
        int year,
        int month,
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal netSavings,
        String formattedIncome,
        String formattedExpense,
        String formattedSavings
) {}
