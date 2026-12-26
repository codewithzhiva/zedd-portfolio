import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  appType: "mpa", // plain pages, so any static host works without rewrite rules
  server: { host: "::", port: 8080 },
  plugins: [react()],
  build: { rollupOptions: { input: ["index.html", "404.html", "tern-house/index.html", "dashboard/index.html"] } },
});
