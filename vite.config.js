import { defineConfig } from "vite";

// GitHub Pages serves this site under /<repo>/. Local use stays at the root.
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  server: {
    port: 5173,
    strictPort: true,
  },
});
