import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // "/" for the real site. The GitHub Pages preview builds with BASE_PATH=/web-tool/ (.github/workflows/pages.yml).
  base: process.env.BASE_PATH || "/",
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    // Dev only: forward the blog API and the admin's pictures to the local PHP server (npm run admin)
    proxy: { "/api": "http://localhost:8000", "/uploads": "http://localhost:8000" },
  },
});
