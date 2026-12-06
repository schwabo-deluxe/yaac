import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vitest/config";

/**
 * Dev server: the block documentation (``/yaac_doc/<lang>/<type>``, served by the integration in Home
 * Assistant) is rendered by ``scripts/render_doc.py``, so the "?" button of the dev page works too.
 * Python: ``YAAC_PYTHON``, else the repo's ``.venv``, else ``python`` from the PATH.
 */
function yaacDocs(): Plugin {
  const root = resolve(__dirname, "..");
  const script = resolve(root, "scripts", "render_doc.py");
  const python = (): string => {
    const venv = [resolve(root, ".venv", "Scripts", "python.exe"), resolve(root, ".venv", "bin", "python")].find(existsSync);
    return process.env.YAAC_PYTHON ?? venv ?? "python";
  };
  return {
    name: "yaac-docs",
    configureServer(server) {
      server.middlewares.use("/yaac_doc", (req, res) => {
        const m = /^\/?(en|de)?(?:\/([A-Za-z0-9_:]*))?(?:\?.*)?$/.exec(req.url ?? "");
        if (!m) {
          res.statusCode = 404;
          res.end("not found");
          return;
        }
        if (!m[1] || m[2] === undefined) {
          res.statusCode = 302;
          res.setHeader("Location", `/yaac_doc/${m[1] ?? "en"}/`);
          res.end();
          return;
        }
        execFile(python(), [script, m[1], m[2] ?? ""], { encoding: "utf8", maxBuffer: 16 << 20 }, (err, stdout) => {
          const code = (err as { code?: number } | null)?.code;
          res.statusCode = !err ? 200 : code === 4 ? 404 : 500;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(res.statusCode === 500 ? `render_doc.py failed: ${err?.message}` : stdout);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [yaacDocs()],
  // no server.open: agents start vite for screenshots; `npm run dev` opens the dev UI itself
  build: {
    outDir: "../custom_components/yaac/frontend",
    emptyOutDir: true,
    // the panel and the Lovelace cards (each card is its own module, added to the dashboard pages by the integration)
    lib: {
      entry: { "yaac-panel": "src/yaac-panel.ts", "yaac-house-card": "src/cards/yaac-house-card.ts" },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    // lazy parts (the CodeMirror editor) become own chunks next to yaac-panel.js; the hash in the
    // name changes the panel file too, so its ?v= cache key follows
    rollupOptions: { output: { chunkFileNames: "yaac-[name]-[hash].js" } },
  },
  test: { include: ["test/**/*.test.ts"] },
});
