import { useState } from "react";
import Photo from "../components/Photo";
import Status from "../components/Status";
import useFetch from "../hooks/useFetch";
import { photoSources } from "../photos";
import { rupees } from "../utils/format";

// What the resort sells right now, read from the same public lists the guest site uses.
const TABS = [
  { id: "rooms", label: "Rooms", url: "/rooms", type: "ROOM", price: (r) => r.basePrice, unit: "a night", extra: (r) => `Sleeps ${r.capacity}`, tags: (r) => r.amenities },
  { id: "activities", label: "Activities", url: "/attractions", params: { type: "ACTIVITY" }, type: "ACTIVITY", price: (r) => r.price, unit: "each", extra: (r) => r.info },
  { id: "pool", label: "Pool passes", url: "/attractions", params: { type: "POOL_PASS" }, type: "POOL_PASS", price: (r) => r.price, unit: "each", extra: (r) => r.info },
  { id: "adventure", label: "Adventure park", url: "/attractions", params: { type: "ADVENTURE_TICKET" }, type: "ADVENTURE_TICKET", price: (r) => r.price, unit: "each", extra: (r) => r.info },
  { id: "halls", label: "Event halls", url: "/halls", type: "HALL", price: (r) => r.pricePerSession, unit: "a session", extra: (r) => `Up to ${r.capacity} guests`, tags: (r) => r.amenities },
  { id: "menu", label: "Menu", url: "/menu", price: (r) => r.price, unit: "", extra: (r) => r.category },
];

export default function Catalogue() {
  const [tabId, setTabId] = useState("rooms");
  const tab = TABS.find((t) => t.id === tabId);
  const { data, loading, error } = useFetch(tab.url, tab.params);

  return (
    <>
      <div className="admin-head">
        <h1>Catalogue</h1>
        <p className="muted">Everything guests can book, with the base price before any weekend, season or demand change.</p>
      </div>

      <div className="tabs tabs-wide">
        {TABS.map((t) => (
          <button key={t.id} className={t.id === tabId ? "tab active" : "tab"} onClick={() => setTabId(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <Status loading={loading} error={error} />
      {data && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {tab.type && <th></th>}
                <th>Name</th>
                <th>Details</th>
                <th>Base price</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  {tab.type && (
                    <td className="thumb-cell">
                      <Photo className="thumb" src={photoSources(tab.type, r)} alt={r.name} />
                    </td>
                  )}
                  <td>
                    <strong>{r.name}</strong>
                    {tab.id === "menu" && <span className="muted small"> {r.veg ? "Veg" : "Non-veg"}</span>}
                    <br />
                    <span className="muted small">{r.description}</span>
                  </td>
                  <td>
                    {tab.extra(r)}
                    {tab.tags && r.amenities && (
                      <>
                        <br />
                        <span className="muted small">{tab.tags(r)}</span>
                      </>
                    )}
                  </td>
                  <td className="nowrap">
                    <strong>{rupees(tab.price(r))}</strong> <span className="muted small">{tab.unit}</span>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan="4" className="muted">
                    Nothing listed here yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
