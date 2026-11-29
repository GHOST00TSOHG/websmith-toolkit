// First run and Settings. Everything stays on this device; the page makes no calls to anyone else.
import { expect, test, type Page } from "@playwright/test";

test.use({ colorScheme: "dark" });

const record = (page: Page): Promise<Record<string, unknown>> =>
  page.evaluate(() => JSON.parse(localStorage.getItem("ws.settings") ?? "{}"));

test("the first-run sheet asks only for a name; Skip keeps the neutral greeting @subpath", async ({ page }) => {
  await page.goto("./?firstrun=1");
  const sheet = page.getByRole("dialog", { name: "Welcome" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByLabel("Your name")).toBeFocused();
  await expect(sheet.locator("input, textarea, select")).toHaveCount(1);
  await expect(sheet.getByRole("button")).toHaveText(["", "Skip", "Done"]); // the first is the Close icon
  await sheet.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi there");
  await page.reload();
  await expect(page.getByRole("dialog", { name: "Welcome" })).toBeHidden();
});

test("Done saves the name for the greeting, leaves the theme alone, and the sheet reopens from Settings", async ({ page }) => {
  await page.goto("./?firstrun=1");
  const sheet = page.getByRole("dialog", { name: "Welcome" });
  await sheet.getByLabel("Your name").fill("Robin");
  await sheet.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, Robin");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect((await record(page))["theme"]).toBe("system");
  await page.locator("#settings-open").click();
  await page.getByRole("button", { name: "First-time setup" }).click();
  await expect(page.getByRole("dialog", { name: "Welcome" }).getByLabel("Your name")).toHaveValue("Robin");
});

test("Settings holds only this device, with nothing to fill in", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("button", { name: /Connect your AI agent/ })).toHaveCount(0);
  await page.locator("#settings-open").click();
  const sheet = page.getByRole("dialog", { name: "Settings" });
  await expect(sheet.getByRole("heading", { level: 3 })).toHaveText(["This device"]);
  await expect(sheet.getByRole("button")).toHaveText(["", "First-time setup", "Clear my data"]); // the first is the Close icon
  await expect(sheet.locator("input, textarea, select, details")).toHaveCount(0);
  await expect(sheet.getByText(/webhook/i)).toHaveCount(0);
});

test("an old setup link saves nothing", async ({ page }) => {
  const link = Buffer.from(JSON.stringify({ webhook: "https://bot.example.test/hook", key: "test-key-not-real" })).toString("base64url");
  await page.goto(`./#setup=${link}`);
  await expect(page.locator("html")).toHaveClass(/settled/);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/webhook|test-key|bot\.example/);
});

test("a webhook saved by an earlier version is dropped, and Clear my data wipes this page's keys", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded") !== null) return;
    sessionStorage.setItem("seeded", "1");
    const webhook = { url: "https://bot.example.test/hook", key: "test-key-not-real" };
    localStorage.setItem("ws.settings", JSON.stringify({ schemaVersion: 2, name: "Robin", firstRunDone: true, webhook, agents: ["claude"] }));
    localStorage.setItem("ws.v1.webhook", JSON.stringify(webhook));
    localStorage.setItem("another.site", "keep me");
  });
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, Robin");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/webhook|test-key|agents/);

  // A tab still running the old page writes the webhook back: Clear my data removes it too.
  await page.evaluate(() => localStorage.setItem("ws.v1.webhook", "https://bot.example.test/hook"));
  await page.locator("#settings-open").click();
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Clear my data" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi there");
  expect(await page.evaluate(() => localStorage.getItem("another.site"))).toBe("keep me");
  expect(await page.evaluate(() => localStorage.getItem("ws.v1.webhook"))).toBeNull();
  await expect.poll(async () => (await record(page))["firstRunDone"]).toBe(false);
});

test("the footer carries the privacy note", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#privacy-note")).toHaveText("Your data stays on this device. No analytics, no cookies, no tracking.");
});
