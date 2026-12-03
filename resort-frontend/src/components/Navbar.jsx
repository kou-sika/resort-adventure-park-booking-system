import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarCheck, ChevronDown, LayoutDashboard, LogOut, Menu, ScanLine, ShieldCheck, TreePine, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

const LINKS = [
  { to: "/rooms", label: "Rooms" },
  { to: "/activities", label: "Activities" },
  { to: "/pool", label: "Pool passes" },
  { to: "/adventure", label: "Adventure park" },
  { to: "/dining", label: "Dining" },
  { to: "/events", label: "Event halls" },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // mobile menu
  const [menuOpen, setMenuOpen] = useState(false); // avatar dropdown
  const menuRef = useRef(null);
  const close = () => {
    setOpen(false);
    setMenuOpen(false);
  };
  const linkClass = ({ isActive }) => (isActive ? "active" : "");

  // close the avatar dropdown when you click elsewhere or press Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="brand" onClick={close}>
          <TreePine size={22} />
          <span>Lakeridge</span>
        </Link>

        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={open ? "nav open" : "nav"}>
          <div className="nav-links">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={close}>
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-user">
            {user ? (
              <div className="user-menu" ref={menuRef}>
                <button
                  className="user-button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <Avatar name={user.name} size={34} />
                  <span className="user-name">{user.name.split(" ")[0]}</span>
                  <ChevronDown size={16} />
                </button>

                <div className={menuOpen ? "user-panel show" : "user-panel"} role="menu">
                  <div className="user-panel-head">
                    <Avatar name={user.name} size={42} />
                    <div>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  </div>
                  <Link to="/dashboard" role="menuitem" onClick={close}>
                    <LayoutDashboard size={16} /> My dashboard
                  </Link>
                  <Link to="/my-bookings" role="menuitem" onClick={close}>
                    <CalendarCheck size={16} /> My bookings
                  </Link>
                  {isAdmin && (
                    <>
                      <Link to="/admin" role="menuitem" onClick={close}>
                        <ShieldCheck size={16} /> Admin panel
                      </Link>
                      <Link to="/admin/scanner" role="menuitem" onClick={close}>
                        <ScanLine size={16} /> Gate scanner
                      </Link>
                    </>
                  )}
                  <button role="menuitem" onClick={handleLogout}>
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <NavLink to="/login" className={linkClass} onClick={close}>
                  Log in
                </NavLink>
                <Link to="/register" className="btn btn-trail btn-sm" onClick={close}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
