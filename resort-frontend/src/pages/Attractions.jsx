import { useState } from "react";
import PageHead from "../components/PageHead";
import Photo from "../components/Photo";
import { photoSources } from "../photos";
import Status from "../components/Status";
import QuoteBox from "../components/QuoteBox";
import useFetch from "../hooks/useFetch";
import useQuote from "../hooks/useQuote";
import useBook from "../hooks/useBook";
import { addDays, rupees, today } from "../utils/format";

// One page component serves three menu items: activities, pool passes and adventure tickets.
const COPY = {
  ACTIVITY: {
    title: "Activities",
    intro: "Zipline, rafting, ATV rides, kayaking and treks. Choose a day and how many people are coming.",
    unit: "People",
  },
  POOL_PASS: {
    title: "Swimming pool passes",
    intro: "Day passes for the main pool, the wave pool and private cabanas.",
    unit: "Passes",
  },
  ADVENTURE_TICKET: {
    title: "Adventure park tickets",
    intro: "Ropes course, kids zone and the night glow trail. Each day has a fixed number of tickets.",
    unit: "Tickets",
  },
};

function AttractionCard({ item, copy }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(addDays(today(), 1));
  const [count, setCount] = useState(1);
  const { book, busy, error: bookError } = useBook();

  const request = { type: item.type, itemId: item.id, startDate: date, quantity: Number(count) };
  const { quote, error, loading } = useQuote(request, open);

  return (
    <article className="card">
      <Photo src={photoSources(item.type, item)} alt={item.name} />
      <div className="card-body">
        <div className="card-head">
          <h3>{item.name}</h3>
          <div className="price-line">
            <strong>{rupees(item.price)}</strong>
            <span className="muted small"> each</span>
          </div>
        </div>
        <p className="muted">{item.description}</p>
        <p className="small">{item.info}</p>

        {!open ? (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            Pick a day
          </button>
        ) : (
          <div className="book-form">
            <div className="field-row">
              <label className="field">
                <span>Visit date</span>
                <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="field">
                <span>{copy.unit}</span>
                <input type="number" min="1" max="20" value={count} onChange={(e) => setCount(e.target.value)} />
              </label>
            </div>
            <QuoteBox quote={quote} error={error} loading={loading} busy={busy} bookError={bookError} onBook={() => book(request)} />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Attractions({ type }) {
  const copy = COPY[type];
  // /attractions?type=ACTIVITY  -> the backend filters for us
  const { data: items, loading, error } = useFetch("/attractions", { type });

  return (
    <div className="container page">
      <PageHead title={copy.title}>{copy.intro}</PageHead>
      <Status loading={loading} error={error} />
      <div className="grid">{items?.map((a) => <AttractionCard key={a.id} item={a} copy={copy} />)}</div>
    </div>
  );
}
