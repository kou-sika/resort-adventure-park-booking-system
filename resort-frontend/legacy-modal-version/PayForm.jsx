import { useState } from "react";
import Ticket from "./Ticket.jsx";
import { api, money } from "../api.js";

export default function PayForm({ booking, token, onPaid }) {
  const [method, setMethod] = useState("UPI");
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pay(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api("/payments/pay", {
        method: "POST",
        token,
        body: {
          bookingId: booking.id, method,
          cardNumber: method === "CARD" ? value : null,
          upiId: method === "UPI" ? value : null,
        },
      });
      if (res.success) {
        setResult(res);
        onPaid?.();
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  if (result) {
    return (
      <div>
        <p className="success">{result.message}</p>
        <Ticket booking={result.booking} />
      </div>
    );
  }

  return (
    <form onSubmit={pay}>
      <p>{booking.title} · <strong>{money(booking.totalAmount)}</strong><br />Demo payment: no real money moves.</p>
      <label>Method
        <select value={method} onChange={(e) => { setMethod(e.target.value); setValue(""); }}>
          <option value="UPI">UPI</option>
          <option value="CARD">Card</option>
          <option value="NETBANKING">Net banking</option>
        </select>
      </label>
      {method === "UPI" && (
        <label>UPI ID<input value={value} onChange={(e) => setValue(e.target.value)} placeholder="name@upi" required /></label>
      )}
      {method === "CARD" && (
        <label>Card number (demo only)
          <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="4111 1111 1111 1111" required />
        </label>
      )}
      {error && <p className="error">{error}</p>}
      <button className="btn wide" disabled={busy}>Pay now</button>
    </form>
  );
}
