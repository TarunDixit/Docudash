import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
// The Replit‑specific runtime error modal plugin is not needed for local
// development. It has been removed to eliminate the Replit dependency.
// import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

export default defineConfig({
  // Only include the React plugin when building locally.  Replit‑specific
  // plugins such as cartographer and runtime error overlays have been removed.
  plugins: [
    react(),
    // Additional Vite plugins can be added here if needed.
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
