package com.resort.dto;

import com.resort.entity.Role;

public record AuthResponse(String token, Long id, String name, String email, Role role) {
}
