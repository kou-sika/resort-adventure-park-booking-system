import { useEffect, useState } from "react";
import api, { errorMessage } from "../api/axios";

// Asks the backend "what will this cost and is it available?" every time the
// booking form changes (after a short pause so we don't spam the server).
export default function useQuote(request, enabled) {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify(request);

  useEffect(() => {
    if (!enabled) {
      setQuote(null);
      setError("");
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .post("/pricing/quote", request)
        .then((res) => {
          if (!cancelled) {
            setQuote(res.data);
            setError("");
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setQuote(null);
            setError(errorMessage(err));
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return { quote, error, loading };
}
