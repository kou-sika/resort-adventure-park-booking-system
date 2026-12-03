package com.resort.dto;

import java.math.BigDecimal;
import java.util.List;

/** The answer to "how much will this cost and is it available?" */
public record PriceQuote(
        String title,
        String details,
        BigDecimal baseTotal,      // price before dynamic pricing
        BigDecimal total,          // price after dynamic pricing
        List<String> factors,      // why the price changed (weekend, peak season, ...)
        boolean available,
        int remaining,
        String message) {
}
