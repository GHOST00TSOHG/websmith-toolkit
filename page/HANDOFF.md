# Handoff

## State: LIVE since Nov 24 2026, 7:07 PM ET at https://ghost00tsohg.github.io/websmith-toolkit/
`websmith-page` was fast-forwarded into `main` (95f62f4). **Auto-rebuild is ON** (Nov 24 2026, 7:17 PM ET): `.github/workflows/websmith-page.yml` (Node 24) runs `npm ci`, `npm run check`, `npm run build`, `npm run check:dist` and deploys to Pages on every push to `main` that touches `page/`, the toolkit folders or `README.md`, and on manual dispatch. Pages source: GitHub Actions. First run green: https://github.com/GHOST00TSOHG/websmith-toolkit/actions/runs/45516788622 (main d4e50f2). The temporary `gh-pages` branch was deleted after that run was verified live. HTTPS is enforced. This is the only Pages site on the account (checklist item 20).

## Round R7 "simpler template" (Nov 29 2026)

**Removed**
- First-run sheet: the theme question and its Find my login button. It asks only for the name (optional). The header light/dark switch is unchanged; until it is used the theme follows the device.
- Settings: the whole "Connect your bot" section (webhook address and key).
- The `#setup=` link (`src/core/setup-link.ts`, its notice, `scripts/test-setup-link.ts`).
- The webhook client (`src/connect/webhook.ts`), the CSP narrowing, and the broad `connect-src` (now `'self'`, enforced by `check-dist`).
- The "Connect your AI agent" hero button. The "Connected" pill (toolkit sync) stays.
- Find my login through the page (`src/sheets/findlogin.ts`: bot call, pasted reply, Connect choices, Terminal question). Settings now only shows the message to send your own Websmith; the helper stays for the bot to run when asked in chat.
- The `webhook` and `agents` settings fields. On the next load an old saved webhook, key and connected tools are deleted from the browser (also the old `ws.v1.*` keys). Clear my data still wipes all of this page's keys.

**Also updated:** footer and Settings privacy wording, README, CLAUDE.md, checklist, docs, helper notes, `../skills/websmith-page/SKILL.md` and its description line.

**Checks (Nov 29 2026)**
- `npm run check` (`migration tests ok (11)`), `npm run build` and `npm run check:dist` green.
- Playwright, Chromium and WebKit: 152 passed, 4 skipped, 6 failed (checklist item 18: three list specs in unchanged list code; not run on the starting commit).
- Console: no errors in first run, theme switch, Settings and Clear my data (iPhone WebKit and desktop Chromium). Taking a WebKit screenshot logs a CSP "refused stylesheet" error from the screenshot tool; headless Chromium logs GPU "ReadPixels" performance warnings.
- Screenshots (not committed): `.tmp/r7-shots/`.
- Not tested on a real iPhone.

## Existing visitors (blast radius)
Name, theme, sync time and toolkit version carry over. A saved webhook, key and connected tools are deleted on the first load (not recoverable by a rollback). Old `#setup=` links open the page and do nothing; the link text stays in the address bar and may still hold a key, so rotate any key that was shared that way. A tab still running the old page could write a webhook again; the next load of the new page deletes it. The older migration from `ws.v1.*` keys is unchanged for the values that are kept.

## Open (found, not changed)
- List: striped rows get no hover fill (`src/styles/list.css`: `.row.alt > .row-line` outranks `.row-line:hover`). The brief kept the list as it is.
- The comment at the top of `.github/workflows/websmith-page.yml` still says "STAGED, NOT ACTIVE". Left alone.

## Next
Owner: OK the push, then test the live page on iPhone and desktop (checklist items 7, 8, 14). Decide whether to fix the three failing list specs.

## Earlier rounds (short)
R1 plan; R2 showcase; R3 visual rebuild and polish (cloth, header); R4 "fewer, bigger" (opening, cloth, orb; iPhone safety); R5 polish (centring, opaque header, real sync time); R6 list view (no cards or demos, plain-English descriptions); TPL1 one public page for every owner (static build, list from the toolkit, first run, Settings, launch-gate prep); TPL2 bot setup link (removed in R7). Details are in git history and `docs/PLAN.md` section 6.
