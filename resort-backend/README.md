# Resort + Adventure Park - Backend (Spring Boot + MySQL)

## Run it (Eclipse)
1. Open MySQL Workbench and make sure MySQL is running. You do NOT need to create tables.
   The database `resort_db` is created automatically on first run.
2. Open `src/main/resources/application.properties` and change
   `spring.datasource.username` / `spring.datasource.password` to your MySQL login.
3. Eclipse: File > Import > Maven > Existing Maven Projects > pick this folder.
   (Use JDK 17 or newer.) Right-click the project > Maven > Update Project, to download the libraries.
4. Right-click `ResortApplication.java` > Run As > Java Application.
5. When you see "Started ResortApplication", the API is live at http://localhost:8080

Demo data (rooms, activities, menu, halls) is added automatically the first time.

## Demo logins
| Role  | Email             | Password |
|-------|-------------------|----------|
| Admin | admin@resort.com  | admin123 |
| Guest | guest@resort.com  | guest123 |

The admin account can open the Admin dashboard and the Gate Scanner in the React app.

## Test payments (simulated gateway, no real money)
- Card number ending in `0000`  -> payment fails
- UPI id starting with `fail`   -> payment fails
- Anything else                 -> payment succeeds

## How the project is organised
```
com.resort
 |- entity/      database tables (User, Room, Attraction, MenuItem, EventHall, Booking, Payment)
 |- repository/  Spring Data interfaces that talk to MySQL
 |- dto/         the JSON shapes sent to / from React
 |- service/     the real logic (pricing, booking, payment, QR entry)
 |- controller/  the URLs (REST endpoints)
 |- security/    JWT login token
 |- config/      security rules + demo data seeder
```

## API cheat sheet
| Method | URL | Who | What |
|--------|-----|-----|------|
| POST | /api/auth/register, /api/auth/login | public | sign up / log in, returns a JWT token |
| GET | /api/rooms, /api/halls, /api/menu | public | catalog lists |
| GET | /api/attractions?type=ACTIVITY\|POOL_PASS\|ADVENTURE_TICKET | public | activities, pool passes, adventure tickets |
| POST | /api/pricing/quote | public | live price + availability (nothing saved) |
| POST | /api/bookings | logged in | create a booking (status PENDING_PAYMENT, held 15 min) |
| GET | /api/bookings/my | logged in | my bookings |
| POST | /api/bookings/{id}/cancel | logged in | cancel (paid ones are refunded) |
| POST | /api/payments/pay | logged in | pay for a booking, confirms it and creates the QR token |
| POST | /api/entry/scan | admin | gate scan: approves entry once per booking |
| GET | /api/admin/stats, /api/admin/bookings | admin | dashboard data |

## Dynamic pricing rules (PricingService.java)
Applied to each night / visit day and added together:
- Weekend (Sat, Sun) +20%
- Peak season (15 Dec - 5 Jan, 1 Apr - 15 Jun) +25%
- Demand: 50% full +5%, 70% full +15%, 90% full +30%
- Early bird (30+ days ahead) -10%
- Last minute (within 2 days and under 30% full) -10%

## Booking types
ROOM, ACTIVITY, POOL_PASS, ADVENTURE_TICKET, HALL, FOOD all use one `bookings` table,
so payments, cancellation and QR entry work the same way for every module.
