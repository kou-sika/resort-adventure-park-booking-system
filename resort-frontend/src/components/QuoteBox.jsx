import { rupees } from "../utils/format";

// The live price box under every booking form.
export default function QuoteBox({ quote, error, loading, onBook, busy, bookError, buttonLabel = "Book and pay" }) {
  return (
    <div className="quote">
      {loading && !quote && <p className="muted small">Checking price and availability…</p>}
      {error && <p className="alert alert-error">{error}</p>}

      {quote && (
        <>
          <div className="quote-row">
            <div>
              <div className="quote-title">{quote.title}</div>
              <div className="muted small">{quote.details}</div>
            </div>
            <div className="quote-price">
              {Number(quote.total) !== Number(quote.baseTotal) && <s>{rupees(quote.baseTotal)}</s>}
              <strong>{rupees(quote.total)}</strong>
            </div>
          </div>

          {quote.factors.length > 0 && (
            <ul className="chips" aria-label="Why the price changed">
              {quote.factors.map((f) => (
                <li key={f} className={f.includes("-") ? "chip chip-good" : "chip chip-up"}>
                  {f}
                </li>
              ))}
            </ul>
          )}

          <p className={quote.available ? "ok small" : "bad small"}>
            {quote.message}
            {quote.available && quote.remaining < 10 ? ` (${quote.remaining} left)` : ""}
          </p>
        </>
      )}

      {bookError && <p className="alert alert-error">{bookError}</p>}

      <button
        className="btn btn-primary btn-block"
        disabled={!quote || !quote.available || busy}
        onClick={onBook}
      >
        {busy ? "Booking…" : buttonLabel}
      </button>
    </div>
  );
}
