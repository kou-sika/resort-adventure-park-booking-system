import { useEffect, useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";
import api, { errorMessage } from "../api/axios";
import { dateRange, prettyDateTime, rupees, statusLabel, today, typeLabel } from "../utils/format";
import { useAdmin } from "./AdminLayout";
import { downloadCsv } from "./helpers";

const PAGE_SIZE = 12;

// A slide-in panel with everything about one booking
function Drawer({ booking: b, onClose, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null); // { ok, text }

  // Esc closes the panel
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const checkIn = async () => {
    setBusy(true);
    setNote(null);
    try {
      const { data } = await api.post("/entry/scan", { token: b.qrToken });
      setNote({ ok: data.valid, text: data.message });
      if (data.valid) onChanged();
    } catch (err) {
      setNote({ ok: false, text: errorMessage(err) });
    }
    setBusy(false);
  };

  const rows = [
    ["Guest", b.customerName],
    ["Email", b.customerEmail],
    ["Booking", `${b.title} (${typeLabel[b.type]})`],
    ["Details", b.details],
    ["Date", dateRange(b)],
    ["Amount", rupees(b.totalAmount)],
    ["Booked on", prettyDateTime(b.createdAt)],
  ];

  return (
    <>
      <div className="drawer-shade" onClick={onClose} />
      <aside className="drawer" aria-label="Booking details">
        <div className="drawer-head">
          <div>
            <span className="code">{b.bookingCode}</span>
            <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <dl className="drawer-list">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v || "-"}</dd>
            </div>
          ))}
        </dl>
        {b.status === "CONFIRMED" && b.qrToken && (
          <button className="btn btn-primary btn-block" onClick={checkIn} disabled={busy}>
            {busy ? "Checking in…" : "Check this guest in"}
          </button>
        )}
        {note && <p className={note.ok ? "alert alert-ok" : "alert alert-error"}>{note.text}</p>}
      </aside>
    </>
  );
}

export default function Bookings() {
  const { bookings, loading, reload } = useAdmin();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [when, setWhen] = useState("ALL");
  const [sort, setSort] = useState("NEWEST");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState(null);

  const shown = useMemo(() => {
    if (!bookings) return [];
    const q = query.trim().toLowerCase();
    const t = today();
    const list = bookings.filter((b) => {
      if (type !== "ALL" && b.type !== type) return false;
      if (status !== "ALL" && b.status !== status) return false;
      if (when === "TODAY" && b.startDate !== t) return false;
      if (when === "UPCOMING" && b.startDate < t) return false;
      if (when === "PAST" && b.startDate >= t) return false;
      if (!q) return true;
      return [b.bookingCode, b.customerName, b.customerEmail, b.title].some((v) => String(v || "").toLowerCase().includes(q));
    });
    const by = {
      NEWEST: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
      VISIT: (a, b) => String(a.startDate).localeCompare(String(b.startDate)),
      AMOUNT: (a, b) => Number(b.totalAmount) - Number(a.totalAmount),
    };
    return list.sort(by[sort]);
  }, [bookings, query, type, status, when, sort]);

  if (loading || !bookings) return loading ? <p className="muted">Loading…</p> : null;

  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const open = bookings.find((b) => b.id === openId);

  // any filter change sends you back to page 1
  const filter = (setter) => (e) => {
    setter(e.target.value);
    setPage(0);
  };

  const exportCsv = () =>
    downloadCsv(
      `bookings-${today()}.csv`,
      ["Code", "Guest", "Email", "Booking", "Type", "Visit date", "Amount", "Status", "Booked on"],
      shown.map((b) => [b.bookingCode, b.customerName, b.customerEmail, b.title, typeLabel[b.type], dateRange(b), b.totalAmount, statusLabel[b.status], b.createdAt])
    );

  return (
    <>
      <div className="admin-head admin-head-row">
        <div>
          <h1>Bookings</h1>
          <p className="muted">
            {shown.length} of {bookings.length} bookings
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={shown.length === 0}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="toolbar">
        <label className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={filter(setQuery)}
            placeholder="Search by code, guest, email or item"
            aria-label="Search bookings"
          />
        </label>
        <select value={type} onChange={filter(setType)} aria-label="Type">
          <option value="ALL">All types</option>
          {Object.entries(typeLabel).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select value={status} onChange={filter(setStatus)} aria-label="Status">
          <option value="ALL">All statuses</option>
          {Object.entries(statusLabel).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select value={when} onChange={filter(setWhen)} aria-label="Visit date">
          <option value="ALL">Any visit date</option>
          <option value="TODAY">Today</option>
          <option value="UPCOMING">Today and later</option>
          <option value="PAST">Already passed</option>
        </select>
        <select value={sort} onChange={filter(setSort)} aria-label="Sort by">
          <option value="NEWEST">Newest first</option>
          <option value="VISIT">Visit date</option>
          <option value="AMOUNT">Highest amount</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="clickable">
          <thead>
            <tr>
              <th>Code</th>
              <th>Guest</th>
              <th>Booking</th>
              <th>Visit date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((b) => (
              <tr key={b.id} onClick={() => setOpenId(b.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpenId(b.id)}>
                <td className="code">{b.bookingCode}</td>
                <td>
                  {b.customerName}
                  <br />
                  <span className="muted small">{b.customerEmail}</span>
                </td>
                <td>
                  {b.title}
                  <br />
                  <span className="muted small">{typeLabel[b.type]}</span>
                </td>
                <td>{dateRange(b)}</td>
                <td>{rupees(b.totalAmount)}</td>
                <td>
                  <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan="6" className="muted">
                  No bookings match these filters. Clear the search or pick "All" in a filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(current - 1)} disabled={current === 0}>
            Previous
          </button>
          <span className="muted small">
            Page {current + 1} of {pages}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(current + 1)} disabled={current >= pages - 1}>
            Next
          </button>
        </div>
      )}

      {open && <Drawer booking={open} onClose={() => setOpenId(null)} onChanged={reload} />}
    </>
  );
}
