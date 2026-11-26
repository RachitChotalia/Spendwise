package com.spendwise.model.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Request to create a new double-entry transaction.
 */
public record TransactionRequest(

        @NotBlank(message = "Description is required")
        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        LocalDate entryDate,

        UUID categoryId,

        @NotNull(message = "At least two lines are required")
        @Size(min = 2, message = "A journal entry must have at least 2 lines")
        @Valid
        List<LineItem> lines
) {
    /**
     * Single debit or credit line.
     */
    public record LineItem(

            @NotNull(message = "Account ID is required")
            UUID accountId,

            @NotNull(message = "Amount is required")
            BigDecimal amount
    ) {}
}
