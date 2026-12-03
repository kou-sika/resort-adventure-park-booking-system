import { addDays, today } from "../utils/format";

// A booking counts as revenue once it is paid (confirmed) or the guest has already checked in.
export const isPaid = (b) => b.status === "CONFIRMED" || b.status === "CHECKED_IN";

// createdAt looks like "2026-12-01T10:22:11.123", the first 10 characters are the day
export const dayOf = (s) => (s ? String(s).slice(0, 10) : "");

// ["2026-11-20", ..., "2026-12-03"]: the last n days, oldest first, ending today
export function lastDays(n) {
  const end = today();
  return Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));
}

export const shortDay = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// Adds up the amounts of paid bookings, grouped by whatever `keyOf` returns
export function revenueBy(bookings, keyOf) {
  const out = {};
  for (const b of bookings) {
    if (!isPaid(b)) continue;
    const k = keyOf(b);
    out[k] = (out[k] || 0) + Number(b.totalAmount);
  }
  return out;
}

// Downloads rows as a .csv file that opens in Excel
export function downloadCsv(filename, header, rows) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const text = [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
