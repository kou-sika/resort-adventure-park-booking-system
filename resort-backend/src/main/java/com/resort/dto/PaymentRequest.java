package com.resort.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PaymentRequest(
        @NotNull(message = "Booking is required") Long bookingId,
        @NotBlank(message = "Choose a payment method") String method,   // CARD | UPI | NETBANKING
        String cardNumber,
        String upiId) {
}
