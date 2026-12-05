import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    // Dev only: forward /api/* to the local PHP server (php -S localhost:8000 -t .)
    proxy: { "/api": "http://localhost:8000" },
  },
});
