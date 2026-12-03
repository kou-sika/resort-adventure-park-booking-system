import { QRCodeSVG } from "qrcode.react";
import { dateRange, statusLabel } from "../utils/format";

// The QR pass the guest shows at the gate. The QR holds the secret token from the backend.
export default function TicketQR({ booking }) {
  if (!booking.qrToken) return null;
  const used = booking.status === "CHECKED_IN";

  return (
    <div className="ticket">
      <div className={used ? "ticket-qr used" : "ticket-qr"}>
        <QRCodeSVG value={booking.qrToken} size={168} level="M" />
      </div>
      <div className="ticket-info">
        <span className={`badge badge-${booking.status}`}>{statusLabel[booking.status]}</span>
        <h3>{booking.title}</h3>
        <p>{booking.details}</p>
        <p className="muted small">{dateRange(booking)}</p>
        <p className="code">{booking.bookingCode}</p>
        <p className="muted small">{used ? "This pass has been used." : "Show this QR code at the gate."}</p>
      </div>
    </div>
  );
}
