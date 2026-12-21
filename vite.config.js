import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The source keeps JSX in .js files, so .js under src is parsed as JSX.
export default defineConfig({
  plugins: [react({ include: /\.[jt]sx?$/ })],
  esbuild: {
    loader: "jsx",
    include: /src\/.*\.jsx?$/,
    exclude: []
  },
  optimizeDeps: {
    esbuildOptions: { loader: { ".js": "jsx" } }
  },
  resolve: {
    alias: [
      // webpack-style "~pkg" imports in SCSS/CSS
      { find: /^~/, replacement: "" }
    ]
  },
  define: {
    // CRA defined this as ""; the code uses process.env.PUBLIC_URL + "/assets/..."
    "process.env.PUBLIC_URL": JSON.stringify("")
  },
  build: {
    // scripts/smoke-test.sh builds into a temp dir through BUILD_PATH
    outDir: process.env.BUILD_PATH || "build",
    emptyOutDir: true
  },
  server: { port: Number(process.env.PORT) || 3000, strictPort: true, host: true },
  preview: { port: 3000, strictPort: true, host: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/setupTests.js"],
    include: ["src/**/*.test.js"],
    mockReset: true
  }
});
