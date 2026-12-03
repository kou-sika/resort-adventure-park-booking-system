import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CreditCard, Landmark, Smartphone } from "lucide-react";
import api, { errorMessage } from "../api/axios";
import Status from "../components/Status";
import TicketQR from "../components/TicketQR";
import { dateRange, rupees, typeLabel } from "../utils/format";

const METHODS = [
  { value: "UPI", label: "UPI", Icon: Smartphone },
  { value: "CARD", label: "Card", Icon: CreditCard },
  { value: "NETBANKING", label: "Net banking", Icon: Landmark },
];

export default function Checkout() {
  const { id } = useParams(); // the :id in the URL /checkout/:id
  const [booking, setBooking] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [method, setMethod] = useState("UPI");
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(null);

  useEffect(() => {
    api
      .get(`/bookings/${id}`)
      .then((res) => setBooking(res.data))
      .catch((err) => setLoadError(errorMessage(err)));
  }, [id]);

  // 15-minute hold countdown (the backend cancels unpaid bookings after 15 minutes)
  useEffect(() => {
    if (!booking || booking.status !== "PENDING_PAYMENT") return undefined;
    const end = new Date(booking.createdAt.slice(0, 23)).getTime() + 15 * 60 * 1000;
    const tick = () => setSecondsLeft(Math.max(0, Math.floor((end - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [booking]);

  const pay = async (e) => {
    e.preventDefault();
    setPaying(true);
    setPayError("");
    try {
      const { data } = await api.post("/payments/pay", {
        bookingId: booking.id,
        method,
        cardNumber: card,
        upiId: upi,
      });
      if (data.success) {
        setBooking(data.booking); // now CONFIRMED and has a qrToken
      } else {
        setPayError(data.message);
      }
    } catch (err) {
      setPayError(errorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  if (loadError || !booking) {
    return (
      <div className="container page">
        <Status loading={!loadError} error={loadError} />
      </div>
    );
  }

  const expired = booking.status === "PENDING_PAYMENT" && secondsLeft === 0;
  const mm = secondsLeft === null ? "" : String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = secondsLeft === null ? "" : String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="container page">
      <div className="checkout-layout">
        <section className="summary">
          <h1>{booking.status === "PENDING_PAYMENT" ? "Pay for your booking" : "Your booking"}</h1>
          <div className="summary-card">
            <span className="muted small">{typeLabel[booking.type]}</span>
            <h2>{booking.title}</h2>
            <p>{booking.details}</p>
            <p className="muted small">{dateRange(booking)}</p>
            <p className="code">{booking.bookingCode}</p>
            <div className="summary-total">
              <span>Total</span>
              <strong>{rupees(booking.totalAmount)}</strong>
            </div>
          </div>
        </section>

        <section>
          {booking.status === "PENDING_PAYMENT" && !expired && (
            <form className="pay-card" onSubmit={pay}>
              <p className="hold small">
                We are holding this booking for <strong>{mm}:{ss}</strong>
              </p>
              <div className="tabs">
                {METHODS.map(({ value, label, Icon }) => (
                  <button type="button" key={value} className={method === value ? "tab active" : "tab"} onClick={() => setMethod(value)}>
                    <Icon size={15} /> {label}
                  </button>
                ))}
              </div>

              {method === "UPI" && (
                <label className="field">
                  <span>UPI ID</span>
                  <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="name@upi" required />
                </label>
              )}
              {method === "CARD" && (
                <>
                  <label className="field">
                    <span>Card number</span>
                    <input inputMode="numeric" value={card} onChange={(e) => setCard(e.target.value)} placeholder="4111 1111 1111 1111" required />
                  </label>
                  <div className="field-row">
                    <label className="field">
                      <span>Expiry</span>
                      <input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" required />
                    </label>
                    <label className="field">
                      <span>CVV</span>
                      <input type="password" inputMode="numeric" maxLength={4} value={cvv} onChange={(e) => setCvv(e.target.value)} required />
                    </label>
                  </div>
                </>
              )}
              {method === "NETBANKING" && (
                <p className="muted">You will be taken to your bank in a real gateway. In this demo, just press Pay.</p>
              )}

              {payError && <p className="alert alert-error">{payError}</p>}
              <button className="btn btn-primary btn-block" disabled={paying}>
                {paying ? "Processing…" : `Pay ${rupees(booking.totalAmount)}`}
              </button>
              <p className="hint small">
                Test gateway: a card ending in 0000, or a UPI ID starting with "fail", is declined. Anything else succeeds.
              </p>
            </form>
          )}

          {booking.status === "PENDING_PAYMENT" && expired && (
            <div className="alert alert-error">
              This booking was held for 15 minutes and has expired. Please book again.
            </div>
          )}

          {(booking.status === "CONFIRMED" || booking.status === "CHECKED_IN") && (
            <div className="pay-card">
              <p className="alert alert-ok">Payment received. Your booking is confirmed.</p>
              <TicketQR booking={booking} />
              <Link to="/my-bookings" className="btn btn-primary btn-block">
                See all my bookings
              </Link>
            </div>
          )}

          {booking.status === "CANCELLED" && (
            <div className="alert alert-error">
              This booking is cancelled. <Link to="/">Start a new booking</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
