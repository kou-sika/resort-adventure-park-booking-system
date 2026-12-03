package com.resort.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.resort.dto.BookingRequest;
import com.resort.dto.BookingResponse;
import com.resort.entity.User;
import com.resort.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public BookingResponse create(@AuthenticationPrincipal User user, @RequestBody BookingRequest req) {
        return bookingService.create(user, req);
    }

    @GetMapping("/my")
    public List<BookingResponse> mine(@AuthenticationPrincipal User user) {
        return bookingService.myBookings(user);
    }

    @GetMapping("/{id}")
    public BookingResponse one(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return bookingService.getOne(user, id);
    }

    @PostMapping("/{id}/cancel")
    public BookingResponse cancel(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return bookingService.cancel(user, id);
    }
}
