import { useEffect, useState } from "react";
import Modal from "./Modal.jsx";
import PayForm from "./PayForm.jsx";
import Ticket from "./Ticket.jsx";
import { api, money } from "../api.js";

export default function MyBookings({ user, onClose }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  const load = () => api("/bookings/my", { token: user.token }).then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    if (!window.confirm("Cancel this booking?")) return;
    setError("");
    try {
      await api(`/bookings/${id}/cancel`, { method: "POST", token: user.token });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <Modal title="My bookings" onClose={onClose}>
      {error && <p className="error">{error}</p>}
      {list?.length === 0 && <p>You have no bookings yet.</p>}
      {list?.map((b) => (
        <div className="row" key={b.id}>
          <strong>{b.title}</strong> · {money(b.totalAmount)}
          <small>{b.details}</small>
          <small>{b.bookingCode} · {b.status.replaceAll("_", " ")}</small>
          <div className="actions">
            {(b.status === "PENDING_PAYMENT" || b.qrToken) && (
              <button className="btn small" onClick={() => setOpen(open === b.id ? null : b.id)}>
                {b.qrToken ? "Show QR" : "Pay"}
              </button>
            )}
            {["PENDING_PAYMENT", "CONFIRMED"].includes(b.status) && (
              <button className="link" onClick={() => cancel(b.id)}>Cancel</button>
            )}
          </div>
          {open === b.id && (b.qrToken
            ? <Ticket booking={b} />
            : <PayForm booking={b} token={user.token} onPaid={load} />)}
        </div>
      ))}
    </Modal>
  );
}
