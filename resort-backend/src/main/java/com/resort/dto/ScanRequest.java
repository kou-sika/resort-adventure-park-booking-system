package com.resort.dto;

import jakarta.validation.constraints.NotBlank;

public record ScanRequest(@NotBlank(message = "QR token is required") String token) {
}
