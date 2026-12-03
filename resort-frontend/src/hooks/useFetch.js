import { useEffect, useState } from "react";
import api, { errorMessage } from "../api/axios";

// Loads data from the API when the component appears.
// Usage: const { data, loading, error } = useFetch("/rooms");
export default function useFetch(url, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const key = url + JSON.stringify(params || {});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(url, { params })
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, loading, error };
}
