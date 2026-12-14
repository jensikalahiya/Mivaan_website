import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tsconfigPaths from "vite-tsconfig-paths";

/**
 * Serves root ./frames/*.webp at /frames/*.webp in Vite dev and copies them to dist/frames on build.
 */
function rootFramesPlugin(): Plugin {
  const framesDir = path.resolve(__dirname, "frames");
  let outDir = path.resolve(__dirname, "dist");

  return {
    name: "mivaan-root-frames",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? "").split("?")[0];
        if (
          cleanUrl.startsWith("/assets/models/") ||
          cleanUrl.startsWith("/futura/")
        ) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
        next();
      });

      server.middlewares.use("/frames", (req, res, next) => {
        const cleanUrl = (req.url ?? "").split("?")[0];
        const fileName = cleanUrl.replace(/^\/+/, "");
        if (!/^\d{4}\.webp$/.test(fileName)) return next();

        const filePath = path.join(framesDir, fileName);
        if (!fs.existsSync(filePath)) return next();

        res.setHeader("Content-Type", "image/webp");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        fs.createReadStream(filePath).pipe(res);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? "").split("?")[0];
        if (
          cleanUrl.startsWith("/frames/") ||
          cleanUrl.startsWith("/assets/models/") ||
          cleanUrl.startsWith("/futura/")
        ) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
        next();
      });
    },
    closeBundle() {
      if (!fs.existsSync(framesDir)) return;
      const targetDir = path.join(outDir, "frames");
      fs.mkdirSync(targetDir, { recursive: true });
      for (const entry of fs.readdirSync(framesDir)) {
        if (/^\d{4}\.webp$/.test(entry)) {
          fs.copyFileSync(path.join(framesDir, entry), path.join(targetDir, entry));
        }
      }
    },
  };
}

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  plugins: [
    rootFramesPlugin(),
    TanStackRouterVite({
      routesDirectory: "./src/routes",
      generatedRouteTree: "./src/routeTree.gen.ts",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return "react-vendor";
          }
          if (/[\\/]node_modules[\\/]@tanstack[\\/]/.test(id)) {
            return "tanstack-vendor";
          }
          if (/[\\/]node_modules[\\/]three[\\/]examples[\\/]/.test(id)) {
            return "three-loaders";
          }
          if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return "three-core";
          if (/[\\/]node_modules[\\/]three-stdlib[\\/]/.test(id)) return "three-stdlib";
          if (/[\\/]node_modules[\\/]@react-three[\\/]/.test(id)) return "r3f-vendor";
          if (/[\\/]node_modules[\\/](gsap|lenis)[\\/]/.test(id)) return "motion-vendor";
          if (/[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/.test(id)) {
            return "ui-vendor";
          }
          return undefined;
        },
      },
    },
  },
});
