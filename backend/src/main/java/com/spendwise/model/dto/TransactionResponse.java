package com.spendwise.model.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Response representing a persisted journal entry with its lines and reversal metadata.
 */
public record TransactionResponse(
        UUID id,
        String description,
        LocalDate entryDate,
        String categoryName,
        UUID categoryId,
        Instant createdAt,
        boolean reversed,
        boolean reversal,
        UUID linkedEntryId,
        List<LineItemResponse> lines
) {
    public record LineItemResponse(
            UUID id,
            UUID accountId,
            String accountName,
            String accountType,
            BigDecimal amount,
            String formattedAmount
    ) {}
}
