package com.resort.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.resort.dto.BookingResponse;
import com.resort.dto.ScanResponse;
import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.repository.BookingRepository;

/** The gate staff scans the guest's QR code; this decides whether to let them in. */
@Service
public class EntryService {

    private final BookingRepository bookingRepo;

    public EntryService(BookingRepository bookingRepo) {
        this.bookingRepo = bookingRepo;
    }

    @Transactional
    public ScanResponse scan(String token) {
        Optional<Booking> found = bookingRepo.findByQrToken(token.trim());
        if (found.isEmpty()) {
            return new ScanResponse(false, "Invalid QR code. No booking found.", null);
        }
        Booking b = found.get();
        BookingResponse view = BookingResponse.from(b);

        if (b.getStatus() == BookingStatus.CHECKED_IN) {
            String when = b.getCheckedInAt() == null ? "earlier"
                    : b.getCheckedInAt().format(DateTimeFormatter.ofPattern("dd MMM, hh:mm a"));
            return new ScanResponse(false, "Already used. Entry was recorded on " + when + ".", view);
        }
        if (b.getStatus() == BookingStatus.CANCELLED) {
            return new ScanResponse(false, "This booking was cancelled.", view);
        }
        if (b.getStatus() == BookingStatus.PENDING_PAYMENT) {
            return new ScanResponse(false, "Payment is not complete for this booking.", view);
        }

        LocalDate today = LocalDate.now();
        boolean dateOk;
        switch (b.getType()) {
            case ROOM:   // valid from check-in day until the night before check-out
                dateOk = !today.isBefore(b.getStartDate()) && today.isBefore(b.getEndDate());
                break;
            case FOOD:
                dateOk = true;
                break;
            default:     // tickets, passes, hall: only on the booked day
                dateOk = today.equals(b.getStartDate());
        }
        if (!dateOk) {
            return new ScanResponse(false, "This booking is not valid today. Booked date: " + b.getStartDate()
                    + (b.getEndDate().equals(b.getStartDate()) ? "" : " to " + b.getEndDate()) + ".", view);
        }

        b.setStatus(BookingStatus.CHECKED_IN);
        b.setCheckedInAt(LocalDateTime.now());
        return new ScanResponse(true, "Entry approved. Welcome!", BookingResponse.from(b));
    }
}
