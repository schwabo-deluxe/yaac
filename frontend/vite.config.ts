import { defineConfig } from "vitest/config";

export default defineConfig({
  server: { open: "/dev/index.html" },
  build: {
    outDir: "../custom_components/yaac/frontend",
    emptyOutDir: true,
    lib: { entry: "src/yaac-panel.ts", formats: ["es"], fileName: () => "yaac-panel.js" },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  test: { include: ["test/**/*.test.ts"] },
});
