import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/\/(recharts|d3-[^/]+)\//.test(id)) return "charts-vendor";
          if (/\/(react|react-dom|scheduler)\//.test(id)) return "react-vendor";
          if (/\/(@tanstack)\//.test(id)) return "query-vendor";
          if (/\/(react-hook-form|@hookform|zod)\//.test(id)) return "forms-vendor";
          if (/\/(react-router|react-router-dom|@remix-run)\//.test(id)) return "router-vendor";
          if (/\/axios\//.test(id)) return "http-vendor";
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
