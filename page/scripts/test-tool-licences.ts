// Unit test: the tool-licence allowlist (src/core/manifest.ts) exactly matches the documented set in
// docs/coding-standards.md, and a made-up licence id is rejected. Plain Node through tsx, no browser.
// Run by `npm run check`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOOL_LICENCES, isToolLicence } from "../src/core/manifest.ts";

const docs = readFileSync("docs/coding-standards.md", "utf8");
const sentence = /Licence on a tool card is (.+?) \| null`\./.exec(docs);
assert.ok(sentence !== null, "coding-standards.md has the sentence that lists the tool licences");
const documented = [...(sentence[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "");

assert.ok(documented.length > 0, "the documented licence set is not empty");
assert.deepEqual([...TOOL_LICENCES], documented, "TOOL_LICENCES exactly matches the documented set, in the same order");

for (const licence of documented) assert.equal(isToolLicence(licence), true, `${licence} is accepted`);
for (const madeUp of ["GPL-3.0", "BSD-2-Clause", "mit", "", "BSD-3-Clause "]) {
  assert.equal(isToolLicence(madeUp), false, `${JSON.stringify(madeUp)} is rejected`);
}

console.log(`tool licences ok (${TOOL_LICENCES.join(", ")}; made-up ids rejected)`);
