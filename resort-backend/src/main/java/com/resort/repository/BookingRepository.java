package com.resort.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.resort.entity.Booking;
import com.resort.entity.BookingStatus;
import com.resort.entity.BookingType;
import com.resort.entity.User;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByQrToken(String qrToken);

    List<Booking> findByUserOrderByCreatedAtDesc(User user);

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByStatusAndCreatedAtBefore(BookingStatus status, LocalDateTime time);

    /** Rooms already taken on one night (a stay covers start date up to, but not including, the end date). */
    @Query("select coalesce(sum(b.quantity), 0L) from Booking b "
         + "where b.type = :type and b.itemId = :itemId "
         + "and b.status <> com.resort.entity.BookingStatus.CANCELLED "
         + "and b.startDate <= :day and b.endDate > :day")
    long sumRoomUnits(@Param("type") BookingType type, @Param("itemId") Long itemId, @Param("day") LocalDate day);

    /** Tickets / passes already sold for one visit day. */
    @Query("select coalesce(sum(b.quantity), 0L) from Booking b "
         + "where b.type = :type and b.itemId = :itemId "
         + "and b.status <> com.resort.entity.BookingStatus.CANCELLED "
         + "and b.startDate = :day")
    long sumDayUnits(@Param("type") BookingType type, @Param("itemId") Long itemId, @Param("day") LocalDate day);

    /** How many hall bookings clash with the requested session. */
    @Query("select count(b) from Booking b "
         + "where b.type = com.resort.entity.BookingType.HALL and b.itemId = :itemId "
         + "and b.status <> com.resort.entity.BookingStatus.CANCELLED "
         + "and b.startDate = :day and b.slot in :slots")
    long countHallConflicts(@Param("itemId") Long itemId, @Param("day") LocalDate day, @Param("slots") List<String> slots);
}
