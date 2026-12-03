package com.resort.config;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.resort.entity.Attraction;
import com.resort.entity.BookingType;
import com.resort.entity.EventHall;
import com.resort.entity.MenuItem;
import com.resort.entity.Role;
import com.resort.entity.Room;
import com.resort.entity.User;
import com.resort.repository.AttractionRepository;
import com.resort.repository.EventHallRepository;
import com.resort.repository.MenuItemRepository;
import com.resort.repository.RoomRepository;
import com.resort.repository.UserRepository;

/** Fills the empty database with demo data the first time the app starts. */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(UserRepository users, RoomRepository rooms, AttractionRepository attractions,
                           MenuItemRepository menu, EventHallRepository halls, PasswordEncoder encoder) {
        return args -> {
            if (users.count() == 0) {
                users.save(user("Resort Admin", "admin@resort.com", "admin123", Role.ADMIN, encoder));
                users.save(user("Demo Guest", "guest@resort.com", "guest123", Role.USER, encoder));
            }
            if (rooms.count() == 0) {
                rooms.save(room("Garden Standard", "Standard", 3800, 2, 12,
                        "Queen bed, Garden view, Wi-Fi, Breakfast for two",
                        "A calm room facing the herb garden, a short walk from the pool."));
                rooms.save(room("Lake View Deluxe", "Deluxe", 5500, 2, 10,
                        "King bed, Lake-facing balcony, Wi-Fi, Breakfast for two",
                        "Wake up to the lake from your own balcony."));
                rooms.save(room("Forest Cottage", "Cottage", 7500, 4, 6,
                        "Two bedrooms, Private sit-out, Wi-Fi, Breakfast for four",
                        "A stand-alone cottage under the trees, good for small families."));
                rooms.save(room("Family Suite", "Suite", 9500, 6, 5,
                        "Two bedrooms, Living room, Kitchenette, Breakfast for six",
                        "Plenty of space for a big family, close to the adventure park gate."));
                rooms.save(room("Treehouse Villa", "Villa", 14000, 3, 3,
                        "Raised deck, Private plunge pool, Butler on call, All meals",
                        "Our most private stay, built among the canopy."));
            }
            if (attractions.count() == 0) {
                // ---- activities
                attractions.save(att("Gorge Zipline", BookingType.ACTIVITY, 899, 120, "Age 10+ | 25 min | 30 to 120 kg",
                        "Fly 400 metres across the gorge on a twin-line zipline."));
                attractions.save(att("River Rafting", BookingType.ACTIVITY, 1499, 80, "Age 12+ | 90 min | Guide and gear included",
                        "Grade 2 rapids with a trained guide, suitable for first-timers."));
                attractions.save(att("ATV Trail Ride", BookingType.ACTIVITY, 1299, 40, "Age 16+ | 45 min | Licence not needed",
                        "A muddy loop through the forest on a quad bike."));
                attractions.save(att("Lake Kayaking", BookingType.ACTIVITY, 699, 60, "Age 8+ | 60 min | Life jacket provided",
                        "Paddle around the lake island at your own pace."));
                attractions.save(att("Rock Climbing and Rappelling", BookingType.ACTIVITY, 799, 50, "Age 10+ | 60 min | Harness provided",
                        "Climb a 12 metre wall, then rappel down."));
                attractions.save(att("Guided Nature Trek", BookingType.ACTIVITY, 499, 40, "All ages | 2 hours | Sunrise and sunset slots",
                        "Walk the forest trail with a naturalist guide."));
                // ---- swimming pool passes
                attractions.save(att("Day Pool Pass - Adult", BookingType.POOL_PASS, 499, 200, "Age 13+ | 9 AM to 6 PM | Towel included",
                        "Full-day access to the main pool and kids splash zone."));
                attractions.save(att("Day Pool Pass - Child", BookingType.POOL_PASS, 299, 100, "Age 3 to 12 | 9 AM to 6 PM | Adult must accompany",
                        "Full-day access for children, with a lifeguard on duty."));
                attractions.save(att("Wave Pool and Slides", BookingType.POOL_PASS, 699, 150, "Age 8+ | 10 AM to 5 PM | Locker included",
                        "Wave pool plus four water slides."));
                attractions.save(att("Family Cabana Pass", BookingType.POOL_PASS, 2499, 20, "Up to 4 guests | Private cabana | Snacks included",
                        "A shaded poolside cabana for the whole day."));
                // ---- adventure park tickets
                attractions.save(att("Adventure Park Entry", BookingType.ADVENTURE_TICKET, 599, 300, "All ages | 10 AM to 6 PM",
                        "Entry to the park with the ropes course, bridges and nets."));
                attractions.save(att("All-Access Combo", BookingType.ADVENTURE_TICKET, 1799, 100, "Park entry + 3 rides + lunch",
                        "Everything in the park for one price, lunch included."));
                attractions.save(att("Kids Adventure Zone", BookingType.ADVENTURE_TICKET, 399, 80, "Age 4 to 10 | 2 hours",
                        "A soft-play obstacle course made for small climbers."));
                attractions.save(att("Night Glow Trail", BookingType.ADVENTURE_TICKET, 799, 60, "Age 8+ | 7 PM to 9 PM",
                        "Walk a lantern-lit trail with light-up bridges."));
            }
            if (menu.count() == 0) {
                menu.save(dish("Paneer Tikka", "Starters", 320, true, "Clay-oven paneer with mint chutney"));
                menu.save(dish("Chicken 65", "Starters", 350, false, "Crisp South Indian fried chicken"));
                menu.save(dish("Veg Spring Rolls", "Starters", 240, true, "Served with sweet chilli sauce"));
                menu.save(dish("Fish Fingers", "Starters", 380, false, "Crumb-fried fish with tartare dip"));
                menu.save(dish("Paneer Butter Masala", "Mains", 360, true, "Creamy tomato gravy"));
                menu.save(dish("Butter Chicken", "Mains", 420, false, "Slow-cooked in butter and tomato"));
                menu.save(dish("Kongunadu Chicken Curry", "Mains", 400, false, "Pepper-forward curry from the Kongu region"));
                menu.save(dish("Dal Tadka", "Mains", 260, true, "Yellow lentils with ghee tadka"));
                menu.save(dish("Chicken Biryani", "Rice and Breads", 380, false, "Seeraga samba rice with raita"));
                menu.save(dish("Veg Biryani", "Rice and Breads", 300, true, "Vegetables and mint with raita"));
                menu.save(dish("Malabar Parotta (2 pcs)", "Rice and Breads", 80, true, "Flaky layered parotta"));
                menu.save(dish("Butter Naan", "Rice and Breads", 60, true, "Tandoor-baked"));
                menu.save(dish("Gulab Jamun (2 pcs)", "Desserts", 120, true, "Warm, in rose syrup"));
                menu.save(dish("Brownie with Ice Cream", "Desserts", 220, true, "Warm chocolate brownie"));
                menu.save(dish("Fresh Lime Soda", "Beverages", 90, true, "Sweet, salted or mixed"));
                menu.save(dish("Filter Coffee", "Beverages", 80, true, "Decoction coffee in a steel tumbler"));
                menu.save(dish("Mango Lassi", "Beverages", 140, true, "Thick and chilled"));
            }
            if (halls.count() == 0) {
                halls.save(hall("Grand Ballroom", 400, 85000, "Stage, Central AC, Dance floor, Parking for 150 cars",
                        "Our largest hall, suited to weddings and receptions."));
                halls.save(hall("Garden Lawn", 300, 60000, "Open lawn, Stage, Fairy lights, Catering area",
                        "An open-air lawn for evening functions."));
                halls.save(hall("Lakeside Pavilion", 200, 45000, "Lake view, Covered deck, Sound system",
                        "A covered deck beside the lake for mid-size events."));
                halls.save(hall("Boardroom and Conference Hall", 60, 15000, "Projector, Video conferencing, Wi-Fi, Whiteboards",
                        "For corporate offsites and training sessions."));
            }
        };
    }

    private User user(String name, String email, String pw, Role role, PasswordEncoder enc) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPassword(enc.encode(pw));
        u.setRole(role);
        return u;
    }

    private Room room(String name, String type, int price, int capacity, int inventory, String amenities, String desc) {
        Room r = new Room();
        r.setName(name);
        r.setRoomType(type);
        r.setBasePrice(BigDecimal.valueOf(price));
        r.setCapacity(capacity);
        r.setInventory(inventory);
        r.setAmenities(amenities);
        r.setDescription(desc);
        return r;
    }

    private Attraction att(String name, BookingType type, int price, int capacity, String info, String desc) {
        Attraction a = new Attraction();
        a.setName(name);
        a.setType(type);
        a.setPrice(BigDecimal.valueOf(price));
        a.setDailyCapacity(capacity);
        a.setInfo(info);
        a.setDescription(desc);
        return a;
    }

    private MenuItem dish(String name, String category, int price, boolean veg, String desc) {
        MenuItem m = new MenuItem();
        m.setName(name);
        m.setCategory(category);
        m.setPrice(BigDecimal.valueOf(price));
        m.setVeg(veg);
        m.setAvailable(true);
        m.setDescription(desc);
        return m;
    }

    private EventHall hall(String name, int capacity, int price, String amenities, String desc) {
        EventHall h = new EventHall();
        h.setName(name);
        h.setCapacity(capacity);
        h.setPricePerSession(BigDecimal.valueOf(price));
        h.setAmenities(amenities);
        h.setDescription(desc);
        return h;
    }
}
