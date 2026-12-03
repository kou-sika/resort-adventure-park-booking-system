import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// A password box with an eye button to show or hide what you typed.
export default function PasswordInput({ label, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="password-box">
        <input {...inputProps} type={visible ? "text" : "password"} />
        <button
          type="button"
          className="eye"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </label>
  );
}
