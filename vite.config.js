import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: Number(process.env.PORT) || 3000,
    // file events do not cross bind mounts reliably (devcontainer)
    watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === "true" }
  },
  preview: {
    host: true,
    port: Number(process.env.PORT) || 3000
  },
  build: {
    // same output folder as before, the Dockerfile copies it into nginx
    outDir: "build"
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5 and the theme still use deprecated Sass syntax
        quietDeps: true,
        silenceDeprecations: ["mixed-decls"]
      }
    }
  }
});
