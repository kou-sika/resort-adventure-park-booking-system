package com.resort;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling   // needed for the job that cancels unpaid bookings
public class ResortApplication {

    public static void main(String[] args) {
        // All date logic (weekend pricing, "today" checks) uses Indian time
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));
        SpringApplication.run(ResortApplication.class, args);
    }
}
