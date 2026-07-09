import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@apollo") || id.includes("graphql")) {
              return "vendor-apollo";
            }

            if (id.includes("react") || id.includes("scheduler")) {
              return "vendor-react";
            }
          }
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false
  },
  preview: {
    port: 4173
  }
});
