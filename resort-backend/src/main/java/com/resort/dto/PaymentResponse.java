package com.resort.dto;

public record PaymentResponse(boolean success, String message, String transactionId, BookingResponse booking) {
}
