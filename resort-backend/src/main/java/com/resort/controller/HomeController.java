package com.resort.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Simple message at http://localhost:8080/ to show the backend is up. */
@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "Resort Booking backend is running successfully!";
    }
}
