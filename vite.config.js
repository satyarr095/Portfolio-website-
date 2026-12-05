import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Allow public tunnel hostnames (cloudflared / localhost.run) to reach the dev server
    allowedHosts: [".trycloudflare.com", ".lhr.life", ".localhost.run"],
  },
});
