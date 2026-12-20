import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { parseManifest } from "../../src/core/manifest.ts";

const parsed = parseManifest(JSON.parse(readFileSync("src/generated/toolkit.manifest.json", "utf8")));
if (!parsed.ok) throw new Error(parsed.error);
const manifest = parsed.value;
const kindCount = (kind: string) => manifest.items.filter((i) => i.kind === kind).length;
const groupCount = (group: string) => manifest.items.filter((i) => i.group === group).length;
const visible = "li.row:not([hidden])";

test.use({ colorScheme: "dark" });

test("every toolkit item is one list row with a name, a short description and a kind @subpath", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("li.row")).toHaveCount(manifest.items.length);
  await expect(page.locator("article, .card")).toHaveCount(0);
  for (const kind of ["skill", "kit", "animation", "motion", "installer", "tool", "practice"]) {
    await expect(page.locator(`li.row[data-kind="${kind}"]`)).toHaveCount(kindCount(kind));
  }
  const descs = await page.locator(".row-desc").allTextContents();
  expect(descs).toEqual(manifest.items.map((i) => i.oneLiner));
  await expect(page.locator(".list-head")).toHaveText(/Name\s*Description\s*Kind/);
});

test("rows are compact on desktop and touch-sized on a phone", async ({ browser }) => {
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p1 = await desk.newPage();
  await p1.goto("./");
  const deskHeights = await p1.locator(".row-line").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  expect(Math.max(...deskHeights)).toBeLessThanOrEqual(30);
  await desk.close();
  const phone = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  const p2 = await phone.newPage();
  await p2.goto("./");
  const phoneHeights = await p2.locator(".row-line").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  expect(Math.min(...phoneHeights)).toBeGreaterThanOrEqual(44);
  await expect(p2.locator(".list-head")).toBeHidden();
  await phone.close();
});

test("the list is in the HTML before any script runs", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.locator("li.row")).toHaveCount(manifest.items.length);
  await expect(page.locator(".row-name").first()).toBeVisible();
  await context.close();
});

test("nothing in a row moves on hover", async ({ page }) => {
  await page.goto("./");
  const row = page.locator(".row-line").nth(3);
  await row.hover();
  const t = await row.evaluate((el) => [getComputedStyle(el).transform, el.getAnimations({ subtree: true }).length]);
  expect(t).toEqual(["none", 0]);
});

test("typing in search narrows the list and announces the count", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("searchbox", { name: "Search the toolkit" }).fill("orb");
  // Wait for the hash (debounce finished and the list re-rendered) before counting.
  await expect(page).toHaveURL(/#q=orb/);
  await expect(page.locator(visible).first()).toBeVisible();
  const n = await page.locator(visible).count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(manifest.items.length);
  await expect(page.locator("#result-count")).toHaveText(`Showing ${n} of ${manifest.items.length} items`);
  await page.getByRole("searchbox").fill("zzzz-nothing");
  await expect(page.locator("#empty")).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.locator(visible)).toHaveCount(manifest.items.length);
});

test("kit and type chips filter, and the hash restores them @subpath", async ({ page }) => {
  await page.goto("./");
  const kits = page.getByRole("group", { name: "Filter by kit" });
  await kits.getByRole("switch", { name: /^VFX/ }).check();
  await expect(page.locator(visible)).toHaveCount(groupCount("vfx"));
  await kits.getByRole("switch", { name: /^VFX/ }).uncheck();
  await page.getByRole("group", { name: "Filter by type" }).getByRole("switch", { name: /^Installers/ }).check();
  await expect(page.locator(visible)).toHaveCount(kindCount("installer"));
  await page.goto("./#kit=vfx");
  await expect(page.locator(visible)).toHaveCount(groupCount("vfx"));
  await page.goto("./#kind=bogus&kit=nope&q=<script>");
  await expect(page.getByRole("searchbox")).toHaveValue("<script>");
});

test("a row's button opens its details, by click and by keyboard", async ({ page }) => {
  await page.goto("./");
  const row = page.locator("#item-skill-thinking-orbs");
  const button = row.locator("button.row-open");
  await expect(row.locator(".row-more")).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(row.locator(".row-more")).toBeVisible();
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(row.locator(".row-more")).toBeHidden();
});

test("source links point at the toolkit repository at the pinned commit", async ({ page }) => {
  await page.goto("./");
  const href = await page.locator("#item-skill-thinking-orbs .row-source").getAttribute("href");
  expect(href).toBe(`https://github.com/GHOST00TSOHG/websmith-toolkit/blob/${manifest.toolkit.sha}/skills/thinking-orbs/SKILL.md`);
});

const tools = manifest.items.filter((item) => item.kind === "tool");

test("tool cards link to their website, and show licence and credit", async ({ page }) => {
  await page.goto("./");
  expect(tools.length).toBeGreaterThan(0);
  for (const tool of tools) {
    const row = page.locator(`#item-${tool.id}`);
    await expect(row.locator(".row-desc")).toHaveText(tool.oneLiner);
    expect(await row.locator(".row-source").getAttribute("href")).toBe(tool.url);
    await row.locator("button.row-open").click();
    await expect(row.locator(".row-more")).toContainText(tool.credit);
    if (tool.licence !== null) await expect(row.locator(".row-more")).toContainText(tool.licence);
    if (tool.repo !== null) expect(await row.locator(".row-repo").getAttribute("href")).toBe(tool.repo);
    await row.locator("button.row-open").click();
  }
});

const practices = manifest.items.filter((item) => item.kind === "practice");

test("practice cards link to their source and show credit", async ({ page }) => {
  await page.goto("./");
  expect(practices.length).toBeGreaterThan(0);
  for (const practice of practices) {
    const row = page.locator(`#item-${practice.id}`);
    await expect(row.locator(".row-desc")).toHaveText(practice.oneLiner);
    expect(await row.locator(".row-source").getAttribute("href")).toBe(practice.url);
    await row.locator("button.row-open").click();
    await expect(row.locator(".row-more")).toContainText(practice.credit);
    await row.locator("button.row-open").click();
  }
});

test("link labels match their targets", async ({ page }) => {
  await page.goto("./");
  // One pass over the prerendered markup. Per-row locator trips exceeded the
  // 45 s test budget on CI before the last tools were reached.
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll("li.row")].map((row) => {
      const link = row.querySelector(".row-source");
      return {
        id: row.getAttribute("data-id") ?? "",
        href: link?.getAttribute("href") ?? null,
        label: (link?.childNodes[0]?.textContent ?? "").trim(),
      };
    }),
  );
  expect(rows.length).toBe(manifest.items.length);
  // Named rows, checked directly: Proscenium links to its GitHub repository; the practice links to an X post.
  const labelOf = (id: string) => rows.find((entry) => entry.id === id)?.label;
  expect(labelOf("tool-proscenium"), "tool-proscenium").toBe("GitHub");
  expect(labelOf("practice-js-size-budget-in-ci"), "practice-js-size-budget-in-ci").toBe("Website");
  expect(labelOf("tool-neueface"), "tool-neueface").toBe("Website");
  // Rows added as GitHub links, checked by name rather than only by the hostname loop below.
  expect(labelOf("tool-awesome-design-md"), "tool-awesome-design-md").toBe("GitHub");
  expect(labelOf("tool-anthropic-skills"), "tool-anthropic-skills").toBe("GitHub");
  for (const item of manifest.items) {
    const row = rows.find((entry) => entry.id === item.id);
    expect(row, item.id).toBeDefined();
    if (row === undefined) continue; // the toBeDefined above already failed
    expect(row.href, `${item.id}: has a source or website link`).not.toBeNull();
    if (row.href === null) continue;
    if (item.kind === "tool" || item.kind === "practice") {
      // A link to the GitHub repository itself is labelled "GitHub"; every other tool or practice link is "Website".
      expect(row.label, item.id).toBe(new URL(item.url).hostname === "github.com" ? "GitHub" : "Website");
      expect(row.href, item.id).toBe(item.url);
    } else {
      expect(row.label, item.id).toBe("Source");
      expect(row.href, item.id).toContain("github.com/GHOST00TSOHG/websmith-toolkit/");
    }
  }
});

// list.css 243-253: an alternate row gets a hover fill and a solid open fill.
test("an alternate row gets a fill on hover and a solid fill when open", async ({ page }) => {
  await page.goto("./");
  const row = page.locator("li.row.alt").first();
  const line = row.locator(".row-line");
  await expect(row).toBeVisible();
  const rest = await line.evaluate((el) => getComputedStyle(el).backgroundColor);
  await line.hover();
  const hovered = await line.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(hovered, "hover fill should change the alternate-row background").not.toBe(rest);
  await row.locator("button.row-open").click();
  const open = await line.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, color: s.color };
  });
  const expected = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.background = "var(--neon-fill)";
    probe.style.color = "var(--on-neon)";
    document.body.append(probe);
    const s = getComputedStyle(probe);
    const out = { background: s.backgroundColor, color: s.color };
    probe.remove();
    return out;
  });
  expect(open.background, "open fill should be --neon-fill").toBe(expected.background);
  expect(open.color, "open text should be --on-neon").toBe(expected.color);
  expect(open.background).not.toBe(hovered);
});

// list.css 231-238: desktop titles stay on one line with ellipsis.
test("desktop titles stay on one line with ellipsis", async ({ browser }) => {
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await desk.newPage();
  await page.goto("./");
  const styles = await page.locator(".row-name").first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { overflow: s.overflow, textOverflow: s.textOverflow, whiteSpace: s.whiteSpace, height: el.getBoundingClientRect().height };
  });
  expect(styles.overflow).toBe("hidden");
  expect(styles.textOverflow).toBe("ellipsis");
  expect(styles.whiteSpace).toBe("nowrap");
  expect(styles.height).toBeLessThanOrEqual(30);
  await desk.close();
});

// list.css 351-353: on a phone the description wraps.
test("on a phone the description wraps", async ({ browser }) => {
  const phone = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  const page = await phone.newPage();
  await page.goto("./");
  const styles = await page.locator(".row-desc").first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { overflow: s.overflow, textOverflow: s.textOverflow, whiteSpace: s.whiteSpace };
  });
  expect(styles.whiteSpace).toBe("normal");
  expect(styles.overflow).toBe("visible");
  expect(styles.textOverflow).not.toBe("ellipsis");
  await phone.close();
});

for (const theme of ["dark", "light"] as const) {
  test(`axe finds no violations on the list in the ${theme} theme`, async ({ page }) => {
    await page.goto("./");
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime ?? 0)).map((a) => a.finished.catch(() => null)))); // let the backdrop cross-fade finish
    await page.locator("#item-skill-thinking-orbs button.row-open").click();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
