package com.resort.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.resort.entity.Attraction;
import com.resort.entity.BookingType;

public interface AttractionRepository extends JpaRepository<Attraction, Long> {
    List<Attraction> findByType(BookingType type);
}
