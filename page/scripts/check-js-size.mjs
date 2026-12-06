#!/usr/bin/env node
// Compare the gzip and brotli totals of every shipped .js file in two dist
// folders (the PR vs the pull-request base). Fails if either total grows by
// more than the limit (default 3%). No extra packages: Node's zlib only.
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const args = process.argv.slice(2);
function flag(name, fallback = "") {
  const i = args.indexOf(name);
  return i >= 0 ? (args[i + 1] ?? fallback) : fallback;
}
const baseDir = flag("--base");
const headDir = flag("--head");
const limit = Number(flag("--limit", "3"));
const outPath = flag("--json", "");

if (baseDir === "" || headDir === "" || !Number.isFinite(limit) || limit < 0) {
  console.error("usage: node scripts/check-js-size.mjs --base <dist> --head <dist> [--limit 3] [--json out.json]");
  process.exit(2);
}

function listJs(root) {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      const st = statSync(path);
      if (st.isDirectory()) walk(path);
      else if (name.endsWith(".js")) files.push(path);
    }
  };
  walk(root);
  return files;
}

function total(root) {
  let gzip = 0;
  let brotli = 0;
  const files = [];
  for (const path of listJs(root)) {
    const buf = readFileSync(path);
    const gz = gzipSync(buf, { level: 9 }).byteLength;
    const br = brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).byteLength;
    gzip += gz;
    brotli += br;
    files.push({ path: relative(root, path), gzip: gz, brotli: br });
  }
  return { gzip, brotli, files };
}

function pct(from, to) {
  if (from === 0) return to === 0 ? 0 : Infinity;
  return ((to - from) / from) * 100;
}

function fmt(n) {
  return `${n} B`;
}

const base = total(baseDir);
const head = total(headDir);
const gzipPct = pct(base.gzip, head.gzip);
const brotliPct = pct(base.brotli, head.brotli);
const gzipDelta = head.gzip - base.gzip;
const brotliDelta = head.brotli - base.brotli;
const over = gzipPct > limit || brotliPct > limit;

const report = {
  limit,
  base: { gzip: base.gzip, brotli: base.brotli, files: base.files.length },
  head: { gzip: head.gzip, brotli: head.brotli, files: head.files.length },
  change: {
    gzipBytes: gzipDelta,
    brotliBytes: brotliDelta,
    gzipPercent: gzipPct,
    brotliPercent: brotliPct,
  },
  overBudget: over,
};

const lines = [
  "JS size budget (shipped .js)",
  `  gzip:   main ${fmt(base.gzip)}  PR ${fmt(head.gzip)}  ${gzipPct === Infinity ? "n/a" : `${gzipPct >= 0 ? "+" : ""}${gzipPct.toFixed(2)}%`}`,
  `  brotli: main ${fmt(base.brotli)}  PR ${fmt(head.brotli)}  ${brotliPct === Infinity ? "n/a" : `${brotliPct >= 0 ? "+" : ""}${brotliPct.toFixed(2)}%`}`,
  `  limit:  ${limit}%`,
];
console.log(lines.join("\n"));
if (outPath !== "") writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);

if (over) {
  const which = [gzipPct > limit ? `gzip ${gzipPct.toFixed(2)}%` : null, brotliPct > limit ? `brotli ${brotliPct.toFixed(2)}%` : null]
    .filter(Boolean)
    .join(" and ");
  console.error(`JS size budget failed: ${which} over the ${limit}% limit.`);
  process.exit(1);
}
