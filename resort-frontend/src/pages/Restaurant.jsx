import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import PageHead from "../components/PageHead";
import Photo from "../components/Photo";
import { photoSources } from "../photos";
import Status from "../components/Status";
import QuoteBox from "../components/QuoteBox";
import useFetch from "../hooks/useFetch";
import useQuote from "../hooks/useQuote";
import useBook from "../hooks/useBook";
import { rupees } from "../utils/format";

const SERVICES = [
  { value: "DINE_IN", label: "Dine in" },
  { value: "TAKEAWAY", label: "Takeaway" },
  { value: "ROOM_SERVICE", label: "Room service" },
];

export default function Restaurant() {
  const { data: menu, loading, error } = useFetch("/menu");
  const [cart, setCart] = useState({}); // { menuItemId: quantity }
  const [service, setService] = useState("DINE_IN");
  const { book, busy, error: bookError } = useBook();

  const change = (id, delta) => {
    setCart((current) => {
      const next = (current[id] || 0) + delta;
      const copy = { ...current };
      if (next <= 0) delete copy[id];
      else copy[id] = Math.min(next, 20);
      return copy;
    });
  };

  const foodItems = Object.entries(cart).map(([id, qty]) => ({ menuItemId: Number(id), qty }));
  const request = { type: "FOOD", slot: service, foodItems };
  const { quote, error: quoteError, loading: quoting } = useQuote(request, foodItems.length > 0);

  const categories = menu ? [...new Set(menu.map((m) => m.category))] : [];
  const nameOf = (id) => menu?.find((m) => m.id === Number(id))?.name;

  return (
    <div className="container page">
      <PageHead title="Restaurant">
        Add dishes, choose how you want them served, then pay online. You get a QR code to collect or confirm the order.
      </PageHead>
      <Photo className="banner-photo" src={photoSources("FOOD", { name: "restaurant" })} alt="The restaurant dining room" />
      <Status loading={loading} error={error} />

      <div className="menu-layout">
        <div>
          {categories.map((cat) => (
            <section key={cat} className="menu-group">
              <h2>{cat}</h2>
              {menu
                .filter((m) => m.category === cat)
                .map((m) => (
                  <div key={m.id} className="menu-item">
                    <span className={m.veg ? "vegmark veg" : "vegmark nonveg"} title={m.veg ? "Vegetarian" : "Non-vegetarian"} />
                    <div className="menu-text">
                      <strong>{m.name}</strong>
                      <span className="muted small">{m.description}</span>
                    </div>
                    <div className="menu-price">{rupees(m.price)}</div>
                    <div className="qty">
                      {cart[m.id] ? (
                        <>
                          <button aria-label={`Remove one ${m.name}`} onClick={() => change(m.id, -1)}>
                            <Minus size={14} />
                          </button>
                          <span>{cart[m.id]}</span>
                          <button aria-label={`Add one ${m.name}`} onClick={() => change(m.id, 1)}>
                            <Plus size={14} />
                          </button>
                        </>
                      ) : (
                        <button className="qty-add" onClick={() => change(m.id, 1)}>
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </section>
          ))}
        </div>

        <aside className="cart">
          <h2>
            <ShoppingBag size={18} /> Your order
          </h2>
          {foodItems.length === 0 ? (
            <p className="muted">Nothing added yet. Tap Add on a dish.</p>
          ) : (
            <>
              <ul className="cart-lines">
                {foodItems.map((l) => (
                  <li key={l.menuItemId}>
                    <span>
                      {l.qty} x {nameOf(l.menuItemId)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="tabs">
                {SERVICES.map((s) => (
                  <button key={s.value} className={service === s.value ? "tab active" : "tab"} onClick={() => setService(s.value)}>
                    {s.label}
                  </button>
                ))}
              </div>
              <QuoteBox
                quote={quote}
                error={quoteError}
                loading={quoting}
                busy={busy}
                bookError={bookError}
                onBook={() => book(request)}
                buttonLabel="Place order and pay"
              />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
