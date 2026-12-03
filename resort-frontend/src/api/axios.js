// Axios = a tiny helper for calling our Spring Boot API (like fetch, but shorter).
// We make ONE "instance" here so every page uses the same base URL and the same login token.
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Interceptor 1: runs before EVERY request. If the user is logged in,
// attach their token so Spring Boot knows who they are.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor 2: runs after EVERY response. A 401 means the token expired,
// so we clear it and send the user to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Turns any error into a message we can show on screen
export function errorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.request) return "Cannot reach the server. Is the backend running on port 8080?";
  return "Something went wrong. Please try again.";
}

export default api;
