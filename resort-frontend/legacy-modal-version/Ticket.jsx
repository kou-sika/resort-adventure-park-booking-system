import { QRCodeSVG } from "qrcode.react";

export default function Ticket({ booking }) {
  return (
    <div className="ticket">
      <QRCodeSVG value={booking.qrToken} size={160} marginSize={2} />
      <p><strong>{booking.bookingCode}</strong></p>
      <small>Gate token: {booking.qrToken}</small>
    </div>
  );
}
