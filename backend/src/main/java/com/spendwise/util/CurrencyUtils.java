package com.spendwise.util;

import com.ibm.icu.text.NumberFormat;

import java.math.BigDecimal;
import java.util.Locale;

/**
 * Utility class for formatting monetary values in Indian Rupees (INR).
 * Uses ICU4J for proper Indian number grouping (lakhs, crores).
 */
public final class CurrencyUtils {

    /** Indian English locale for INR formatting. */
    private static final Locale INDIA_LOCALE = new Locale("en", "IN");

    private CurrencyUtils() {
        // utility class
    }

    /**
     * Formats a BigDecimal as INR with Indian number grouping.
     * <p>Example: 1234567.50 → ₹12,34,567.50</p>
     *
     * @param amount the amount to format
     * @return formatted INR string
     */
    public static String formatINR(BigDecimal amount) {
        if (amount == null) {
            return "₹0.00";
        }
        NumberFormat nf = NumberFormat.getCurrencyInstance(INDIA_LOCALE);
        nf.setMinimumFractionDigits(2);
        nf.setMaximumFractionDigits(2);
        return nf.format(amount);
    }

    /**
     * Formats a BigDecimal as a plain Indian-grouped number (no currency symbol).
     * <p>Example: 1234567.50 → 12,34,567.50</p>
     *
     * @param amount the amount to format
     * @return formatted number string
     */
    public static String formatIndianNumber(BigDecimal amount) {
        if (amount == null) {
            return "0.00";
        }
        NumberFormat nf = NumberFormat.getNumberInstance(INDIA_LOCALE);
        nf.setMinimumFractionDigits(2);
        nf.setMaximumFractionDigits(2);
        return nf.format(amount);
    }
}
