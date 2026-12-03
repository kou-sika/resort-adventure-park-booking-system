import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, Mountain, QrCode, UtensilsCrossed, Waves } from "lucide-react";
import api, { errorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import Status from "../components/Status";
import { dateRange, prettyDate, rupees, statusLabel, today, typeLabel } from "../utils/format";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

// "Upcoming" = paid or checked in, and the visit has not finished yet
const isUpcoming = (b) =>
  (b.status === "CONFIRMED" || b.status === "CHECKED_IN") && (b.endDate || b.startDate) >= today();

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/bookings/my")
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const upcoming = (bookings || []).filter(isUpcoming).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const next = upcoming[0];
  const awaiting = (bookings || []).filter((b) => b.status === "PENDING_PAYMENT");
  const spent = (bookings || [])
    .filter((b) => b.status === "CONFIRMED" || b.status === "CHECKED_IN")
    .reduce((sum, b) => sum + Number(b.totalAmount), 0);
  const recent = (bookings || []).slice(0, 4);

  return (
    <div className="container page">
      <div className="dash-welcome">
        <Avatar name={user.name} size={64} />
        <div>
          <p className="muted small">{greeting()}</p>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
        </div>
      </div>

      <Status loading={!bookings && !error} error={error} />

      {bookings && (
        <>
          <div className="dash-tiles">
            <div className="dash-tile">
              <strong>{upcoming.length}</strong>
              <span>Upcoming</span>
            </div>
            <div className="dash-tile">
              <strong>{bookings.length}</strong>
              <span>All bookings</span>
            </div>
            <div className="dash-tile">
              <strong>{rupees(spent)}</strong>
              <span>Paid so far</span>
            </div>
          </div>

          {awaiting.length > 0 && (
            <div className="alert alert-warn dash-pay">
              <span>
                You have {awaiting.length} booking{awaiting.length > 1 ? "s" : ""} waiting for payment.
              </span>
              <Link to={`/checkout/${awaiting[0].id}`} className="btn btn-primary btn-sm">
                Pay now
              </Link>
            </div>
          )}

          <div className="dash-grid">
            <section className="dash-next">
              <h2>Your next visit</h2>
              {next ? (
                <>
                  <p className="muted small">{typeLabel[next.type]}</p>
                  <h3>{next.title}</h3>
                  <p>{next.details}</p>
                  <p className="dash-date">{dateRange(next)}</p>
                  <Link to="/my-bookings" className="btn btn-primary btn-sm">
                    <QrCode size={15} /> Open my QR pass
                  </Link>
                </>
              ) : (
                <>
                  <p className="muted">Nothing planned yet. Pick a room, a day pass or an activity to get started.</p>
                  <div className="dash-links">
                    <Link to="/rooms" className="btn btn-ghost btn-sm">
                      <BedDouble size={15} /> Rooms
                    </Link>
                    <Link to="/activities" className="btn btn-ghost btn-sm">
                      <Mountain size={15} /> Activities
                    </Link>
                    <Link to="/pool" className="btn btn-ghost btn-sm">
                      <Waves size={15} /> Pool
                    </Link>
                    <Link to="/dining" className="btn btn-ghost btn-sm">
                      <UtensilsCrossed size={15} /> Dining
                    </Link>
                  </div>
                </>
              )}
            </section>

            <section>
              <div className="dash-recent-head">
                <h2>Recent bookings</h2>
                {bookings.length > 0 && <Link to="/my-bookings">See all</Link>}
              </div>
              {recent.length === 0 ? (
                <p className="muted">Your bookings will show up here.</p>
              ) : (
                <ul className="dash-recent">
                  {recent.map((b) => (
                    <li key={b.id}>
                      <div>
                        <strong>{b.title}</strong>
                        <span className="muted small">
                          {prettyDate(b.startDate)} | {b.bookingCode}
                        </span>
                      </div>
                      <div className="dash-recent-side">
                        <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
                        <span>{rupees(b.totalAmount)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
