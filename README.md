# websmith-toolkit

Scripts, a motion-graphics kit, and portable skills for a Websmith builder bot.

A bot (or a person) fetches a file from this repository and runs it. Installers target Apple Silicon macOS. They install into a folder under `~/builds`, unless a note says otherwise. They never edit shell profiles or your login PATH.

This repository may start private. Raw fetch URLs work for anyone only after it is public. Pin a commit SHA once you rely on a script.

## Layout

- `install/` — installers and the Xcode checklist
- `motion/` — Remotion motion-graphics kit (see `motion/PLAYBOOK.md`)
- `animations/thinking-orbs/` — vendored ThinkingOrbs engine, demo, and how-to
- `page/` — the Websmith page: this toolkit as one browsable list, built for GitHub Pages (see `page/README.md`)
- `kits/` — five learning kits (VFX, web UI, animation, bots, paper pop-up world) with reference code and roadmaps; see `kits/README.md`
- `tools/` — third-party tools to use alongside the toolkit (not bundled)
- `practices/` — short practice cards (a tip and a link, not bundled code)
- `licenses/ibelick-skills/` — MIT licence and credit for the Ibelick UI skills
- `skills/` — portable builder skills (markdown):
  - `admin-backoffice` — roles, tables, and an append-only audit log for admin software
  - `audio-reactive-visuals`
  - `installable-pwa`
  - `iphone-safari-touch-haptics`
  - `payments-test-mode` — test-mode Stripe Checkout, webhooks, and refunds
  - `ship-whole-app` — a safe Cloudflare release, with a way to undo it
  - `stylized-water-sky-weather`
  - `swiftui-home-widgets`
  - `thinking-orbs` — dotted AI thinking and loading indicators (web or SwiftUI)
  - `web-motion-libraries` — Three.js WebGPU/TSL status, GSAP ScrollTrigger, and the React cleanup hook
  - `free-realistic-characters` — a free Blender-to-phone stack for realistic original characters
  - 14 UI skills from [Ibelick](https://github.com/ibelick/skills) (MIT, commit `aa3806d`): `baseline-ui`, `component-canvas`, `create-canvas`, `create-design-md`, `device-frames`, `extract-taste`, `filming-software`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance`, `improve-ui`, `photographing-software`, `session-reels`, `ui-skills-root`
  - 37 more skills from the five kits, listed by kit in `kits/README.md`
- `LICENSE` — MIT, for the files in this repository

## How a bot uses an installer

1. Fetch the raw script. Prefer a commit SHA over a branch name.
2. Read the script.
3. Run it.
4. Check the summary it prints (paths, versions, checksums).
5. Call the tool by full path, or set `PATH` for the current session only.

```bash
SHA=<commit-sha>
curl -fsSL "https://raw.githubusercontent.com/GHOST00TSOHG/websmith-toolkit/${SHA}/install/colmap-brush.sh" -o /tmp/colmap-brush.sh
# read /tmp/colmap-brush.sh
bash /tmp/colmap-brush.sh
~/builds/splat-tools/bin/colmap version
~/builds/splat-tools/bin/brush --version
```

Rust and beanfx follow the same pattern. Xcode is documented in `install/xcode.md` because the licence step needs the owner to run `sudo`.

For the motion kit, clone this repository (or sparse-checkout `motion/`), then follow `motion/README.md`: `npm ci` in `motion/template`, `./new.sh <name> [--preset starter]`, `npx tsc --noEmit`, then `scripts/render.sh` and `scripts/qa.sh`.

## Installers

| File | What it does | Where it writes |
|---|---|---|
| `install/colmap-brush.sh` | COLMAP 4.2.1 official arm64 app and Brush 0.3.0, plus `bin/` wrappers | `~/builds/splat-tools` |
| `install/rust.sh` | Official rustup, minimal profile, `--no-modify-path` | `~/.cargo` and `~/.rustup` |
| `install/beanfx.sh` | Enables the baenv/beanfx Claude Code plugin in a project | `<project>/.claude/settings.json` |
| `install/xcode.md` | Xcode from the App Store, licence, iOS Simulator, duplicate runtimes | `/Applications/Xcode.app` and Apple's simulator runtimes |

`rust.sh` is the exception to `~/builds`: rustup always uses `~/.cargo` and `~/.rustup`. The script says so when it runs. `beanfx.sh` expects you to pass a project folder such as `~/builds/<name>`.

Scripts are idempotent. They check for an existing install before downloading, and they verify SHA-256 checksums when the upstream project publishes them.

## On-device dictation

Parakeet — NVIDIA's open-source speech-to-text model for on-device dictation.

## 3D

A general guide to a free realistic original-character stack (MPFB, MakeHuman CC0 packs, Expy-Kit, gltf-transform and meshoptimizer) is in [`skills/free-realistic-characters`](skills/free-realistic-characters/SKILL.md).

MPFB2 — free, open-source human character generator for Blender (4.2+).

MCP for Blender — lets an AI agent build and edit 3D scenes in Blender.

[GLSL Studies](https://github.com/gokayfem/glsl-studies) — 307 procedural WebGL2 shaders (water, terrain, fur, clouds, minerals, textiles) built from pure math, no textures (study/reference only: repo has no license).

## Images and video

rembg — open-source background remover for images.

Real-ESRGAN — open-source AI upscaler for image and video restoration.

ComfyUI — node-based app for generating AI images, video, 3D, and audio.

HyperFrames — HeyGen's open-source AI video editor for creating, editing, or remaking videos.

## Design

Hallmark — a design skill that refuses to look AI-generated.

## Licences

Files in this repository are MIT (see `LICENSE`), except where a bundled third-party file carries its own licence.

- **COLMAP 4.2.1** — New BSD (3-clause). A built `COLMAP.app` also ships third-party libraries (Qt, Boost, FFmpeg-related, and others) that may use other licences. See the official COPYING text.
- **Brush 0.3.0** — Apache License 2.0.
- **Rust / rustup** — Apache-2.0 or MIT, under the Rust project's terms. The installer is fetched from `static.rust-lang.org` and checksummed.
- **beanfx** — see [baenv/beanfx](https://github.com/baenv/beanfx) for that project's licence.
- **Xcode and the iOS Simulator** — Apple software, under Apple's licence, from the App Store.
- **Motion kit fonts** — Inter and Jost, SIL Open Font License 1.1 (`motion/template/public/fonts/`).
- **Lottie icons** — useAnimations (MIT) and Google Noto animated emoji (CC BY 4.0). Credit Noto as "Emoji animations: Animated Noto Emoji by Google, CC BY 4.0".
- **Remotion and other npm packages** — their own licences, installed from the lockfile when you run `npm ci`.
- **ThinkingOrbs** — MIT. The canvas/React engine and designs are Copyright 2026 Jakub Antalik (`thinking-orbs` 0.3.2). The SwiftUI port is Copyright 2026 Haplo LLC and Jakub Antalik. See `animations/thinking-orbs/NOTICE` and the LICENSE files in that folder.
- **MPFB** (not bundled here) — GNU GPL v3 or later for the add-on source; bundled assets are CC0 1.0; generated characters are yours. Sources: [LICENSE.md](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md), [Blender Extensions](https://extensions.blender.org/add-ons/mpfb/).
- **MakeHuman Community asset packs** (not bundled here) — many packs, including Skins 01/02, the Hair editor, system eye materials 01, and the realistic cheek/nose/ears/hands/arms targets, are CC0 1.0. Some packs, including System eye materials 03, are CC BY and need credit. Check each pack. Sources: [licence](https://static.makehumancommunity.org/about/license.html), [asset packs](https://static.makehumancommunity.org/assets/assetpacks/).
- **Expy-Kit** (not bundled here) — GNU GPL v3, from the license block in [`__init__.py`](https://github.com/pKrime/Expy-Kit/blob/main/__init__.py) (the repository has no separate LICENSE file).
- **glTF Transform** (not bundled here) — MIT. Source: [LICENSE.md](https://github.com/donmccurdy/glTF-Transform/blob/main/LICENSE.md).
- **meshoptimizer** (not bundled here) — MIT. Source: [LICENSE.md](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md).
- **Ibelick UI skills** — MIT. Copyright 2026 Julien Thibeaut (Ibelick), copied from [ibelick/skills](https://github.com/ibelick/skills) at commit `aa3806d9817883d1c9d7a0a31d14d22d2da06571`. See `licenses/ibelick-skills/` and the LICENSE and NOTICE files in each of those skill folders.
- **Neueface** (not bundled here) — a native Mac app by Ibelick, linked from `tools/neueface.md`. See [neueface.com](https://neueface.com).
- **Mesurer** (not bundled here) — MIT. Copyright 2026 Julien Thibeaut (Ibelick). The GitHub API reports the licence as "Other", but [LICENSE](https://github.com/ibelick/mesurer/blob/main/LICENSE) is the standard MIT text. Site: [mesurer.dev](https://mesurer.dev).
- **UI Skills** (not bundled here) — MIT. Copyright 2026 Julien Thibeaut (Ibelick). Site: [ui-skills.com](https://www.ui-skills.com).
- **prompt-kit** (not bundled here) — MIT. Copyright 2025 Julien Thibeaut (Ibelick). Site: [prompt-kit.com](https://prompt-kit.com).
- **Motion-Primitives** (not bundled here) — MIT. Copyright 2024 Ibelick. This card is the free kit, not the paid Pro version. Site: [motion-primitives.com](https://motion-primitives.com).
- **Zola** (not bundled here) — Apache License 2.0. By Ibelick. Site: [zola.chat](https://zola.chat).
- **JS size budget in CI** (not bundled here) — a practice credited to a tip from [Sharkey2point0](https://x.com/Sharkey2point0/status/2128935046706864416): put a mobile JS budget check on every pull request, with a 3% limit. See `practices/js-size-budget-in-ci.md`.

The installers download official upstream binaries. They do not vendor those binaries in this repository.
