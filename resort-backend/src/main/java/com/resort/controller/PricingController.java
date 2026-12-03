package com.resort.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.resort.dto.BookingRequest;
import com.resort.dto.PriceQuote;
import com.resort.service.PricingService;

@RestController
@RequestMapping("/api/pricing")
public class PricingController {

    private final PricingService pricingService;

    public PricingController(PricingService pricingService) {
        this.pricingService = pricingService;
    }

    /** Live price + availability while the guest is still choosing dates. Nothing is saved. */
    @PostMapping("/quote")
    public PriceQuote quote(@RequestBody BookingRequest req) {
        return pricingService.quote(req);
    }
}
