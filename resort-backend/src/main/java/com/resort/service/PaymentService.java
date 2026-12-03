package com.resort.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.resort.dto.BookingResponse;
import com.resort.dto.PaymentRequest;
import com.resort.dto.PaymentResponse;
import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.entity.Payment;
import com.resort.entity.PaymentStatus;
import com.resort.entity.User;
import com.resort.exception.BadRequestException;
import com.resort.exception.NotFoundException;
import com.resort.repository.BookingRepository;
import com.resort.repository.PaymentRepository;

/**
 * SIMULATED payment gateway (no real money moves).
 * Test it like this:
 *   Card number ending in 0000  -> payment FAILS
 *   UPI id starting with "fail" -> payment FAILS
 *   anything else               -> payment SUCCEEDS
 * To go live later, replace the "fail" decision below with a Razorpay / Stripe call.
 */
@Service
public class PaymentService {

    private final BookingRepository bookingRepo;
    private final PaymentRepository paymentRepo;

    public PaymentService(BookingRepository bookingRepo, PaymentRepository paymentRepo) {
        this.bookingRepo = bookingRepo;
        this.paymentRepo = paymentRepo;
    }

    @Transactional
    public PaymentResponse pay(User user, PaymentRequest req) {
        Booking b = bookingRepo.findById(req.bookingId())
                .orElseThrow(() -> new NotFoundException("Booking not found"));
        if (!b.getUser().getId().equals(user.getId())) {
            throw new NotFoundException("Booking not found");
        }
        if (b.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new BadRequestException("This booking is not waiting for payment (it may have expired)");
        }

        String method = req.method().trim().toUpperCase();
        boolean fail;
        String last4 = null;

        if (method.equals("CARD")) {
            String digits = req.cardNumber() == null ? "" : req.cardNumber().replaceAll("\\D", "");
            if (digits.length() < 12 || digits.length() > 19) {
                throw new BadRequestException("Enter a valid card number");
            }
            last4 = digits.substring(digits.length() - 4);
            fail = digits.endsWith("0000");
        } else if (method.equals("UPI")) {
            String upi = req.upiId() == null ? "" : req.upiId().trim().toLowerCase();
            if (!upi.contains("@")) {
                throw new BadRequestException("Enter a valid UPI ID, e.g. name@upi");
            }
            fail = upi.startsWith("fail");
        } else if (method.equals("NETBANKING")) {
            fail = false;
        } else {
            throw new BadRequestException("Unsupported payment method");
        }

        Payment p = new Payment();
        p.setBooking(b);
        p.setAmount(b.getTotalAmount());
        p.setMethod(method);
        p.setCardLast4(last4);
        p.setTransactionId("TXN" + System.currentTimeMillis());
        p.setPaidAt(LocalDateTime.now());

        if (fail) {
            p.setStatus(PaymentStatus.FAILED);
            paymentRepo.save(p);
            return new PaymentResponse(false, "The bank declined this payment. Try another method.",
                    p.getTransactionId(), BookingResponse.from(b));
        }

        p.setStatus(PaymentStatus.SUCCESS);
        paymentRepo.save(p);

        b.setStatus(BookingStatus.CONFIRMED);
        b.setQrToken(UUID.randomUUID().toString());
        return new PaymentResponse(true, "Payment successful. Your booking is confirmed.",
                p.getTransactionId(), BookingResponse.from(b));
    }
}
