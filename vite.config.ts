import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  root: "web",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: fileURLToPath(new URL(isSsrBuild ? "./dist/server" : "./dist/web", import.meta.url)),
    emptyOutDir: true,
  },
}));
