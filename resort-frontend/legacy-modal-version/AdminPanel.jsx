import { useEffect, useState } from "react";
import Modal from "./Modal.jsx";
import { api, money } from "../api.js";

export default function AdminPanel({ user, onClose }) {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [code, setCode] = useState("");
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    Promise.all([api("/admin/stats", { token: user.token }), api("/admin/bookings", { token: user.token })])
      .then(([s, b]) => { setStats(s); setBookings(b); })
      .catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      setScan(await api("/entry/scan", { method: "POST", token: user.token, body: { token: code } }));
      setCode("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title="Admin and gate entry" onClose={onClose}>
      <form onSubmit={submit}>
        <label>Gate token (type it or use a USB scanner)
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste or scan the gate token" required />
        </label>
        <button className="btn wide">Check entry</button>
      </form>
      {scan && <p className={scan.valid ? "success" : "error"}>{scan.message}</p>}
      {error && <p className="error">{error}</p>}
      {stats && (
        <p className="quote">
          <strong>{money(stats.revenue)}</strong>
          <small>{stats.totalBookings} bookings · {stats.paidBookings} paid · {stats.pendingPayments} pending · {stats.checkedIn} checked in</small>
        </p>
      )}
      {bookings.map((b) => (
        <div className="row" key={b.id}>
          <strong>{b.title}</strong> · {b.customerName}
          <small>{b.bookingCode} · {b.status.replaceAll("_", " ")} · {money(b.totalAmount)}</small>
        </div>
      ))}
    </Modal>
  );
}
