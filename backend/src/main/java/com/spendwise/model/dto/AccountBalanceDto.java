package com.spendwise.model.dto;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Balance of a single account (sum of all journal lines for that account).
 */
public record AccountBalanceDto(
        UUID accountId,
        String accountName,
        String accountType,
        BigDecimal balance,
        String formattedBalance
) {}
