import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import Avatar from "../components/Avatar";
import { dateRange, prettyDateTime, rupees, statusLabel, typeLabel } from "../utils/format";
import { useAdmin } from "./AdminLayout";
import { isPaid } from "./helpers";

// The backend has no "guests" list, so we build one from the bookings: one row per email address.
export default function Guests() {
  const { bookings, loading } = useAdmin();
  const [query, setQuery] = useState("");
  const [openEmail, setOpenEmail] = useState(null);

  const guests = useMemo(() => {
    const map = new Map();
    for (const b of bookings || []) {
      const key = String(b.customerEmail || b.customerName).toLowerCase();
      if (!map.has(key)) map.set(key, { key, name: b.customerName, email: b.customerEmail, list: [], spent: 0 });
      const g = map.get(key);
      g.list.push(b);
      if (isPaid(b)) g.spent += Number(b.totalAmount);
    }
    return [...map.values()]
      .map((g) => ({ ...g, last: g.list.reduce((a, b) => (String(b.createdAt) > a ? String(b.createdAt) : a), "") }))
      .sort((a, b) => b.spent - a.spent);
  }, [bookings]);

  if (loading || !bookings) return loading ? <p className="muted">Loading…</p> : null;

  const q = query.trim().toLowerCase();
  const shown = guests.filter((g) => !q || g.name?.toLowerCase().includes(q) || g.email?.toLowerCase().includes(q));
  const repeat = guests.filter((g) => g.list.filter(isPaid).length > 1).length;

  return (
    <>
      <div className="admin-head">
        <h1>Guests</h1>
        <p className="muted">
          {guests.length} guests have booked so far, {repeat} of them more than once.
        </p>
      </div>

      <div className="toolbar">
        <label className="search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" aria-label="Search guests" />
        </label>
      </div>

      <div className="guest-list">
        {shown.map((g) => {
          const open = openEmail === g.key;
          return (
            <div key={g.key} className="guest">
              <button className="guest-row" onClick={() => setOpenEmail(open ? null : g.key)} aria-expanded={open}>
                {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <Avatar name={g.name} size={38} />
                <span className="guest-who">
                  <strong>{g.name}</strong>
                  <span className="muted small">{g.email}</span>
                </span>
                <span className="guest-num">
                  <strong>{g.list.length}</strong>
                  <span className="muted small">bookings</span>
                </span>
                <span className="guest-num">
                  <strong>{rupees(g.spent)}</strong>
                  <span className="muted small">paid</span>
                </span>
                <span className="guest-num guest-last">
                  <strong>{prettyDateTime(g.last)}</strong>
                  <span className="muted small">last booking</span>
                </span>
              </button>
              {open && (
                <ul className="guest-bookings">
                  {g.list.map((b) => (
                    <li key={b.id}>
                      <span className="code">{b.bookingCode}</span>
                      <span>
                        {b.title} <span className="muted small">({typeLabel[b.type]}, {dateRange(b)})</span>
                      </span>
                      <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
                      <span>{rupees(b.totalAmount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
        {shown.length === 0 && <p className="muted empty">No guest matches "{query}".</p>}
      </div>
    </>
  );
}
