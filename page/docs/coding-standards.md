# Coding standards

Short on purpose. When this and `docs/specs/SCOPE.md` disagree, SCOPE wins.

## Working style
- Smallest change that meets the goal. Bias to deletion; no speculative layers or one-caller wrappers.
- Name the data shape first; each piece of state has one owner (settings: `src/core/settings.ts`; list filters: `src/list/state.ts`).
- Idempotent lifecycle steps: re-running setup, a migration or a reload converges to the same state.
- Blast radius: before a change, find every caller and test of what you touch and update them in the same commit.
- Fix root causes. A guard is a fix only when the state it handles is legitimate.

## TypeScript
- Strict mode, no `any`, `unknown` at boundaries. No `as` except to mint a brand after validation.
- Parse untrusted data once at the boundary (localStorage, the URL query, the manifest) into named types; trust types inside.
- Discriminated unions with exhaustive switches (`const _exhaustive: never = x`).
- Brand values that must not mix (`ItemId`).
- Small pure functions for logic that must be right (the settings migration lives in `src/core/migrate.ts` with unit tests in `scripts/test-migrate.ts`).
- No `console.*` in `src/`.

## Performance (iPhone first)
- LCP < 2.5 s, INP < 200 ms, CLS < 0.1. Budgets in `scripts/check-dist.ts`.
- Staged boot; heavy effects and every sheet are lazy chunks. One WebGL context, one rAF loop, pause offscreen and when hidden.
- Animate transform and opacity only. No per-frame allocation.
- Self-hosted woff2 fonts, the critical one preloaded. No new runtime dependencies without a reason.
- Sheets are native `<dialog>`s in the top layer (no layout shift), solid fills, no blur or filters.

## PWA (GitHub Pages)
- `public/manifest.webmanifest`: relative `start_url`, `scope` and `id` (`./`), `display: standalone`, theme colour, PNG icons 192 and 512, a 180x180 apple-touch-icon, all in-repo (`scripts/make-icons.ts`).
- **No service worker for now:** a stale cache could keep owners on an old page and block updates of the one public page. Revisit with a versioned, network-first worker if offline use is wanted.
- Installed mode (`display-mode: standalone` or `navigator.standalone`) has no browser toolbar; the header Settings button is the way back.
- GitHub Pages cannot set headers: the CSP is a `<meta>` tag (no `frame-ancestors` possible). `connect-src` is `'self'`: the page talks to no other origin.

## Touch and iPhone Safari
- Pointer Events with capture; `touch-action: manipulation` on buttons; never disable zoom; inputs at 16 px.
- Real `<input switch>` for the haptic tick, never scripted. Safe-area insets and `100dvh`.

## Accessibility
- Keyboard reachable with a visible focus ring; Escape closes sheets; icon buttons have names; live regions for status text. AA contrast in both themes.

## Security and privacy
- The page is public and so is everything in `dist/`: no secrets in the bundle, repo or history.
- The page takes no keys, addresses or logins, and sends nothing. Data from removed features (an old webhook, connected tools) is dropped on load.
- The login helper (`helper/find-my-login.sh`) is for the owner's bot, run only when the owner asks in chat; the page does not mention it in its UI. It keeps exit codes only and never reads tokens or credential files. The page never runs anything.
- "Clear my data" removes exactly this page's keys (the github.io origin is shared with the owner's other Pages sites).

## Before committing
- `npm run check`, `npm run build`, `npm run check:dist` green.
- Review your own diff for personal data, secrets, bypassed consent and lost settings.
- Commit messages: imperative subject, body says why.

## Toolkit catalogue
- CI must rebuild the page when any folder `build-manifest.ts` reads changes (`tools/` included), and when `licenses/` changes. `scripts/check-repo.ts` fails if a directory the manifest reads is missing from `.github/workflows/websmith-page.yml` paths. Playwright (Chromium) runs in CI after `check:dist` and before the deploy job. The push-to-main deploy omits only `cloth.spec.ts` "the cloth ripples without folding over, even in gusts and under taps" (a known tap-fold on the mobile layout; see `HANDOFF.md`). The PR Playwright workflow (`.github/workflows/playwright.yml`) still runs the full Chromium suite, including that test.
- Playwright tests that assert motion or transitions wait on a state signal (`data-stage`, `expect.poll` on sim time or computed style, `Animation.finished` for finite animations). Do not use `waitForTimeout` or a fixed sleep to stand in for a frame rate or a transition length. Negative "nothing changes" checks may still use a short wait to prove a value stayed put.
- CSS behaviour the list relies on (alternate-row hover and open fill, one-line ellipsis on desktop, wrap on a phone) must have a Playwright assertion.
- Link labels match their targets: a product site is labelled "Website"; a GitHub repository link on a tool or practice row is labelled "GitHub"; a path in this repository is labelled "Source".
- For a tool or practice row, `sourceLinkLabel` (`scripts/prerender.ts`) returns "GitHub" when the link's hostname is exactly `github.com`, otherwise "Website"; if the URL fails to parse, it falls back to "Website".
- A new link label updates the label rule above in the same commit.
- A limit change (for example the plain-English line cap) updates the constant, the test and the docs in one commit.
- A rerun of `cloth.spec.ts:97` "the cloth ripples without folding over, even in gusts and under taps" is reported as the known tap-fold.
- A HANDOFF label description must match the rendered label.
- One definition per concept: the licence list and the HTTPS URL validator live in `src/core/manifest.ts`. Licence on a tool card is `"MIT" | "Apache-2.0" | "BSD-3-Clause" | "GPL-3.0" | "Remotion License" | null`. Tests read tool-card text from the generated manifest, not a second table. The tool-licence allowlist has a test.
- Tool credits name only people the upstream licence or history supports, or note that Luis asked for the extra name.
- Tool and practice card URLs skip the third-party-host gate in `scripts/check-dist.ts` by design. A human must review each new `tools/*.md` or `practices/*.md` URL before it ships.
- Vendored third-party folders keep a LICENSE identical to the shared upstream copy and a NOTICE that names the pinned commit. `check-licenses.ts` enforces this. Do not patch upstream files; record known gaps in that folder's NOTICE. If a scanner hits a fake secret in vendored test fixtures, allowlist the path (see `.gitleaks.toml`) rather than editing the file.
- A file-backed seen.json entry's dates equal the git log dates for its source path. An entry backed by one whole file takes its dates from git; sections inside a shared file (the moves and transitions in `motion/WEB.md`, `fileBacked: false`) keep their ledger dates.
- A HANDOFF claim about a ledger date must match the committed seen.json.
- Vendoring is its own commit, separate from page or CSS changes, so the upstream copy can be reviewed alone.
- A mobile JS size budget runs on every pull request (`.github/workflows/js-size-budget.yml`). It builds the PR and the base branch and fails if the gzip or brotli total of every shipped `.js` file in `page/dist` grows by more than 3% over the base, or if it exceeds the absolute cap in `page/js-budget.json` (40 KB gzip / 36 KB brotli). The check is `page/scripts/check-js-size.mjs` (Node's zlib only; no extra packages). Over budget means trim first (lazy-load routes, split heavy code); never raise the limit without Luis's OK.
