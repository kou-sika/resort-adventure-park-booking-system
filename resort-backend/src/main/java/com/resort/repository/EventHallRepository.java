package com.resort.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.resort.entity.EventHall;

public interface EventHallRepository extends JpaRepository<EventHall, Long> {
}
