package com.resort.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.resort.dto.BookingResponse;
import com.resort.dto.StatsResponse;
import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.repository.BookingRepository;

@Service
public class AdminService {

    private final BookingRepository bookingRepo;

    public AdminService(BookingRepository bookingRepo) {
        this.bookingRepo = bookingRepo;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> allBookings() {
        return bookingRepo.findAllByOrderByCreatedAtDesc().stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StatsResponse stats() {
        List<Booking> all = bookingRepo.findAll();
        Predicate<Booking> isPaid = b -> b.getStatus() == BookingStatus.CONFIRMED
                || b.getStatus() == BookingStatus.CHECKED_IN;

        List<Booking> paid = all.stream().filter(isPaid).toList();
        BigDecimal revenue = paid.stream().map(Booking::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> byType = paid.stream()
                .collect(Collectors.groupingBy(b -> b.getType().name(), Collectors.counting()));
        Map<String, BigDecimal> revenueByType = paid.stream()
                .collect(Collectors.groupingBy(b -> b.getType().name(),
                        Collectors.reducing(BigDecimal.ZERO, Booking::getTotalAmount, BigDecimal::add)));

        return new StatsResponse(
                all.size(),
                paid.size(),
                all.stream().filter(b -> b.getStatus() == BookingStatus.PENDING_PAYMENT).count(),
                all.stream().filter(b -> b.getStatus() == BookingStatus.CANCELLED).count(),
                all.stream().filter(b -> b.getStatus() == BookingStatus.CHECKED_IN).count(),
                revenue, byType, revenueByType);
    }
}
