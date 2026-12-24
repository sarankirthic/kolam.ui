import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defaultAllowedOrigins, defineConfig } from "vite";
import { playground } from "./scripts/playground.mjs";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [playground(), react(), tailwindcss()],
  resolve: { alias: { "@": at("./src") } },
  // The playground preview runs in a sandboxed frame, whose origin is "null".
  server: { cors: { origin: [defaultAllowedOrigins, "null"] } },
  build: { rollupOptions: { input: [at("./index.html"), at("./playground-frame.html")] } },
});
