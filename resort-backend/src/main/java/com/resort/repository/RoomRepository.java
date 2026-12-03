package com.resort.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.resort.entity.Room;

public interface RoomRepository extends JpaRepository<Room, Long> {
}
