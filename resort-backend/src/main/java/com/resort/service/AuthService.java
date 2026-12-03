package com.resort.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.resort.dto.AuthResponse;
import com.resort.dto.LoginRequest;
import com.resort.dto.RegisterRequest;
import com.resort.entity.Role;
import com.resort.entity.User;
import com.resort.exception.BadRequestException;
import com.resort.repository.UserRepository;
import com.resort.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository userRepo, PasswordEncoder encoder, JwtService jwt) {
        this.userRepo = userRepo;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmail(email)) {
            throw new BadRequestException("This email is already registered. Try logging in.");
        }
        User u = new User();
        u.setName(req.name().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(req.password()));
        u.setPhone(req.phone());
        u.setRole(Role.USER);
        userRepo.save(u);
        return toResponse(u);
    }

    public AuthResponse login(LoginRequest req) {
        User u = userRepo.findByEmail(req.email().trim().toLowerCase())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));
        if (!encoder.matches(req.password(), u.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }
        return toResponse(u);
    }

    private AuthResponse toResponse(User u) {
        return new AuthResponse(jwt.generateToken(u), u.getId(), u.getName(), u.getEmail(), u.getRole());
    }
}
