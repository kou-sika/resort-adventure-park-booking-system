import { useState } from "react";
import { Download } from "lucide-react";
import { rupees, statusLabel, today, typeLabel } from "../utils/format";
import { useAdmin } from "./AdminLayout";
import BarChart from "./BarChart";
import { dayOf, downloadCsv, isPaid, lastDays, revenueBy, shortDay } from "./helpers";

const RANGES = [
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
  { value: 0, label: "All time" },
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATUS_COLOUR = { CONFIRMED: "#1b7f52", CHECKED_IN: "#0b7c8d", PENDING_PAYMENT: "#e0a82e", CANCELLED: "#b5bdb8" };

export default function Reports() {
  const { bookings, loading } = useAdmin();
  const [range, setRange] = useState(30);
  if (loading || !bookings) return loading ? <p className="muted">Loading…</p> : null;

  // Bookings made inside the chosen window
  const days = range ? lastDays(range) : [];
  const inRange = range ? bookings.filter((b) => dayOf(b.createdAt) >= days[0]) : bookings;
  const paid = inRange.filter(isPaid);
  const revenue = paid.reduce((s, b) => s + Number(b.totalAmount), 0);
  const cancelled = inRange.filter((b) => b.status === "CANCELLED").length;
  const cancelRate = inRange.length ? Math.round((cancelled / inRange.length) * 100) : 0;

  // revenue per day (for "all time" we use the days that actually have bookings)
  const perDay = revenueBy(inRange, (b) => dayOf(b.createdAt));
  const dayList = range ? days : Object.keys(perDay).sort();
  const dayChart = dayList.map((d) => ({ label: shortDay(d), value: perDay[d] || 0 }));

  const byType = revenueBy(inRange, (b) => b.type);
  const maxType = Math.max(1, ...Object.values(byType));

  const byTitle = Object.entries(revenueBy(inRange, (b) => b.title))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxTitle = Math.max(1, ...byTitle.map(([, v]) => v));

  const statusCount = Object.keys(statusLabel).map((s) => ({ s, n: inRange.filter((b) => b.status === s).length }));

  // which weekday guests actually visit on
  const weekday = WEEKDAYS.map((label, i) => ({
    label,
    value: paid.filter((b) => new Date(b.startDate + "T00:00:00").getDay() === i).length,
  }));

  const exportCsv = () =>
    downloadCsv(
      `revenue-${today()}.csv`,
      ["Date", "Revenue"],
      dayList.map((d) => [d, perDay[d] || 0])
    );

  return (
    <>
      <div className="admin-head admin-head-row">
        <div>
          <h1>Reports</h1>
          <p className="muted">Revenue counts paid bookings only, grouped by the day they were made.</p>
        </div>
        <div className="filters">
          <select value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Period">
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost btn-sm" onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi kpi-main">
          <span>Revenue</span>
          <strong>{rupees(revenue)}</strong>
        </div>
        <div className="kpi">
          <span>Bookings made</span>
          <strong>{inRange.length}</strong>
        </div>
        <div className="kpi">
          <span>Average paid booking</span>
          <strong>{rupees(paid.length ? Math.round(revenue / paid.length) : 0)}</strong>
        </div>
        <div className="kpi">
          <span>Cancellation rate</span>
          <strong>{cancelRate}%</strong>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Revenue by day</h2>
        </div>
        {dayChart.length === 0 ? (
          <p className="muted empty">No bookings in this period.</p>
        ) : (
          <BarChart data={dayChart} labelEvery={Math.ceil(dayChart.length / 10)} />
        )}
      </section>

      <div className="admin-cols">
        <section className="panel">
          <div className="panel-head">
            <h2>By module</h2>
          </div>
          <div className="bars bars-tight">
            {Object.keys(typeLabel).map((t) => (
              <div key={t} className="bar-row">
                <span>{typeLabel[t]}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${((byType[t] || 0) / maxType) * 100}%` }} />
                </div>
                <strong>{rupees(byType[t] || 0)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Best sellers</h2>
          </div>
          {byTitle.length === 0 ? (
            <p className="muted empty">Nothing sold in this period.</p>
          ) : (
            <div className="bars bars-tight">
              {byTitle.map(([title, value]) => (
                <div key={title} className="bar-row">
                  <span>{title}</span>
                  <div className="bar-track">
                    <div className="bar-fill bar-alt" style={{ width: `${(value / maxTitle) * 100}%` }} />
                  </div>
                  <strong>{rupees(value)}</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="admin-cols">
        <section className="panel">
          <div className="panel-head">
            <h2>Booking status</h2>
          </div>
          <div className="stack" role="img" aria-label="Share of bookings by status">
            {statusCount.map(({ s, n }) => (
              <span key={s} style={{ flex: n, background: STATUS_COLOUR[s] }} title={`${statusLabel[s]}: ${n}`} />
            ))}
          </div>
          <ul className="legend">
            {statusCount.map(({ s, n }) => (
              <li key={s}>
                <i style={{ background: STATUS_COLOUR[s] }} /> {statusLabel[s]} <strong>{n}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Visits by weekday</h2>
            <span className="muted small">Paid bookings, by visit date</span>
          </div>
          <BarChart data={weekday} money={false} />
        </section>
      </div>
    </>
  );
}
