package com.resort.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.resort.dto.ScanRequest;
import com.resort.dto.ScanResponse;
import com.resort.service.EntryService;

import jakarta.validation.Valid;

/** Gate staff only (ADMIN role) - see SecurityConfig. */
@RestController
@RequestMapping("/api/entry")
public class EntryController {

    private final EntryService entryService;

    public EntryController(EntryService entryService) {
        this.entryService = entryService;
    }

    @PostMapping("/scan")
    public ScanResponse scan(@Valid @RequestBody ScanRequest req) {
        return entryService.scan(req.token());
    }
}
