package com.spendwise.model.dto;

import java.math.BigDecimal;

/**
 * Category-level spending or income breakdown.
 */
public record CategoryBreakdownDto(
        String categoryName,
        String icon,
        String color,
        BigDecimal totalAmount,
        String formattedAmount,
        double percentage
) {}
