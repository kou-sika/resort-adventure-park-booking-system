import { Link } from "react-router-dom";
import { BedDouble, ChevronRight, Mountain, PartyPopper, Ticket, UtensilsCrossed, Waves } from "lucide-react";
import Photo from "../components/Photo";
import { forestCottage, lakeRoom, poolAerial, treehouse } from "../photos";

const STAYS = [
  { name: "Lake View Deluxe", text: "A king bed and a balcony that looks straight at the water.", photo: lakeRoom },
  { name: "Treehouse Villa", text: "Up among the trees, with a stair path down to the trail.", photo: treehouse },
  { name: "Forest Cottage", text: "Two bedrooms and a private sit-out, good for small families.", photo: forestCottage },
];

const THINGS = [
  { name: "Gorge zipline", note: "400 m across the gorge", photo: "/images/activities/gorge-zipline.jpg", fallback: "https://images.pexels.com/photos/8771397/pexels-photo-8771397.jpeg?auto=compress&cs=tinysrgb&w=900", to: "/activities" },
  { name: "River rafting", note: "Grade 2, first-timers welcome", photo: "/images/activities/river-rafting.jpg", fallback: "https://images.unsplash.com/photo-1641584495089-5914d85d9bcc?auto=format&fit=crop&q=70&w=900", to: "/activities" },
  { name: "ATV trail", note: "A muddy forest loop", photo: "/images/activities/atv-trail-ride.jpg", fallback: "https://images.pexels.com/photos/910623/pexels-photo-910623.jpeg?auto=compress&cs=tinysrgb&w=900", to: "/activities" },
  { name: "Nature trek", note: "With a naturalist guide", photo: "/images/activities/guided-nature-trek.jpg", fallback: "https://images.pexels.com/photos/7263334/pexels-photo-7263334.jpeg?auto=compress&cs=tinysrgb&w=900", to: "/activities" },
];

const SIGNS = [
  { to: "/rooms", Icon: BedDouble, title: "Rooms and villas", text: "Lake-view rooms, forest cottages and a treehouse villa." },
  { to: "/activities", Icon: Mountain, title: "Activities", text: "Zipline, rafting, ATV rides, kayaking and guided treks." },
  { to: "/pool", Icon: Waves, title: "Swimming pool passes", text: "Day passes, the wave pool and private cabanas." },
  { to: "/adventure", Icon: Ticket, title: "Adventure park tickets", text: "Ropes course, kids zone and the night glow trail." },
  { to: "/dining", Icon: UtensilsCrossed, title: "Restaurant", text: "Order for the table, takeaway or room service." },
  { to: "/events", Icon: PartyPopper, title: "Event halls", text: "Weddings, parties and conferences, booked by session." },
];

const RULES = [
  ["Saturday and Sunday", "+20%"],
  ["Peak season (15 Dec to 5 Jan, 1 Apr to 15 Jun)", "+25%"],
  ["Day is half full, 70% full, 90% full", "+5%, +15%, +30%"],
  ["Booked 30 or more days ahead", "-10%"],
  ["Within 2 days, and the day is under 30% full", "-10%"],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>Stay by the lake. Zip across the gorge.</h1>
            <p>
              Rooms, pool passes, adventure tickets, dinner and event halls, all booked in one place. Pay online, then walk
              in with a QR code.
            </p>
            <div className="hero-actions">
              <Link to="/rooms" className="btn btn-trail">
                Book a room
              </Link>
              <Link to="/activities" className="btn btn-outline-light">
                See activities
              </Link>
            </div>
          </div>

          <div className="hero-photos" aria-hidden="false">
            <Photo className="hp hp-pool" src={poolAerial} alt="The resort pool seen from above" />
            <Photo className="hp hp-tree" src={treehouse} alt="Treehouse villa in the forest" />
            <Photo className="hp hp-lake" src={lakeRoom} alt="View of the lake from a room window" />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-row">
          <h2 className="section-title">Where you will sleep</h2>
          <Link to="/rooms">All rooms</Link>
        </div>
        <div className="stays">
          {STAYS.map((s) => (
            <Link to="/rooms" key={s.name} className="stay">
              <Photo src={s.photo} alt={s.name} />
              <h3>{s.name}</h3>
              <p className="muted">{s.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="things">
        <div className="container">
          <div className="section-row">
            <h2 className="section-title">Out on the property</h2>
            <Link to="/activities">All activities</Link>
          </div>
          <div className="thing-strip">
            {THINGS.map((t) => (
              <Link to={t.to} key={t.name} className="thing">
                <Photo src={[t.photo, t.fallback]} alt={t.name} />
                <span className="thing-label">
                  <strong>{t.name}</strong>
                  <span>{t.note}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">Plan your visit</h2>
        <div className="signs">
          {SIGNS.map(({ to, Icon, title, text }) => (
            <Link key={to} to={to} className="sign">
              <span className="sign-icon">
                <Icon size={22} />
              </span>
              <span className="sign-text">
                <strong>{title}</strong>
                <span>{text}</span>
              </span>
              <ChevronRight size={18} className="sign-go" />
            </Link>
          ))}
        </div>
      </section>

      <section className="container section split">
        <div>
          <h2 className="section-title">How prices move</h2>
          <p className="muted">
            The price you see is worked out for your exact dates. You always see the reason before you pay.
          </p>
          <table className="rules">
            <tbody>
              {RULES.map(([rule, change]) => (
                <tr key={rule}>
                  <td>{rule}</td>
                  <td>{change}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="section-title">From booking to the gate</h2>
          <ol className="steps">
            <li>
              <strong>Book</strong>
              <span>Pick what you want. We hold it for 15 minutes while you pay.</span>
            </li>
            <li>
              <strong>Pay</strong>
              <span>Use UPI, card or net banking. Your QR code appears the moment payment succeeds.</span>
            </li>
            <li>
              <strong>Scan</strong>
              <span>Show the QR at the gate. It works once, on the day you booked.</span>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
