// Minimal Node typings for the few tests and dev scripts that run under Node (vitest, vite-node);
// the app build has no @types/node.
declare const process: { env: Record<string, string | undefined>; argv: string[] };
declare module "node:fs" {
  export function existsSync(path: string | URL): boolean;
  export function readFileSync(path: string | URL, enc: "utf8"): string;
  export function writeFileSync(path: string | URL, data: string): void;
}
