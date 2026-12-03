import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import Attractions from "./pages/Attractions";
import Restaurant from "./pages/Restaurant";
import Halls from "./pages/Halls";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import MyBookings from "./pages/MyBookings";
import Dashboard from "./pages/Dashboard";
import AdminLayout from "./admin/AdminLayout";
import Overview from "./admin/Overview";
import AdminBookings from "./admin/Bookings";
import Guests from "./admin/Guests";
import Catalogue from "./admin/Catalogue";
import Reports from "./admin/Reports";
import Scanner from "./pages/Scanner";

// Every page is drawn inside this layout: navbar on top, page in the middle, footer below.
function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">
          Lakeridge Resort and Adventure Park. A demo project: payments are simulated.
        </div>
      </footer>
    </>
  );
}

function NotFound() {
  return (
    <div className="container page">
      <h1>Page not found</h1>
      <p className="muted">That trail does not lead anywhere.</p>
      <Link to="/" className="btn btn-primary">Back to the start</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/activities" element={<Attractions key="a" type="ACTIVITY" />} />
        <Route path="/pool" element={<Attractions key="p" type="POOL_PASS" />} />
        <Route path="/adventure" element={<Attractions key="t" type="ADVENTURE_TICKET" />} />
        <Route path="/dining" element={<Restaurant />} />
        <Route path="/events" element={<Halls />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* login required */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/checkout/:id" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* admin only: has its own sidebar, so it sits outside the public layout */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Overview />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="guests" element={<Guests />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="reports" element={<Reports />} />
        <Route path="scanner" element={<Scanner />} />
      </Route>
      <Route path="/scanner" element={<Navigate to="/admin/scanner" replace />} />
    </Routes>
  );
}
