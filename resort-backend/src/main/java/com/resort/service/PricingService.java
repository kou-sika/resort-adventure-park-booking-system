package com.resort.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.MonthDay;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.resort.dto.BookingRequest;
import com.resort.dto.BookingRequest.FoodLine;
import com.resort.dto.PriceQuote;
import com.resort.entity.Attraction;
import com.resort.entity.EventHall;
import com.resort.entity.MenuItem;
import com.resort.entity.Room;
import com.resort.exception.BadRequestException;
import com.resort.exception.NotFoundException;
import com.resort.repository.AttractionRepository;
import com.resort.repository.BookingRepository;
import com.resort.repository.EventHallRepository;
import com.resort.repository.MenuItemRepository;
import com.resort.repository.RoomRepository;

/**
 * Works out the price AND checks availability for every booking type.
 *
 * Dynamic pricing rules (applied per night / per visit day, added together):
 *   Weekend (Sat, Sun)            +20%
 *   Peak season                   +25%   (15 Dec - 5 Jan, 1 Apr - 15 Jun)
 *   Demand (how full that day is) +5% at 50%, +15% at 70%, +30% at 90%
 *   Early bird (30+ days ahead)   -10%
 *   Last-minute (<=2 days, <30% full) -10%
 */
@Service
public class PricingService {

    private static final List<String> HALL_SLOTS = List.of("MORNING", "EVENING", "FULL_DAY");

    private final RoomRepository roomRepo;
    private final AttractionRepository attractionRepo;
    private final MenuItemRepository menuRepo;
    private final EventHallRepository hallRepo;
    private final BookingRepository bookingRepo;

    public PricingService(RoomRepository roomRepo, AttractionRepository attractionRepo,
                          MenuItemRepository menuRepo, EventHallRepository hallRepo,
                          BookingRepository bookingRepo) {
        this.roomRepo = roomRepo;
        this.attractionRepo = attractionRepo;
        this.menuRepo = menuRepo;
        this.hallRepo = hallRepo;
        this.bookingRepo = bookingRepo;
    }

    public PriceQuote quote(BookingRequest r) {
        if (r.type() == null) {
            throw new BadRequestException("Please choose what you want to book");
        }
        switch (r.type()) {
            case ROOM:
                return quoteRoom(r);
            case FOOD:
                return quoteFood(r);
            case HALL:
                return quoteHall(r);
            default:
                return quoteAttraction(r);   // ACTIVITY, POOL_PASS, ADVENTURE_TICKET
        }
    }

    // ------------------------------------------------------------------ rooms
    private PriceQuote quoteRoom(BookingRequest r) {
        Room room = roomRepo.findById(requireId(r)).orElseThrow(() -> new NotFoundException("Room not found"));
        LocalDate in = r.startDate();
        LocalDate out = r.endDate();
        if (in == null || out == null || !out.isAfter(in)) {
            throw new BadRequestException("Check-out must be after check-in");
        }
        if (in.isBefore(LocalDate.now())) {
            throw new BadRequestException("Check-in date cannot be in the past");
        }
        long nights = ChronoUnit.DAYS.between(in, out);
        if (nights > 30) {
            throw new BadRequestException("You can book up to 30 nights at a time");
        }
        int rooms = qty(r);
        int guests = r.guests() == null ? 1 : r.guests();
        if (guests < 1) {
            throw new BadRequestException("Add at least one guest");
        }
        if (guests > room.getCapacity() * rooms) {
            throw new BadRequestException(room.getName() + " fits " + room.getCapacity()
                    + " guests per room. Add another room or reduce the guests.");
        }

        BigDecimal base = room.getBasePrice().multiply(BigDecimal.valueOf(rooms * nights));
        BigDecimal total = BigDecimal.ZERO;
        Set<String> factors = new LinkedHashSet<>();
        int remaining = room.getInventory();

        for (LocalDate d = in; d.isBefore(out); d = d.plusDays(1)) {
            long booked = bookingRepo.sumRoomUnits(r.type(), room.getId(), d);
            remaining = (int) Math.min(remaining, room.getInventory() - booked);
            double occupancy = (double) booked / room.getInventory();
            double m = multiplier(d, occupancy, factors);
            total = total.add(room.getBasePrice().multiply(BigDecimal.valueOf(m)).multiply(BigDecimal.valueOf(rooms)));
        }
        total = total.setScale(2, RoundingMode.HALF_UP);
        boolean ok = remaining >= rooms;
        String details = rooms + " room(s), " + nights + " night(s), " + guests + " guest(s)";
        return new PriceQuote(room.getName(), details, base.setScale(2, RoundingMode.HALF_UP), total,
                new ArrayList<>(factors), ok, Math.max(remaining, 0),
                ok ? "Available" : "Only " + Math.max(remaining, 0) + " room(s) left for these dates");
    }

    // ------------------------------------- activities, pool passes, adventure tickets
    private PriceQuote quoteAttraction(BookingRequest r) {
        Attraction a = attractionRepo.findById(requireId(r)).orElseThrow(() -> new NotFoundException("Item not found"));
        if (a.getType() != r.type()) {
            throw new BadRequestException("This item does not match the booking type");
        }
        LocalDate day = r.startDate();
        if (day == null) {
            throw new BadRequestException("Choose a visit date");
        }
        if (day.isBefore(LocalDate.now())) {
            throw new BadRequestException("Visit date cannot be in the past");
        }
        int people = qty(r);
        long booked = bookingRepo.sumDayUnits(a.getType(), a.getId(), day);
        int remaining = (int) Math.max(0, a.getDailyCapacity() - booked);
        double occupancy = (double) booked / a.getDailyCapacity();

        Set<String> factors = new LinkedHashSet<>();
        double m = multiplier(day, occupancy, factors);
        BigDecimal base = a.getPrice().multiply(BigDecimal.valueOf(people)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = a.getPrice().multiply(BigDecimal.valueOf(m))
                .multiply(BigDecimal.valueOf(people)).setScale(2, RoundingMode.HALF_UP);
        boolean ok = remaining >= people;
        return new PriceQuote(a.getName(), people + " x " + a.getName() + " on " + day, base, total,
                new ArrayList<>(factors), ok, remaining,
                ok ? "Available" : "Only " + remaining + " spot(s) left on this day");
    }

    // ------------------------------------------------------------- event halls
    private PriceQuote quoteHall(BookingRequest r) {
        EventHall hall = hallRepo.findById(requireId(r)).orElseThrow(() -> new NotFoundException("Hall not found"));
        LocalDate day = r.startDate();
        if (day == null) {
            throw new BadRequestException("Choose an event date");
        }
        if (day.isBefore(LocalDate.now())) {
            throw new BadRequestException("Event date cannot be in the past");
        }
        String slot = r.slot();
        if (slot == null || !HALL_SLOTS.contains(slot)) {
            throw new BadRequestException("Choose a session: morning, evening or full day");
        }
        int guests = r.guests() == null ? 0 : r.guests();
        if (guests < 1) {
            throw new BadRequestException("Enter the number of guests");
        }
        if (guests > hall.getCapacity()) {
            throw new BadRequestException(hall.getName() + " holds up to " + hall.getCapacity() + " guests");
        }

        double slotFactor = "FULL_DAY".equals(slot) ? 1.7 : 1.0;
        BigDecimal base = hall.getPricePerSession().multiply(BigDecimal.valueOf(slotFactor)).setScale(2, RoundingMode.HALF_UP);
        Set<String> factors = new LinkedHashSet<>();
        double m = multiplier(day, -1, factors);   // -1 = no demand-based pricing for halls
        BigDecimal total = base.multiply(BigDecimal.valueOf(m)).setScale(2, RoundingMode.HALF_UP);

        // a FULL_DAY booking clashes with everything; a half-day clashes with itself and FULL_DAY
        List<String> clashing = "FULL_DAY".equals(slot) ? HALL_SLOTS : List.of(slot, "FULL_DAY");
        boolean ok = bookingRepo.countHallConflicts(hall.getId(), day, clashing) == 0;

        String eventType = (r.eventType() == null || r.eventType().isBlank()) ? "Event" : r.eventType().trim();
        String details = eventType + ", " + guests + " guests, " + slot.replace('_', ' ').toLowerCase() + " session on " + day;
        return new PriceQuote(hall.getName(), details, base, total, new ArrayList<>(factors), ok, ok ? 1 : 0,
                ok ? "Available" : "This hall is already booked for that session");
    }

    // ------------------------------------------------------- restaurant orders
    private PriceQuote quoteFood(BookingRequest r) {
        if (r.foodItems() == null || r.foodItems().isEmpty()) {
            throw new BadRequestException("Add at least one dish to your order");
        }
        BigDecimal total = BigDecimal.ZERO;
        StringBuilder sb = new StringBuilder();
        for (FoodLine line : r.foodItems()) {
            if (line.menuItemId() == null || line.qty() == null || line.qty() < 1) {
                throw new BadRequestException("Invalid dish in your order");
            }
            MenuItem item = menuRepo.findById(line.menuItemId())
                    .orElseThrow(() -> new NotFoundException("Dish not found"));
            if (!item.isAvailable()) {
                throw new BadRequestException(item.getName() + " is not available right now");
            }
            total = total.add(item.getPrice().multiply(BigDecimal.valueOf(line.qty())));
            if (sb.length() > 0) {
                sb.append(", ");
            }
            sb.append(line.qty()).append(" x ").append(item.getName());
        }
        String service = r.slot() == null ? "DINE_IN" : r.slot();
        String details = service.replace('_', ' ').toLowerCase() + ": " + sb;
        total = total.setScale(2, RoundingMode.HALF_UP);
        return new PriceQuote("Restaurant order", details, total, total, new ArrayList<>(), true, 999, "Ready to order");
    }

    // ---------------------------------------------------------- dynamic pricing
    /**
     * @param occupancy 0.0 - 1.0 (how full that day already is); pass a negative number to skip demand pricing
     */
    double multiplier(LocalDate day, double occupancy, Set<String> factors) {
        double m = 1.0;

        DayOfWeek dow = day.getDayOfWeek();
        if (dow == DayOfWeek.SATURDAY || dow == DayOfWeek.SUNDAY) {
            m += 0.20;
            factors.add("Weekend rate +20%");
        }
        if (isPeakSeason(day)) {
            m += 0.25;
            factors.add("Peak season +25%");
        }
        if (occupancy >= 0) {
            if (occupancy >= 0.90) {
                m += 0.30;
                factors.add("Almost sold out +30%");
            } else if (occupancy >= 0.70) {
                m += 0.15;
                factors.add("High demand +15%");
            } else if (occupancy >= 0.50) {
                m += 0.05;
                factors.add("Filling up +5%");
            }
        }
        long daysAhead = ChronoUnit.DAYS.between(LocalDate.now(), day);
        if (daysAhead >= 30) {
            m -= 0.10;
            factors.add("Early bird -10%");
        } else if (occupancy >= 0 && occupancy < 0.30 && daysAhead <= 2) {
            m -= 0.10;
            factors.add("Last-minute deal -10%");
        }
        return m;
    }

    private boolean isPeakSeason(LocalDate day) {
        MonthDay md = MonthDay.from(day);
        boolean newYear = !md.isBefore(MonthDay.of(12, 15)) || !md.isAfter(MonthDay.of(1, 5));
        boolean summer = !md.isBefore(MonthDay.of(4, 1)) && !md.isAfter(MonthDay.of(6, 15));
        return newYear || summer;
    }

    // ----------------------------------------------------------------- helpers
    private Long requireId(BookingRequest r) {
        if (r.itemId() == null) {
            throw new BadRequestException("Please choose an item to book");
        }
        return r.itemId();
    }

    private int qty(BookingRequest r) {
        int q = r.quantity() == null ? 1 : r.quantity();
        if (q < 1) {
            throw new BadRequestException("Quantity must be at least 1");
        }
        if (q > 20) {
            throw new BadRequestException("You can book up to 20 at a time");
        }
        return q;
    }
}
