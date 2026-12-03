package com.resort.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.resort.entity.Booking;
import com.resort.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBooking(Booking booking);
}
