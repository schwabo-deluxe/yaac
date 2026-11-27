import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "../custom_components/yaac/frontend",
    emptyOutDir: true,
    lib: { entry: "src/yaac-panel.ts", formats: ["es"], fileName: () => "yaac-panel.js" },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
