package com.spendwise.model.dto;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Budget status DTO including real-time spend, burn projection, and alert level.
 */
public record BudgetStatusDto(
        UUID id,
        UUID categoryId,
        String categoryName,
        String categoryIcon,
        String categoryColor,
        BigDecimal monthlyLimit,
        String formattedLimit,
        BigDecimal spent,
        String formattedSpent,
        BigDecimal remaining,
        String formattedRemaining,
        double percentUsed,
        BigDecimal projectedSpend,
        String formattedProjectedSpend,
        int alertThresholdPct,
        String status
) {}
