import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    // CRA exposed PUBLIC_URL ("" for a root deployment); the source builds
    // links as `process.env.PUBLIC_URL + "/path"`.
    "process.env.PUBLIC_URL": JSON.stringify("")
  },
  css: {
    // lightgallery.js CSS still carries IE star hacks (`*zoom`); drop them
    // instead of failing the minifier
    lightningcss: { errorRecovery: true },
    preprocessorOptions: {
      scss: {
        // Bootstrap 4 SCSS uses legacy Sass features; silence warnings from
        // dependencies and the @import-based theme structure.
        quietDeps: true,
        silenceDeprecations: ["import", "global-builtin", "color-functions", "slash-div", "if-function"]
      }
    }
  },
  server: {
    host: true,
    port: Number(process.env.PORT) || 3000,
    strictPort: true,
    watch: {
      // bind-mounted sources in the devcontainer need polling for hot reload
      usePolling: process.env.CHOKIDAR_USEPOLLING === "true"
    }
  },
  preview: {
    port: 3000
  },
  build: {
    // keep CRA's output folder: Dockerfile and nginx serve /app/build
    outDir: "build"
  }
});
