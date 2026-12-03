import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { CircleCheck, CircleX } from "lucide-react";
import api, { errorMessage } from "../api/axios";
import PageHead from "../components/PageHead";
import { dateRange, typeLabel } from "../utils/format";

// Gate staff page: scan a guest's QR with the camera (or paste the code) to let them in.
export default function Scanner() {
  const [result, setResult] = useState(null);
  const [manual, setManual] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const last = useRef({ token: "", at: 0 }); // stops the same QR being sent many times a second

  const check = async (token) => {
    const t = token.trim();
    if (!t) return;
    const now = Date.now();
    if (last.current.token === t && now - last.current.at < 4000) return;
    last.current = { token: t, at: now };

    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/entry/scan", { token: t });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: { width: 220, height: 220 } }, false);
    scanner.render(
      (text) => check(text),
      () => {} // called for every frame with no QR: ignore
    );
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const submitManual = (e) => {
    e.preventDefault();
    check(manual);
    setManual("");
  };

  return (
    <div className="container page">
      <PageHead title="Gate scanner">
        Point the camera at the guest's QR code. Each pass works once, on the right day.
      </PageHead>

      <div className="scan-layout">
        <div>
          <div id="qr-reader" />
          <form onSubmit={submitManual} className="manual">
            <label className="field">
              <span>Or paste the QR code text</span>
              <input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="e.g. 3f2a9c1e-..." />
            </label>
            <button className="btn btn-ghost" disabled={busy}>
              Check code
            </button>
          </form>
        </div>

        <div>
          {busy && <p className="muted">Checking…</p>}
          {error && <p className="alert alert-error">{error}</p>}
          {!result && !busy && !error && <p className="muted">Scan results will appear here.</p>}

          {result && (
            <div className={result.valid ? "scan-result good" : "scan-result bad"}>
              <div className="scan-verdict">
                {result.valid ? <CircleCheck size={30} /> : <CircleX size={30} />}
                <h2>{result.valid ? "Let them in" : "Do not admit"}</h2>
              </div>
              <p>{result.message}</p>
              {result.booking && (
                <dl>
                  <dt>Guest</dt>
                  <dd>{result.booking.customerName}</dd>
                  <dt>Booking</dt>
                  <dd>
                    {result.booking.title} ({typeLabel[result.booking.type]})
                  </dd>
                  <dt>Details</dt>
                  <dd>{result.booking.details}</dd>
                  <dt>Date</dt>
                  <dd>{dateRange(result.booking)}</dd>
                  <dt>Code</dt>
                  <dd className="code">{result.booking.bookingCode}</dd>
                </dl>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
