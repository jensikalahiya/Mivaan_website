import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";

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
    TanStackRouterVite({ routesDirectory: "./src/routes", generatedRouteTree: "./src/routeTree.gen.ts" }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return "three-core";
          if (/[\\/]node_modules[\\/]three-stdlib[\\/]/.test(id)) return "three-stdlib";
          if (/[\\/]node_modules[\\/]@react-three[\\/]/.test(id)) return "r3f-vendor";
          if (/[\\/]node_modules[\\/](gsap|lenis)[\\/]/.test(id)) return "motion-vendor";
          return undefined;
        },
      },
    },
  },
});
