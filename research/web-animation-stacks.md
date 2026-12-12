# Web animation stacks for rich, deterministic story pages

Research note, 2026-12-11. Written by a research agent for the 3d kit design.
Scope: which libraries and techniques raise the picture quality of a story page, under the
piece contract of `HANDOFF.md` section 4. No code in the project was changed.

## 0. Bottom line

1. Stay on three.js `WebGLRenderer` (the vendored r186.1). Do not move to WebGPU/TSL now.
2. The largest quality gain costs zero library bytes: built-in material and light features
   (sheen, clearcoat, transmission, soft shadow maps, contact shadows, fog, tone mapping).
3. Then add three small three.js addons, bundled into the same esbuild IIFE:
   `EffectComposer` + `GTAOPass` (soft contact darkening) + `BokehPass` (depth of field) +
   `OutputPass`. Measured: 15 source files with all transitive imports = 95 KB raw, unminified,
   with comments (three@0.186.1, section 2.2). Minified size is not measured; expect less.
4. Build characters in code as `SkinnedMesh` + `Bone` rigs, with closed-form 2-bone IK for
   paws and hands. `CCDIKSolver` is usable only with a reset to the rest pose each frame.
5. Do not use Rive, Lottie, Spine, Babylon.js, PlayCanvas or Remotion for this project.
   Reasons are in the table of section 1.

## 1. How the numbers were measured

- Versions: resolved from the jsDelivr API on 2026-12-11 (`data.jsdelivr.com/v1/packages/npm/<pkg>/resolved`).
- Licenses: the `license` field of each `package.json` on jsDelivr.
- Sizes: downloaded file, raw bytes, and `gzip -9` for comparison. **Raw KB is the inline cost.**
  An offline `file://` page is not served with gzip, so gzip size does not apply to it.
- Files named `*.min.js` below for three.js 0.187.0 and postprocessing are **minified by jsDelivr**
  (Terser). The three.js npm package `/build` folder of 0.187.0 ships no `.min` file.
- No frame rate was measured. Every fps statement in this file is an estimate.
- Project fact: the vendored three.js is `libs/three.js` of the repo `az9713/animate-libs`,
  version 0.186.1, an esbuild IIFE (`--global-name=THREE`), 525.7 KB, tree-shaken to 11 classes.
  The libs README says: "Not tested: software WebGL (SwiftShader)". New classes are added by
  editing the `export` line of the esbuild entry file. Addons can enter the same bundle.
- Project fact: on 2026-12-11 neither `tools/*.mjs` nor `kit/*.js` contains the word `three`.
  The inlining step that `HANDOFF.md` section 7 ("Technique: 3d") describes is not built yet.

## 1.1 Stack table

| Stack | Version, license | Inline size (raw) | What it adds for characters | Frame-exact seek | Fit |
| --- | --- | --- | --- | --- | --- |
| three.js WebGL | 0.187.0, MIT | `three.module.min` 382 KB + `three.core.min` 412 KB = ~794 KB full; project bundle 526 KB tree-shaken | PBR, skinning, shadows, sheen, transmission, morph targets, addons | Yes: set every pose from `t`, call `render()` | **Keep** |
| three.js WebGPU + TSL | same package | `three.webgpu.min` 480 KB + core 412 KB = ~892 KB, plus `three.tsl.js` (not measured) | Node materials, built-in DOF/AO/SSS/outline nodes, compute particles | Yes in principle | **Not now**: see 1.2 |
| pmndrs `postprocessing` | 6.39.6, Zlib | 342 KB (jsDelivr-minified `build/index.js`) | Merged effect passes: DOF, SSAO, bloom, SMAA, vignette, tone mapping | Yes, if `composer.render(fixedDelta)` | Second choice; peer `three >=0.168 <0.188` |
| N8AO | 2.1.1, ISC | 240 KB (`N8AO.min.js`), 292 KB unminified | Good-looking AO (half-res mode: unverified) | Yes: `accumulate: false` is the default (seen in `dist/N8AO.js`) | Too large for its gain |
| three-custom-shader-material | 6.4.0, MIT | 16 KB (`/vanilla/three-custom-shader-material.es.js`; its only import is `three`, so no React at run time, although `package.json` lists React peers) | Patch a `MeshPhysicalMaterial` with own GLSL (fur, felt, wobble) | Yes | Optional |
| GSAP | 3.15.1, "Standard no charge" license (free since 30 Apr 2025, includes all plugins; has a non-compete clause about no-code animation tools) | 71 KB (`gsap.min.js`); vendored copy 72.9 KB | Timelines, eases, stagger | Yes: paused timeline + `tl.seek(t)` (from general knowledge; not verified or tested here) | Optional; the kit easing helpers do most of this |
| Theatre.js core | 0.7.2, Apache-2.0 (studio is AGPL-3.0, dev time only) | 126 KB (`dist/index.min.js`) | Keyframed sequences, curve editor in studio | Yes: `sheet.sequence.position = t` | Weak fit: keyframes come from a studio JSON, not code; last release 0.7.2 |
| Lottie (`lottie-web`) | 5.13.0, MIT | 164 KB light / 298 KB full; vendored 203 KB | Vector animation from After Effects | Yes: `goToAndStop(f, true)` | **No**: needs an editor-made JSON asset. Offline: yes (pure JS, JSON inlined) |
| Rive | `@rive-app/canvas-single` 2.59.0, MIT | 3,916 KB (WASM inside the JS) | State machines, bones, meshes | Yes: low-level `advance(sec)` or `scrub(name, sec)` | **No**: 3.9 MB and needs an editor-made `.riv`. Offline: yes with the `-single` package (WASM inlined); the `.riv` would be base64 |
| Spine runtimes | spine-threejs 4.3.13, Spine Runtimes License | not measured | 2D skeletal meshes | Yes | **No**: needs a paid Spine Editor license and editor assets |
| Pixi.js v8 | 8.23.0, MIT | 891 KB (`pixi.min.js`); vendored 456 KB | 2D filters (blur, displacement), `MeshPlane`/`MeshRope` deformation (from docs, not tested) | Yes: render on demand | Only if a 2.5D cut-out style needs GPU filters |
| Babylon.js | 9.39.0, Apache-2.0 | 8,870 KB (`babylon.js`) | Full engine, built-in fur material, DOF, SSAO2 | Yes | **No**: 11 times the size of three.js |
| PlayCanvas | 2.24.4, MIT | 2,829 KB (`playcanvas.min.mjs`) | Engine, editor-centric | Yes | **No**: 3.6 times three.js, editor-centric |
| OGL | 1.0.11, Unlicense | ~339 KB of unminified `src/*.js` (no minified build measured) | Minimal WebGL; `extras/` has `Skin`, `Shadow`, `Post`, `GPGPU`; no PBR sheen, no AO/DOF passes | Yes | **No**: fewer ready parts than three.js for the same work |
| Motion Canvas | 3.17.2, MIT | n/a (build tool and player) | Code-first 2D scenes with a timeline | Yes (in its own player) | **No**: renders video, not a single page |
| Remotion | 4.0.549, Remotion License (free to 3 people; company license from $100/month) | n/a (React + bundler) | React video compositions | Yes | **No**: output is MP4 |
| HyperFrames (HeyGen) | `@hyperframes/core` 0.10.34; license field empty in `package.json`, search says Apache-2.0 (unverified) | n/a | HTML-to-MP4 renderer | Yes: `window.__hf.seek(sec)` contract | **No** as a runtime. Its seek contract is the same idea as this project's `?t=` / `__show(f)` |

### 1.2 Why not WebGPU now

- Headless Chrome does not expose WebGPU by default. `WebGPURenderer` then falls back to its
  WebGL2 backend without an error. The check would render a different backend from the laptop.
- The WebGPU build is ~892 KB minified before TSL, against 526 KB for the current bundle.
- Chromium deprecated the automatic SwiftShader WebGL fallback. The explicit flags reported are
  `--use-gl=angle --use-angle=swiftshader-webgl --enable-unsafe-swiftshader` (third-party source).
  This risk applies to WebGL checks too: pin the flags in `tools/check.mjs`.
- The WebGPU-only examples that matter have WebGL substitutes: `webgpu_materials_sss` ->
  `webgl_materials_subsurface_scattering`; `webgpu_compute_cloth` -> baked Verlet (section 3).

## 2. three.js features ranked by gain per byte

### 2.1 Zero bytes: already in core (add the class to the esbuild export line)

| Feature | Class or setting | Look it gives | Note |
| --- | --- | --- | --- |
| Felt, fleece, velvet, fur base | `MeshPhysicalMaterial.sheen`, `sheenRoughness`, `sheenColor` | Soft bright rim on cloth and fur | Example `webgl_loader_gltf_sheen` |
| Clay, plastic toy, glazed cookie | `clearcoat`, `clearcoatRoughness`, `roughness` + a `bumpMap` from a canvas texture made in `setup` | Waxy clay, varnished wood | Canvas textures are code, not bitmap assets |
| Ice, glass baubles, snow globes | `transmission`, `thickness`, `ior` | Refraction | Costs an extra render pass; test fps |
| Soft shadows | `PCFShadowMap` with `light.shadow.radius` (default 1; no effect with `BasicShadowMap`), or `VSMShadowMap` + `shadow.blurSamples` (default 8) | Soft-edged cast shadows | From `src/lights/LightShadow.js` r186.1. `PCFSoftShadowMap` is deprecated since r186 (`src/constants.js`) |
| Skin, translucency | Example `webgl_materials_subsurface_scattering` (WebGL) | Light through ears, snow, wax | Cost not measured |
| Contact shadows | Technique of example `webgl_shadow_contact` (depth render from below, blurred) | Grounded feet and props | A few dozen lines in the kit |
| Toon / storybook | `MeshToonMaterial` + a 3- to 5-step gradient `DataTexture` | Cel shading | Example `webgl_materials_toon` |
| Atmosphere | `FogExp2`, `ACESFilmicToneMapping` or `AgXToneMapping`, `HemisphereLight` | Depth layers (D3), soft fill | Free |
| Snow | `InstancedMesh` or `Points`, positions from `hash(i)` and `t` | Thousands of flakes, depth-sorted | Pure function of `t`; no GPU ping-pong |
| Baked soft light | Example `webgl_shadowmap_progressive` (lightmap accumulation) | Very soft GI-like shadows on a static set | Deterministic only if baked fully in `setup` before frame 0 |

### 2.2 Small addons (raw source size, unminified with comments, three@0.186.1 `examples/jsm`)

Post chain with every transitive import: `EffectComposer` 8.3, `Pass` 4.1, `RenderPass` 4.2,
`ShaderPass` 3.2, `MaskPass` 4.6, `OutputPass` 4.1, `CopyShader` 0.7, `OutputShader` 1.8,
`GTAOPass` 19.4, `GTAOShader` 11.9, `PoissonDenoiseShader` 6.9, `SimplexNoise` 14.8,
`BokehPass` 5.4, `BokehShader` 5.8 = **95 KB**. `CCDIKSolver` adds 13.3 KB.

| Addon | Raw size | Use | Determinism note |
| --- | --- | --- | --- |
| `EffectComposer.js` | 8 KB | Post chain | Pass `t`-based uniforms; never rely on `clock.getDelta()` |
| `GTAOPass.js` + `GTAOShader.js` | 19 KB + 12 KB | Ambient occlusion in creases, under chins and paws | AO noise is a magic square (fixed), but the denoise noise calls `new SimplexNoise()` with no argument (`GTAOPass.js` line 685), which uses `Math.random`. **Seed `Math.random` before construction** |
| `SSAOPass.js` | not measured | AO, older | **Uses `Math.random` 5 times** (kernel) and `SimplexNoise(Math)`: avoid, or seed `Math.random` before construction |
| `BokehPass.js` + `BokehShader` | 5 KB + shader | Depth of field (storybook focus) | Example `webgl_postprocessing_dof2` has a nicer shader (BokehShader2) |
| `OutlineEffect.js` | 12 KB | Ink outline for toon styles | Deterministic |
| `CCDIKSolver.js` | 13 KB | IK chains | **Reads current bone rotations** (`updateOne` copies `bone.quaternion` and multiplies onto it). Reset bones to the rest pose before each solve, or frame f depends on the frame drawn before |

Kit rule that covers all of these: at page start, before any addon is built, replace
`Math.random` with a seeded generator (the `k.rng` of section 4). Then every noise texture is
the same on each load.

pmndrs `postprocessing` has 4 `Math.random()` calls in `build/index.js` (lines 5969, 5974, 6002,
6420: noise texture data and a random range helper). If it is used, replace `Math.random` with
the seeded `k.rng` before any effect is constructed.

Temporal effects break seeking: TAA, TRAA, SSGI accumulation, N8AO `accumulate: true`, and any
GPU ping-pong particle buffer. Each makes frame f depend on earlier frames. Do not use them.

## 3. Procedural character techniques (all code-only)

**Skinned mesh built in code.** Make the body from merged primitives (`CapsuleGeometry`,
`SphereGeometry`, `LatheGeometry`), write `skinIndex` and `skinWeight` attributes from the distance
to each bone, then `new SkinnedMesh(geo, mat)` + `new Skeleton(bones)` + `mesh.bind(skeleton)`.
(The three.js `SkinnedMesh` docs show this pattern with a cylinder: from memory, not
re-checked.) Gain: one smooth body that
bends at elbows and knees, against the current rigid parts. Cost: ~100-150 lines in the kit,
written once. Risk: low.

**IK for paws and hands.** For a 2-segment limb (upper arm, forearm), use closed-form 2-bone IK
(law of cosines plus a pole vector). It is exact and stateless: the same target gives the same
pose. Use `CCDIKSolver` (example `webgl_animation_skinning_ik`) only for longer chains (a tail, a
scarf end), with the rest-pose reset of 2.2. Fingers: 3 bones per finger, curl driven by one
`grip` value 0..1 per hand. This serves rule 11 (plausibility): a monkey or a mouse that weaves
shows each finger move.

**Procedural fur (shell texturing).** Draw the same mesh N times (16-32 shells), each pushed out
along the normal by `i/N * furLength`. A fragment shader discards pixels where a hash-based
strand density is below `i/N`. Add gravity and wind sag from `t`. Use `InstancedMesh` with
`gl_InstanceID` as the shell index, or `onBeforeCompile` / three-custom-shader-material on a
`MeshPhysicalMaterial` with sheen. References: piellardj/fur-threejs (shells and fins in WebGL),
Babylon.js fur demo source, NVIDIA "Fur shells and fins" paper. Gain: very high for animal stars.
Cost: ~120 lines in the kit. Risk: medium (fill rate: 32 shells x full-screen fur on SwiftShader
may be slow; estimate only). Known artifact: shells show as lines at the silhouette.

**Felt and wool.** Sheen + a canvas-made fibre noise as `bumpMap` and `roughnessMap`. Yarn is a
`TubeGeometry` along a `CatmullRomCurve3`, with a twisted stripe texture.

**Cloth and yarn (scarves, ribbons).** Two deterministic ways:
1. Analytic: drive the curve points with sums of sines of `t` plus a hang from gravity. Stateless.
2. Verlet, baked: run a fixed-step Verlet rope or cloth for all `frames` in `setup`, store the
   positions in a `Float32Array` (frames x points x 3), and read frame `f`. 60 s x 30 fps x 64
   points x 3 floats = 1.4 MB of memory. Same result every run, because the inputs are fixed.
   The three.js `physics_ammo_cloth` and `webgpu_compute_cloth` examples carry hidden state; do
   not use them as they are.

**SDF raymarched characters (Inigo Quilez style).** One fragment shader builds the character
from smooth-min unions of spheres and capsules, with soft shadows and AO from the distance field.
It fits the existing `glsl` tech. iq's Shadertoy pieces "Happy Jumping", "Selfie Girl" and "Snail"
are the quality bar. iq states that his shader code is copyrighted art: use the published
techniques (articles on iquilezles.org), not his code. Risk: high cost per pixel; SwiftShader at
1280 x 720 will be slow (estimate). Best for close-ups and one character.

**2.5D cut-out rigs.** Flat parts as planes with canvas-made textures, parented in a bone tree,
lit by three.js lights, with a slight z offset per layer. Gives cut-paper and felt styles real
shadows and DOF. In pure 2D, Pixi v8 `MeshPlane` can bend a part; canvas 2D can do the same with
the current kit.

## 4. Standout examples

URLs were seen in search results or in the three.js `examples/files.json` on 2026-12-11.

1. **three.js `webgl_loader_gltf_sheen`** - https://threejs.org/examples/#webgl_loader_gltf_sheen -
   sheen on a velvet chair; the material model for felt and fur.
2. **three.js `webgl_shadowmap_pcss`** - https://threejs.org/examples/#webgl_shadowmap_pcss -
   contact-hardening soft shadows by a patched shadow shader.
3. **three.js `webgl_shadow_contact`** - https://threejs.org/examples/#webgl_shadow_contact -
   blurred contact shadow that grounds a figure.
4. **three.js `webgl_postprocessing_dof2`** - https://threejs.org/examples/#webgl_postprocessing_dof2 -
   bokeh depth of field with shaped highlights; the storybook focus look.
5. **three.js `webgl_animation_skinning_ik`** - https://threejs.org/examples/#webgl_animation_skinning_ik -
   CCD IK on a skinned arm; reference for paw and hand reach.
6. **piellardj/fur-threejs** - https://piellardj.github.io/fur-threejs/readme - real-time shells
   and fins fur in three.js (created Nov 2024).
7. **Babylon.js fur demo** - https://www.babylonjs.com/Demos/Fur/source/ - shell fur source to
   port as a technique.
8. **Bruno Simon, folio-2025** - https://github.com/brunosimon/folio-2025 - TSL materials and
   stylised lighting; case study https://www.awwwards.com/brunos-portfolio-case-study.html .
   Not checked: which parts are WebGL-compatible.
9. **Codrops, "Creating 3D Characters in Three.js" (2021)** -
   https://tympanus.net/codrops/2021/10/04/creating-3d-characters-in-three-js/ - characters from
   primitives with a generated palette; close to the code-only rule.
10. **Inigo Quilez SDF characters** - https://iquilezles.org/ - "Happy Jumping", "Selfie Girl",
    "Snail": soft shadows, AO and squash from one distance field. Shadertoy IDs from memory, not
    verified (the site refused automated fetches): 3lsSzf (Happy Jumping), WsSBzh (Selfie Girl),
    ld3Gz2 (Snail). One copy of the Happy Jumping code cites Xds3zN instead.

Not researched: Lusion projects, pmndrs drei demos (AccumulativeShadows, MeshTransmissionMaterial).
Those are React-based; their techniques would need a port.

## 5. Recommendation for this project

Constraints: one offline file, pure function of `f`, 800-1,500 lines per story, checks in
headless Chromium with SwiftShader, ~30 fps on an RTX 3050 laptop.

| Rank | Addition | Inline cost (raw) | Quality gain | Risk |
| --- | --- | --- | --- | --- |
| 1 | **Material and light kit** in `kit/` for `3d`: sheen/clearcoat/bump presets for felt, clay, wood, fur base, snow; `VSMShadowMap` or `PCFShadowMap` + radius; contact shadow; fog; AgX or ACES tone mapping; seeded instanced snow | ~20-60 KB of three classes added to the 526 KB bundle (estimate) | High: D1 light, D2 texture, D3 depth | Low. SwiftShader fps unknown: test one scene first |
| 2 | **Code-built skinned rig + 2-bone IK + finger curl** in the kit, with optional shell fur (16-32 shells) | ~30 KB of kit code (estimate); 0 library bytes, or 13 KB with `CCDIKSolver` | High: acting bodies (D5, D6) and rule 11 hand work | Medium: weights and fur need tuning once; fur fill rate on SwiftShader |
| 3 | **Post chain**: `EffectComposer` + `GTAOPass` + `BokehPass` + `OutputPass`, bundled by esbuild | 95 KB raw unminified source (measured, 2.2); minified size not measured | Medium-high: soft AO and focus give the "short film" look | Medium: 3-4 extra full-screen passes; must be switchable off for the SwiftShader check (render half resolution or skip DOF); seed `Math.random` first (GTAO denoise noise) |

Use pmndrs `postprocessing` only if the three.js passes look weak: it costs 342 KB raw (65% of the
current bundle), needs `Math.random` replaced, and pins three `< 0.188`.

Steps for the kit author:

1. Add the classes of rank 1 to the esbuild entry; record the new bundle size.
2. Build one test scene (a felt animal on snow) at 1280 x 720 and time `render()` in SwiftShader
   and on the RTX 3050.
3. Add the rig and IK; test that `?t=12.5` gives the same pixels when opened twice (hash compare).
4. Add the post chain last, behind a kit flag. Repeat the timing and the hash test.

Unverified items: GSAP `seek` and Pixi `MeshPlane` (not run); the Shadertoy IDs; the HyperFrames
license; N8AO half-res mode; the `SkinnedMesh` docs example; every fps estimate; the WebGPU
`three.tsl.js` size; minified sizes of the three.js addons.

## 6. Sources (seen on 2026-12-11)

- three.js releases: https://www.github.com/mrdoob/three.js/releases ; WebGPURenderer manual:
  https://threejs.org/manual/en/webgpurenderer ; SwiftShader removal thread:
  https://discourse.threejs.org/t/swiftshader-is-going-away-what-to-do/76140 ; Chromium
  SwiftShader doc: https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md
- pmndrs postprocessing: https://github.com/pmndrs/postprocessing ; N8AO: https://github.com/N8python/n8ao
- GSAP free: https://webflow.com/blog/gsap-becomes-free ; license: https://gsap.com/community/standard-license/
- lottie-web: https://github.com/airbnb/lottie-web ; jLottie (15 KB gzip player): https://github.com/LottieFiles/jlottie
- Rive sizes: https://rive.app/docs/runtimes/runtime-sizes.md ; low-level API:
  https://rive.app/docs/runtimes/web/low-level-api-usage ; runtime repo: https://github.com/rive-app/rive-wasm
- Theatre.js: https://github.com/theatre-js/theatre ; sequences: https://theatrejs.com/docs/0.5/manual/sequences
- Spine runtimes license: https://eu.esotericsoftware.com/spine-runtimes-license
- Pixi v8: https://pixijs.com/blog/pixi-v8-launches
- Remotion license: https://remotion.dev/docs/license ; pricing: https://www.remotion.dev/docs/license/pricing
- HyperFrames: https://github.com/heygen-com/hyperframes ; https://www.heygen.com/research/html-to-video
- three.js example list: https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/files.json
- Package files and sizes: https://cdn.jsdelivr.net/npm/ (per package and version named above)
