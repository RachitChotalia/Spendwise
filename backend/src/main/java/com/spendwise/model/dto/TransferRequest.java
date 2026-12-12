package com.spendwise.model.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Request payload for transferring funds between two balance-sheet accounts.
 */
public record TransferRequest(
        @NotNull(message = "Source account is required")
        UUID fromAccountId,

        @NotNull(message = "Destination account is required")
        UUID toAccountId,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Transfer amount must be positive")
        BigDecimal amount,

        String description,

        LocalDate entryDate
) {}
