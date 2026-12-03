import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dateRange, prettyDateTime, rupees, statusLabel, today, typeLabel } from "../utils/format";
import { useAdmin } from "./AdminLayout";
import BarChart from "./BarChart";
import { dayOf, isPaid, lastDays, revenueBy, shortDay } from "./helpers";

export default function Overview() {
  const { user } = useAuth();
  const { stats, bookings, loading } = useAdmin();
  if (loading || !bookings || !stats) return loading ? <p className="muted">Loading…</p> : null;

  const todayIso = today();
  const arrivals = bookings.filter((b) => b.startDate === todayIso && (isPaid(b)));
  const arrived = arrivals.filter((b) => b.status === "CHECKED_IN").length;
  const waiting = bookings.filter((b) => b.status === "PENDING_PAYMENT");
  const avg = stats.paidBookings ? Number(stats.revenue) / stats.paidBookings : 0;

  const days = lastDays(14);
  const perDay = revenueBy(bookings, (b) => dayOf(b.createdAt));
  const chart = days.map((d) => ({ label: shortDay(d), value: perDay[d] || 0 }));
  const last14 = chart.reduce((sum, d) => sum + d.value, 0);

  const byType = stats.revenueByType || {};
  const maxType = Math.max(1, ...Object.values(byType).map(Number));
  const recent = [...bookings].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 6);

  return (
    <>
      <div className="admin-head">
        <h1>Welcome back, {user.name.split(" ")[0]}</h1>
        <p className="muted">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <div className="kpis">
        <div className="kpi kpi-main">
          <span>Revenue</span>
          <strong>{rupees(stats.revenue)}</strong>
          <small>{rupees(last14)} in the last 14 days</small>
        </div>
        <div className="kpi">
          <span>Paid bookings</span>
          <strong>{stats.paidBookings}</strong>
          <small>Average {rupees(Math.round(avg))}</small>
        </div>
        <div className="kpi">
          <span>Checked in</span>
          <strong>{stats.checkedIn}</strong>
          <small>Passes used at the gate</small>
        </div>
        <div className="kpi">
          <span>Awaiting payment</span>
          <strong>{stats.pendingPayments}</strong>
          <small>Held for 15 minutes</small>
        </div>
        <div className="kpi">
          <span>Cancelled</span>
          <strong>{stats.cancelled}</strong>
          <small>Refunded if paid</small>
        </div>
      </div>

      <div className="admin-cols">
        <section className="panel">
          <div className="panel-head">
            <h2>Today at the resort</h2>
            <span className="muted small">
              {arrived} of {arrivals.length} checked in
            </span>
          </div>
          {arrivals.length === 0 ? (
            <p className="muted empty">No paid bookings for today.</p>
          ) : (
            <ul className="row-list">
              {arrivals.slice(0, 6).map((b) => (
                <li key={b.id}>
                  <div>
                    <strong>{b.customerName}</strong>
                    <span className="muted small">
                      {b.title} | {b.bookingCode}
                    </span>
                  </div>
                  <span className={`badge badge-${b.status}`}>{statusLabel[b.status]}</span>
                </li>
              ))}
            </ul>
          )}
          {arrivals.length > 6 && (
            <p className="small more">
              {arrivals.length - 6} more today. <Link to="/admin/bookings">Open bookings</Link> and pick "Today".
            </p>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Waiting for payment</h2>
            <Link to="/admin/bookings">All bookings</Link>
          </div>
          {waiting.length === 0 ? (
            <p className="muted empty">Nothing is waiting. Every booking is paid or cancelled.</p>
          ) : (
            <ul className="row-list">
              {waiting.slice(0, 5).map((b) => (
                <li key={b.id}>
                  <div>
                    <strong>{b.customerName}</strong>
                    <span className="muted small">
                      {b.title} | started {prettyDateTime(b.createdAt)}
                    </span>
                  </div>
                  <strong>{rupees(b.totalAmount)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Revenue, last 14 days</h2>
          <span className="muted small">By the day the booking was made</span>
        </div>
        <BarChart data={chart} labelEvery={2} />
      </section>

      <div className="admin-cols">
        <section className="panel">
          <div className="panel-head">
            <h2>Revenue by module</h2>
          </div>
          {Object.keys(byType).length === 0 ? (
            <p className="muted empty">No paid bookings yet.</p>
          ) : (
            <div className="bars bars-tight">
              {Object.entries(byType).map(([type, amount]) => (
                <div key={type} className="bar-row">
                  <span>{typeLabel[type]}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(Number(amount) / maxType) * 100}%` }} />
                  </div>
                  <strong>{rupees(amount)}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Latest bookings</h2>
            <Link to="/admin/bookings">View all</Link>
          </div>
          <ul className="row-list">
            {recent.map((b) => (
              <li key={b.id}>
                <div>
                  <strong>{b.title}</strong>
                  <span className="muted small">
                    {b.customerName} | {dateRange(b)}
                  </span>
                </div>
                <strong>{rupees(b.totalAmount)}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
