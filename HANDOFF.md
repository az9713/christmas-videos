# Christmas & New Year Animations — HANDOFF

Resume file and build spec. Read all of it before you write a file.

## 0. Resume point (2026-12-11)

**A new session reads this section first.** This project has no `CLAUDE.md`; the standing rules are sections 2 to 9 of this file.

**PUBLISHED (2026-12-11).** The owner asked for the push. Public repo: https://github.com/az9713/christmas-videos. Live gallery: https://az9713.github.io/christmas-videos/. This replaces each "no remote" and "not pushed" statement below.

- The public history starts with one new commit. The older local history is in the local branch `private-history`. **Never push that branch**: its commits contain a private email address. Push only `main` (`git push origin main`); never use `--all` or `--mirror`. Commit hashes below are from the older history.
- The repo-local git identity is the GitHub no-reply address. Do not change it. Before each push, look for email addresses and local folder paths in the files and in the commit data.
- Pages serves the whole `main` branch. `node tools/build.mjs` writes `p/built.json`; the gallery shows only the stories in that list. The previous and next links of a page also use only built stories.
- The gallery has a second section with the 14 old pieces (`old/p/`).

**PAUSED: story 002 (2026-12-11, evening, Opus session). Read this block first. It replaces older statements below where they disagree.**

*State*

- The owner asked: "finish story 2". Then the owner paused the work. **Do not start again until the owner says so.**
- **Nothing of story 002 is built.** These files do not exist: `src/002-lonely-traffic-light.js`, `p/002-lonely-traffic-light.html`, `posters/002.jpg`, `audio/002.plan.json`, `audio/002.mp3`. No build, check or music run was made. No music credits were used.
- The session read the spec, the kit, the tools and brief 2, and made the design below. The design is calculated. No frame was drawn, so no number below is tested.
- Last commit before the pause: `b8c3f8b`. This block is the only change of the session.

*Facts found*

- Rule 11 check of brief 2 (by reading): PASS. The torch, paper squares, lamp, bottles, cups, buttons and paper chain each have a visible source, and people with fingers do the tasks. The brief needs no change before the build.
- The old file `src/002-how-a-snowflake-grows.js` does not collide. The build finds a source by `NNN-slug`.
- Music command: **`python tools/music.py 002`**, not `2` (the older note below was corrected). The script uses the argument as the file name; `2` looks for `audio/2.plan.json`.
- Keep `audio/002.plan.json` ASCII: the script reads it with the Windows default encoding.
- `tools/check.mjs` renders only frames at 15%, 50% and 85% plus the poster. It does not test caption frames or the brightness rule. Look at those yourself.

*Remaining steps*

1. Write `src/002-lonely-traffic-light.js` (2d, neon-line, citrus) from brief n=2. Build in 4 stages: 0–24 s, 24–33 s, 33–43 s, 43–60 s. Look at frozen frames after each stage.
2. Make the Playwright `?t=` preview script again (pattern: "Session-transient: preview script" below).
3. Run `node tools/build.mjs 2`, then `node tools/check.mjs 2`. Read `drawMsMax` in `check/report.json`.
4. Look at one frame for each shot and each caption, and at: 17.1 (poster: red lamp on, no lit window, no person); 19.6, 20.4, 22.6 (curtain gaps); 32.0 (lamp and window in time); 34, 36, 38, 40 (joins); 52.5 (knob meets hands); 54 (face on its side); 57.5 and 58.0 (hold pair).
5. Measure on sampled frames that 50% or more of the picture is below 20% brightness. The highest risk is 43–60 s (five green windows).
6. Fill the D table (section 7) for the story.
7. Write `audio/002.plan.json` in the form of `audio/001.plan.json`. Planned chunks: 7, 8, 9, 9, 10, 8, 9 s (total 60 s). Make one music run. Check the length, `volumedetect` and faster-whisper. If the track has speech, ask the owner before a second run. Planned: no sound effects (optional in rule 12).
8. Show key frames to the owner. Update this file. Ask before the commit.

*Design (calculated, not tested)*

- **One world in wide-shot pixels.** Feet line y 575, house base y 540. Light at x 735, pole 145, housing 84 × 185 (y 245–430), knob top about y 227. Window 90 × 110 (y 322–432). Child 84 tall, adults about 125.
- **Houses** (x range; window centre; door centre): H1 65–255; 196; 107. H2 255–445; 386; 297. H3 445–635; 576; 487. Gap with the back road 635–835. H4 835–1025; 894; 983. H5 1025–1215; 1084; 1173.
- **Camera** (screen = (world − centre) × zoom + (640, 360)):

| time (s) | shot | zoom | centre x, y |
| --- | --- | --- | --- |
| 0–3.5, 19–21.5, 41–45, 46.5–51, 57–60 | wide | 1 | 640, 360 |
| 3.5–7 | medium, light | 1.75 | 735, 402 |
| 7–15 | medium, pole bends | 1.7 | 735, about 402 |
| 15–19 | medium, slow push (has the poster) | 2.0 to 2.2 | 735, 375 |
| 21.5–24 | medium with window 3 | 1.9 | 690, about 385 |
| 24–28.5, 45–46.5 | window of the child | 3.3 | 640, 413 |
| 28.5–33 | close-up | 2.82 | 660, 348 |
| 33–37 / 37–41 | half street left / right | 1.6 | 464 / 900, 432 |
| 51–53, 55.5–57 | medium, bow | 1.6 | 670, 432 |
| 53–55.5 | close two-shot | 3.6 | 470, 500 |

- **Lamp events** (frame: lamps on; fade 6 frames): 0 red; 60 amber; 90 green; 210 red; 270 amber; 330 green; 390 all at 30%; 450 red; 480 off; 505 red; 525 off; 540 red; 550 off; 560 red; 570 off; 579 all; 624 off; wave 645 red, 655 amber, 665 green, 675 amber, 685 red, 695 off; answers 878 red, 908 amber, 938 green; from 960 red, then one change each 30 frames to 1290 green, which holds; 1665 all to 60% in 30 frames.
- **Window colour clock:** index = floor(t − 26) mod 3 (red, amber, green), held at green from 43 s. One function drives all sources, so windows and lamps change in the same frame from 32 s. Starts: H3 26 s, H2 34 s, H1 36 s, H4 38 s, H5 40 s.
- **Bow:** the pole is a circular arc of constant length, bent −1.54 rad; the housing stays rigid. The knob comes to about (444, 482). The child stands at about x 418–430, on its toes.
- **Drawing method:** a near-night fill behind each figure hides the lines behind it. A tube = 3 wide faint `lighter` strokes + a bright core; no `shadowBlur`. Sleeves and legs = one wide stroke, then a narrower dark stroke. Arms and legs use 2-bone IK. The face is one function for the light and the people; feelings are sets of numbers (lid, brow lift, brow tilt, mouth) blended by key times. Lamp streaks reflect on the icy road.
- **Paper chain:** 17 links, about 8.5 px each in the window and 13 px outside (a small cheat across a cut).

*Known risks*

- Each half of the chain is about 110 px with 13 px links. It reaches about the level of the **red** lamp, not the amber lamp that the brief asks for. Use longer links or tell the owner.
- The face on its side at 53–55.5 s can fail to read. The fallback (a neighbour lifts the child) changes the story, so the owner decides.
- House 1 and house 2 are far from the light: these neighbours need about 170 px/s to arrive by 51 s. Check that the walk does not look too fast.

**Newest update (2026-12-11, night, lead session "knitting basket"). This block replaces older statements below where they disagree.**

- **Story 001 is CLOSED.** Owner: "we are done with this story. let us move on to others." Do no more work on 001 unless the owner asks.
- **What changed in 001 (commit `1128201`):** the owner found the scarf wool "mysterious". Now a wicker knitting basket lies on its side on a new stone doorstep below the lit window, with 4 wool ends on its rim. All 4 strips come out of it on screen: rabbit pulls red with its teeth (6–9 s), raccoon lifts gold with both paws (13–15.5 s), both fetch green and cream (44.4–48 s). The fence dig and woodpile search are gone. Set changes: open fence gateway, bush 800 and bird house moved, basket scale 1.5. Owner confirmed the ending keeps 2 scarves (red+gold for the chicks, green+cream for the snowman). Brief 1 in `manifest.json` was rewritten by Fable to match. Check PASS, repeat 0 B (verified 2026-12-11).
- **Known 001 leftovers (owner accepted the story as is):** rabbit bottom at y 599 at 2.93 s; red and gold ends thin in the 0–3 s wide (basket 148 px); fence cap covers the rabbit at 46 s; raccoon point at 44.05 s reads as pointing at the snowman; snowman hides the raccoon at about 45.1 s; feet at y 600–635 at 3 s and 41–44.4 s; older defect list items (tint, bead fingers, brows) not re-checked. `outlines-001-010.md` entry 001 is stale.
- **Process note for new stories:** put every prop the plot needs on screen in the brief before the build. Story 001 needed 3 rebuild rounds (about 1 hour of Opus each) because the brief said strips were "blown out by the wind" with no on-screen source.
- **Git (verified 2026-12-11):** branch `main`, no remote, HEAD = the HANDOFF commit after `1128201`. Working tree clean.
- **Story 002 brief FIXED (2026-12-11, Fable, commit `c35be4c`).** Only the `brief` field of n=2 changed (833 → 14,111 characters); other 99 entries same; JSON valid. Changes: each neighbour has a hand-worked colour source (house 2 lamp shade with 3 panels, house 1 fairy lights with 3 push buttons, house 4 three bottles + hand lamp, house 5 three cups over a lamp); the child uses a torch and 3 taped paper squares; the paper chain hangs in the child's window from 24 s and she carries it out; the light bows its pole 80–90° in the picture plane so its top knob reaches her hands; curtains open at 19.5/20.3/22.5 s ("the street watched"); colour per second fixed from 32 s to green at 43 s; rule 4 blink limits; red = spark, amber = a, green = c, full strength only for light sources; face in top quarter of the housing, lamps below; close-up 28.5–33 s; poster 17.1 s. Risks Fable named (not seen in a frame): the face on its side at 53–55.5 s may not read (fallback: a neighbour lifts the child, a story change for the owner); bow geometry and half-street shot sizes are calculated, the builder may change layout numbers by 15%. `outlines-001-010.md` 002 still agrees. Next: Opus builds `src/002-lonely-traffic-light.js` from this brief; then `audio/002.plan.json` (beats from the brief; optional special sound effects mixed into the track, rule 12) and one music run.
- **Next task: story 002.** Read its brief (n=2) in `manifest.json` and section 13. Check the brief against rule 11 and the note above (every object has a visible source) before the build. Fable fixes the brief, Opus builds, lead checks frames, owner reviews. It also needs `audio/002.plan.json` and a music run (`python tools/music.py 002`). The dialog question is answered: captions and music only (rule 12, section 5).
- **Session-transient: preview script.** A 23-line Playwright script made 1280 × 720 `?t=` PNGs with captions: `node preview.mjs <outPrefix> <post 0|1> t1 t2 ...`. It launches installed Chrome (`channel: 'chrome'`; the Playwright Chromium is not installed), opens `p/NNN-slug.html?t=T` from the project root, waits for the frame, and screenshots to `check/preview/<outPrefix>-tNN.png` (decimal point written as `p`). Rebuild it from this pattern if needed. To play a page in the browser pane, serve the folder over HTTP (`python -m http.server 8765 --bind 127.0.0.1`); a `file://` page does not run there.

- **Owner liked story 001 v3d** ("the snowman is much better now"). The owner then asked for music, player controls, smaller captions and a sharper picture. All of that is DONE and committed (see Git below).
- **Sound is now allowed** (owner request 2026-12-11; this replaces "No voice and no sound yet" in "Decisions by the owner"). The music tool needs an ElevenLabs API key in `.env` (key name `elevenlabs_API_KEY`). `.env` is now in `.gitignore`; it was never committed. Never print its values.
- **Music pipeline:** `audio/NNN.plan.json` (ElevenLabs `music_v2` composition plan, one chunk per story beat) → `python tools/music.py NNN` → `audio/NNN.mp3`. One run costs credits for one track. **Trap:** in `music_v2` the chunk `text` field is sung or spoken as lyrics. Put only `[Section]\n[Instrumental]` there; put every mood and instrument word in `positive_styles`; put `vocals, singing, spoken word, narration` in `negative_styles`. The first 001 track spoke the mood text aloud; the current `audio/001.mp3` (60.02 s) has no speech (checked with faster-whisper `small`: no speech found).
- **Verify music by listening tools, not by "it plays":** transcribe the mp3 with faster-whisper and measure it with `ffmpeg -af volumedetect`.
- **Player (`kit/player.js`) — new, shared by all stories:** loads `../audio/NNN.mp3` (no file = silent), keeps it on the frame clock (resync on loop or drift > 0.2 s). Chrome blocks sound until the first click; the 🔇 icon shows that state. Control bar: play/pause, seek bar, time, CC (captions on/off), "Aa" caption size slider 12–36 px (default 18), sound on/off, volume, full screen. Keys: Space, M, F, C, ←/→ (5 s). Caption on/off and size are kept in `localStorage`. Captions move up while the bar shows. Frozen `?t=` mode has no bar and no sound.
- **Sharper 3d:** 3d pages now draw at `devicePixelRatio`, cap 1.5 (was 1). Story 001 depth of field halved (`src/001-snowman-scarf.js:43`). Frame times on the owner's PC: section 12, "Resolution".
- **Git (verified 2026-12-11):** branch `main`, no remote. All of this work is committed in `346edcb` (owner said "yes, commit them"), including `audio/001.mp3` (1.44 MB). `.env` is ignored. FIRST ACTION of the next session: `git status` and `git log -3`.
- **ANSWERED 2026-12-11:** dialog. The owner chose captions and music only, as in story 001, for all later stories. It is now rule 12 in section 5. No narrator, no voices. Later the owner added: "there could be special sound effects" (optional effects at key moments; rule 12). The player plays only `audio/NNN.mp3` now, so effects must be mixed into that track or the player must get an effects feature (not built).
- **Next task:** get the dialog answer, then continue the 001 defect list below (tint, fingers, framing at 36 s and others) or start stories 2–10 as the owner chooses. New stories need an `audio/NNN.plan.json` and a music run.
- Session-transient (gone after clear, rebuild if needed): scratch scripts for a Playwright control test, a frame-time test (`window.__show(f)` + `gl.readPixels` per frame, 180 frames, viewport 1536 × 864 at scale 1.25), and a Core Audio session lister.

**Latest update (2026-12-11, lead). This block replaces older statements below where they disagree.**

- **Owner review of story 001 (2026-12-11, late).** The owner likes the story: the bunny and the bird help the snowman, and the twist shows that the chicks need the help. Two changes before the next stories:
  1. **Plausibility.** The bird and the rabbit cannot weave two strips into a scarf, and the piece does not show how they did it. New rule 11 in section 5. For 001: the owner's monkey was only an example ("you can rewrite the story"). The Creative role (Fable) may rewrite brief 1: the cast, the setting and the task. Keep what the owner likes: the helpers try to help the snowman, and the twist shows that the baby birds are the ones who need the help. The helpers and the task must fit the snowy setting and rule 11. Each step of the hard task is shown on screen. This changes brief 1 in `manifest.json`. All 100 briefs need a check against rule 11.
  2. **Even richer visuals.** The owner wants more elaborate pictures than the current 001. Use three.js (`3d`) and study the owner's repos `az9713/fable-5.2-3d-animations` and `az9713/animate-libs`. A web survey of rich-animation stacks is in `research/web-animation-stacks.md` (written by a research agent; read it before the 3d kit is designed).
  Next step: the 3d kit (Opus), then Fable rewrites brief 1, then 001 is built again as a 3d piece, then the owner reviews it before more stories are built.
- **State at the session close (2026-12-11, late).**
  - DONE: brief 1 rewritten by Fable (`ff7b110`): snowman, **raccoon** (ties the knots with its fingers), rabbit (digs, carries, holds), 3 chicks; style **clay**, tech `3d`, palette holly. The owner approved clay and the build ("keep clay, go ahead with the build").
  - DONE: web survey `research/web-animation-stacks.md`. Use: WebGL three.js r186.1 (no WebGPU: headless check has none); materials/lights from core; code rigs with 2-bone IK and finger curl; optional GTAO + bokeh post with an off switch; patch `Math.random` to the seeded rng before any addon builds; reset bones to the rest pose each frame; bake cloth in `setup`.
  - UPDATE: the 3d kit is DONE and committed (`e5e756a`, `890d859`): `kit/k3d.js`, three.js 0.187.0 in `kit/three.js` (732 KB), post passes in `kit/three-post.js` (48 KB, off on SwiftShader). Test piece 000: check passes, repeat test 0 bytes. SwiftShader 620 ms/frame (post off), RTX 3050 8.5 ms (post off) / 15.6 ms (post on). Lead's view of `check/preview/000-post-5p3.png`: the kit works, but the test scene is plain (tube limbs, cone trees, flat snow); 001 must reach the soft-clay reference level, not the test level. The paragraph below is the older state.
  - UPDATE 2: story 001 is BUILT in 3d clay (`9cb7d61`, `79fd8bd`): 1,214 lines, page 924 KB, check PASS (repeat 0 B), RTX 3050 12–16 ms/frame with post. Frames: `check/preview/001-3d-tNN.png` (12 frames, gitignored). Waiting for the owner's review. Lead's defects list for the next pass: (1) a yellow-green tint on every frame; the raccoon looks olive, not grey (check light colours, tone mapping, palette mixes); (2) fingers are chains of balls and look like beads (fix `k.hand` in `kit/k3d.js`: tapered, jointed clay fingers); (3) t=36: the nest reveal is framed so the snowman's eyes are under the caption panel (rule 8); (4) t=25: the raccoon's brows look like white bars, and the knot step "under and through" is hard to read; (5) medium knot shots 20–23 s and 47.5–51 s hide the raccoon's face; (6) the neck wrap 53–55 s reads weakly; (7) lower bodies under the caption panel at 30, 32, 55 s. Builder's report is the source of 4–7.
  - (older) IN PROGRESS when the session closed: an Opus agent was building the 3d kit. Its files were uncommitted: `kit/k3d.js`, `kit/three.js`, `kit/three-post.js`, `tools/vendor-three.mjs`, `src/000-3d-test.js` + `.json`, `p/000-3d-test.html`, `posters/000.jpg`, and edits to `kit/player.js`, `tools/build.mjs`, `tools/check.mjs`. Its brief: build support for tech `3d`, the kit, a test piece `000-3d-test` (clay character, fingers curl, IK reach, soft shadows, snow), check passes with 0 px determinism difference, PNGs in `check/preview/000-*.png`, ms/frame in SwiftShader with post on/off, update sections 4 and 12, then commit.
  - FIRST ACTION of the next session: `git status` and `git log`. If the kit is committed, look at `check/preview/000-*.png` and run `node tools/check.mjs 0` (or as the kit notes say). If the kit files are still uncommitted, finish and verify the kit (Opus), then commit.
  - THEN: build story 001 in 3d from brief 1 with the kit (Opus builder, 1 story; detail standard D1-D8; rule 11; captions from the manifest). Delete or replace the old 2d `src/001-snowman-scarf.js`. Send the owner frames from the knot close-up (20-31 s), the twist (31-43 s) and the end hold.
  - Open: section 8 plan table is stale for story 1 (clay is now 4 stories, cut-paper 2; stories 1 and 7 are both clay; `tech` data rule has no `3d`). Owner: "fix the plan table later". `outlines-001-010.md` entry 001 is stale. Caption spec (player vs section 4) still differs. Fable's drafts for rule 7 limits and the section 13 D table are not applied.

- The owner approved the 10 outlines and the 36-style scheme ("Approved, build test pieces for the new styles").
- The owner looked at the old contact sheet and said: "it seems to me the graphics are too simple." They chose **option A: a higher detail bar, still code-only.** Option B (AI-generated images or video) was refused.
- Git is a repository (branch `main`, local commits, no remote). The redesign is committed.
- Done: the old `src/001-snowman-scarf.js`, all of `p/` and all of `posters/` moved to `old/` (before-first-build step 1).
- Done: the player draws captions (Opus, 2026-12-11). See section 12, "Captions". It does NOT follow the spec of section 4: it shows each caption until the next one (not 4.5 s), fades over 0.3 s (not 0.4 s), panel `rgba(12,14,24,0.62)` (not `night` at 85%), bottom edge 48 px above the stage edge. The title overlay `#ov` still covers the caption band for 3 s after a mouse move. The lead must choose one spec, then make the code or section 4 agree. The check does not show captions on posters or sheets; open a page with `?t=` to see them.
- Rule 9 in section 5 is CONFIRMED by the owner (2026-12-10, "ok"): a character may fear a thing that is not a danger (stories 3, 7, 66, 70). Stories 3 and 7 are unblocked.

- Owner, later on 2026-12-11, on the detail level: "use three.js or refer to animate-libs and the fable5-3d repo i pointed to your earlier." So three.js is now allowed (it reverses the old "no three.js" choice; the build must inline the library). Read the skill `animate-libs` (public repo `az9713/animate-libs`: `craft.md`, `styles/`, `libs/` has a vendored three.js) before the detail standard. Also study the owner's repo https://github.com/az9713/fable-5.2-3d-animations (clone it with `gh repo clone az9713/fable-5.2-3d-animations` into a scratch folder; read its HANDOFF/README and the three.js scene code) as the quality reference.

**Next task**

1. DONE 2026-12-11 (written by Opus 5.5 in the Creative role, on the owner's "yes, start step 1"): section 7 now has the merged "Detail standard": D1–D8 with the D table and a "Detail" paragraph in all 36 style entries (written by a Fable subagent), plus the phone check, the fixed-grid rule and "Technique: 3d" (from the lead's first version, commit 1f5417c). The two versions collided on 2026-12-11; the owner chose this merge; section 5 rule 7 says 800–1,500 lines; lines about "no three.js" removed. Not done: the `3d` kit and its contract in sections 4 and 12 (Opus, before the first `3d` piece); the manifest has no `3d` entries yet. Original task: write a **detail standard** into section 7 (applies to every style) and raise the per-style rules to it: light and shadow on shapes, texture, 4–6 depth layers, full backgrounds, expressive faces and poses (a character must act), secondary motion (breath, blinks, cloth, falling snow). Raise the source size limit in section 5 to about 800–1,500 lines. Remove rules that force simplicity (example: cut-paper "faces are two dots and a small curve").
2. Opus: build story 001 at the new detail level as the 2d story reference. Lead takes key-frame screenshots with `?t=` (captions visible) and shows them to the owner. Wait for the owner's go on the detail level.
3. Then Sonnet test pieces for the new styles in stories 1–10: 005 lightboard, 007 clay, 008 isometric, 009 icing-cookie, 010 one-line. Then the rest of 1–10.

**New direction from the owner (2026-12-11)**

The owner's words: "these are not the types of animations that i have in mind. These animations have no stories, no plots. i want stories."

And: "no recurring cast. each animation can have a new cast. i am not looking for a series here. ideally i want 100 heartwarming christmas animated stories with plots, twists and surprises, rendered in different artistic styles."

**Current state**

- The redesign is written. `manifest.json` has 100 story briefs. Sections 1, 4, 5, 7, 8 and 10 of this file are new. `outlines-001-010.md` shows stories 1 to 10 to the owner.
- **Waiting for the owner's go on the first 10 outlines.** Build no story until they say so. Ask them first.
- No story of the new set is built.
- The player cannot draw captions yet (section 4, "Captions"). No story can be complete before that work.
- The old plan is void: 300 pieces in 6 waves, the 10 x 5 grid, loops and stories in ratio 4:1, "the first 50".
- 14 old pieces exist in `src/`, `p/` and `posters/` (list in section 10). They are out of the new set. New stories use their numbers again.
- Git: the Creative role ran no git command on 2026-12-11. Last record (2026-12-10): branch `main`, local commits only, no remote, nothing pushed. The session data of the Creative role said that the folder is not a git repository. These two statements do not agree. The lead must examine the git state before the next commit. The public GitHub repo `christmas-animations` does not exist yet. Pages is not enabled.

**Before the first build (lead)**

1. Move these old files to an archive folder (or delete them):
   - `src/001-snowman-scarf.js`. `tools/build.mjs` with no arguments builds each manifest entry that has a file `src/NNN-slug.js`. This file has the name of new story 1. The build would put the old 36-second piece below the new 60-second brief. It is the only old source with this collision.
   - All 14 files in `posters/`. A poster has a number only. An old poster shows on the card of a new story until the check writes a new one.
   - All 14 pages in `p/`. 13 of them have slugs that the manifest does not have; no card links to them. `p/001-snowman-scarf.html` is the old piece below the name of the new story.
   - Keep the other 13 files in `src/`. The build does not use them, because no manifest entry has their slugs. `src/008-snowball-juggle.js` and `src/040-bokeh-tree.js` stay as the references of sections 12 and 13.
2. Player role (Opus): add caption drawing and move the title overlay (section 4, "Captions"). Then make the check look at caption frames (section 9).
3. `README.md` describes the old grid. Write it again for the story set.
4. Gallery (`index.html`), examined read-only on 2026-12-11: the style chips come from the manifest (`[...new Set(items.map(m => m.style))]`), so 36 style chips show with no code change. Examine the wrap of 36 chips at 375 px. The kind chips are a fixed list (`all, loop, story`); `loop` is empty now. The subject chips are the same five values.
5. Reference pieces: `src/008-snowball-juggle.js` and `src/040-bokeh-tree.js` are loops. They show the form of a source file. They do not show a story. Opus builds story 1 as the 2d story reference after the owner's go.

**Next task (only after the owner's go)**

1. Do the five steps above.
2. Build stories 1 to 10 (ten different styles). Brief for the agents: section 13.
3. Run `node tools/build.mjs` and `node tools/check.mjs` for these numbers. The lead looks at each contact sheet and plays each story one time from start to end.
4. Show the 10 stories to the owner. Get their go for stories 11 to 100.
5. Haiku: screenshot QA and near-duplicate check. Open the gallery through a local web server at 375 px and 1600 px wide.
6. Create the public repo, push `main`, enable Pages from the whole branch, verify the live URL by HTTP status and a screenshot, give the owner the link.

**Decisions by the owner**

2026-12-11:

- 100 standalone stories. Each story has a new cast. No series, no character in two stories.
- Each story has a plot, a twist and a surprise, and a heartwarming end.
- Different art styles across the set.
- Length about 45 to 90 seconds for each story.
- Short on-screen captions that a young child can follow. No voice and no sound yet. (Replaced later on 2026-12-11: music is allowed; dialog form is open. See the newest update.)

2026-12-10, still in force:

- Public repo, Pages from the whole `main` branch. HTML first, no MP4.
- No religious imagery (their later message replaced an earlier dialog answer that permitted it).
- Role split: Fable = style bible and briefs; Opus = player and checks; Sonnet = pieces in batches; Haiku = QA, duplicates, gallery.
- Do not push a partial gallery without their word. They asked for the gallery link "when the first 50 are live"; that number is from the old plan. Ask them when they want the link.

**Left out by the lead, not by the owner:** none now. three.js was left out here until the owner asked for it on 2026-12-11 (section 7, "Technique: 3d"). Sound is left out by the owner's word "no sound yet".

**Notes from the Creative role (2026-12-11)**

- `manifest.json` is the only source of the 100 briefs. A session script made it and examined it; that script is not in the repo. Edit the manifest by hand. Section 8 lists each rule that the script examined, so a new check can be written from that list.
- Story 1 keeps the subject and the slug of old piece 001 (`snowman-scarf`). Its brief is new: a twist, a surprise, 60 seconds. The old source file does not fit the new brief; its snowman and bird shapes can be used again.
- `subject` has five values only (snow, santa, animals, lights, newyear). It is a coarse gallery filter. A story that happens in a kitchen or a toy room has the nearest value. Do not read the subject as a design instruction.
- A `cast` list has 1 to 4 entries. The script counted entries, not figures. An entry can be a group of the same figure ("five gingerbread people", "old digits 1 to 5"): draw it as copies of one figure. An entry can be a background group ("neighbours", "the family", "villagers", "townspeople"): draw it as 3 to 6 figures to the D6 rule in section 7: no copies (each has its own height, clothes colour and one item of its own), each has eyes and a mouth, breathes and blinks, and the group reacts together, 2 to 6 frames apart (changed 2026-12-11 to match D6). Stories with a background group: 2, 14, 23, 27, 33, 34, 37, 38, 43, 44, 62, 76.
- The script did not compare premises. The Creative role compared them by reading. Pairs with a related motif, which a reviewer must look at side by side when both are built: 1 and 64 (a snowman and a chick); 90 and 94 (parts that look wrong are right together); 53 and 87 (a wooden toy and its big moment); 5 and 53 (a wait for midnight).
- Rule 3 of section 5 says "No fear". Stories 3, 7, 66 and 70 have a character that is afraid of a thing that is not a danger (the dark, a high place, a scarecrow). Rule 9 of section 5 is the reading of the Creative role for these stories. The owner confirmed it on 2026-12-10. Stories 3 and 7 are in `outlines-001-010.md`, so the owner sees them before a build.
- Known from 2026-12-10 and still true: the pages were tested only with headless software GL. It is unknown whether they run well on a phone or a real GPU.
- Each `silver` brief names its one red thing in the last sentences.
- A brief can name a colour that the palette does not have. Then use the nearest palette hue (section 5, rule 6).
- Unknown: no story was drawn or timed in a browser. A beat can be too full or too empty for its seconds. The first 10 stories are the test of that.

**Session-transient**

- `check/` is ignored by git. Make it again with `node tools/check.mjs` (sheets, `report.json`).
- `check/preview/008` and `check/preview/040` are copies of two old pages. They are not part of the site.

## 1. Goal

100 short code-only animated stories for Christmas and New Year 2027, for children of every
background or none. Each story is one self-contained HTML page. A gallery page (`index.html`)
shows a poster card for each story. The site is served by GitHub Pages from the whole `main`
branch of the public repo `christmas-animations`.

Each story:

- stands alone. It has its own cast and its own world. No character appears in two stories.
- has a **plot**: a setup, a problem, and two or three attempts.
- has a **twist**: an event that changes what the viewer thought was happening.
- has a **surprise**: a small happy reveal near the end, after the twist.
- ends warm. Each character ends safe and happy.
- has one of 36 art styles (section 7) and one of 10 palettes (section 6).
- is 54, 60 or 66 seconds long (the owner's range is 45 to 90). The 100 stories are 99.7 minutes together.
- shows 7 short captions (the permitted range is 4 to 8). The player draws them.

Not in this set: sound, voice, MP4 export, any external library (except the inlined three.js of section 7, "Technique: 3d"), font or image.
The 14 old pieces of 2026-12-10 are not in this set.

## 2. Who does what

| Role | Model | Work |
| --- | --- | --- |
| Creative | Fable 5.2 | This file (style bible, palettes, rules, contract) and `manifest.json` (the briefs). Final look review. |
| Player and checks | Opus | `kit/player.js` (with caption drawing, section 4), `tools/build.mjs`, `tools/check.mjs`, the reference pieces. |
| Pieces | Sonnet | `src/NNN-slug.js`, in batches of stories. In the story set, a batch has different styles. |
| QA and gallery | Haiku | `index.html`, screenshot QA of the contact sheets, near-duplicate check. |

Ownership rules for every agent:

- Write only the files your task names. Never edit `manifest.json`, `HANDOFF.md`, or a file of another role.
- Run no `git` command. The lead session commits.
- Stop only a process that you started, by its PID. Never stop a process by name.
- Keep the user's email address and local folder paths out of every file. The whole branch is public.
- Report what you finished and what you did not finish, with the reason.

## 3. Files

```
HANDOFF.md            this file
manifest.json         one entry per story: n, slug, title, caption, subject, style, palette, kind, tech, dur,
                      cast, plot, twist, surprise, captions, brief
outlines-001-010.md   stories 1 to 10 in short form, for the owner's go
kit/player.js         shared player source (inlined into every page by the build)
kit/k3d.js            3d kit (inlined only into tech "3d" pages)
kit/three.js          three.js 0.187.0 core bundle; kit/three-post.js: the post addons (tools/vendor-three.mjs makes both)
src/000-3d-test.js    test piece of the 3d kit; its entry is src/000-3d-test.json (not in the manifest)
src/NNN-slug.js       piece source, one file per piece
p/NNN-slug.html       built page, self-contained (player + piece + manifest entry inlined). Committed.
posters/NNN.jpg       640x360 poster, written by the check
check/                contact sheets and report.json, written by the check
tools/build.mjs       node tools/build.mjs [n ...]   -> p/*.html
tools/check.mjs       node tools/check.mjs [n ...]   -> posters, contact sheets, report.json, exit code
index.html            the gallery
README.md
.nojekyll
```

Manifest fields that are easy to confuse:

- `caption` (one string) is the teaser line on the gallery card and in the title overlay. It does not tell the twist.
- `captions` (a list of `{ "t": seconds, "text": "..." }`) is the on-screen text of the story. The player draws it (section 4).
- `plot`, `twist`, `surprise` are one-line summaries for the owner and the reviewers. The `brief` is the design: timed beats, then a 3-second hold.
- `cast` is the list of characters of this story. `subject` is a coarse gallery filter with five values.

## 4. Piece contract

A piece is a pure function of the frame number. This is the tightest rule in the project:
the `?t=` freeze, the posters, the checks and the seamless loops all depend on it.

- Stage: logical 1280 x 720 (16:9), 30 frames per second. `frames = dur * 30`.
- The player calls the piece with a frame index `f` (integer, `0 .. frames-1`) and `t = f / 30` seconds.
- The piece draws the complete frame from `f` alone. No state carried from the frame before. No `Date`, no `Math.random()` — use the seeded `k.rng`.
- `p/NNN-slug.html?t=12.5` draws frame `round(12.5 * 30)`, stops, and sets `window.__ready = true`.
- With no `?t=`, the page plays at 30 fps and loops. Frame after `frames-1` is frame `0`.

Source form (classic script, no imports, no network):

```js
// src/008-snowball-juggle.js
piece({
  poster: 4.2,                       // optional: poster time in seconds
  setup(k) { return state; },        // optional: runs once; precompute here
  draw(k, f, t, state) { /* canvas 2D: draw the complete frame */ }
});

// GLSL piece (tech "glsl")
piece({
  poster: 6,
  frag: `/* fragment shader body; uniforms below */`
});
```

Kit `k` for canvas 2D pieces (Opus may add helpers; it lists them at the end of this file):

- `k.ctx` (CanvasRenderingContext2D, already scaled to 1280 x 720), `k.W`, `k.H`, `k.dur`, `k.frames`
- `k.pal` — `{ night, paper, a, b, c, spark }` hex strings from the palette table; `k.mix(hexA, hexB, x)`, `k.alpha(hex, a)`
- `k.rng(seed)` → function returning 0..1; `k.hash(i)` → 0..1; `k.noise(x, y)` → 0..1 smooth
- `k.ease.{in,out,inOut,back,bounce,elastic}`, `k.clamp`, `k.lerp`, `k.map`, `k.smooth`, `k.TAU`
- `k.layer(w, h)` → offscreen canvas context (pixel style, textures built in `setup`)

GLSL uniforms: `u_time` (seconds), `u_phase` (`t/dur`, 0..1), `u_res` (pixels), `u_pal[6]` (vec3, order night, paper, a, b, c, spark).

### 3d pieces (tech `3d`, three.js)

Added by Opus on 2026-12-11. The source form is the same: `piece({ poster, setup(k), draw(k, f, t, state) })`.

- `setup` builds the scene: geometry, materials, canvas textures, lights. It returns the state. It runs once.
- `draw` sets the pose of the frame: camera, objects, bones, material values. It does not render. The kit renders after `draw`.
- Before each `draw`, the kit puts every object back to its transform at the end of `setup` (position, rotation, scale, visible). So a pose never carries over from the frame before. Set each pose that changes in each frame.
- Material values (colour, opacity, emissive, light intensity) are not put back. If `draw` changes one, it must set it in every frame.
- World matrices are from the frame before until you update them. Before you read `matrixWorld` or call `getWorldPosition`, call `obj.updateWorldMatrix(true, false)`. `k.ik2` does this for its own chain.
- No `Math.random`, no `Date`, no animation mixer, no clock. The kit replaces `Math.random` with a seeded generator before three.js loads (three.js and the GTAO pass call it). Use `k.rng(seed)` in the piece.
- No temporal effect: no TAA, no accumulation, no physics that runs live. A cloth or a rope is computed for all frames in `setup` and read by `f`.
- Colours come from the palette (`k.color('a')`, `k.mix(...)`). Light colours and fog are palette mixes too. Tone mapping is `NeutralToneMapping`: of the three.js tone mappers it moves the palette hues least (section 12).
- The player draws the captions over the 3d canvas. Nothing important below y = 590, as for the other techniques.
- The page renders at 1 pixel per CSS pixel (no device-pixel-ratio scaling) for speed.
- The post chain (`k.post`) is on in a normal browser and off on a software renderer (SwiftShader). `?post=0` and `?post=1` force it. So the posters and the contact sheets of the check show the picture without post.

### Loops (`kind: "loop"`)

The story set has no loop. This part stays for the old pieces and for small loop motions in a hold.

Frame `frames` must equal frame `0`. Ways to do this:

- Drive everything from `ph = t / dur` with whole-number cycle counts: `sin(TAU * ph * 3)`.
- Wrap particle lifetimes: `life = fract(ph * n + hash(i))`.
- Scroll by a whole number of pattern periods over the loop.
- Or make the action return to its start pose (a wipe, a rewind, a re-entry).

### Stories (`kind: "story"`)

All 100 pieces of the set are stories. The brief gives beats with times ("7-15 s: ..."). Draw each
beat in its time window. The last 3 seconds hold the final image with only small ambient motion.
The page loops after the hold; no seam match is needed.

- Compute the beat from `t`: for each beat, a local progress `u = clamp((t - start) / (end - start))`. Drive each pose from `u` with an ease. This keeps the piece a pure function of the frame.
- A thing that a beat changed stays changed in all later beats. Compute it from `t >= time`, not from a stored flag.
- Scene changes are part of a beat. Use the transition of the style (section 7).
- The twist and the surprise must be visible without the captions: a child who cannot read must see what changed.
- Choose `poster` at a moment before the twist that shows the main character and the problem. The poster must not show the surprise.

### Captions (work for the Player role; not built on 2026-12-11)

The player draws the captions. A piece draws no words. Specification for `kit/player.js`:

- **Source.** `window.__M.captions`: a list of `{ t, text }`. The build already copies the full manifest entry into the page; `tools/build.mjs` needs no change.
- **Layer.** A second canvas above the piece canvas, transparent, 2D, with the same 1280 x 720 logical size and the same scaling. It works the same for `2d` and `glsl` pieces. The piece canvas is not touched.
- **Pure function of the frame.** The caption layer is drawn from `f` only, also under `?t=` and in `window.__show(f)`. A frozen frame shows the caption of that time.
- **Time.** A caption is visible from `t` to `t + 4.5` s. Fade in during the first 0.4 s and fade out during the last 0.4 s (alpha only, no movement). The data rule (captions 5 s or more apart) makes sure that two captions do not overlap.
- **Band.** One rounded rectangle at the bottom centre: vertical centre y = 645, height 84, corner radius 22, width = text width + 2 x 36 padding, maximum 1160. Fill: `night` of the palette at 85% alpha. A band, not a full-width bar: less of the picture is covered.
- **Text.** One line, centred in the band. Colour: `paper` of the palette. Font: bold 44 px, stack `system-ui, "Segoe UI", Arial, sans-serif`. If a text is wider than 1088 px, make the font smaller until it fits; the minimum is 34 px. The data rule (at most 44 characters) keeps this case rare.
  - **Changed 2026-12-11 (owner: "make the letter much smaller").** `kit/player.js` now draws captions at weight 600, default 18 px; the viewer sets 12–36 px with the "Aa" slider. Padding and corner radius scale with the size. The CC button and the C key turn captions off and on. Both choices are kept in `localStorage` (`capsOn`, `capSize`). The numbers above are the old design.
- **Legibility.** Computed contrast of `paper` text on the band, with a pure white picture behind the band (the worst case): 8.2:1 for `frost` (the lowest), 11.5:1 for `silver` (the highest). At 80% alpha `frost` gives 7.0:1, so do not go below 85%. Do not use a text shadow or an outline.
- **Title overlay.** The overlay `#ov` (title, teaser, links) is at the bottom now, where the band is. Move it to the top edge, or show it only when the story is paused or at `t` < 1 s. Captions start at `t` = 1 s or later.
- **Posters and sheets.** `posters/NNN.jpg` shows no caption: the gallery card has the title and the teaser. The contact sheet shows captions, so that the reviewer sees picture and text together. Give the page a switch for this (for example `?cap=0`).
- **Check.** For a story, add the caption times to the frames that the check renders: one frame at `t + 2` for each caption. A reviewer then sees each caption with its picture on the sheet.
- **Not included.** No voice, no sound, no word-by-word highlight, no second language.

Rules for the piece author:

- Keep the action above y = 590. Below that line, draw only ground, floor or sky.
- A caption carries what the picture cannot show: a name for the problem, a thought, a time jump. Do not animate "to the caption"; animate the beat.

## 5. Content rules

1. **Secular only.** No nativity, angel, halo, cross, church, place of worship, religious candle holder, or sacred text. A tree topper is a bobble, a bulb or a snowflake, not a star of a specific tradition. Stained-glass pieces show house windows and lanterns: rectangular or round frames, no pointed-arch frames.
2. **Generic characters only.** Santa is known by shape: hat with bobble, beard, round body, boots, sack. His suit takes the palette colour. No red-nosed reindeer. No named character from a book, film, song or brand. No logos.
3. **Kind to children.** No fear, no injury, no weapons, no mocking. Animals are never hurt or hunted. Every character ends safe.
4. **Flash limit.** No more than 3 brightness changes per second over more than a quarter of the screen. Twinkles are small and soft. Fireworks bloom and fade; they do not strobe.
5. **Text.** Captions are permitted. They come from `captions` in the manifest, and only the player draws them (section 4). A piece draws no words in any language. A piece can draw digits and these symbols: `?`, `!`, `Z`, music notes, hearts, ticks, X marks, arrows. Use the system font stack `system-ui, "Segoe UI", Arial, sans-serif` for digits and symbols, or draw them as shapes when the style needs it.
6. **Palette.** Use the six colours of the assigned palette, their tints, shades and mixes, plus pure white and black in small amounts. No other hue. If a brief names a colour that the palette does not have, use the nearest palette hue. Skin tones are mixes of palette colours and `paper`; vary them between the people of a story.
7. **Performance.** 30 fps on a normal laptop. Precompute in `setup`. A story source is about 800 to 1,500 lines (raised on 2026-12-11 for the detail standard of section 7).
8. **Framing.** Keep the subject inside the middle 90% of the stage. Keep the action above y = 590: the caption band covers y = 600 to 690. The poster frame must show the main character and the idea clearly.
9. **Story.** (This rule is the reading of rule 3 by the Creative role for stories; the owner confirmed it on 2026-12-10.) Follow the beats and their times. A problem in a story is small and safe: a thing is lost, a thing does not work, somebody is alone or shy. Show a sad or afraid character by pose (head down, small steps), not by a frightening picture. Each sad moment is short and the next beat answers it.
10. **Cast.** Draw only the cast of the brief, plus background figures that the brief names. Do not use a character design from another story.
11. **Plausibility.** (Owner, 2026-12-11.) Animals are the stars, so they can talk by pose, feel, and plan. But each physical task must fit the body that does it, and the picture must show how it is done. Examples: a bird carries or tugs a strip with its beak; it cannot weave or tie a knot. A rabbit pushes, digs, hops and holds with both paws; it cannot do fine finger work. A task that needs fingers (weave, knot, sew, tie a bow) goes to a character with hands: a monkey, a raccoon, a mouse that uses both paws, a person, or a snowman with twig fingers. Show each step of a hard task on the screen (for example: lay the strips side by side, go over and under, pull tight), not a jump from the start to the result. When a brief breaks this rule, the Creative role changes the cast or the action, and the lead tells the owner.
12. **Sound.** (Owner, 2026-12-11: "same as story 1 for captions, music. encode it as a rule for subsequent videos".) Each story has the same sound form as story 001: on-screen text captions from the manifest (drawn by the player) and one instrumental music track `audio/NNN.mp3` made from `audio/NNN.plan.json` with `python tools/music.py NNN`. No narrator, no character voices, no dialogue. Special sound effects are permitted (owner, 2026-12-11: "there could be special sound effects"): a few effects at key moments of the story (example: a click when the light changes, a door opening). They are optional for each story. They are not character speech. The music has no sung or spoken words (section 0, "Music pipeline" trap); check each track with faster-whisper.

## 6. Palettes

Roles: `night` = dark ground, `paper` = light ground, `a` `b` `c` = main hues, `spark` = small highlights.
A style chooses the dark or the light ground (see the style bible).

| key | name | night | paper | a | b | c | spark |
| --- | --- | --- | --- | --- | --- | --- | --- |
| holly | Holly | #10231c | #f4efe1 | #1f6b4a | #c62f2d | #e9b949 | #fff6d6 |
| midnight | Midnight Blue | #0b1535 | #eef3fb | #23408f | #6fa8dc | #c9d8f0 | #ffe9a8 |
| candy | Candy Cane | #3a0d14 | #fff8f5 | #d7263d | #ff8fa3 | #7fd1c1 | #ffffff |
| aurora | Aurora | #071a2b | #e9fbf4 | #1fd6a3 | #7b5cff | #ff5fa8 | #d8fff0 |
| ginger | Gingerbread | #2b1a10 | #f8ead2 | #a8612e | #e9c79a | #d94f3a | #fff4dc |
| frost | Frost | #12303f | #f2fbfd | #4fb3c8 | #a6e1ec | #7a8fd6 | #ffffff |
| plum | Plum & Gold | #1d1030 | #f7f0e6 | #6b3fa0 | #d4a12a | #e56b8a | #fff0b8 |
| citrus | Citrus Party | #14142b | #fffbe8 | #ff9f1c | #ffd23f | #2ec4b6 | #ff4d6d |
| dawn | Northern Dawn | #2a1b3d | #fff1e6 | #f28482 | #f6bd60 | #84a59d | #f7ede2 |
| silver | Silver & Ink | #0e0f14 | #f5f5f2 | #8d99ae | #d9dde4 | #2b2d42 | #ef233c |

`silver` has one rule more: `spark` (red) appears on exactly one small thing per piece.

## 7. Style bible

Each style is a set of drawing rules. Two stories in one style share the rules, not the picture.
The number in front of a name is the place of the style in the order of section 8.
"2d" = canvas 2D. "glsl" = one fragment shader. The ground is `night` (dark) or `paper` (light).

This section has three parts: the rules for each style, the detail standard (D1 to D8) and the 36 style entries. The detail standard is binding for each story.

**Rules for each style**

- A story needs characters that a child can read. A main character is at least 200 px tall in a medium shot (D5), if the style entry does not give a different size. Its eyes are visible in the poster frame.
- Show feeling by face and pose together (D5, D6). Symbols help, but they do not replace acting: `?`, `!`, a heart, notes, `Z`.
- People have a head, a neck, a body, arms with elbows, hands, legs with knees, and feet. Clothes have 2 details or more (a collar, buttons, a pocket, a pattern, fold lines). Hair or a hat has its own shape. The face obeys D5.
- Each style entry names how a scene changes. If it names nothing, use a cross-fade of 0.5 s.
- "On twos" = the pose changes each 2 frames (`floor(f/2)`). "On threes" = each 3 frames.
- The player draws the captions. Do not leave a place for words in the picture.
- Each style entry has two paragraphs. The first paragraph gives the identity of the style. The second paragraph ("Detail") gives the form that D1 to D8 take in this style.

### Detail standard (D1 to D8)

The owner said about the old pieces: "it seems to me the graphics are too simple." This standard is the answer. It applies to each story in each style. Each item has numbers that a person can count in a frozen frame (`?t=`).

**Scope and priority**

- The standard is written for canvas 2D and GLSL (section 4). It also applies to `3d` (three.js), which the owner permitted on 2026-12-11; see "Technique: 3d" below. D1 to D8 do not depend on the technique.
- A style entry gives the form of an item in its style (example: a lid in the pixel style is a row of pixels). For the form and its sizes, the style entry applies.
- No style entry removes an item. If an entry gives no form for an item, the item applies as written here.
- If a brief says "dot eyes", "simple", "plain", "bare" or "empty", read it as a description of the thing in the story. It is not a limit on detail. D1 to D8 still apply.
- Section 4 (a pure function of the frame) and rules 1 to 10 of section 5 stay binding. Each item below says how it obeys them.
- Detail is not noise. Detail is not: more characters (rule 10), more hues (rule 6), words (rule 5), faster flicker (rule 4). A detail that pulls the eye from the focal point is a fault (D8).
- A "scene" is a place with its own background. Count D1 to D4 for each scene. Count D5 to D8 for the story.

**D1. Light and shadow**

- Each scene has one key light with a direction (example: upper left) and a hue (warm or cold). Write it as a comment at the start of the scene code.
- Each form has 3 tones or more: a lit side, a base tone and a shade side. This applies to each part of a character and to each prop that is taller than 40 px.
- Shiny things have a highlight on the side of the light: eyes, glass, ice, metal, baubles, a wet nose.
- Each thing that stands on the ground has a contact shadow. Each character and each prop taller than 60 px has a cast shadow. All cast shadows of a scene point away from the key light.
- Each scene has 1 local light or more: a window, a lamp, a fire, the moon, a string of lights. A local light has a glow. It puts a pool of light on the ground or the wall. It tints the near side of things that are within 200 px.
- A frame has 5 tone steps or more from its darkest area to its lightest area. The main character has the largest tone contrast of the frame.
- When the light of the story changes (a lamp goes on, dawn comes), the lit sides, the shadows and the tones change with it, in 0.5 s or more (rule 4).
- Shade and highlight are tints, shades and mixes of the palette (rule 6). A shade is not grey: mix the base tone with `night` or with the cold hue. A light is a mix with `paper`, with `spark` or with the warm hue.

**D2. Texture**

- The material of the style shows in each part of the frame. Test: take an area of 320 x 180 px from a frame at full size, at any place above y = 590. It shows 1 texture mark or more of the style.
- A scene has 4 surface kinds or more, each with its own texture mark (examples: snow, wood, cloth, fur, stone, glass, sky).
- Snow is the most frequent surface of the set. It is not a flat white area. It has soft shade in the hollows, a lit edge on the drifts, and small marks (points of light, tracks, grass tips).
- Make each texture one time in `setup` (rule 7). A texture that boils (chalk, crayon, pencil) uses 2 or 3 layers from `setup`, shown in turn.

**D3. Depth: 4 to 6 layers**

- Each scene has 4 layers or more from this list, and each layer has 1 thing or more in it: (1) the sky or the back wall; (2) far: hills, a skyline, far trees; (3) middle: houses, trees, furniture; (4) the stage: the characters and the props that they use; (5) foreground: a branch, a post, a snow bank, a window frame or a curtain that overlaps an edge of the frame; (6) air: snow, mist, dust, beams of light.
- An outdoor scene has the layers 1, 2, 4 and 6 at minimum. An indoor scene has the layers 1, 3, 4 and 5 at minimum.
- Far layers have less contrast and are nearer to the sky tone. Near layers have more contrast and more saturation. The foreground is the darkest or the softest layer.
- When the view moves, the layers move at different speeds (parallax): the far layer at 10–30% of the stage speed, the foreground at 130–200%.
- In each scene, a thing of the middle layer is partly behind a thing of the stage layer.

**D4. A full background with a sense of place**

- No empty ground. Test: above y = 590, no area of 320 x 180 px is one flat tone without a mark, if the style entry does not permit it.
- Each scene has 8 background props or more, of 4 kinds or more, in 3 layers or more. A prop is a thing that does not carry the plot: a fence, a lamp post, a letter box, a wood pile, a sledge, a bird house, bunting, a chimney with smoke, curtains, a shelf with jars, a clock, a rug, a picture frame, a kettle.
- A scene that is on the screen for less than 5 s has 3 props or more. A close-up has 3 props or more.
- The ground has 3 kinds of marks or more (drifts, tracks, stones, grass tips, floor boards, the edge of a rug). The sky or the back wall has 2 features or more (the moon, clouds, stars, smoke, far lights; a window, a shelf, a wallpaper pattern).
- The props tell where and when the story is: the time of day, the weather, who lives there.
- In an outdoor snow scene, 5 things or more carry snow on top (roofs, branches, posts, hats).
- Limits. A prop is a thing, a plant or weather. It is not a person or an animal (rule 10). A prop has no words (rule 5) and is no religious object (rule 1). A prop does not show the surprise before its beat. Below y = 590 there is only ground with its texture (rule 8). Put a sun or a moon off-centre (section 12, tip 9).

**D5. Faces that show feeling**

- Shot sizes. Wide: the head of the main character is 30 px tall or more, and the pose carries the feeling. Medium: the head is 70 px tall or more. Close: the head is 220 px tall or more. 50% or more of the story time is medium or close, if the style entry does not give a different number.
- An eye has 4 parts: a light eyeball area, a dark pupil that moves to look at things, an upper lid that can come down, and 1 highlight on the side of the light. In a medium shot an eye is 12 px wide or more.
- Each eye has a brow: a separate mark that can go up, go down and tilt.
- The mouth has 5 shapes or more: closed smile, open smile, small round "o", flat line, down curve.
- Each main character shows 4 feelings or more during the story, from this list: happy, sad, surprised, puzzled, determined, sleepy, proud, tender, and worried (only where the brief has it; rule 9). A feeling changes eyes, brows and mouth together.
- Rules 3 and 9 limit the faces: no angry face, no frightening face. A sad or worried face is short, and the next beat answers it.
- The eyes look at the thing that the beat is about. The eyes move 2 to 4 frames before the head moves.
- A character that is a thing (a plough, a lamp, a parcel, a star) has these parts in its own material, or the style entry gives the form.
- A small character (a mouse, a chick) gets a medium shot or a close-up in the beat where it acts.

**D6. Poses that act the beat**

- Each beat has a key pose for each character on the stage. The key pose differs from the key pose of the beat before in 2 or more of these: the lean of the body, the tilt of the head, the position of the arms, the bend of the legs.
- A character with arms or front legs has hands or paws that make gestures. Use 4 hand shapes or more in a story: open, point, hold, wave. A wing, a branch arm or a mitten does the same work.
- A limb bends at its joints (shoulder, elbow, hip, knee), if the style entry does not say that the figure is rigid.
- A fast move has 3 parts: a small move the other way first (4 to 8 frames), the move, then a small move past the end and back (4 to 10 frames).
- When one character acts, each other character on the stage reacts in 0.5 s or less: the eyes first, then the head, then the body. No character is without motion during a beat.
- A walk has steps: the feet change, the body goes up and down 2–6 px, the arms swing. A figure does not slide, if the style entry does not say so.
- A background group that the brief names (section 0) is not a set of copies. Each figure has its own height, its own clothes colour and one thing of its own (a hat, a scarf, a bag). Each has eyes and a mouth, breathes and blinks. The figures react as a group, 2 to 6 frames apart.

**D7. Secondary motion**

Each item is a pure function of the frame (section 4). Nothing keeps a state from the frame before.

- Breath. Each living character breathes: the chest or the body changes 2–3% in height in a cycle of 3 to 4 s. Each character has its own phase.
- Blinks. Each character with lids blinks at irregular times, 2 to 6 s apart. A blink takes 6 frames: 2 to shut, 1 shut, 3 to open. Method: divide the time into slots of 3 s; in each slot, a blink starts at `k.hash(slot * 31 + id) * 2.6` s after the start of the slot.
- Follow-through. Soft parts follow the body late: a scarf, a hat bobble, ears, a tail, hair, the edge of a coat. Method: write the pose of the body as a function of `t`; draw the soft part from the pose at `t - lag`. The lag is 3 to 8 frames and is longer toward the tip. Add a small sway from `k.noise`. Each main character has 2 parts or more with follow-through.
- Snow. An outdoor scene with snow in the air has 3 layers of flakes or more. Far: 150–300 flakes, radius 1–1.5 px, 20–40 px/s. Middle: 60–120 flakes, radius 2–3 px, 50–90 px/s. Near: 8–20 flakes, radius 6–14 px, soft, 120–200 px/s. Each layer has its own sway. Draw the far snow behind the middle layer of D3 and the near snow in front of the stage. Wrap the positions with `k.fract`.
- Indoor air. An indoor scene has 2 kinds of slow particles or more (dust in a beam of light, steam, sparks of a fire, flour). If the scene has a window, snow falls behind it.
- Light flicker. Each flame, lamp and string of lights changes its brightness 4–8% with smooth noise (period 0.4 s or more). Its glow and its pool of light change with it. The whole frame changes 2% at most (rule 4). Stars twinkle one by one, slowly.
- Life in the place. In each scene, 3 background props or more have a small motion of their own: smoke from a chimney, bunting that swings, a branch that moves, a pendulum, a curtain, a weather vane.
- The hold. In the last 3 seconds all the items above continue. Test: the frames at `dur - 2.5` and `dur - 2.0` differ in 5 named places or more.

**D8. Staging**

- Each beat has one focal point: the thing that the beat is about. It has the largest contrast or the most saturated colour of the frame. The characters look at it. No prop is brighter or more saturated than the focal point.
- Silhouette test. Fill each character with one flat tone at its key pose. The pose and the action are still clear: the arms are away from the body, a held thing is outside the body shape, two characters do not overlap (a hug is the exception).
- Background props have less contrast and less saturation than the characters. At a key pose, no prop edge touches the outline of a head.
- A story uses 3 shot sizes or more (wide, medium, close; D5). The first beat starts wide for 2 s or more and shows the place. The twist or the strongest feeling has a close-up of a face.
- A change of the shot size is a cut, the scene change of the style, or a camera move of 1 s or more with an ease. During a camera move, the layers of D3 move at different speeds.
- The poster frame is a medium shot or a close-up before the twist (section 4). It passes the silhouette test.
- Rule 8 stays: the subject is inside the middle 90% of the stage and the action is above y = 590.

**The D table (for the implementer and the reviewer)**

Freeze these frames with `?t=`: one for each beat, one for each caption, the close-up, the poster, and the pair `dur - 2.5` and `dur - 2.0`. Then fill this table. Fill D1 to D4 one time for each scene.

| Item | Write down | Minimum |
| --- | --- | --- |
| D1 | the direction of the key light; the local lights; where the cast shadows point | 1 key light; 1 local light; 3 tones for each form; 5 tone steps in the frame |
| D2 | the surface kinds with their texture marks | 4 kinds; the 320 x 180 test |
| D3 | the layers, with one thing of each layer | 4 layers |
| D4 | the props by layer; the ground marks; the features of the sky or the wall | 8 props of 4 kinds in 3 layers; 3 ground marks; 2 features |
| D5 | for each main character: the feelings with their times; the head height in a medium shot; the time of the close-up; the mouth shapes | 4 feelings; 70 px; 1 close-up; 5 mouth shapes |
| D6 | the key pose of each beat; the hand shapes | a new pose for each beat; 4 hand shapes |
| D7 | the differences in the hold pair; the snow layers; the parts with follow-through; the props that move | 5 differences; 3 snow layers; 2 parts; 3 props |
| D8 | the focal point of each beat; the shot sizes; the result of the silhouette test at the poster and at the twist | 1 focal point; 3 shot sizes; test passed |

Where a style entry gives a different number, write that number and the name of the style in the "Minimum" cell. A row below its minimum is a failure: correct the story.

**Phone check** (added from the lead's version, 2026-12-11). In the contact sheet, a frame shown 360 px wide must show the medium (grain, stitches, dots, facets) and the face expression of the main character. If it does not, the piece fails the standard.

**Media with a fixed grid.** Pixel, lightboard, knit, stained-glass, pointillist and constellation draw with a fixed unit (a pixel, a lamp, a stitch, a cell, a dot, a star). They meet D1, D3, D5 and D7 in their own units: tone steps for light and shade, layers of units for depth, unit-level eyes and lids, unit-level blinks and breath. Their entries give the higher unit counts.

### Technique: 3d (three.js)

The owner permitted three.js on 2026-12-11. The tech value is `3d`. The build inlines `kit/three.js` (three.js 0.187.0, all of the core) and, if the piece calls `k.post(...)`, `kit/three-post.js`; the page loads nothing from the network. (The skill copy in `animate-libs/libs/three.js` has only 11 classes, so the project has its own bundle; section 12.) The quality reference is the owner's repo `az9713/fable-5.2-3d-animations` (example: `atlas/styles/soft-clay.js`: bump-mapped clay, a studio key light with soft shadows, lumpy geometry with thumb dents, a textured table and backdrop).

- The piece contract of section 4 stays: the frame is a function of `f` only. The camera path, the lights and every object pose come from `t`. No animation mixer clock, no `Date`, no `Math.random()`; use `k.rng`. Build geometry and textures in `setup`.
- Styles that may use `3d`: 7 clay, 8 isometric, 11 felt, 13 low-poly, 17 wooden-toy, 29 origami. Recommended for 7 clay and 17 wooden-toy. A story in such a style is `2d` unless its manifest entry says `3d`.
- The player draws captions over a `3d` piece in the same way (section 4, caption layer).
- DONE 2026-12-11 (Opus): the `3d` kit is `kit/k3d.js`. Its contract is in section 4 ("3d pieces") and its reference is in section 12 ("`k` for 3d pieces"). The test piece is `src/000-3d-test.js`.
- Hands: a task that needs fingers (rule 11) uses `k.limb` + `k.ik2` + `k.hand`. Show each step: reach, open the fingers, close them, pull.

### The 36 styles

**1 cut-paper** (2d, either ground). Everything is a paper shape with a soft drop shadow (offset 4–8 px, blur 8–14, 25% black). Edges are slightly irregular (2–3 px seeded wobble on the outline, fixed per shape, not boiling). A fine paper grain lies over the whole frame. Depth comes from 5–7 stacked layers that move at different speeds. Motion: shapes slide, hinge, flip and pop like paper on pins — no morphing. A shape has one paper colour; a smaller piece on top of it gives shade or light. Scene change: layers slide out to the sides and new layers slide in.

Detail. Light: all drop shadows fall away from the key light; a higher layer has a longer, softer shadow (16 px at most). Each form has a shade piece on its far side (the base colour mixed 15–25% with `night`) and a light piece or a 1 px light edge on its near side. A lamp or a window puts a soft pool of light across the layers: one gradient pass across a layer is permitted, but no gradient inside one shape. Texture: grain; white torn fibre on 1 edge in 3; crayon marks in fills; 2 paper patterns or more in a scene (stripes, dots, gingham, wood grain). Face: an eye is a white paper oval, a pupil disc that slides, a lid piece that hinges down and a small white highlight piece. Brows are paper strips on pins. The mouth changes between cut shapes. Cheeks are pink discs. Joints are pins: neck, shoulder, elbow, hip, knee.

**2 neon-line** (2d, dark ground = `night`). Only tubes and their light. Each line is a tube: a 3–4 px bright core (near white, tinted) over 2–3 wider, fainter strokes of the hue (additive `lighter` blend) for glow. Lines draw on and off along their length. Keep the black: 50% or more of the frame stays below 20% brightness. A tube changes brightness over 4 frames or more (rule 4). Stories: a character is a group of 5–9 tubes in 2 hues (body outline, limbs, ears or hat, face marks).

Detail. Light: each tube is a local light. It puts a faint wash of its hue (6–12% alpha, radius 60–140 px) on the wall behind it and on the ground, and a broken reflection on a wet or icy floor line. A form shows its lit side by a brighter, thicker tube on the side of the key light. Place and depth: things without light are dim thin lines (1–1.5 px, 15–30% brightness): bricks, window frames, roofs, wires, the far town. Far lines are thinner and dimmer. Texture: tube ends with clips and cables; small gaps where a tube goes behind a different tube; 1 tube in a scene with a slow weak flicker; snow points that are bright only near a tube. Face: an eye is a ring tube with a bright pupil point that moves. The lid is the ring that becomes an arc. A short tube above the eye is the brow. The mouth tube changes its curve.

**3 watercolor** (2d, light ground = `paper`). Soft-edged washes: build each shape from several translucent, slightly offset blobs so edges are darker than centres (pigment pooling). Colours bleed where shapes touch. A cold-press paper texture lies over everything. Motion is slow: washes bloom outward, pigment drifts, fine pencil lines draw on. Large shapes move slowly: a figure or a wash takes at least 1 second to cross a quarter of the stage. Small acting motion (eyes, brows, hands, ears) can be quick. Scene change: a clean-water wash clears the paper in 1 s and the new scene blooms.

Detail. Light: paint in 3 glazes: a pale first wash, a shade glaze on the side away from the light (a cold hue, 20–35%) and a few dark accents. The lightest lights are bare paper: leave them without paint (snow tops, highlights in eyes, window panes). A lamp is a warm bloom, wet in wet. Texture: granulation in large washes; bloom edges in skies; salt marks for snow; dry-brush for bark and fur; small spatter. Depth: far washes are pale, cold and soft; near shapes are stronger and have pencil lines (1.5–2 px). Face: pencil lines draw the eye outline, the lid and the brows. The pupil is a dark drop with a bare-paper highlight. Cheeks are a pink bloom. The mouth is a pencil line with 5 shapes.

**4 pixel** (2d, either ground). Draw to a 320 x 180 layer and upscale nearest-neighbour to the stage (4x). No anti-aliasing, no sub-pixel positions (round every coordinate). Use at most 32 colours: for each hue, a ramp of 4–5 tones from the palette. Motion steps at 10–15 fps (`floor(f/2)` or `floor(f/3)`) even though the page runs at 30. Dither bands for sky gradients. Stories: a main character is 44–64 px tall in a medium shot (176–256 px on the stage), with a head of 16–24 px. Scene change: a column wipe or a hard cut. A pixel number in a brief is for the old 160 x 90 layer: use 2 times the number.

Detail. Light: shade each sprite with its ramp from one light direction. Put a 1 px rim of light on a dark shape in front of a dark sky. Cast shadows are dither patterns on the ground. A window or a lamp lights the pixels near it with a warmer ramp. Texture: tiles with detail (bricks, planks, roof tiles, snow with dither shade); no flat area larger than 40 x 24 px. Depth: 5 parallax layers; far layers use the 2 palest tones of a ramp. Animated tiles: smoke, a window that flickers, water, a flag. Snow: 1 px slow, 1 px faster, 2 px fast. Face: an eye is 3 x 4 px or more: white, a pupil of 2 px that moves 1 px to look, 1 highlight pixel. A lid is a row of skin colour that comes down. A brow is 3–4 px and moves 1 px. The mouth is 4–6 px wide with 5 shapes. A close-up is a new, larger sprite (head 60 px or more), not a scaled sprite.

**5 lightboard** (2d, dark ground = `night`). The frame is a board of round lamps: 80 x 45 lamps, pitch 16 px, lamp radius 6 px. A lamp that is off shows at 8% of its colour. Pictures are made only by which lamps are on, in which palette hue, and at which of 6 brightness steps. A lamp that is on has a soft glow (radius 11 px, additive). Motion steps by whole lamps at 10 fps (`floor(f/3)`). A lamp goes on or off over 4 frames or more (rule 4). A figure is a lamp bitmap, 20–34 lamps tall in a medium shot; design it as a small bitmap first. Scene change: a wipe, column by column. A lamp count in a brief stays as written.

Detail. Method: paint the picture on an 80 x 45 layer (1 pixel = 1 lamp). Draw it scaled up, multiply it with a lamp mask from `setup`, then add a soft scaled copy for the glow. Light: the brightness steps give shade: the lit side of a figure is 2 steps brighter than its far side. A bright area puts a weak glow of its hue on the lamps round it and on the frame of the board. Texture: each lamp is a small glass bulb with a highlight point and a dark socket ring; 2–4% of the lamps are slightly dimmer or warmer, fixed per board; the board has a metal frame with screws. Place: dim lamps (steps 1–2) make the background picture with 6 things or more: a horizon, houses, trees, stars, and snow that falls by whole lamps at 3 speeds. Face: an eye is 2 x 2 lamps or more with a brighter pupil lamp that moves. A lid is the top row that goes dim. A brow is a row of 2–3 lamps. A close-up is a new bitmap with a head of 28 lamps or more. A character that is one lamp shows 4 feelings by brightness, hue and rhythm.

**6 silhouette** (2d, either ground). Flat single-tone shapes against a soft gradient sky, in 5–7 parallax layers; nearer layers are darker (dark ground) and move faster. Inner detail is only cut-outs (holes that show the layer behind) and rims of light, so every pose must read from its outline: open gaps between limbs, clear profiles. Light sources (a lantern, a window, the moon) glow in a palette hue. Scene change: a slow pan across the layers.

Detail. Light: a near shape has a rim of light (1–2 px, the hue of the light) on the side of the key light. A window or a lantern puts a pool of light on the ground layer and long cast shadows (a darker tone) away from it. Ice and water show a broken reflection. Texture is in the outline: twigs on branches, pickets on fences, tufts on fur, tiles on roof edges, grass tips through the snow. Texture is also in cut-outs: window panes, gaps between leaves, wheel spokes. The sky has 4 things or more: a gradient of 5 tones, clouds with lit edges, stars, a moon with a halo, mist bands between the layers. Face: the profile carries the feeling (ears, tail, the open or shut mouth, the angle of the head). An eye is a cut-out, 8 px wide or more in a medium shot, with 4 shapes: round, half (lid down), arc (smile), shut. A notch in the outline above the eye is the brow.

**7 clay** (2d, either ground). Everything is a rounded lump, built from circles and rounded forms. Each lump has a radial shade (lighter on the side of the key light, darker on the far side, range 15–25%) and a soft contact shadow. The surface has faint fingerprint arcs and small dents, fixed per shape. Motion is on twos. Morphing is permitted: a lump can squash, stretch, divide and join. Each pose change moves the outline by a 1 px jitter (stop-motion feel). The set is a model on a table top: a clay ground with lumps and tracks, built props, and a painted backdrop board behind them.

Detail. Light: one lamp for the set. Each lump has a small soft highlight; glazed parts (eyes, a wet nose, ice) have a sharp highlight. Each figure throws a soft cast shadow on the ground and on the backdrop. Texture: fingerprints; tool marks (pressed lines for fur, hair and planks); a seam where two lumps join; small crumbs. Depth: the backdrop is soft, and foreground pieces at the frame edge are soft and dark, as in a photo of a small model (make each blur in `setup`). Props are built: trees of stacked cones, fences of rolled sticks, houses with pressed windows. Snow in the air is small clay balls on twos. Face: an eye is a white ball with a dark pupil ball that moves, and a highlight. Lids are clay strips that fold down (a blink has 2 poses). Brows are thin rolled pieces. The mouth is a pressed groove or a replacement shape, 5 shapes or more.

**8 isometric** (2d, either ground). A 2:1 isometric grid, tile 64 x 32 px in the wide view. Each block has three flat tones: top lightest, left middle, right darkest (steps of 12–18%). No outlines, no gradients on a block. The world is a diorama slab; the slab side is 24–40 px high. Behind the slab is a soft sky with 2 layers of pale far slabs or clouds. A character is about 1 tile wide and 2–2.5 tiles tall, built of 8–14 blocks (head, body, arms, legs, hat, tail). It moves tile by tile: one tile in 8–12 frames, with a small hop. Draw back to front by (x + y). The view can zoom to 2x or 3x for a medium shot or a close-up. Scene change: tiles flip, or the slab slides out and a new slab slides in.

Detail. Light: the three tones come from one light. Add cast shadows: a flat darker shape on the ground and on other blocks, all in one direction. Add one darker step where a block meets the ground. A lit window or a lamp puts a flat warm shape on the snow. Texture comes from small repeated parts, not from grain: bricks, roof tiles, planks, window panes with frames, snow caps (a lighter top tone), icicles. The slab side shows 3 strata with stones, roots or pipes. Place: 8 props or more of blocks (lamp posts, benches, trees of stacked blocks, a letter box, crates, fences, a sledge). Snow falls in front of the slab and behind it. Face: the face is on a side that the viewer sees. An eye is a small plate: white, a pupil that moves, a highlight. The lid is the top half of the plate in the skin tone. A brow is a thin block that tilts. The mouth plate has 5 shapes.

**9 icing-cookie** (2d, either ground). Top view of a baking tray, a table or a board. Each figure is a flat biscuit with a rounded cutter outline. Biscuit colour = the warmest palette hue mixed 35–45% with `night`; the baked edge is 4 px darker; a small drop shadow lies below. Each detail is piped icing: lines 5–7 px with round ends and a thin highlight, dots, zigzags. A flooded icing area is flat with a 2 px raised rim. Biscuits move as rigid shapes: slide, hop, tilt ±15°. A biscuit does not bend. An arm or a leg can be a separate biscuit piece that turns at an icing joint. Particles are crumbs and sugar dots. Flour is a soft white haze.

Detail. Light: one light from a side. Each drop shadow points away from it; when a biscuit hops, its shadow moves away and becomes softer. Piped lines have a highlight on the lit side and a thin shade on the far side. Flooded icing has one soft shine area. Sugar pearls have a point highlight. Texture: small baked pores and a darker edge on each biscuit; scratches and baked spots on the tray; folds in the baking paper; wood grain on a board; finger tracks in the flour. Place: a full work top seen from above, with 8 props or more: a rolling pin, cutters, bowls, a mug, sprinkle jars, a cooling rack, a spoon, a cloth with a check pattern. Depth in a top view is height: the table, the tray or the paper, the biscuits, tall props that overlap the frame edge (soft), flour dust and steam above. Face: an eye is a white icing dot with a dark sugar pearl that rolls to look. A lid is a piped line across the eye. Brows are short piped lines that turn. The mouth is piped again in 3 frames, 5 shapes or more.

**10 one-line** (2d, light ground = `paper`). The whole picture is one continuous line in the colour `night`, with round joins. The line does not lift: a ground line or a thread joins the figures. Its width changes from 2 to 7 px along its length. 8–16 colour blobs lie behind the line. Each blob is offset 6–10 px from the shape that it colours and has no outline. The line draws on to make a new thing and draws off to remove it. A part that moves changes the shape of the line smoothly. 30% or more of the paper has no line and no blob. Only two kinds of marks are off the line: the pupil of each eye, and snow.

Detail. Light: the line is thick on the shade side of a form and thin on the lit side. On the shade side the line also makes a run of loops or zigzags (scribble shade). Each blob has 2 tones: its base and a darker overlap on the shade side. A pale wash in 2–3 hues lies on the paper for the sky, the ground and each pool of light, so no ground is empty. Texture: paper grain; ink that is darker where the line turns or ends. Depth: for far things the line is thinner and paler (40–60% of `night`). Place: the same line draws 8 props or more (far hills, trees, houses with windows, a fence of loops, clouds, curls of smoke). Face: a profile or a three-quarter view. The line makes a loop for the eye; the pupil dot moves in it; the loop goes flat for the lid. A small arc of the line above the eye is the brow. The mouth part of the line has 5 shapes. Secondary motion: a slow wave of 1 px travels along the line; free ends (a scarf, a tail, smoke) curl.

**11 felt** (2d, either ground). Shapes are cut felt: flat colour, a fuzzy edge (short random hairs 2–3 px, fixed per shape) and a fibre noise texture. Each layer has a short soft shadow (offset 3 px, blur 5). Borders have a running stitch: dashes 8 px long, 6 px gap, 2 px wide, 6 px inside the edge, in a lighter hue. Pieces slide and rotate. A figure bends at stitched joints (neck, shoulder, elbow, hip, knee). Ears, tails and scarves bend softly (maximum 40°). Snow is white felt dots, cotton tufts or knots of white thread.

Detail. Light: all shadows point away from the key light. A piece has a darker band (2–3 px) on its far edge and a lighter band on its near edge. A padded piece (a body, a cheek, a hill) has a soft shade of 10–15% across it. Lights are beads and sequins with a small point of light, and a warm felt halo piece round a lamp. Texture: 4 stitch kinds or more in a scene (running stitch, blanket stitch on edges, cross stitch, knots); embroidery lines for small detail (window bars, roof tiles, twigs, whiskers); patches of patterned cloth (gingham, stripes); ribbon; yarn. Place: a felt landscape in 5 layers with 8 props or more. Face: an eye is a white felt oval with a button or bead pupil that slides, and a thread highlight. The lid is a felt flap that folds down. Brows are short stitch lines that turn. The mouth is embroidery that is stitched again in 3 frames, 5 shapes or more. Cheeks are pink felt discs.

**12 chalkboard** (2d, dark ground = `night`). Chalk lines 3–5 px with a dusty, broken edge (draw a line as many short jittered dabs, or stroke and then erase speckles). Lines boil on 2s: the jitter seed changes every 2 frames (`floor(f/2)`). Fills are loose hatching, never solid. A faint smeared-eraser haze lies on the board. Things appear by being drawn (stroke length grows) and leave by an eraser sweep. Diagram habits welcome: arrows, dotted paths, tick marks. Scene change: an eraser sweep.

Detail. Light: shade a form with hatching on the side away from the light, and with a smear of chalk dust (15–30% alpha, soft) below the hatching. Press hard for highlights: short solid white dabs on the lit side. A lamp or a star has a smeared halo. A cast shadow is a patch of loose hatching in a dark chalk hue below the thing. Texture: dust falls from a new line for 0.5 s; old lines that were not fully erased stay as ghosts (5–10% alpha); the board has a wooden frame and a tray with chalk ends and a sponge (the tray is below y = 590). Depth: far things are 2 px, 35–45% bright and smeared; near things are 5 px and fully bright. Place: 8 props or more as chalk drawings. Face: an eye has an outline, a hatched iris, a pupil of bare board and one pressed highlight dab. A lid is one more arc. Brows are single strokes. The mouth has 5 shapes. A change of the face is drawn on the next boil step.

**13 low-poly** (2d, either ground). Everything is built from flat-shaded triangles and quads: one tone per facet, 5–8 tones per object. No outlines, no gradients inside a facet. Facet edges are 16–80 px for scenery and 6–24 px for characters. The sky is 8–12 flat bands, or facets. A character moves as rigid facet groups (head, body, upper and lower limbs, hands, tail, ears). A facet changes tone when its part turns. Snow, sparks and stars are small rhombs.

Detail. Light: give each facet a direction. Its tone comes from the angle between this direction and the key light, so the tones change when the light or the part moves. Facets in a crease are 1 step darker. A local light adds a warm tone to the facets that point at it. Cast shadows are flat darker polygons on the ground. Texture: a fixed tone difference of ±3% between facets; lighter top facets as snow caps; small facet groups for bark, roof tiles and rocks. Place: mountains in 2 far layers, trees of 3 tiers or more, cabins with window facets, 8 props or more. Face: an eye is a facet group: white facets, a dark pupil rhomb that moves, a highlight triangle, a lid facet that folds down. Brows are thin wedges that tilt. The mouth is a facet group with 5 shapes.

**14 knit** (2d, either ground). The frame is a sweater: a grid of V-shaped knit stitches (80 x 45 stitches, 16 px each). Pictures are made by the colour of each stitch, like a chart, with 12–16 yarn colours (2–3 tones for each hue). Thin embroidery lines and knots on top of the stitches are permitted for small detail. Motion happens per stitch: patterns shift by whole stitches, colours flip in waves, rows unravel or knit up one stitch at a time. Add ribbing bands at top and bottom and a slight yarn-fuzz noise. Stories: a figure is a stitch bitmap, 24–36 stitches tall in a medium shot; it moves by whole stitches at 10 fps. Scene change: the rows unravel and knit up again. A row count in a brief stays as written.

Detail. Light: each stitch has two strands with a lighter side and a darker side. A figure has a shade side in the darker yarn tone of its hue. The cloth has slow soft folds: a wave of light and shade of 5–8% across the sweater. Lights are beads or sequins with a point of light. Texture: 3 stitch kinds or more in a scene: plain V stitches, purl bumps (snow on the ground), cables or ribs (trunks, frames, borders), bobbles (berries, noses, snowballs). Place: pattern bands with small motifs frame the picture at top and bottom. The picture has far hills in paler yarn, houses, trees and a sky with stitch stars: 8 props or more. Snow is single white stitches that fall by rows at 3 speeds; the far snow uses a paler yarn. Face: an eye is 2 x 2 stitches or more, with a pupil stitch that moves. A blink gives the eye stitches the face colour for 2 steps. Brows and mouth are embroidery lines (3 px yarn) with 5 mouth shapes. A close-up is a new chart with a head of 24 stitches or more. Breath changes one chest row each 2 s.

**15 halftone-comic** (2d, light ground = `paper`). A comic page with 1–3 panels: 6 px `night` border, 14 px paper gutter. One panel can fill the frame. Figures have `night` outlines of 3–8 px with round ends (thicker on the shade side) and flat colour fills. Shade with Ben-Day dots (pitch 8–10 px, 30–50% tone) in one hue. Motion lines, impact stars, `!`, `?` and notes are welcome. A thought bubble holds a picture, never words. Motion is pose to pose on twos with smear lines. Scene change: a new panel slides in.

Detail. Light: solid `night` areas on the shade side of forms and below things; dots in 2 tones for half shade; a white rim line on the lit side of a dark form. A lamp has a ring of bare paper, then dots that get denser with distance. Texture: the colour layer is 2 px out of register; paper grain and a few ink specks; hatching lines that end in a point at the edge of a black area. Depth: far things have thin lines (2–3 px), no black areas and a paler dot tone; near things have thick lines and black areas. Place: each panel has a full background; the page has 8 props or more. A close-up panel can have a plain dot background or a burst. Face: an eye has a white, a pupil that moves, a lid line and 2 highlights. Brows are thick strokes. The mouth has 5 shapes or more. Drops, blush lines and small bursts are welcome. A close-up is its own panel.

**16 frost-window** (2d, dark ground = `night`). The frame is one window pane at night. Behind the glass: soft out-of-focus colour discs and a warm room glow. On the glass: a fog layer (`paper` at 55–70% alpha, with noise). A picture exists only where the fog is cleared. A cleared stroke is 22–28 px wide with soft edges, like a finger or a breath; a finger tip makes thin strokes of 8–12 px for small detail. Cleared fog forms again in 6–10 s, if the brief does not hold it. Frost ferns are white branched lines 2–3 px that grow from the edges. A shape far behind the glass is a soft silhouette (blur 6–10 px). A thing near the glass is clearer (blur 2–3 px) and shows its face.

Detail. Light: two lights: the warm room on this side and the cold night on the far side. The warm light shows as weak reflections on the glass (a lamp, a string of lights, soft shapes). When the room light changes, the fog tone and the reflections change. A street lamp outside has a halo in the fog. Texture: water beads on the lower edge of each cleared stroke; 3–6 drops that run down and leave thin clear trails; frost ferns with 3 levels of branches and small points of light; fog that is thicker at the edges of the pane. Depth: behind the glass are 3 layers (a sky with soft colour discs, roofs and a tree as soft shapes, snow at 3 depths). On this side are the window frame with wood grain, a sill with 5 props or more, and the edge of a curtain. Face: a drawn figure has eyes, brows and a mouth in thin strokes. The eye is a cleared ring with an island of fog as the pupil; the island moves. A blink is fog across the ring for 4 frames. The mouth has 5 shapes. Make each blur in `setup` (rule 7).

**17 wooden-toy** (2d, either ground). Everything is a turned or sawn wooden toy made of solids: cylinder, ball, cone, block, with turned rings and grooves. Wood grain is fine parallel lines (contrast 8–12%). Paint is glossy enamel in palette colours with one highlight stripe. Bare wood is a mix of the warmest hue and `paper`. Joints are visible pegs (dots 6–8 px); a limb turns only at a peg. Motion is mechanical: constant speed, rock, roll, wind-up ticks (hold 3 frames, move 3 frames). The floor is boards or a table edge; each toy has a soft shadow.

Detail. Light: one lamp or one window. A round solid has a soft shade across it: a lit side, a dark band, and a weak light from the floor on its far edge. The enamel has the stripe and a point highlight. Cast shadows lie on the floor and on the next toy. Texture: grain; knots; rings on end grain; brush marks in the paint; 2–4 worn spots of bare wood on the edges of each toy. Place: a play room or a workshop with 8 props or more (blocks with digits, a ball, a spinning top, a train, wood shavings, paint pots, string), floor boards with gaps and nails, a wall with a skirting board, a window. Face: paint and mechanism together. An eye is painted (white, iris, pupil, highlight) on a small disc that turns to look. A lid is a wooden shutter on a peg. Brows are small bars on pegs that tilt. The mouth is a jaw on a hinge, or a painted drum that turns between 5 shapes. Secondary motion: a key that turns, a spring that shakes after a stop, a string that swings.

**18 glow-shader** (glsl, dark ground = `night`). One full-screen fragment shader. Light, depth and softness: bokeh discs, noise curtains, signed-distance shapes with glow falloff, depth-of-field blur by layer. Colour comes only from `u_pal`. Loops use `u_phase` with whole-number cycle counts. No hard UI-like edges; shapes dissolve into glow. Stories: a character is 5–10 signed-distance parts joined with a smooth minimum (body, head, limbs, ears, tail). Drive each beat from `u_time` with `smoothstep` between fixed times, not from `u_phase` cycles.

Detail. Light: get the direction of a surface from the gradient of the distance field. Use it for a lit side, a shade side and a rim of light. Each lamp has a cone or a halo of light in the air and a pool on the ground. Each figure has a soft shadow. Texture: noise (4 octaves at most) for the snow ground, mist and sky curtains; small points of light on snow. Depth: 3 layers of scenery as soft dark shapes (hills, trees by domain repetition, houses with lit windows), 3 layers of bokeh, 3 layers of snow from a hash grid; each layer has its own blur. Face: an eye is a white shape with a pupil that moves, a highlight and a lid (a half-plane that comes down). Brows are small capsules that turn. The mouth is an arc with 2 controls (curve and open), which gives 5 shapes or more. Cost: use domain repetition, not long loops (rule 7).

**19 ink-brush** (2d, light ground = `paper`). Brush strokes with tapered ends. The width changes along one stroke from 2 to 26 px. A stroke end has dry-brush gaps. Ink is `night` and its dilutions (5 wash tones from 10% to 80%). 35% or more of the paper has no ink: bare paper is the snow, the mist and the sky. One accent hue only, on at most 5% of the frame; the brief names the thing. No outline round a wash. A thing appears by being painted: the stroke grows, the wash blooms in 0.5–1 s. Large motion is sparse and calm. No seal stamp, no writing.

Detail. A brief that starts with "Empty paper" describes the first second; after that the place is painted. Light: a pale wash on the side away from the light gives each form its shade. A snow form has bare paper on top and a pale wash below. A cast shadow is one pale stroke. A lamp or the moon is bare paper with a soft wash ring round it. Texture: paper fibres; wet edges where a wash stops; ink that pools at the end of a stroke; dry-brush for bark and rock; spatter. Depth: 4 layers by tone: far hills in the palest wash with a mist band of bare paper at their foot, middle trees in a middle tone, near things in dark strokes, a near branch or reed at the frame edge. Place: 8 marks or more that give the place (grass tips, a fence line, far trees, reeds, a path, stones, roofs). Face: use a thin brush (2–4 px). The eye is a dark dab with a bare-paper highlight and a lid stroke. Brows are single strokes. The mouth has 5 shapes. Snow in the air is spatter dots of 3 sizes and tones. Wind moves grass tips and loose stroke ends.

**20 flat-vector** (2d, light ground = `paper`). Mid-century geometric: every figure is built from circles, half-circles, triangles and rounded rectangles in flat colour, 25–40 shapes for a main character. No outlines. A slight print offset (a second copy of a shape in another hue, shifted 3–4 px) and a coarse grain give a screen-print feel. Motion is snappy and rhythmic with overshoot (`ease.back`); squash and stretch on impacts. Scene change: big flat shapes wipe across.

Detail. Light: each form has a flat shade shape on the side away from the light (the base mixed 15–20% with `night`) and a small flat light shape on the near side. Each thing on the ground has a long flat shadow at one angle. A lamp has 2–3 flat rings of light. Texture: grain; print offset; 3 flat patterns or more in a scene (stripes, dots, checks, zigzags) on clothes, roofs and hills. Depth: 5 layers of flat shapes; far hills are arcs in paler tones. Place: trees of stacked triangles, houses with windows, clouds as pills, a sun or a moon off-centre, 8 props or more. Snow is discs of 3 sizes. Face: an eye is a white circle, a pupil that moves and a highlight. The lid is a half-circle in the skin tone that comes down. Brows are small rounded bars that tilt. Cheeks are discs. The mouth is built of half-circles and bars, 5 shapes or more.

**21 crayon** (2d, light ground = `paper`). A child's drawing, made with much care: the whole page is coloured. Outlines are wax crayon, 5–7 px, with a broken grainy edge and a wobble of 3–4 px. Fills are loose scribble hatching in one direction; the hatching goes across the outline in places and leaves paper gaps. Outline and hatching boil on threes. Proportions are a child's: big heads, sausage limbs with mitten hands, a sun or a moon in a corner. The paper has a fine grain. Motion is pose to pose on threes.

Detail. Light: the corner sun, the moon or a lamp is the light, with rays or a yellow scribble ring. The side of a form away from it has a second, darker crayon layer. A dark scribble patch below each thing is its shadow. White crayon makes highlights and snow on top of colour. Texture: the paper grain breaks each stroke; hard and light pressure; 2–3 crayon layers on large areas (sky, ground). At most 15% of the page is bare paper. Place: a child fills the page: 10 props or more (houses with curtains and curls of smoke, trees, a fence, a path, clouds, stars, a kite, flowers in pots), each with a pattern or a small extra. Depth: far things are higher on the page, smaller and lighter; 4 layers that overlap. Face: big eyes with a white, a coloured iris, a pupil that moves, a highlight and lashes. A lid line comes down. Each eye has a brow. Cheeks are pink circles. The mouth has 5 shapes. An open hand has finger lines.

**22 tangram** (2d, either ground). Each figure is one tangram set of exactly 7 pieces: 2 big triangles, 1 middle triangle, 2 small triangles, 1 square, 1 parallelogram, if the brief does not give a different count. Pieces are painted wooden tiles, with a 2 px gap and no overlap. At most two sets are on the stage at one time; each set has its own 2–3 hues. To change the figure, the pieces lift, slide and rotate to new places in 0.6–1.2 s (`ease.inOut`), each on its own path. Between changes the figure moves as one rigid group with a small rock. Scenery is made of other flat geometric tiles in quiet tones, on a table surface. Each piece has a soft shadow.

Detail. Light: one lamp above the table. Each tile has a thickness of 4–6 px: its edges toward the light are lighter and its far edges are darker. Its top has a weak shine band. Its shadow points away from the lamp; when a tile lifts 6–12 px to move, its shadow goes farther and becomes softer. Texture: wood grain or brush marks on each tile; a table surface of wood, cloth or paper with its own marks. A "white ground" in a brief is a pale snow surface with soft relief and marks, not an empty area. Place: far hills of big pale triangles, trees of triangles, a moon tile, the wooden box of the set at an edge: 8 scenery things or more, all less saturated than the two sets. Snow dots fall at 3 sizes with small shadows on the table. Face: a figure has no mouth. Its head piece has one inlaid eye (radius 6–9 px): white, a pupil that moves, a lid that comes down. A single piece that is a character has an eye too. The feeling comes from the eye, the angle of the head piece, the gaps between the pieces (wide = happy, tight = cold or sad) and the rhythm of the rock.

**23 shadowbox** (2d, dark ground = `night`). A deep frame (border 40 px, `night`) holds 6–9 cut-paper layers with a light behind them. Each layer is one paper tone. Far layers are lighter and warmer; near layers are darker. A layer edge has a 2–3 px rim of light on the side of the light. Each layer puts a soft shadow on the layer behind it (blur 12–18 px). The light source (moon, lamp, window) glows in one hue; when it moves or changes, rims and tones change with it. Figures are cut-outs in a layer; they slide and hinge at joints (neck, shoulder, elbow, hip, knee, tail). The camera drifts at most 30 px for parallax.

Detail. Light: the light becomes weaker across each layer: 10–30% brighter near the source. Light comes through the cut-outs and makes soft bright beams in the air, with dust points. A second small light (a window, a lantern) is permitted in a near layer. Texture: paper grain; a thin white line on cut edges; fine cut work in each layer (twigs, fence pickets, window bars, paper snowflakes, grass); one layer of thin paper that lets light through, for mist or a far glow. The frame has wood grain and a weak reflection, as of glass. Place: 8 cut props or more across the layers. Snow is paper dots on 3 layers. Face: the eyes are cut-outs that the light comes through. A small paper island in the hole is the pupil; it moves. A lid is a flap that covers the top of the hole. A brow is a thin slit. The mouth is a slit with 5 shapes. Make each blur in `setup` (rule 7).

**24 block-print** (2d, light ground = `paper`). Linocut. 4–5 ink colours, each a flat layer: one dark key block and 3–4 colour blocks. The layers are out of register by 2–3 px. Where two inks overlap, they make a darker mixed colour. Shapes are bold. White gouge lines (2–4 px) give detail and texture inside an ink area. The ink cover is uneven: 5–10% of the paper shows through as speckles. No gradients. Motion is pose to pose on threes. A new thing is stamped in: it appears in 2 frames, scale 1.06 to 1. Skies and borders use repeated carved marks: dashes for snow, arcs for wind.

Detail. Light: the carving shows the light. On the lit side of a form the gouge lines are many and wide; on the far side the ink stays solid. A lamp is bare paper with carved rays. A cast shadow is a solid ink shape with a few cuts. Texture: 5 kinds of carved marks or more in a scene (parallel lines, cross cuts, points, curved lines along a form, wood-grain lines); small ridges of ink in cleared areas; a soft pressed edge where the block ends. Depth: far things are in the palest ink with fine cuts; near things are in the key block. Place: a carved border round the picture; 8 props or more; a sky full of carved lines; snow dashes of 3 sizes. Face: white cuts in dark ink, or dark marks on a pale ink: an eye with a white, a pupil that moves, a lid line and a highlight cut; brows; a mouth with 5 shapes. A new pose is a new cut of the block.

**25 sticker** (2d, light ground = `paper`). A page of a sticker album: ruled or dotted paper with a pale printed scene. Each figure is a sticker: bright shapes in 2–3 flat tones (base, shade shape, light shape), a white die-cut border 8–10 px, a soft shadow (offset 3 px), one diagonal gloss band at 12% white. A sticker does not bend. It moves by slide, hop, rotation ±10° and pose swap (a different sticker replaces it with a 3-frame pop). A main character has 8 pose stickers or more. Eyes, brows and mouth are small stickers on the head; they swap in 1 frame. A sticker corner can peel. Scene change: the page turns.

Detail. Light: all sticker shadows point one way; a corner that peels has a larger shadow and a pale back. The gloss band moves across a sticker when the sticker moves. Texture comes from sticker kinds: glossy, puffy (a soft shade and a large highlight), glitter (small fixed points; 5% of them change each 6 frames), foil (a slow shine band), paper tape with patterns. Use 3 kinds or more in a scene. Place: the printed scene on the page has 4 pale layers (sky, far, middle, ground). On it are 8 background stickers or more (trees, houses, clouds, stars, a lamp post) and pen lines (2 px). The page has holes or a spiral at one edge, a fold line and a small stain. Depth: the page print, the background stickers, the figures, a strip of tape or a large sticker that overlaps the frame edge, snow stickers of 3 sizes that fall. Face: the eye sticker has a white, a pupil and a highlight. The states of pupil and lid are different eye stickers (open, look left, look right, half, shut). The mouth has 5 stickers or more.

**26 stained-glass** (2d, dark ground = `night`). The picture is cells of translucent colour separated by dark lead lines 5–7 px wide. Each cell has a soft inner light gradient and a slight per-cell brightness difference. Glass paint is permitted on a cell: dark lines of 2–3 px and soft dark stipple, as on painted glass. Light is the actor: brightness travels from cell to cell, sweeps, or breathes. Shapes do not slide across cells; a moving subject is shown by which cells are lit. Frames are rectangular or round. Stories: a figure is a group of 20–40 cells in a medium shot (5–12 cells in a wide shot). It moves as light that goes from cell to cell of a fixed lead pattern. If the brief needs it, a figure can be a rigid leaded group that steps across one plain pane.

Detail. Light: a light source behind the glass (the moon, a lamp, dawn) is a soft bright area that can move; cells near it are brighter. Do not put it behind a head (section 12, tip 9). Bright cells have a soft glow across the lead next to them. The window puts patches of its colours on the sill or the ground below, and beams with dust points in the air. Dark cells still show their texture at 10–15%. Texture: 3 glass kinds or more (streaks, small bubbles, ripples, a hammered pattern); round glass jewels for stars and berries; solder points where lead lines meet; a thin highlight on the lead. Depth: sky cells are large and pale; scenery cells are of middle size; figure cells are small and saturated; a border band of pattern cells and the window frame (stone or wood, with snow on it) are in front. Seen from outside, snow falls in front of the window at 3 depths. Place: 8 scenery things or more in the glass (houses, trees, hills, a moon off-centre, clouds, stars). Face: glass paint draws the face: an eye with a lid line and a pupil that moves, brows, a mouth with 5 shapes, stipple shade on the far side of the head. The paint changes between poses with a cross-fade of 4 frames.

**27 blueprint** (2d, dark ground). A technical drawing. Ground = `night` mixed 30% with `a`. A fine grid: pitch 40 px, lines at 8% white. Objects are white lines in 3 weights: 4 px for outlines, 2.5 px for details, 1.5 px for far things, hatching and dotted hidden lines. The only fills are: section hatching, a white wash of 5–10% on the lit faces of a solid, and one highlight hue at 25% alpha on the thing that matters in this beat. Dimension arrows, centre lines, ticks, X marks and digits are welcome. Lines draw on along their length. Figures are line drawings with a small circle at each joint (neck, shoulder, elbow, hip, knee). Machines move smoothly at constant speed, like a diagram; figures move with eases.

Detail. Light: one light direction, as in a technical illustration. Outlines on the far side of a form are 4 px; outlines on the lit side are 2.5 px. The far side has section hatching at 45° (pitch 6–8 px). A lamp has dashed rings and thin ray lines. A cast shadow is hatching at the opposite angle. Texture: the sheet has soft blotches of ±4%, 2 fold lines, tape at the corners, a few smears, a border with ticks, and a title block that holds only digits and symbols. Depth: by line weight and brightness (far: 1.5 px at 35–50% white). Place: the room or the street is drawn completely in thin lines, with 8 props or more; some props have centre lines or dimension marks. Face: an eye is a circle with a pupil point that moves and a small highlight gap. The lid is an arc. The brow is a short line. The mouth has 5 shapes. A close-up is a detail circle: a ring with a larger drawing of the face, joined to the figure by a thin leader line.

**28 gouache-grain** (2d, either ground). Opaque shapes with no outlines; edges are slightly rough (1–2 px), with dry-brush marks at some edges. Shade is a speckle grain that fades across 20–40% of a shape, in one darker or lighter tone. Small details (eyes, whiskers, twigs) are thin lines of 2 px or small dabs. A scene uses 10–16 tones. Shapes are rounded, like a picture book; each large shape is built from 2–4 paint layers. Motion is smooth and gentle; ears, tails and scarves follow with a soft delay.

Detail. Light: each form has a shade grain on the side away from the light, and a light grain or light dabs on the near side. Its far edge has a thin band of the ground tone: light that comes back from the snow. Cast shadows are soft grain shapes in a cold hue. A lamp or a window has a warm grain halo and warms the snow below it. Texture: paper tooth across the frame; the brush direction differs for each surface (sky: long level sweeps; snow: soft dabs; trees: upright strokes; fur and feathers: short dabs along the form). Depth: 5–6 layers; far layers are paler and nearer to the sky tone. Place: picture-book scenes with 8 props or more. Face: an eye is a white dab, a dark pupil that moves and a point highlight. The lid is a dab in the skin or fur tone that comes down. Brows are short dabs. Cheeks are a soft grain blush. The mouth has 5 shapes.

**29 origami** (2d, either ground). Everything is folded paper: flat polygon facets, crease lines (1 px, darker), 4 tones or more for each model (lit, half, shade, deep in a fold). The paper has two sides: the back is `paper`, a second hue or a pattern. No curves. A thing appears or changes by a fold: a facet turns about a crease in 0.4–0.8 s. Draw the turn as a squash of the facet toward the crease, with the tone change at the half-way point. Figures move as folded models with hinge motions at their folds (wing, head, neck, legs, tail, ears). A soft shadow lies on a flat table or wall.

Detail. Light: the tone of a facet comes from its angle to the key light; when a part turns, its tones change. Cut edges have a thin light line. Cast shadows point away from the light and are longer and softer for higher things. A paper lantern or a paper house with a light inside glows through the paper (a warm tone, 15–25% brighter). Texture: fine paper fibres; 2 patterned papers or more in a scene (small squares, stripes, zigzag waves, checks); small wrinkles near sharp folds. Place: a table-top scene with a paper backdrop that has a pool of light: folded trees (stacked triangles), folded houses, ridges of folded hills, clouds; 8 props or more in 5 layers. Snow is small paper squares of 3 sizes that turn as they fall. Face: no curves, so the eye is a white rhomb with a smaller dark rhomb pupil that moves, and a small light triangle. The lid is a small flap that folds down. Brows are thin folded strips that tilt. The mouth is a beak or a jaw fold that opens, or a small mouth piece with 5 shapes.

**30 pointillist** (2d, either ground). The picture is only dots: radius 1.5–4 px, flat, on a jittered grid (pitch 5–8 px). A region has 4–6 hues side by side, not blended. No lines, no solid fills. Build the dot fields in `setup`. A figure that moves is a mask: the dots inside the mask take the hues of the figure. 10% of the dots change between two near hues each 4 frames (shimmer). Edges are soft: a main figure is at least 220 px tall in a medium shot.

Detail. Method: make 3 dot masks in `setup` (3 dot sets that do not overlap). Draw each figure that moves 3 times, each time in a different near hue, and cut each copy with one mask. Light: lit sides have warm light dots mixed in (30–50% of the dots); shade sides have cold dark dots mixed in; a cast shadow is the ground with cold dots mixed in. Next to a dark form, the background dots are lighter in a ring of 10–15 px, so the form stands out. A lamp is a ring of warm dots that become fewer with distance. Texture is the dot: use small dots (radius 1.5–2 px) for faces and small things and larger dots for sky and ground; give each surface its own hue mix. Depth: far regions are paler and colder; near regions have stronger contrast. Place: 8 props or more as dot regions; a dotted border of 16–24 px round the picture is welcome. Snow is white dots of 3 sizes that fall in front. Face: an eye is 16 px wide or more: light dots, a group of dark dots for the pupil that moves, 1 white highlight dot. The lid is skin dots across the top. A brow is a row of dark dots. The mouth is a row of dots with 5 shapes.

**31 pencil-flipbook** (2d, light ground = `paper`). Graphite pencil on paper with faint ruled lines; one corner shows the edge of the page stack. Lines are 1.5–5 px by pressure, grey (`night` at 40–90%), sketchy, with a second loose stroke. Shade has 5 tones: hatching, cross-hatching and soft smudge. The drawing boils on twos. One accent pencil colour, for one thing. Scene change: a page flip of 2–4 frames. A page trick is permitted when the brief names it: the page turns round, a rubber removes a thing, an arrow is drawn.

Detail. Light: hatching follows the form on the side away from the light; a smudge tone lies below the hatching. Highlights are strokes of clean paper that a rubber made inside a tone. A hatched cast shadow lies below each figure. Texture: paper tooth; pale construction lines and half-erased lines that stay; a thumb smudge at the corner where a hand holds the pages; many page lines at the stack edge; the drawing of the next page shows through at 3–5%. Depth: the background is drawn with a hard pencil (thin, 35–50% grey); the stage is drawn with a soft pencil (dark, thick). Place: a full drawn background with 8 props or more. Face: an eye has a lid line, lashes, a shaded iris, a pupil that moves and a highlight. Brows are several short strokes. The mouth has 5 shapes.

**32 folk-paint** (2d, either ground). Painted folk art on a wooden board or a tray. Figures are flat, in profile or three-quarter view. Decoration is rows of teardrop strokes, dots and comma strokes; each large shape carries decoration. Plants are symmetric with curled stems. A decorated border (30–40 px) frames the picture and can react to the story. The sun and the moon can have simple faces. Colour is flat with a slightly uneven paint cover. Motion is rhythmic: bob, sway, hop, with a clear pose for each beat. Decoration strokes can paint on one after the other.

Detail. Light: each teardrop or comma stroke has two tones, as from a brush with two colours. The light tone is on the side of the key light, on all strokes. A form has a row of darker strokes along its far edge and a thin light stroke along its near edge. A lamp, the sun or the moon has a ring of dots and strokes round it. Texture: wood grain shows weakly through thin paint; fine cracks in old paint; worn edges of the board; brush marks in large areas. Use 5 pattern kinds or more in a scene (teardrop rows, dot rows, scallops, cross lines, leaf sprays). Depth: flat bands that overlap, not perspective: the border in front, a sky band (sun or moon, stars as dot flowers, clouds as scrolls), a far band (hills with pattern), a middle band (trees, houses), the stage band. Place: 8 props or more; no area larger than 160 x 90 px is without decoration. Snow is white dot flowers of 3 sizes. Face: an eye is an almond shape with a white, an iris dot that moves, an upper lid stroke that comes down, and lashes. The brow is one curved stroke. The cheek is a round blush. The mouth has 5 shapes of small strokes.

**33 blob-shader** (glsl, either ground). One full-screen fragment shader. Figures are metaballs: circles joined with a smooth minimum (k = 0.08–0.2), so bodies merge and divide softly. Small metaballs make hands, feet, ears and tails. Toon shade in 4 flat tones by the direction of the surface, a thin darker rim, one highlight blob, a soft shadow below. At most 4 figures. Drive each beat from `u_time` with `smoothstep` between fixed times.

Detail. Light: get the direction of the surface from the gradient of the field; the 4 tones come from its angle to the key light. Add a rim of light on the far side and a warm edge where a lamp is near. The shadow on the ground is stretched away from the light. Texture: soft noise (4 octaves at most) on the ground and in the sky; small dents (tracks) and mounds in the snow; a weak speckle on the bodies. Depth: a sky gradient with cloud blobs and a sun or a moon off-centre, 2 layers of far hills, the stage, soft foreground mounds at the frame edge, snow blobs at 3 depths (the near blobs large and soft). Place: 6 props or more as blob groups (trees of stacked blobs, rocks, snow piles, a house with a lit window); the cost limit of rule 7 permits no more. Face: an eye is a white shape with a pupil that moves, a highlight and a lid that comes down. Brows are small capsules that turn. The mouth is a shape with 2 controls (curve and open), 5 shapes or more. A brief that says "dot eyes" means small eyes; they have these parts.

**34 tissue-collage** (2d, light ground = white). Pieces of hand-painted paper. Each piece shows paint marks: 2–4 hues in stripes, dabs, sponge marks or scratched lines inside one shape. The edge is slightly torn or cut. No outlines. No cast shadows; a paper-thickness shadow of 1–2 px at 10% black is permitted. Pieces overlap. Thin tissue lets the piece below show through and mixes the colours; thick paper is opaque. 25% or more of the ground stays white: the white is the snow and the air. Motion is on twos: pieces slide, rotate and drop into place with a small settle. A main figure has 15–30 pieces.

Detail. Light: there are no cast shadows, so use two papers for each form: a lighter painted paper on the side of the light and a darker paper on the far side. Below each figure lies a piece of pale blue or violet tissue as its ground shade. A lamp or the sun is a warm paper disc with torn ray pieces, off-centre. Texture: 6 different painted papers or more in a scene; a white fibre fringe on torn edges; wax crayon marks on top for small detail (whiskers, twigs, lashes). Place: the white is not empty: torn pale papers make snow hills in 2–3 tones and a sky band or sky patches, with 8 paper props or more. Depth: far pieces are pale tissue; near pieces are thick, saturated paper; a near piece overlaps the frame edge. Snow is torn white dots of 3 sizes; on the white ground each dot has a pale blue piece below it (section 12, tip 8). Face: an eye is a white piece, a dark pupil piece that moves, a lid piece that comes down and a small white highlight. Brows and lashes are crayon strokes. The mouth is a cut piece with 5 shapes.

**35 constellation** (2d, dark ground = `night`). The story happens in a night sky. A figure is 14–30 star dots in 4 sizes (radius 1.5–6 px, soft glow), joined by lines of 1.5–2.5 px with a weak glow. Inside the figure, thin lines (1 px, 15–25% alpha) draw the body as on an old star map, and a faint fill of the figure shape at 8–12% alpha makes it readable. A star figure moves as a rigid group with hinge motions at its joint stars (head, legs, tail, wings), or changes when single stars move. Things on the ground are dark silhouettes between y = 430 and y = 590. Twinkles are small and slow.

Detail. Light: the brightest 2–4 stars of a figure have thin spikes; stars differ in hue between the cold hue and the warm hue of the palette. The moon (off-centre, with marks on its face and a halo) puts a thin rim of light on the ground silhouettes and on hill tops. Lit windows are warm points with a small glow. Sky: a soft gradient; a band of star mist made with noise in `setup`; 2–3 soft colour clouds at 6–10% alpha; 800–1,500 small fixed stars in 3 layers that drift at different slow speeds; thin clouds that pass; a shooting star at most each 15 s. Ground: 3 layers (far hills; a town or a wood with roofs, chimneys, smoke and fences; a near hill) with 8 things or more. A ground character is a silhouette with a rim of light and a cut-out eye (style 6). Face of a star figure: each eye is a thin outline with one bright star as the pupil; the star moves in the outline to look. A blink dims the eye star to 30% over 4 frames and makes the outline flat. Brows are short thin lines. The mouth is a thin line or an arc of 3–5 small stars, with 5 shapes. A character that is one star shows 4 feelings by brightness, size, spikes and the rhythm of its pulse.

**36 silent-film** (2d, monochrome). Old film. The picture has one hue: tones from `night` to `paper`, tinted 15% with `a`. Add film grain (new each frame, low contrast), a few thin vertical scratches, dust specks, a soft vignette, and a brightness flicker of at most ±2% (rule 4). Figures are bold shapes in 8–10 tones with strong pantomime poses. Motion is on twos and slightly fast. Scene change: iris in, iris out, wipe. No title cards: the captions of the player do that job.

Detail. Light: studio light from one side. Each form has a lit side, a shade side and a hard highlight. Each figure throws a hard-edged shadow on the floor and a larger soft shadow on the back wall. Bright things (a lamp, a window, snow in light) have a soft glow round them. Texture: grain; scratches; dust; a hair at the frame edge for a few seconds; a frame that moves 1 px; rounded dark corners. Sets look painted and built: back walls with painted detail, 8 props or more, a floor with boards or a pattern. Depth: the back wall is slightly soft (make the blur in `setup`); the stage is sharp; a dark foreground thing (a curtain, a plant, the back of a chair) overlaps the frame edge; outdoor scenes have snow at 3 depths. Face: film make-up: large eyes with dark lids, a white, a pupil that moves and a highlight; thick brows with a large range; a mouth with 5 shapes or more. A close-up has an iris vignette round the face.

## 8. The scheme (100 stories)

**Styles.** 36 styles. 28 styles are used 3 times and 8 styles are used 2 times: 28 x 3 + 8 x 2 = 100.

- Stories 1 to 36 use the 36 styles in the order of section 7.
- Stories 37 to 72 use the same order again.
- Stories 73 to 100 use the 28 three-time styles, in the same order.
- The eight two-time styles are: lightboard, knit, glow-shader, tangram, stained-glass, pointillist, blob-shader, constellation. They are the styles with the tightest limits on what a figure can do.
- Result: two stories with the same style are at least 28 numbers apart. Each ten in sequence (1–10, 11–20, …) has ten different styles.

**Palettes.** 10 palettes, each used by exactly 10 stories.

- Two stories with adjacent numbers have different palettes.
- A style does not use the same palette two times. So no two stories share (style, palette).

**Premises.** No two stories share a premise. The plot shapes change through the set: a search, a wrong guess about a character, a job that fails, a secret helper, a fear that is not a danger, a gift that looks wrong, a thing that is late, a view from a different side.

**Table.** Each cell is story number (palette).

| # | style | tech | stories |
| --- | --- | --- | --- |
| 1 | cut-paper | 2d | 1 (holly), 37 (dawn), 73 (ginger) |
| 2 | neon-line | 2d | 2 (citrus), 38 (aurora), 74 (candy) |
| 3 | watercolor | 2d | 3 (aurora), 39 (frost), 75 (dawn) |
| 4 | pixel | 2d | 4 (midnight), 40 (holly), 76 (citrus) |
| 5 | lightboard | 2d | 5 (plum), 41 (citrus) |
| 6 | silhouette | 2d | 6 (dawn), 42 (midnight), 77 (frost) |
| 7 | clay | 2d | 7 (candy), 43 (plum), 78 (dawn) |
| 8 | isometric | 2d | 8 (frost), 44 (aurora), 79 (silver) |
| 9 | icing-cookie | 2d | 9 (ginger), 45 (holly), 80 (plum) |
| 10 | one-line | 2d | 10 (silver), 46 (candy), 81 (frost) |
| 11 | felt | 2d | 11 (holly), 47 (ginger), 82 (candy) |
| 12 | chalkboard | 2d | 12 (midnight), 48 (frost), 83 (citrus) |
| 13 | low-poly | 2d | 13 (frost), 49 (dawn), 84 (aurora) |
| 14 | knit | 2d | 14 (dawn), 50 (citrus) |
| 15 | halftone-comic | 2d | 15 (candy), 51 (holly), 85 (citrus) |
| 16 | frost-window | 2d | 16 (plum), 52 (midnight), 86 (silver) |
| 17 | wooden-toy | 2d | 17 (ginger), 53 (candy), 87 (plum) |
| 18 | glow-shader | glsl | 18 (midnight), 54 (citrus) |
| 19 | ink-brush | 2d | 19 (silver), 55 (frost), 88 (dawn) |
| 20 | flat-vector | 2d | 20 (citrus), 56 (aurora), 89 (candy) |
| 21 | crayon | 2d | 21 (holly), 57 (dawn), 90 (ginger) |
| 22 | tangram | 2d | 22 (aurora), 58 (silver) |
| 23 | shadowbox | 2d | 23 (plum), 59 (ginger), 91 (midnight) |
| 24 | block-print | 2d | 24 (holly), 60 (plum), 92 (silver) |
| 25 | sticker | 2d | 25 (candy), 61 (citrus), 93 (aurora) |
| 26 | stained-glass | 2d | 26 (midnight), 62 (aurora) |
| 27 | blueprint | 2d | 27 (frost), 63 (midnight), 94 (ginger) |
| 28 | gouache-grain | 2d | 28 (ginger), 64 (holly), 95 (frost) |
| 29 | origami | 2d | 29 (plum), 65 (silver), 96 (dawn) |
| 30 | pointillist | 2d | 30 (citrus), 66 (plum) |
| 31 | pencil-flipbook | 2d | 31 (silver), 67 (candy), 97 (aurora) |
| 32 | folk-paint | 2d | 32 (plum), 68 (holly), 98 (candy) |
| 33 | blob-shader | glsl | 33 (aurora), 69 (ginger) |
| 34 | tissue-collage | 2d | 34 (ginger), 70 (dawn), 99 (holly) |
| 35 | constellation | 2d | 35 (silver), 71 (midnight) |
| 36 | silent-film | 2d | 36 (frost), 72 (silver), 100 (midnight) |

**Data rules for `manifest.json`** (a session script examined each of them on 2026-12-11; all 100 entries passed):

- 100 entries, `n` = 1 to 100 in order. Each `slug` and each `title` occurs one time.
- `kind` = `story`. `tech` = `glsl` for glow-shader and blob-shader, `2d` for the others.
- `subject` is one of: snow, santa, animals, lights, newyear. Counts: snow 27, lights 17, animals 33, newyear 10, santa 13.
- `dur` is 45 to 90. Counts: 54 s x 12, 60 s x 79, 66 s x 9.
- `cast` has 1 to 4 entries.
- `brief` has 5 to 10 timed beats. No beat is longer than 14 s. The last beat ends at `dur − 3`; then a 3-second hold.
- `captions` has 4 to 8 entries (each story has 7). `t` is 1 or more. Two captions are 5 s or more apart. `t + 4.5` is not later than `dur`. A text has at most 8 words and at most 44 characters.
- A `silver` brief names its one red thing. No other brief does.
- The style and palette rules above.

## 9. Checks (`tools/check.mjs`)

For each piece: the page loads from `file://` with no console error and no network request;
three frames at different times are not blank and differ from each other; for a loop, the
difference between the last frame and frame 0 is not larger than a normal frame-to-frame step;
writes `posters/NNN.jpg`, a contact sheet with three frames per piece in `check/`, and
`check/report.json` (results plus a 64-bit average hash per poster for the near-duplicate check).
A clean exit code does not show an ugly or empty picture: someone must look at the contact sheets.

For the story set (not built on 2026-12-11): three frames do not show a story of 7 beats. The check
must render one frame for each caption (section 4, "Captions"). The check does not examine the
manifest data rules of section 8; a small script can do that. A reviewer plays each story one time
from start to end and answers three questions: is the problem clear before the twist, is the twist
visible without the captions, does each character end safe and happy.

## 10. State

- 2026-12-10: first spec (300 loops and stories in waves), player, build, check and gallery written. 14 pieces built. Paused by the owner ("pause at 10 animations").
- 2026-12-11: the owner changed the direction to 100 standalone stories (section 0). The Creative role wrote the 100 briefs, this spec and `outlines-001-010.md`. **No story is built. Waiting for the owner's go on the first 10 outlines.**

**The 14 old pieces (out of the new set)**

- Files exist in `src/`, `p/` and `posters/` for these numbers and old slugs: 001 snowman-scarf, 002 how-a-snowflake-grows, 007 sweater-snowfall, 008 snowball-juggle, 009 dawn-over-snowfield, 010 falling-through-flakes, 012 sleigh-flight-plan, 025 robin-in-the-birch, 036 lighthouse-in-the-snow, 038 disco-tree, 040 bokeh-tree, 043 eight-bit-fireworks, 044 clock-strikes-twelve, 048 party-popper.
- The manifest does not have their briefs. Their numbers belong to new stories. Only 001 keeps its slug, with a new brief.
- 008 and 040 are the Opus reference pieces for the form of a source file (section 12).
- The check result of 2026-12-10 (13 of 14 passed; 007 failed the loop seam) and the look notes for 9, 10, 25 and 38 are void: these pieces are not in the set.
- The lead must move `src/001-snowman-scarf.js`, the 14 old pages and the 14 old posters before the first build (section 0). The other 13 old source files stay.

**Not done**

- Captions in the player. The 100 stories. Haiku QA and near-duplicate check. The gallery was not opened in a browser. `README.md` is not updated. The GitHub repo is not created; nothing is pushed; Pages is not enabled.

## 11. Build log

(Each role appends short dated notes here through the lead session.)

- 2026-12-11, Creative role (Fable). The owner changed the direction: 100 standalone stories with plot, twist and surprise, each with a new cast, in different art styles, with short captions. Written: `manifest.json` (100 story entries; the 50 old entries are removed), `outlines-001-010.md`, and sections 0, 1, 5, 7, 8, 10 of this file; additions in sections 2, 3, 4, 9, 13. Scheme: 36 styles (28 x 3 + 8 x 2), 10 palettes x 10 stories, no (style, palette) pair two times. Examined: the required count check printed `100 100` (entries, different slugs); a session script examined the data rules of section 8 with no error. Not examined: no story was drawn, built or timed; `tools/build.mjs` and `tools/check.mjs` were not run. Story 1 keeps the slug `snowman-scarf` with a new 60-second brief. The 14 old pieces are out of the set; the lead must move `src/001-snowman-scarf.js` and the old pages and posters before the first build (section 0). Premises were compared by reading, not by a script; after a review, stories 87, 96 and 100 were written again to remove three near-duplicates. No file in `kit/`, `tools/`, `src/`, `p/` or `index.html` was changed. State: waiting for the owner's go on the first 10 outlines.

## 12. Kit reference

Written by the Player and checks role, 2026-12-10. Reference pieces: `src/008-snowball-juggle.js` (2d), `src/040-bokeh-tree.js` (glsl).

**`k` for 2d pieces** (`setup(k)` runs once; `draw(k, f, t, state)` every frame, inside `ctx.save()/restore()`)
- `k.ctx` 2D context, transform already set to logical 1280 x 720. Opaque canvas: paint the whole frame.
- `k.W` 1280, `k.H` 720, `k.dur` seconds, `k.frames` = dur x 30, `k.TAU` = 2 pi.
- `k.pal` `{night, paper, a, b, c, spark}` as `#rrggbb`. The table is in `tools/build.mjs` (only copy).
- `k.mix(hexA, hexB, x)` returns `#rrggbb` (so you can chain it). `k.alpha(hex, a)` returns `rgba(...)`.
- `k.rng(seed)` returns a function giving 0..1 (mulberry32). `k.hash(i)` 0..1 for any number. `k.noise(x, y)` 0..1 smooth value noise.
- `k.ease.in/out/inOut` (cubic), `back` (out, overshoot), `bounce` (out), `elastic` (out). Input and output 0..1.
- `k.clamp(x, a=0, b=1)`, `k.lerp(a, b, x)`, `k.map(x, a, b, c, d)`, `k.smooth(e0, e1, x)` (smoothstep).
- Added: `k.fract(x)` = x - floor(x) (also correct for negative x).
- `k.layer(w, h)` returns the 2D context of an offscreen canvas; draw it with `ctx.drawImage(layer.canvas, ...)`.

**GLSL pieces.** `frag` is a WebGL1 (GLSL ES 1.00) fragment shader without its header: you write your helper functions and `void main()`, and you set `gl_FragColor`. The player puts these 5 lines in front:
- `precision highp float;`
- `uniform float u_time;` seconds = f / 30
- `uniform float u_phase;` f / frames, 0 .. 1 (never reaches 1)
- `uniform vec2 u_res;` drawing-buffer size in pixels (use `gl_FragCoord.xy / u_res`)
- `uniform vec3 u_pal[6];` night, paper, a, b, c, spark, as 0..1
Compile errors show on the page and in the console, with line numbers counted in `frag`.

**Page hooks** (for tools; do not use them in a piece): `?t=<s>` draws frame round(s x 30) and sets `window.__ready = true`;
`window.__meta = {n, frames, dur, poster, kind, tech}`; `window.__show(f)` draws frame f and pauses.

**Commands**
- `node tools/build.mjs [n ...]` writes `p/NNN-slug.html`. No args: every piece with a src file. A syntax error prints file:line and that piece fails.
- `node tools/check.mjs [n ...]` writes `posters/NNN.jpg`, `check/sheet-AAA-BBB.jpg` (10 rows per sheet), merges `check/report.json`. Exit 1 if a piece failed. Safe to run in parallel on different numbers.
- Check thresholds: not blank = luminance std dev > 4 (0..255); different = mean RGB difference > 0.4; seam = diff(last, 0) <= max(3 x step, 0.5).
- Contract change: `step` is the largest consecutive difference over frames 0..6, not only diff(0, 1). Pixel pieces step every 2-3 frames and chalk boils every 2 frames, so diff(0, 1) can be 0 for a correct loop. `report.json` also keeps `step01`.
- The check uses Playwright's Chromium; if that build is not installed it falls back to installed Chrome, then Edge. It prints the browser it used. WebGL runs on SwiftShader (software).

**Tips for implementers**
1. Loops: compute `ph = t / k.dur` once and drive everything from it with whole-number counts. In 008 the throw interval is 1/3 s, so the 2 s pattern fits 5 times in 10 s exactly.
2. A grid that scrolls N whole cells per loop is not seamless by itself: new cells bring new random content. Wrap the cell id: `id.y = mod(id.y, N)` (040 dust). Before the fix, diff(last, 0) was 0.65 against a step of 0.38, and the check still printed PASS.
3. The 3 x factor lets a small jump pass. Read `seam` and `step` in `report.json` yourself: a good loop has seam about equal to step.
4. Grain and paper texture: make them once in `setup` on a small `k.layer` (320 x 180) and draw it scaled up with `imageSmoothingEnabled = false`. Do no per-pixel work in `draw`. (`drawMsMax` in `report.json` includes the pixel readback, so it is an upper limit, not a frame time.)
5. Do not use a backtick inside a GLSL comment: the frag is a JS template string, and the backtick ends it. The build reports it as a syntax error.
6. WebGL1: loop bounds must be constants (`for (int i = 0; i < 70; i++)`); index `u_pal` with a constant or a loop index only; no `round()`, use `floor(x + 0.5)`; `pow(x, y)` is undefined for x < 0, so write `x * x`.
7. Keep the GLSL cost low: about 70 discs x every pixel is the upper end. The check uses software GL, so a heavy shader makes the check slow, not the page.
8. White on the paper ground almost disappears. Give white shapes a print-offset copy in a palette hue (008 snowballs).
9. Look at your sheet before you report done. A centred circle behind a head reads as a halo (rule 1). Put suns and moons off-centre.
10. `draw` must set every canvas state it uses (`globalAlpha`, `filter`, composite). The player restores state after each frame, but a piece must never depend on the previous frame.

**Captions** (Opus, 2026-12-11). A manifest entry can have `captions: [{ "t": seconds, "text": "..." }]`, sorted by `t`, with `0 <= t < dur` and at most about 8 words each. The build fails a piece whose captions are not in this form, and it warns about a caption with more than 8 words. The player draws each caption from its `t` until the next caption's `t`, or until the end. Each caption fades in and out over 0.3 s, computed from the frame number only, so `?t=` freezes show it. The look is a centred dark rounded panel at 62% opacity at the bottom of the stage (bottom edge 48 px above the stage edge). The text is 44 px logical `system-ui, "Segoe UI", Arial, sans-serif` in near-white, at most 2 balanced lines; the font gets smaller only if 2 lines are not enough. Captions are drawn on a second canvas over the picture, for 2d and glsl pieces. A piece never draws words. `tools/check.mjs` measures only the picture canvas, so posters and sheets show no captions. A page with no `captions` makes no caption canvas and does not change.

**`k` for 3d pieces** (Opus, 2026-12-11). Source: `kit/k3d.js`. Example: `src/000-3d-test.js` (a felt figure reaches with IK, closes its fingers on a bauble, lifts it; snow, fog, lantern, contact shadows). The 3d `k` has all the helpers of the 2d `k` except `k.ctx`, plus:
- `k.THREE` (also `k.T`): all of three.js core. `k.scene`, `k.camera` (PerspectiveCamera, fov 35, 16:9, already in the scene), `k.renderer`.
- `k.color(x)` → `THREE.Color`. `x` is a palette role (`'a'`), a hex string or a Color.
- `k.tex(w, h, draw, {seed, color, repeat})` → CanvasTexture. `draw(g, r, w, h)` paints it once; `r` is a seeded rng. `color: true` for a colour map (sRGB); leave it false for bump and roughness maps.
- `k.mat.clay(c, extra)`, `k.mat.felt`, `k.mat.fur`, `k.mat.wood`, `k.mat.snow(c?, extra)`: physical materials with canvas bump and roughness textures, made once and shared. Felt and fur have sheen; clay has a soft clearcoat and fingerprints; snow has drift shading and glints. `extra` goes to `material.setValues`; `extra.repeat` tiles the textures (for a large ground use 6 to 10).
- `k.lump(geo, seed, amt, dents)`: hand-made lumps and thumb dents on a geometry, in setup. `k.mesh(geo, mat, shadow = true)`: a Mesh that casts and receives shadows.
- `k.lights({target, key, keyColor, keyI, fill, rim, amb, size, softness, env})`: hemisphere fill, a key light with a soft shadow (PCF, `shadow.radius` 5, map 2048, ortho box of half-size `size` around `target`), a fill, a rim, and soft reflections from a small room of palette panels (`env: false` to skip). Directions are offsets from the target; default key at upper left front. Returns `{hemi, key, fill, rim}`.
- `k.fog(colour, density)`: FogExp2 and the background in the same colour (the far layer of D3 fades into it).
- `k.glow(colour, size, opacity)`: an additive soft sprite for a lamp (D1 glow). Add a `THREE.PointLight` beside it for the pool of light.
- `k.contact(radius, {y, opacity, color})`: a soft dark disc on the ground (contact shadow, D1). Call `.place(x, z, h)` in `draw`; `h` = height above the ground (the disc grows and fades).
- `k.snow({layers, fall, wind, color, seed})`: 3 layers of flakes (far 240, middle 100, near 14 by default) as `THREE.Points`. They are a function of `f` and the camera: the kit moves them after `draw`. They stay fixed in the world (parallax) and wrap inside a box in front of the camera.
- `k.limb({a, b, r: [r1, r2], mat, seed})`: an arm or a leg: `.root` (shoulder) → `.mid` (elbow, at -a) → `.end` (wrist, at -b), segments along local -Y, ball joints. Add `.root` to a body part. Do not scale the chain.
- `k.ik2(limb, target, pole, wrist)`: closed-form 2-bone IK. The end goes to `target` (clamped to the reach), the middle joint bends toward `pole` (world points). `wrist` = `[rx, ry, rz]` (local) or `{world: quaternion, mix: 0..1}`. Same input, same pose.
- `k.aim(fwd, up)`: a world quaternion with local -Y along `fwd` and local +Z toward `up`. For a hand: `fwd` = where the fingers point, `up` = the back of the hand.
- `k.hand({size, fingers, side, mat})`: a palm (it faces local -Z), fingers of 3 bones and a thumb of 2. `.set(curl, spread, thumb)`: curl 0 open, 1 fist, or an array with one value for each finger. Put `.root` on `limb.end`. To hold a thing, put it at a point in the hand's frame each frame: `new THREE.Vector3(0, -0.5 * size, -0.17).applyMatrix4(hand.root.matrixWorld)` after `hand.root.updateWorldMatrix(true, false)`.
- **Resolution (changed 2026-12-11).** 3d pages draw at `devicePixelRatio`, capped at 1.5 (was 1). Measured on the owner's PC (screen 1920 x 1080 at 125% scaling, story 001, 180 frames): 11.4 ms median per frame at 1536 x 864, 15.6 ms median and 29.1 ms max at 1920 x 1080. The limit for 30 fps is 33.3 ms. Story 001 depth of field was halved: `aperture 0.0007, maxblur 0.0025`.
- `k.post({ao, dof: {focus, aperture, maxblur}})`: EffectComposer + GTAO (contact darkening) + Bokeh (depth of field) + OutputPass. Returns `{composer, ao, dof}`, or `null` when post is off. Set `dof.uniforms.focus.value` (distance) in `draw`. Snow, glows and contact discs are hidden from the AO and DOF depth renders. `k.postOn` tells if it is on.
- `k.gpu` (renderer name), `k.soft` (true on a software renderer).

Measured on 2026-12-11 with `src/000-3d-test.js` at 1280 x 720, frame 126. Time = median of 12 frames (SwiftShader) or 30 frames (RTX 3050), each ended by a 1-pixel `readPixels`. SwiftShader (the check): 620 ms per frame with post off (range 612–641), 2,060 ms with post on (range 1,994–2,090; the first frame 7,214 ms, shader compile). An earlier build without the sky sphere took 330–420 ms with post off; the cause of the rise was not measured, and other programs may have shared the CPU. RTX 3050 laptop, Chrome headless with D3D11: 8.5 ms post off (6.8–12.6), 15.6 ms post on (8.0–26.2). Determinism: show f, another frame, f again gives 0 different bytes on both renderers, post on and off. Two fresh loads: 0 different bytes on SwiftShader in 9 of 10 load pairs; 1 pair with post on gave a different hash (cause not found; not repeated in 3 later runs). On the RTX 3050, 29 to 95 of 3,686,400 bytes differ by 1 level between loads (driver rounding).

Tone mapping measurement: for the hues `a`, `b`, `c` of 4 palettes (holly, frost, citrus, plum) at light 1, `NeutralToneMapping` moves the hue 1.4° on average and `ACESFilmicToneMapping` 3.0°.

**The three.js bundle.** `kit/three.js` (732 KB, all of three.js 0.187.0 core, global `THREE`) and `kit/three-post.js` (48 KB, EffectComposer, RenderPass, GTAOPass, BokehPass, OutputPass, global `THREE_POST`, which reads `window.THREE`). To rebuild: `node tools/vendor-three.mjs <three package dir> <esbuild package dir>`. Version 0.187.0, not 0.186.1 as the research note says: only 0.187.0 was on this computer, and a download needs the owner's approval. A 3d page is about 830 KB with post.

**Build and check for 3d.** `tools/build.mjs` inlines, in this order: `kit/k3d.js` (it seeds `Math.random` first), `kit/three.js`, `kit/three-post.js` (only if the source contains `k.post(`), the player, the piece. `tools/check.mjs` prints `three r187 post off` for a 3d piece and keeps `three: {revision, post, gpu}` in `report.json`.

**Check: repeat test** (Opus, 2026-12-11, all techniques). The check draws the middle frame at full size, then the first frame, then the middle frame again, and compares the two middle frames byte for byte. `repeat 0B` = pass. A piece that keeps state between frames fails it.

**A test piece outside the manifest.** A file `src/NNN-slug.json` beside `src/NNN-slug.js` holds a manifest-style entry (`n`, `slug`, `title`, `caption`, `palette`, `kind`, `tech`, `dur`, optional `captions`). Build and check then take its number: `node tools/build.mjs 0`, `node tools/check.mjs 0`. The test piece is number 0. It is not in the gallery.

## 13. Agent brief for a Sonnet piece batch

**Changes for the story set (2026-12-11, Creative role).** The brief below is from the old plan. Use it with these changes:

- Give each agent a batch of story numbers, not one style. The first batch is stories 1 to 10: ten styles. Give one agent 1 or 2 stories, because a story source is 800 to 1,500 lines (changed from 2 or 3 on 2026-12-11).
- Binding sections are 4 (with "Stories" and "Captions"), 5, 7 (the common rules and the entry of the style) and 12.
- 008 and 040 show the form of a source file only. They are loops. Use the story reference that Opus builds (section 0) for beats and timing.
- The agent draws no words. Captions come from the player. The agent keeps the action above y = 590.
- Look at one frame for each beat and one frame for each caption time. Then play the story one time from start to end.
- Add to the final report for each story: is the twist visible without the captions (yes or no, and why).
- "One style per batch" and the style notes at the end of this section are from the old plan. Section 7 replaces the style notes.

The old brief (wave 1). It gave each agent one style and its open piece numbers:

- Read `HANDOFF.md` fully (sections 4, 5, 7 and 12 are binding), then your entries in `manifest.json` (the `brief` is the design: follow its content, timing and beats), then `src/008-snowball-juggle.js` (2D reference) or `src/040-bokeh-tree.js` (GLSL reference) for form and quality.
- Write `src/NNN-slug.js` for each of your numbers. Pieces of one style share the style rules, not the composition.
- The subject is large and readable: a piece is seen first as a 260-px-wide poster. Choose a `poster` time where the subject and the idea are clear.
- Work loop per piece: write, `node tools/build.mjs N`, `node tools/check.mjs N`, then open the contact sheet and the poster and look. A pass does not mean the picture is good. Read the seam numbers: the seam is about one normal step. Do at least one look-and-improve pass. For a story, look at 5 to 6 frames across the beats.
- Always pass your own numbers to build and check. Other agents work in the same folder.
- Write only your `src` files. No edit of `manifest.json`, `HANDOFF.md`, `kit/`, `tools/`, `index.html` or another agent's piece. No git command. Stop only a process you started, by PID. No local path or personal data in a file.
- Final report per piece: the PASS/FAIL line, the poster time, one sentence on what you saw in the sheet, and what you did not do, with the reason.

Style notes that were added to the brief: stained-glass — house windows and lanterns only. silhouette — spend the effort on outlines that read. knit — design each motif as a small bitmap and make it as large as the brief permits. watercolor — keep pooled edges and clean hues; build static washes once in `setup`. glow-shader — GLSL ES 1.00 limits (constant loop bounds, no bit operators); the headless check is slow because it uses software GL.
