import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useOutletContext } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  ScanLine,
  TreePine,
  Users,
  X,
} from "lucide-react";
import api, { errorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import "../admin.css";

const NAV = [
  { to: "/admin", label: "Overview", Icon: LayoutDashboard, end: true },
  { to: "/admin/bookings", label: "Bookings", Icon: CalendarCheck },
  { to: "/admin/guests", label: "Guests", Icon: Users },
  { to: "/admin/catalogue", label: "Catalogue", Icon: BookOpen },
  { to: "/admin/reports", label: "Reports", Icon: BarChart3 },
  { to: "/admin/scanner", label: "Gate scanner", Icon: ScanLine },
];

// Pages inside the admin area read the shared data with: const { bookings } = useAdmin();
export const useAdmin = () => useOutletContext();

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [loadedAt, setLoadedAt] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // One load for the whole admin area, so switching tabs is instant.
  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [s, b] = await Promise.all([api.get("/admin/stats"), api.get("/admin/bookings")]);
      setStats(s.data);
      setBookings(b.data);
      setError("");
      setLoadedAt(new Date());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="admin">
      <aside className={menuOpen ? "admin-side open" : "admin-side"}>
        <Link to="/admin" className="admin-brand" onClick={closeMenu}>
          <TreePine size={20} />
          <span>Lakeridge</span>
          <small>Admin</small>
        </Link>

        <nav className="admin-nav">
          {NAV.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-side-foot">
          <Link to="/" className="admin-site-link">
            <ExternalLink size={15} /> View the guest site
          </Link>
          <div className="admin-me">
            <Avatar name={user.name} size={34} />
            <div>
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>
            <button onClick={logout} aria-label="Log out" title="Log out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-body">
        <div className="admin-top">
          <button className="admin-menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <span className="muted small admin-updated">
            {loadedAt ? `Updated ${loadedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}` : "Loading…"}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={load} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? "spin" : ""} /> Refresh
          </button>
        </div>

        <main className="admin-main">
          {error && <p className="alert alert-error">{error}</p>}
          <Outlet context={{ stats, bookings, error, reload: load, loading: !bookings && !error }} />
        </main>
      </div>
    </div>
  );
}
