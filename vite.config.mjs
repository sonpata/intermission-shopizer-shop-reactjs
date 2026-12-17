import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const server = {
  host: process.env.HOST || "localhost",
  port: Number(process.env.PORT) || 3000,
  strictPort: true
};

export default defineConfig({
  plugins: [react()],
  server,
  preview: server,
  // the Dockerfile copies /app/build
  build: { outDir: "build" },
  css: {
    preprocessorOptions: {
      // Bootstrap 5 and the theme still use @import and the old color functions
      scss: { quietDeps: true, silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"] }
    }
  }
});
