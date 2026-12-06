# ruff: noqa: E501
"""Stylesheet of the documentation pages (inline in every page: works offline, one request).

Look: an online-help page in the style of the Siemens TIA Portal / S7 manuals (dark title band,
plain white page, grey table heads, petrol accent); dark colours follow ``prefers-color-scheme``;
the print rules drop navigation and use black on white.
"""

CSS = """
:root {
  --bg: #ffffff; --panel: #f4f7f9; --text: #1c2833; --muted: #5a6877; --line: #cdd7df;
  --accent: #007a87; --accent-soft: #e1f2f4; --band: #0a2540; --band-text: #ffffff;
  --head: #e6edf2; --code: #eef2f5; --warn: #b45309;
  --c-bool: #3b82f6; --c-real: #d98300; --c-text: #db2777; --c-data: #7c3aed; --c-bundle: #0891b2;
  --ty-bool-bg: #dbeafe; --ty-bool-fg: #1e40af; --ty-real-bg: #fef3c7; --ty-real-fg: #92400e;
  --ty-text-bg: #fce7f3; --ty-text-fg: #9d174d; --ty-data-bg: #ede9fe; --ty-data-fg: #5b21b6;
  --ty-bundle-bg: #cffafe; --ty-bundle-fg: #155e75; --ty-none-bg: #e5e9ee; --ty-none-fg: #3f4b58;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #12171d; --panel: #1a222b; --text: #e3e9ef; --muted: #9aa8b6; --line: #34424f;
    --accent: #3cc3cf; --accent-soft: #15333a; --band: #0b1f33; --band-text: #ffffff;
    --head: #1f2a35; --code: #202b36; --warn: #fbbf24;
    --c-bool: #60a5fa; --c-real: #fbbf24; --c-text: #f472b6; --c-data: #a78bfa; --c-bundle: #22d3ee;
    --ty-bool-bg: #1e3a5f; --ty-bool-fg: #bfdbfe; --ty-real-bg: #4a3410; --ty-real-fg: #fde68a;
    --ty-text-bg: #4c1d3a; --ty-text-fg: #fbcfe8; --ty-data-bg: #3b2a6b; --ty-data-fg: #ddd6fe;
    --ty-bundle-bg: #134e5a; --ty-bundle-fg: #a5f3fc; --ty-none-bg: #2c3845; --ty-none-fg: #cbd5df;
  }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; background: var(--bg); color: var(--text);
  font: 15px/1.55 "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
code { background: var(--code); border-radius: 3px; padding: 0 4px;
  font: 0.92em/1.4 ui-monospace, "Cascadia Mono", Consolas, monospace; }
.top { background: var(--band); color: var(--band-text); display: flex; align-items: center;
  gap: 18px; padding: 10px 22px; position: sticky; top: 0; z-index: 5; }
.top a { color: var(--band-text); }
.top .brand { font-weight: 600; letter-spacing: 0.02em; }
.top .brand span { opacity: 0.6; font-weight: 400; }
.top .grow { flex: 1; }
.top .lang a { padding: 2px 8px; border-radius: 3px; opacity: 0.75; }
.top .lang a.on { background: rgba(255,255,255,0.18); opacity: 1; }
.layout { display: flex; max-width: 1180px; margin: 0 auto; gap: 34px; padding: 22px; }
.toc { flex: 0 0 190px; position: sticky; top: 64px; align-self: flex-start; font-size: 13.5px;
  max-height: calc(100vh - 84px); overflow: auto; }
.toc h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted);
  border: 0; margin: 0 0 8px; padding: 0; }
.toc ul { list-style: none; margin: 0; padding: 0; border-left: 2px solid var(--line); }
.toc li a { display: block; padding: 3px 12px; color: var(--text); }
.toc li a:hover { color: var(--accent); text-decoration: none; }
main { flex: 1; min-width: 0; }
.crumb { color: var(--muted); font-size: 13px; margin: 0 0 6px; }
h1 { font-size: 28px; line-height: 1.2; margin: 0 0 6px; font-weight: 600; display: flex;
  align-items: center; gap: 12px; flex-wrap: wrap; }
h1 .tag { color: #fff; font-size: 14px; font-weight: 600; padding: 3px 10px; border-radius: 4px;
  letter-spacing: 0.03em; }
h1 .tname { color: var(--muted); font-weight: 400; }
.lead { font-size: 17px; color: var(--text); margin: 8px 0 22px; padding: 10px 14px;
  background: var(--accent-soft); border-left: 4px solid var(--accent); border-radius: 0 4px 4px 0; }
h2 { font-size: 20px; margin: 34px 0 10px; padding-bottom: 5px; border-bottom: 2px solid var(--accent);
  font-weight: 600; }
h3 { font-size: 16px; margin: 22px 0 6px; font-weight: 600; }
h4 { font-size: 14.5px; margin: 16px 0 4px; font-weight: 600; color: var(--muted); }
p { margin: 8px 0; }
ul, ol { margin: 8px 0; padding-left: 24px; }
li { margin: 3px 0; }
table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 14px; }
th, td { border: 1px solid var(--line); padding: 6px 9px; text-align: left; vertical-align: top; }
th { background: var(--head); font-weight: 600; white-space: nowrap; }
tbody tr:nth-child(even) td { background: color-mix(in srgb, var(--panel) 60%, transparent); }
td .note { margin-top: 5px; color: var(--muted); font-size: 13.5px; }
td.dflt { overflow-wrap: anywhere; min-width: 70px; max-width: 150px; }
.scroll { overflow-x: auto; }
th:last-child { width: 48%; }
.kind { font: 600 11px/1 ui-monospace, "Cascadia Mono", Consolas, monospace; padding: 2px 5px;
  border-radius: 3px; border: 1px solid var(--line); color: var(--muted); white-space: nowrap; }
td.kcol { width: 1%; white-space: nowrap; }
td.pname { min-width: 90px; font-weight: 600; }
.ty { font: 600 12px/1 ui-monospace, Consolas, monospace; padding: 2px 6px; border-radius: 3px;
  white-space: nowrap; border: 1px solid transparent; }
.ty.BOOL { background: var(--ty-bool-bg); color: var(--ty-bool-fg); border-color: color-mix(in srgb, var(--ty-bool-fg) 30%, var(--ty-bool-bg)); }
.ty.REAL { background: var(--ty-real-bg); color: var(--ty-real-fg); border-color: color-mix(in srgb, var(--ty-real-fg) 30%, var(--ty-real-bg)); }
.ty.TEXT { background: var(--ty-text-bg); color: var(--ty-text-fg); border-color: color-mix(in srgb, var(--ty-text-fg) 30%, var(--ty-text-bg)); }
.ty.DATA { background: var(--ty-data-bg); color: var(--ty-data-fg); border-color: color-mix(in srgb, var(--ty-data-fg) 30%, var(--ty-data-bg)); }
.ty.bundle { background: var(--ty-bundle-bg); color: var(--ty-bundle-fg); border-color: color-mix(in srgb, var(--ty-bundle-fg) 30%, var(--ty-bundle-bg)); }
.ty.none { background: var(--ty-none-bg); color: var(--ty-none-fg); border-color: color-mix(in srgb, var(--ty-none-fg) 30%, var(--ty-none-bg)); }
dl.props { display: grid; grid-template-columns: max-content 1fr; gap: 4px 18px; margin: 10px 0;
  background: var(--panel); border: 1px solid var(--line); border-radius: 4px; padding: 10px 14px; }
dl.props dt { color: var(--muted); } dl.props dd { margin: 0; }
.headrow { display: flex; gap: 24px; align-items: flex-start; margin: 4px 0 6px; }
.headrow dl.props { flex: 1; margin: 0; }
.symbol { flex: 0 0 260px; }
.symbol svg { width: 100%; height: auto; }
.sym-box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
.sym-name { fill: var(--text); font: 12px "Segoe UI", system-ui, sans-serif; }
.sym-name.r { text-anchor: end; }
.sym-tag { fill: #fff; font: 600 12px "Segoe UI", system-ui, sans-serif; text-anchor: middle; }
.pin.BOOL { fill: var(--c-bool); } .pin.REAL { fill: var(--c-real); }
.pin.TEXT { fill: var(--c-text); } .pin.DATA { fill: var(--c-data); } .pin.bundle { fill: var(--c-bundle); }
figure.diagram { margin: 14px 0; padding: 10px 12px 6px; border: 1px solid var(--line);
  border-radius: 4px; background: var(--panel); }
figure.diagram figcaption { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
svg.timing { width: 100%; max-width: 680px; height: auto; display: block; }
.tm-grid { stroke: var(--line); stroke-width: 1; stroke-dasharray: 2 3; }
.tm-base { stroke: var(--line); stroke-width: 1; }
.tm-sig { stroke: var(--accent); stroke-width: 2.2; fill: none; stroke-linejoin: miter; }
.tm-inv { fill: var(--muted); opacity: 0.25; }
.tm-lbl { fill: var(--text); font: 600 13px ui-monospace, Consolas, monospace; }
.tm-tick { fill: var(--muted); font: 11px "Segoe UI", system-ui, sans-serif; }
.tm-mark { stroke: var(--warn); stroke-width: 1.3; stroke-dasharray: 5 3; }
.tm-markt { fill: var(--warn); font: 600 12px ui-monospace, Consolas, monospace; }
.generated { color: var(--muted); }
footer.page { margin: 44px 0 20px; padding-top: 12px; border-top: 1px solid var(--line);
  color: var(--muted); font-size: 12.5px; display: flex; gap: 16px; }
.search { width: 100%; max-width: 420px; padding: 8px 12px; font: inherit; color: var(--text);
  background: var(--bg); border: 1px solid var(--line); border-radius: 4px; margin: 6px 0 4px; }
.cat { margin: 26px 0 0; }
.cat h2 { display: flex; align-items: baseline; gap: 10px; }
.cat h2 small { color: var(--muted); font-size: 13px; font-weight: 400; }
.cat h2 i { width: 12px; height: 12px; border-radius: 3px; display: inline-block; align-self: center; }
.blocks { list-style: none; padding: 0; margin: 0; display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 4px 22px; }
.blocks li { margin: 0; padding: 6px 4px; border-bottom: 1px solid var(--line); }
.blocks a { font-weight: 600; }
.blocks .t { color: var(--muted); font-family: ui-monospace, Consolas, monospace; font-size: 12.5px; }
.blocks .s { display: block; color: var(--muted); font-size: 13.5px; line-height: 1.4; margin-top: 1px; }
@media (max-width: 860px) {
  .layout { display: block; padding: 14px; }
  .toc { display: none; }
  .headrow { display: block; }
  .symbol { margin: 12px 0; max-width: 300px; }
  table { font-size: 13px; }
}
@media print {
  :root { --bg: #fff; --panel: #fff; --text: #000; --muted: #333; --line: #999; --accent: #00505a;
    --accent-soft: #fff; --head: #e8e8e8; --code: #eee; }
  .top, .toc, .search, footer.page .noprint { display: none; }
  .layout { display: block; padding: 0; max-width: none; }
  body { font-size: 11pt; }
  a { color: #000; }
  h2 { break-after: avoid; } table, figure, tr { break-inside: avoid; }
  .lead { background: none; border-left-color: #000; }
  .ty, .kind { background: #fff !important; color: #000 !important; border-color: #666 !important; }
}
"""
