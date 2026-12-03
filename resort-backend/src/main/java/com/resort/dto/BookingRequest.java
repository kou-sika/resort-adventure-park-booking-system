package com.resort.dto;

import java.time.LocalDate;
import java.util.List;

import com.resort.entity.BookingType;

/**
 * One request shape for every kind of booking:
 *  ROOM       -> itemId=roomId, startDate=check-in, endDate=check-out, quantity=rooms, guests
 *  ACTIVITY / POOL_PASS / ADVENTURE_TICKET -> itemId=attractionId, startDate=visit day, quantity=people
 *  HALL       -> itemId=hallId, startDate=event day, slot=MORNING|EVENING|FULL_DAY, guests, eventType
 *  FOOD       -> foodItems=[{menuItemId, qty}], slot=DINE_IN|TAKEAWAY|ROOM_SERVICE
 */
public record BookingRequest(
        BookingType type,
        Long itemId,
        LocalDate startDate,
        LocalDate endDate,
        Integer quantity,
        Integer guests,
        String slot,
        String eventType,
        List<FoodLine> foodItems) {

    public record FoodLine(Long menuItemId, Integer qty) {
    }
}
