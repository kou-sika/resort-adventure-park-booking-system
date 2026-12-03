# Resort + Adventure Park - Frontend (React + Vite)

## Run it (VS Code)
1. Start the Spring Boot backend first (it runs on http://localhost:8080).
2. Open this folder in VS Code, then open the terminal and run:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173 in Chrome.

If your backend runs on a different port, change `VITE_API_URL` in the `.env` file.

## Demo logins
- Guest: guest@resort.com / guest123 (lands on "My dashboard")
- Admin: admin@resort.com / admin123 (lands in the admin panel)

## Sign up and log in
Sign up creates the account, then sends you to the login page with your email filled in. Log in
and the navbar shows your name and avatar (your initials). The avatar menu opens your dashboard,
your bookings and, for admins, the admin panel.

## Admin panel (/admin)
- Overview: revenue, paid / checked-in / waiting / cancelled counts, today's arrivals, a 14-day revenue chart
- Bookings: search, filters, sort, CSV export, and a side panel with a "Check this guest in" button
- Guests: one row per email, with bookings count and money paid
- Catalogue: rooms, activities, pool passes, adventure tickets, halls and menu with their base prices
- Reports: revenue by day / module / best seller, booking status, busiest weekdays, CSV export
- Gate scanner: the QR scanner (also reachable at /scanner)

All of it is built from the existing `/admin/stats`, `/admin/bookings` and public list endpoints.
Adding or editing rooms, prices and menu items needs new endpoints on the Spring Boot side.

## Try the whole flow
1. Log in as the guest, open Rooms, pick dates (try a weekend) and watch the price change.
2. Click "Book and pay", pay with UPI `me@upi` (or a card ending in 0000 to see a failed payment).
3. Your QR pass appears. It is also under "My bookings".
4. Log out, log in as admin, open "Gate scanner" and scan the QR (or paste the code text).
   Scanning the same QR twice is rejected.

## Folder guide
```
src/
 |- api/axios.js          one Axios instance: base URL + login token on every request
 |- context/AuthContext   who is logged in (kept in localStorage)
 |- hooks/                useFetch (load a list), useQuote (live price), useBook (create booking)
 |- components/           Navbar, ProtectedRoute, QuoteBox, TicketQR, ...
 |- admin/                the admin panel: layout with sidebar + Overview, Bookings, Guests, Catalogue, Reports
 |- pages/                Home, Rooms, Attractions (activities / pool / adventure), Restaurant,
 |                        Halls, Login, Register, Dashboard, Checkout, MyBookings, Scanner
 |- photos.js             which picture each item uses (see public/images/README.txt)
 |- App.jsx               all the routes (URLs) in one place
```

## legacy-modal-version/
The older pop-up version of the site (AuthModal, BookingModal and friends). Nothing imports these
any more. Delete the folder whenever you are sure you do not need them.
