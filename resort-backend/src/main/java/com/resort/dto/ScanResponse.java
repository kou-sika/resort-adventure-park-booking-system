package com.resort.dto;

public record ScanResponse(boolean valid, String message, BookingResponse booking) {
}
