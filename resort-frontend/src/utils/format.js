export const rupees = (n) =>
  "₹" + Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// "YYYY-MM-DD" in the user's own time zone (what <input type="date"> expects)
export const toISO = (d) => {
  const shifted = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 10);
};
export const today = () => toISO(new Date());
export const addDays = (iso, n) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const prettyDate = (iso) =>
  iso
    ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

export const prettyDateTime = (s) =>
  s
    ? new Date(s.slice(0, 23)).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

export const typeLabel = {
  ROOM: "Room stay",
  ACTIVITY: "Activity",
  POOL_PASS: "Pool pass",
  ADVENTURE_TICKET: "Adventure ticket",
  FOOD: "Restaurant order",
  HALL: "Event hall",
};

export const statusLabel = {
  PENDING_PAYMENT: "Awaiting payment",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  CANCELLED: "Cancelled",
};

export const dateRange = (b) =>
  b.endDate && b.endDate !== b.startDate
    ? `${prettyDate(b.startDate)} to ${prettyDate(b.endDate)}`
    : prettyDate(b.startDate);
