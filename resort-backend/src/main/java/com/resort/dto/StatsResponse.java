package com.resort.dto;

import java.math.BigDecimal;
import java.util.Map;

public record StatsResponse(
        long totalBookings,
        long paidBookings,
        long pendingPayments,
        long cancelled,
        long checkedIn,
        BigDecimal revenue,
        Map<String, Long> bookingsByType,
        Map<String, BigDecimal> revenueByType) {
}
