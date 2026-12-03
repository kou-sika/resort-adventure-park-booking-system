package com.resort.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.resort.dto.BookingRequest;
import com.resort.dto.BookingRequest.FoodLine;
import com.resort.dto.BookingResponse;
import com.resort.dto.PriceQuote;
import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.entity.BookingType;
import com.resort.entity.Payment;
import com.resort.entity.PaymentStatus;
import com.resort.entity.Role;
import com.resort.entity.User;
import com.resort.exception.BadRequestException;
import com.resort.exception.NotFoundException;
import com.resort.repository.BookingRepository;
import com.resort.repository.PaymentRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepo;
    private final PaymentRepository paymentRepo;
    private final PricingService pricing;

    public BookingService(BookingRepository bookingRepo, PaymentRepository paymentRepo, PricingService pricing) {
        this.bookingRepo = bookingRepo;
        this.paymentRepo = paymentRepo;
        this.pricing = pricing;
    }

    /** Creates a booking in PENDING_PAYMENT state. It holds the spots for 15 minutes. */
    @Transactional
    public BookingResponse create(User user, BookingRequest r) {
        PriceQuote q = pricing.quote(r);
        if (!q.available()) {
            throw new BadRequestException(q.message());
        }

        LocalDate start = r.type() == BookingType.FOOD ? LocalDate.now() : r.startDate();

        Booking b = new Booking();
        b.setBookingCode("RSV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        b.setUser(user);
        b.setType(r.type());
        b.setItemId(r.itemId());
        b.setTitle(q.title());
        b.setDetails(q.details());
        b.setStartDate(start);
        b.setEndDate(r.type() == BookingType.ROOM ? r.endDate() : start);
        b.setSlot(r.slot());
        b.setQuantity(quantityFor(r));
        b.setTotalAmount(q.total());
        b.setStatus(BookingStatus.PENDING_PAYMENT);
        b.setCreatedAt(LocalDateTime.now());
        return BookingResponse.from(bookingRepo.save(b));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> myBookings(User user) {
        return bookingRepo.findByUserOrderByCreatedAtDesc(user).stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getOne(User user, Long id) {
        return BookingResponse.from(findAllowed(user, id));
    }

    @Transactional
    public BookingResponse cancel(User user, Long id) {
        Booking b = findAllowed(user, id);
        if (b.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking is already cancelled");
        }
        if (b.getStatus() == BookingStatus.CHECKED_IN) {
            throw new BadRequestException("You cannot cancel after check-in");
        }
        if (b.getStatus() == BookingStatus.CONFIRMED) {
            if (b.getType() == BookingType.FOOD) {
                throw new BadRequestException("Paid food orders cannot be cancelled");
            }
            if (!b.getStartDate().isAfter(LocalDate.now())) {
                throw new BadRequestException("Paid bookings can be cancelled only before the visit date");
            }
            // simulated refund
            for (Payment p : paymentRepo.findByBooking(b)) {
                if (p.getStatus() == PaymentStatus.SUCCESS) {
                    p.setStatus(PaymentStatus.REFUNDED);
                }
            }
        }
        b.setStatus(BookingStatus.CANCELLED);
        return BookingResponse.from(b);
    }

    /** Every minute: free up spots held by bookings that were not paid within 15 minutes. */
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void expireUnpaidBookings() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(15);
        for (Booking b : bookingRepo.findByStatusAndCreatedAtBefore(BookingStatus.PENDING_PAYMENT, cutoff)) {
            b.setStatus(BookingStatus.CANCELLED);
        }
    }

    // ----------------------------------------------------------------- helpers
    private Booking findAllowed(User user, Long id) {
        Booking b = bookingRepo.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
        boolean owner = b.getUser().getId().equals(user.getId());
        if (!owner && user.getRole() != Role.ADMIN) {
            throw new NotFoundException("Booking not found");
        }
        return b;
    }

    private int quantityFor(BookingRequest r) {
        if (r.type() == BookingType.HALL) {
            return 1;
        }
        if (r.type() == BookingType.FOOD) {
            int sum = 0;
            for (FoodLine l : r.foodItems()) {
                sum += l.qty();
            }
            return sum;
        }
        return r.quantity() == null ? 1 : r.quantity();
    }
}
