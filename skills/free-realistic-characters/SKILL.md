---
name: free-realistic-characters
description: >-
  Use this when building a realistic original human character for the web or
  a phone, with free tools: MPFB in Blender, MakeHuman CC0 asset packs,
  Expy-Kit retargeting, and gltf-transform plus meshoptimizer for a phone
  budget. Covers the workflow, pose checks, and each tool's licence.
---
# Free realistic characters

A free stack for an original realistic human in Blender, exported as glTF and
tightened for a phone or a web scene. The body is generated, not a scan of a
real person, so it does not copy anyone's face. What you make is yours when you
stick to CC0 packs; CC-BY packs need credit.

## The tools

- **MPFB** (Blender add-on, 4.2+). Builds the body, face, eyes, rig and
  weights, including headless runs on Linux and macOS. Out of the box the look
  is basic. Realism comes from the packs below and from hand-tuned materials.
  Install from [Blender Extensions](https://extensions.blender.org/add-ons/mpfb/).
- **MakeHuman Community asset packs.** Skins (for example Skins 01, natural
  female, and Skins 02, natural male), system eye materials, the Hair editor
  pack, and the realistic cheek, nose, ears, hands and arms target packs.
  Most of these are CC0. Some packs, including System eye materials 03, are
  CC-BY and need credit. Catalogue:
  [asset packs](https://static.makehumancommunity.org/assets/assetpacks/).
- **Expy-Kit.** A Blender add-on that retargets or constrains motion onto an
  existing rig so you do not have to rename the target bones. Useful when
  MPFB's game-engine rig has more bones than the rig you already ship; map it
  down, and keep any extra face bones as add-ons only.
  [pKrime/Expy-Kit](https://github.com/pKrime/Expy-Kit).
- **glTF Transform** and **meshoptimizer.** After export, inspect, decimate,
  compress geometry with Meshopt, resize textures and encode them as KTX2.
  Docs: [gltf-transform.dev](https://gltf-transform.dev/);
  [meshoptimizer](https://github.com/zeux/meshoptimizer).

## Workflow

1. Build the character in Blender with MPFB. Use the sliders (and the realism
   target packs) to set the silhouette first: height, limb length, head and
   neck, hands and feet.
2. Apply CC0 skins and eye materials, then tune colour and makeup contrast in
   the albedo. Fine pores will not survive a small texture or a soft camera,
   so put the realism into the outline, the hair shape and the face contrast.
3. Groom or place hair as cards (the Hair editor pack was prepared for a
   hair-card bake in MPFB). Render those cards with alpha-to-coverage, not
   straight alpha blending, so overlapping cards sort correctly on a phone.
4. Skin the mesh, then retarget animation onto your existing rig with
   Expy-Kit. Leave the target bone names alone.
5. Export a GLB (glTF 2.0, applied transforms, no loose textures).
6. Inspect the file, simplify if the mesh is over budget, then compress:

```bash
gltf-transform inspect character.glb
gltf-transform optimize character.glb character-phone.glb \
  --compress meshopt --texture-compress ktx2 --texture-size 1024
```

`optimize --texture-compress ktx2` needs KTX-Software (`toktx`) on your PATH.
It encodes normal, occlusion and metallic-roughness maps as UASTC and the
rest as ETC1S. Use `gltf-transform simplify` first when the triangle count is
still too high. Confirm the result in a viewer, then on the phone.

## Phone budget

A practical starting point for a single character on a phone:

- About 20–40k triangles in total, including hair
- One or two materials
- 1k–2k KTX2 textures (1k is often enough if the camera sits back)
- At most four bone influences per vertex

Check frame rate on the device with an on-screen counter. If a post-effect or
a distant camera washes out skin detail, spend the budget on silhouette, hair
and readable makeup rather than on more texels.

## Pose and look checks

Do these before you trust a still or a clip:

- Check neck, head and limb proportions in front, side and three-quarter views.
- Look for hand and finger clipping against the body, hair and clothing in
  every pose, not only the rest pose.
- Keep wrists straight (about 15 degrees or less) and keep the fingers visible.
- Sample the exported skin albedo against the intended hex value, so colour
  did not shift in the texture pipeline.
- Confirm that the eyes, brows and mouth still read at the planned camera
  distance.

## Licences

These tools are not bundled in this repository. Figures below were checked
against the official source on 2026-12-05.

| Tool | Licence | What it covers | Source |
|---|---|---|---|
| MPFB (add-on source) | GNU GPL v3 or later | The Python add-on | [LICENSE.md](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md), also listed as GPL-3.0-or-later on [Blender Extensions](https://extensions.blender.org/add-ons/mpfb/) |
| MPFB bundled assets | CC0 1.0 | Base mesh, targets, textures, clothes, rigs shipped with the add-on | Same [LICENSE.md](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md), section C |
| MPFB output | Yours | Exports, renders and saved models; the project claims no rights in the output | Same [LICENSE.md](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md), section D |
| MakeHuman Community packs (CC0) | CC0 1.0 | Core assets and the packs listed as CC0, including Skins 01/02, Hair editor, system eye materials 01, and the realistic cheek/nose/ears/hands/arms targets | [Licence](https://static.makehumancommunity.org/about/license.html), [asset packs](https://static.makehumancommunity.org/assets/assetpacks/), [Skins 01](https://static.makehumancommunity.org/assets/assetpacks/skins01.html) |
| MakeHuman Community packs (CC-BY) | CC BY (credit required) | Packs listed as CC-BY, including System eye materials 03 | [Asset packs](https://static.makehumancommunity.org/assets/assetpacks/) |
| Expy-Kit | GNU GPL v3 | The Blender add-on. The official statement is the GPL license block in `__init__.py`; the repository has no separate LICENSE file | [__init__.py](https://github.com/pKrime/Expy-Kit/blob/main/__init__.py) |
| glTF Transform | MIT | The SDK and CLI. These are tools only; nothing from them has to be shipped in the model | [LICENSE.md](https://github.com/donmccurdy/glTF-Transform/blob/main/LICENSE.md) |
| meshoptimizer | MIT | The Meshopt library used by glTF Transform for geometry compression. Tooling only | [LICENSE.md](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) |

CC0 packs need no credit. If you use a CC-BY pack, credit it (for example on a
credits page). The GPL tools are add-ons and CLIs: using them does not put the
GPL on the character you export.
