package com.resort.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.resort.entity.Attraction;
import com.resort.entity.BookingType;
import com.resort.entity.EventHall;
import com.resort.entity.MenuItem;
import com.resort.entity.Room;
import com.resort.repository.AttractionRepository;
import com.resort.repository.EventHallRepository;
import com.resort.repository.MenuItemRepository;
import com.resort.repository.RoomRepository;

/** Public, read-only lists that the React pages show before anyone logs in. */
@RestController
@RequestMapping("/api")
public class CatalogController {

    private final RoomRepository roomRepo;
    private final AttractionRepository attractionRepo;
    private final MenuItemRepository menuRepo;
    private final EventHallRepository hallRepo;

    public CatalogController(RoomRepository roomRepo, AttractionRepository attractionRepo,
                             MenuItemRepository menuRepo, EventHallRepository hallRepo) {
        this.roomRepo = roomRepo;
        this.attractionRepo = attractionRepo;
        this.menuRepo = menuRepo;
        this.hallRepo = hallRepo;
    }

    @GetMapping("/rooms")
    public List<Room> rooms() {
        return roomRepo.findAll();
    }

    /** /api/attractions?type=ACTIVITY | POOL_PASS | ADVENTURE_TICKET  (no type = everything) */
    @GetMapping("/attractions")
    public List<Attraction> attractions(@RequestParam(required = false) BookingType type) {
        return type == null ? attractionRepo.findAll() : attractionRepo.findByType(type);
    }

    @GetMapping("/menu")
    public List<MenuItem> menu() {
        return menuRepo.findByAvailableTrue();
    }

    @GetMapping("/halls")
    public List<EventHall> halls() {
        return hallRepo.findAll();
    }
}
