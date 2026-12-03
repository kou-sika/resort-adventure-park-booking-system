import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Creates the booking, then moves the guest to the payment page.
// React Router's useNavigate() = "go to another page from code".
export default function useBook() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const book = async (request) => {
    if (!user) {
      // not logged in: log in first, then come back to this page
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/bookings", request);
      navigate(`/checkout/${data.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return { book, busy, error };
}
