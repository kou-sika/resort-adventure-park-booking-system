import { useState } from "react";
import Modal from "./Modal.jsx";
import PayForm from "./PayForm.jsx";
import { api, money } from "../api.js";

const today = () => new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd, local time

/** selection = { type, item } or { type: "FOOD", foodItems, summary } */
export default function BookingModal({ selection, user, onClose, onNeedLogin }) {
  const { type, item } = selection;
  const [form, setForm] = useState({
    startDate: today(), endDate: "", quantity: 1, guests: 1,
    slot: type === "FOOD" ? "DINE_IN" : "MORNING", eventType: "",
  });
  const [quote, setQuote] = useState(null);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setQuote(null);
  };

  const request = () => ({
    type,
    itemId: item?.id,
    startDate: type === "FOOD" ? null : form.startDate,
    endDate: type === "ROOM" ? form.endDate || null : null,
    quantity: Number(form.quantity),
    guests: Number(form.guests),
    slot: type === "HALL" || type === "FOOD" ? form.slot : null,
    eventType: form.eventType,
    foodItems: selection.foodItems,
  });

  async function run(action) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const checkPrice = (e) => {
    e.preventDefault();
    run(async () => setQuote(await api("/pricing/quote", { method: "POST", body: request() })));
  };

  const book = () => {
    if (!user) return onNeedLogin();
    run(async () => setBooking(await api("/bookings", { method: "POST", body: request(), token: user.token })));
  };

  const number = (key, label) => (
    <label>{label}<input type="number" min="1" value={form[key]} onChange={set(key)} placeholder={`Enter ${label.toLowerCase()}`} required /></label>
  );

  return (
    <Modal title={item ? item.name : "Your food order"} onClose={onClose}>
      {booking ? (
        <PayForm booking={booking} token={user.token} />
      ) : (
        <form onSubmit={checkPrice}>
          {type === "FOOD" ? (
            <>
              <p>{selection.summary}</p>
              <label>Service
                <select value={form.slot} onChange={set("slot")}>
                  <option value="DINE_IN">Dine-in</option>
                  <option value="TAKEAWAY">Takeaway</option>
                  <option value="ROOM_SERVICE">Room service</option>
                </select>
              </label>
            </>
          ) : (
            <label>{type === "ROOM" ? "Check-in" : "Date"}
              <input type="date" min={today()} value={form.startDate} onChange={set("startDate")} required />
            </label>
          )}
          {type === "ROOM" && (
            <>
              <label>Check-out
                <input type="date" min={form.startDate} value={form.endDate} onChange={set("endDate")} required />
              </label>
              {number("quantity", "Rooms")}
              {number("guests", "Guests")}
            </>
          )}
          {["ACTIVITY", "POOL_PASS", "ADVENTURE_TICKET"].includes(type) && number("quantity", "People")}
          {type === "HALL" && (
            <>
              <label>Session
                <select value={form.slot} onChange={set("slot")}>
                  <option value="MORNING">Morning</option>
                  <option value="EVENING">Evening</option>
                  <option value="FULL_DAY">Full day</option>
                </select>
              </label>
              {number("guests", "Guests")}
              <label>Event type<input value={form.eventType} onChange={set("eventType")} placeholder="e.g. Wedding, Birthday, Conference" /></label>
            </>
          )}
          {error && <p className="error">{error}</p>}
          <button className="btn wide" disabled={busy}>Check price</button>
          {quote && (
            <div className="quote">
              <strong>{money(quote.total)}</strong>
              {quote.factors.length > 0 && <small>{quote.factors.join(" · ")}</small>}
              <p>{quote.message}</p>
              {quote.available && (
                <button type="button" className="btn wide" onClick={book} disabled={busy}>
                  {user ? "Book now" : "Login to book"}
                </button>
              )}
            </div>
          )}
        </form>
      )}
    </Modal>
  );
}
