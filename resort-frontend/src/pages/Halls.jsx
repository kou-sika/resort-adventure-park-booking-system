import { useState } from "react";
import { Users } from "lucide-react";
import PageHead from "../components/PageHead";
import Photo from "../components/Photo";
import { photoSources } from "../photos";
import Status from "../components/Status";
import QuoteBox from "../components/QuoteBox";
import useFetch from "../hooks/useFetch";
import useQuote from "../hooks/useQuote";
import useBook from "../hooks/useBook";
import { addDays, rupees, today } from "../utils/format";

const SLOTS = [
  { value: "MORNING", label: "Morning (9 AM to 2 PM)" },
  { value: "EVENING", label: "Evening (5 PM to 11 PM)" },
  { value: "FULL_DAY", label: "Full day (9 AM to 11 PM)" },
];
const EVENTS = ["Wedding", "Reception", "Birthday party", "Corporate event", "Conference", "Other"];

function HallCard({ hall }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(addDays(today(), 7));
  const [slot, setSlot] = useState("EVENING");
  const [guests, setGuests] = useState(100);
  const [eventType, setEventType] = useState("Wedding");
  const { book, busy, error: bookError } = useBook();

  const request = { type: "HALL", itemId: hall.id, startDate: date, slot, guests: Number(guests), eventType };
  const { quote, error, loading } = useQuote(request, open);

  return (
    <article className="card">
      <Photo src={photoSources("HALL", hall)} alt={hall.name} />
      <div className="card-body">
        <div className="card-head">
          <h3>{hall.name}</h3>
          <div className="price-line">
            <strong>{rupees(hall.pricePerSession)}</strong>
            <span className="muted small"> a session</span>
          </div>
        </div>
        <p className="muted">{hall.description}</p>
        <p className="small icon-line">
          <Users size={15} /> Up to {hall.capacity} guests
        </p>
        <ul className="tags">
          {hall.amenities?.split(",").map((a) => (
            <li key={a}>{a.trim()}</li>
          ))}
        </ul>

        {!open ? (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            Check a date
          </button>
        ) : (
          <div className="book-form">
            <div className="field-row">
              <label className="field">
                <span>Event date</span>
                <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="field">
                <span>Guests</span>
                <input type="number" min="1" max={hall.capacity} value={guests} onChange={(e) => setGuests(e.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Session</span>
              <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                {SLOTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Type of event</span>
              <select value={eventType} onChange={(e) => setEventType(e.target.value)}>
                {EVENTS.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </label>
            <QuoteBox quote={quote} error={error} loading={loading} busy={busy} bookError={bookError} onBook={() => book(request)} />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Halls() {
  const { data: halls, loading, error } = useFetch("/halls");
  return (
    <div className="container page">
      <PageHead title="Event halls">
        Book a morning, an evening or the full day. A hall that is already taken for your session will show as unavailable.
      </PageHead>
      <Status loading={loading} error={error} />
      <div className="grid">{halls?.map((h) => <HallCard key={h.id} hall={h} />)}</div>
    </div>
  );
}
