import { defineConfig } from "vite";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const prototypeRoot = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(prototypeRoot, "..");
const outputRoot = path.join(projectRoot, "dist/web");

function copyClassicScripts() {
  return {
    name: "acci-copy-classic-scripts",
    async closeBundle() {
      const files = [
        ["src/js/i18n/messages.js", "src/js/i18n/messages.js"],
        ["src/js/i18n.js", "src/js/i18n.js"],
        ["dist/app.bundle.js", "dist/app.bundle.js"],
      ];
      for (const [source, target] of files) {
        const destination = path.join(outputRoot, target);
        await mkdir(path.dirname(destination), { recursive: true });
        await copyFile(path.join(prototypeRoot, source), destination);
      }
    },
  };
}

export default defineConfig({
  root: "prototype",
  plugins: [copyClassicScripts()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: false,
      },
    },
  },
  build: {
    outDir: "../dist/web",
    emptyOutDir: true,
    sourcemap: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
});
