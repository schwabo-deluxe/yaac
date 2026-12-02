import { defineConfig } from "vitest/config";

export default defineConfig({
  // no server.open: agents start vite for screenshots; `npm run dev` opens the dev UI itself
  build: {
    outDir: "../custom_components/yaac/frontend",
    emptyOutDir: true,
    lib: { entry: "src/yaac-panel.ts", formats: ["es"], fileName: () => "yaac-panel.js" },
    // lazy parts (the CodeMirror editor) become own chunks next to yaac-panel.js; the hash in the
    // name changes the panel file too, so its ?v= cache key follows
    rollupOptions: { output: { chunkFileNames: "yaac-[name]-[hash].js" } },
  },
  test: { include: ["test/**/*.test.ts"] },
});
