import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // Coming from the sign-up page? Then the email is filled in and we say the account is ready.
  const justRegistered = Boolean(location.state?.registered);
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email: email.trim(), password });
      login(data);
      // Back to the page they were trying to open; otherwise admins land in the admin panel, guests on their dashboard.
      const home = data.role === "ADMIN" ? "/admin" : "/dashboard";
      navigate(location.state?.from || home, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="container page">
      <div className="auth-card">
        <h1>Log in</h1>
        {justRegistered ? (
          <p className="alert alert-ok">Your account is ready. Log in to continue.</p>
        ) : (
          <p className="muted">Log in to book and to see your QR passes.</p>
        )}
        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              autoFocus={!justRegistered}
            />
          </label>
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
            autoComplete="new-password"
            autoFocus={justRegistered}
          />
          {error && <p className="alert alert-error">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>
        <p className="small auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
        <p className="hint small">
          Demo guest: guest@resort.com / guest123
          <br />
          Demo admin: admin@resort.com / admin123
        </p>
      </div>
    </div>
  );
}
