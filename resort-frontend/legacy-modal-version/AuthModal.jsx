import { useState } from "react";
import Modal from "./Modal.jsx";
import { api } from "../api.js";

export default function AuthModal({ onClose, onLogin, startAsRegister = false }) {
  const [register, setRegister] = useState(startAsRegister);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      if (register) {
        await api("/auth/register", { method: "POST", body: form });
        setForm({ name: "", email: "", password: "", phone: "" }); // empty the fields
        setShowPassword(false);
        setRegister(false);                                         // go to login form
        setSuccess("Account created! Please login.");
        setBusy(false);
      } else {
        onLogin(await api("/auth/login", { method: "POST", body: form }));
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={register ? "Create account" : "Login"} onClose={onClose}>
      <form onSubmit={submit} autoComplete="off">
        {register && (
          <label>Name
            <input value={form.name} onChange={set("name")} placeholder="Enter your full name" autoComplete="off" required />
          </label>
        )}
        <label>Email
          <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="off" required />
        </label>
        <label>Password
          <div className="password-box">
            <input type={showPassword ? "text" : "password"} value={form.password} onChange={set("password")}
              placeholder="Enter your password" autoComplete="new-password" required />
            <button type="button" className="eye" onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>
        </label>
        {register && (
          <label>Phone
            <input type="tel" value={form.phone} onChange={set("phone")} placeholder="10-digit mobile number" />
          </label>
        )}
        {success && <p className="success">{success}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn wide" disabled={busy}>{register ? "Register" : "Login"}</button>
      </form>
      <button className="link" onClick={() => { setRegister(!register); setError(""); setSuccess(""); }}>
        {register ? "Already registered? Login" : "New guest? Create an account"}
      </button>
    </Modal>
  );
}