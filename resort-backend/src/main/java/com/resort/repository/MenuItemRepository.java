package com.resort.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.resort.entity.MenuItem;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByAvailableTrue();
}
