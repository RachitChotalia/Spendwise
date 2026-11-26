package com.spendwise.model.dto;

import java.math.BigDecimal;

/**
 * Monthly spending/income trend data point.
 */
public record MonthlyTrendDto(
        int year,
        int month,
        String label,
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        String formattedIncome,
        String formattedExpense
) {}
