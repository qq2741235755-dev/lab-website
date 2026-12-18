import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, process.cwd()).VITE_BASE || "/",
  plugins: [vue()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:3001",
      "/uploads": "http://127.0.0.1:3001",
    },
    fs: {
      deny: [
        ".env",
        ".env.*",
        "**/.git/**",
        "**/.private/**",
        "**/*.tmp",
        "**/.dev.vars*",
        "*.{crt,pem}",
      ],
    },
    watch: {
      ignored: ["**/public/data/**", "**/public/uploads/**", "**/.private/**"],
    },
  },
  preview: { proxy: {} },
}));
