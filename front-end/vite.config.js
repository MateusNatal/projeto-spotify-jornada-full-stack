import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE permite publicar em um subcaminho (ex.: GitHub Pages).
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: {
    // Em desenvolvimento, /api vai para o back-end local.
    proxy: { "/api": "http://localhost:3001" },
    // Os dados de seed ficam em ../data, fora da pasta do front.
    fs: { allow: [".."] },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    css: false,
  },
});
