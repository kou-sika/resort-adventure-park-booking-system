package com.resort.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.entity.BookingType;

public record BookingResponse(
        Long id,
        String bookingCode,
        BookingType type,
        String title,
        String details,
        LocalDate startDate,
        LocalDate endDate,
        String slot,
        Integer quantity,
        BigDecimal totalAmount,
        BookingStatus status,
        String qrToken,
        LocalDateTime createdAt,
        LocalDateTime checkedInAt,
        String customerName,
        String customerEmail) {

    public static BookingResponse from(Booking b) {
        // The QR token is only handed out once the booking has been paid for
        boolean paid = b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.CHECKED_IN;
        return new BookingResponse(
                b.getId(), b.getBookingCode(), b.getType(), b.getTitle(), b.getDetails(),
                b.getStartDate(), b.getEndDate(), b.getSlot(), b.getQuantity(), b.getTotalAmount(),
                b.getStatus(), paid ? b.getQrToken() : null, b.getCreatedAt(), b.getCheckedInAt(),
                b.getUser().getName(), b.getUser().getEmail());
    }
}
