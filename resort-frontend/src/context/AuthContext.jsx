// Context = a place to keep data (here: the logged-in user) that ANY page can read,
// without passing it down through props.
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  // data = what Spring Boot returned from /auth/login or /auth/register
  const login = (data) => {
    localStorage.setItem("token", data.token);
    const profile = { id: data.id, name: data.name, email: data.email, role: data.role };
    localStorage.setItem("user", JSON.stringify(profile));
    setUser(profile);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === "ADMIN" }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
