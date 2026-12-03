import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { QrCode } from "lucide-react";
import api, { errorMessage } from "../api/axios";
import PageHead from "../components/PageHead";
import Status from "../components/Status";
import TicketQR from "../components/TicketQR";
import { dateRange, rupees, statusLabel, typeLabel } from "../utils/format";

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [showQr, setShowQr] = useState(null); // id of the booking whose QR is open
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    api
      .get("/bookings/my")
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const cancel = async (b) => {
    const paid = b.status === "CONFIRMED";
    const ok = window.confirm(paid ? "Cancel this booking? Your payment will be refunded." : "Cancel this booking?");
    if (!ok) return;
    setActionError("");
    try {
      const { data } = await api.post(`/bookings/${b.id}/cancel`);
      setBookings((list) => list.map((x) => (x.id === data.id ? data : x)));
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const canCancel = (b) =>
    b.status === "PENDING_PAYMENT" || (b.status === "CONFIRMED" && b.type !== "FOOD");

  return (
    <div className="container page">
      <PageHead title="My bookings">Your stays, tickets and orders. Open a QR code to show it at the gate.</PageHead>
      <Status loading={!bookings && !error} error={error} />
      {actionError && <p className="alert alert-error">{actionError}</p>}

      {bookings && bookings.length === 0 && (
        <p className="muted">
          You have no bookings yet. <Link to="/rooms">Find a room</Link> or <Link to="/activities">pick an activity</Link>.
        </p>
      )}

      <div className="booking-list">
        {bookings?.map((b) => (
          <article key={b.id} className="booking">
            <div className="booking-top">
              <div>
                <span className="muted small">{typeLabel[b.type]}</span>
                <h3>{b.title}</h3>
                <p>{b.details}</p>
                <p className="muted small">
                  {dateRange(b)} | {b.bookingCode}
                </p>
              </div>
              <div className="booking-side">
                <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
                <strong>{rupees(b.totalAmount)}</strong>
              </div>
            </div>

            <div className="booking-actions">
              {b.status === "PENDING_PAYMENT" && (
                <Link to={`/checkout/${b.id}`} className="btn btn-primary btn-sm">
                  Pay now
                </Link>
              )}
              {b.qrToken && (
                <button className="btn btn-ghost btn-sm" onClick={() => setShowQr(showQr === b.id ? null : b.id)}>
                  <QrCode size={15} /> {showQr === b.id ? "Hide QR" : "Show QR"}
                </button>
              )}
              {canCancel(b) && (
                <button className="btn btn-danger btn-sm" onClick={() => cancel(b)}>
                  Cancel
                </button>
              )}
            </div>

            {showQr === b.id && <TicketQR booking={b} />}
          </article>
        ))}
      </div>
    </div>
  );
}
