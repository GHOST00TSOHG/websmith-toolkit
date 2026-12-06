#!/usr/bin/env node
// Compare the gzip and brotli totals of every shipped .js file in two dist
// folders (the PR vs the pull-request base). Fails if either total grows by
// more than the configured percent, or if the PR exceeds the absolute gzip or
// brotli cap. Limits live in page/js-budget.json. No extra packages: Node's zlib only.
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
function flag(name, fallback = "") {
  const i = args.indexOf(name);
  return i >= 0 ? (args[i + 1] ?? fallback) : fallback;
}
const baseDir = flag("--base");
const headDir = flag("--head");
const outPath = flag("--json", "");
const configFlag = flag("--config", "");

if (baseDir === "" || headDir === "") {
  console.error("usage: node scripts/check-js-size.mjs --base <dist> --head <dist> [--config page/js-budget.json] [--json out.json]");
  process.exit(2);
}

function loadBudget() {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = configFlag !== "" ? [configFlag] : [join(here, "js-budget.json"), join(here, "../js-budget.json")];
  for (const path of candidates) {
    let text;
    try {
      text = readFileSync(path, "utf8");
    } catch {
      continue;
    }
    const raw = JSON.parse(text);
    const growthPercent = raw?.growthPercent;
    const gzipBytes = raw?.gzipBytes;
    const brotliBytes = raw?.brotliBytes;
    if (![growthPercent, gzipBytes, brotliBytes].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) {
      console.error(`js-budget: ${path} must set growthPercent, gzipBytes and brotliBytes to non-negative numbers`);
      process.exit(2);
    }
    return { path, growthPercent, gzipBytes, brotliBytes };
  }
  console.error(`js-budget: no config found (tried ${candidates.join(", ")})`);
  process.exit(2);
}

const budget = loadBudget();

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
const overGrowth = gzipPct > budget.growthPercent || brotliPct > budget.growthPercent;
const overAbsolute = head.gzip > budget.gzipBytes || head.brotli > budget.brotliBytes;
const over = overGrowth || overAbsolute;

const report = {
  budget,
  base: { gzip: base.gzip, brotli: base.brotli, files: base.files.length },
  head: { gzip: head.gzip, brotli: head.brotli, files: head.files.length },
  change: {
    gzipBytes: gzipDelta,
    brotliBytes: brotliDelta,
    gzipPercent: gzipPct,
    brotliPercent: brotliPct,
  },
  overBudget: over,
  overGrowth,
  overAbsolute,
};

const lines = [
  "JS size budget (shipped .js)",
  `  gzip:   main ${fmt(base.gzip)}  PR ${fmt(head.gzip)}  ${gzipPct === Infinity ? "n/a" : `${gzipPct >= 0 ? "+" : ""}${gzipPct.toFixed(2)}%`}`,
  `  brotli: main ${fmt(base.brotli)}  PR ${fmt(head.brotli)}  ${brotliPct === Infinity ? "n/a" : `${brotliPct >= 0 ? "+" : ""}${brotliPct.toFixed(2)}%`}`,
  `  growth limit:    ${budget.growthPercent}%`,
  `  absolute limit:  gzip ${fmt(budget.gzipBytes)} / brotli ${fmt(budget.brotliBytes)}  (${budget.path})`,
];
console.log(lines.join("\n"));
if (outPath !== "") writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);

if (over) {
  const reasons = [];
  if (gzipPct > budget.growthPercent) reasons.push(`gzip ${gzipPct.toFixed(2)}% over the ${budget.growthPercent}% growth limit`);
  if (brotliPct > budget.growthPercent) reasons.push(`brotli ${brotliPct.toFixed(2)}% over the ${budget.growthPercent}% growth limit`);
  if (head.gzip > budget.gzipBytes) reasons.push(`gzip ${fmt(head.gzip)} over the ${fmt(budget.gzipBytes)} absolute limit`);
  if (head.brotli > budget.brotliBytes) reasons.push(`brotli ${fmt(head.brotli)} over the ${fmt(budget.brotliBytes)} absolute limit`);
  console.error(`JS size budget failed: ${reasons.join("; ")}.`);
  process.exit(1);
}
