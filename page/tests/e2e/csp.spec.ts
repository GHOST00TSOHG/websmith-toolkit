// The shipped Content-Security-Policy: the page may only talk to its own origin.
import { expect, test } from "@playwright/test";

const OTHER_ORIGIN = "http://127.0.0.1:5194/a/b/"; // the sub-path test server stands in for "some other origin"

test("the policy blocks connections to any other origin", async ({ page }) => {
  await page.goto("./");
  const result = await page.evaluate(async (url) => {
    let violated = false;
    const seen = new Promise<void>((resolve) => {
      document.addEventListener("securitypolicyviolation", () => {
        violated = true;
        resolve();
      });
    });
    let allowed = true;
    try {
      await fetch(url, { mode: "no-cors" });
    } catch {
      allowed = false;
    }
    // The violation event is queued after the fetch fails: wait for it, with a ceiling, not a fixed 100 ms.
    await Promise.race([seen, new Promise((done) => setTimeout(done, 3000))]);
    return { allowed, violated };
  }, OTHER_ORIGIN);
  expect(result.allowed).toBe(false);
  expect(result.violated).toBe(true);

  // The page's own files still load.
  const own = await page.evaluate(async () => (await fetch(location.href)).status);
  expect(own).toBe(200);
});

test("the shipped policy has no inline script, no third-party origin and no unsafe-inline", async ({ page }) => {
  await page.goto("./");
  const csp = (await page.locator('meta[http-equiv="Content-Security-Policy"]').first().getAttribute("content")) ?? "";
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("connect-src 'self';");
  expect(csp).toContain("style-src 'self'");
  expect(csp).not.toContain("unsafe-inline");
  expect(csp).not.toContain("unsafe-eval");
  expect(await page.locator("script:not([src])").count()).toBe(0);
});
