package com.spendwise.model.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Request payload to create or update a monthly category budget.
 */
public record UpsertBudgetRequest(
        @NotNull(message = "Category is required")
        UUID categoryId,

        @NotNull(message = "Monthly limit is required")
        @DecimalMin(value = "1.00", message = "Monthly limit must be at least ₹1")
        BigDecimal monthlyLimit,

        @Min(value = 1, message = "Threshold must be between 1 and 100")
        @Max(value = 100, message = "Threshold must be between 1 and 100")
        Integer alertThresholdPct
) {}
