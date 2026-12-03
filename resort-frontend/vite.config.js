import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxy = {
  "/api": {
    target: "http://localhost:8080",
    changeOrigin: true,
    configure: (p) => p.on("proxyReq", (req) => req.removeHeader("origin")),
  },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true, allowedHosts: true, proxy },
  preview: { port: 5173, host: true, allowedHosts: true, proxy },
});