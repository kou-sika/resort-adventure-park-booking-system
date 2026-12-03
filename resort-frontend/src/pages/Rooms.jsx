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

function RoomCard({ room }) {
  const [open, setOpen] = useState(false);
  const [checkIn, setCheckIn] = useState(addDays(today(), 1));
  const [checkOut, setCheckOut] = useState(addDays(today(), 2));
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const { book, busy, error: bookError } = useBook();

  // This object is exactly what the Spring Boot BookingRequest expects
  const request = {
    type: "ROOM",
    itemId: room.id,
    startDate: checkIn,
    endDate: checkOut,
    quantity: Number(rooms),
    guests: Number(guests),
  };
  const { quote, error, loading } = useQuote(request, open);

  const changeCheckIn = (value) => {
    setCheckIn(value);
    if (checkOut <= value) setCheckOut(addDays(value, 1));
  };

  return (
    <article className="card">
      <Photo src={photoSources("ROOM", room)} alt={room.name} />
      <div className="card-body">
        <div className="card-head">
          <h3>{room.name}</h3>
          <div className="price-line">
            <strong>{rupees(room.basePrice)}</strong>
            <span className="muted small"> a night</span>
          </div>
        </div>
        <p className="muted">{room.description}</p>
        <p className="small icon-line">
          <Users size={15} /> Sleeps {room.capacity} per room
        </p>
        <ul className="tags">
          {room.amenities?.split(",").map((a) => (
            <li key={a}>{a.trim()}</li>
          ))}
        </ul>

        {!open ? (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            Check dates and price
          </button>
        ) : (
          <div className="book-form">
            <div className="field-row">
              <label className="field">
                <span>Check-in</span>
                <input type="date" min={today()} value={checkIn} onChange={(e) => changeCheckIn(e.target.value)} />
              </label>
              <label className="field">
                <span>Check-out</span>
                <input type="date" min={addDays(checkIn, 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>Rooms</span>
                <input type="number" min="1" max="10" value={rooms} onChange={(e) => setRooms(e.target.value)} />
              </label>
              <label className="field">
                <span>Guests</span>
                <input type="number" min="1" max="30" value={guests} onChange={(e) => setGuests(e.target.value)} />
              </label>
            </div>
            <QuoteBox quote={quote} error={error} loading={loading} busy={busy} bookError={bookError} onBook={() => book(request)} />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Rooms() {
  const { data: rooms, loading, error } = useFetch("/rooms");

  return (
    <div className="container page">
      <PageHead title="Rooms and villas">
        Pick your dates to see the exact price. Weekends, holidays and busy days cost more; booking early costs less.
      </PageHead>
      <Status loading={loading} error={error} />
      <div className="grid">{rooms?.map((r) => <RoomCard key={r.id} room={r} />)}</div>
    </div>
  );
}
