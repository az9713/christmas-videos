# Christmas & New Year Animated Stories

**Watch them live: <https://az9713.github.io/christmas-videos/>**

Short animated stories for Christmas and New Year, for children of every background, or none.
All the animation is made with code. You can watch the stories and short films in your browser.

The plan is 100 stories. Each story has its own cast, a plot, a twist and a surprise, in one of 36 art styles.

## Gallery standard for new films

Every new film card has three actions in this order.

1. **Watch** opens the film. An optional video plays in the gallery, with the standalone player as a fallback.
2. **Making Of** opens a film-specific illustrated guide. Show how a scene evolved using keyframes, production evidence and plain-language explanations.
3. **Source** opens the film’s own code on GitHub.

For a standalone film, copy the Hearthlight entry in the `films` JSON block in `index.html`. Give it a unique slug and replace the metadata and paths. Use repository-relative paths for `poster`, `watch`, `makingOf`, the `source` directory and optional `video`. Omit `credit` if unused.

For a new numbered story, set `makingOf` in `manifest.json`. The gallery derives Watch and Source from the story number and slug. The original Snowman and legacy cards keep their existing layouts.

Run `node tools/check-films.mjs` before publishing. The build also checks the targets before updating the gallery list. Include all linked files in the commit and test the three actions on desktop and mobile.

## Stories

| No. | Story | Length | Style |
| --- | --- | --- | --- |
| 001 | [The Snowman Who Wanted a Scarf](https://az9713.github.io/christmas-videos/p/001-snowman-scarf.html) | 60 s | 3d clay, with captions and music |

1 of 100 stories is finished. Story 002, "The Lonely Traffic Light", has a design and is not built.

## Short films

| Film | Length | Story | Links |
| --- | --- | --- | --- |
| [Hearthlight](https://az9713.github.io/christmas-videos/pieces/902-hearthlight-a3/Hearthlight-A3.html) | 15 s | A hesitant kitten finds a warm spot beside a golden retriever on Christmas Eve. | [MP4](https://az9713.github.io/christmas-videos/pieces/902-hearthlight-a3/Story-902-A3.mp4) / [Blender scene and source](pieces/902-hearthlight-a3/) |

The Hearthlight player starts muted. Use the speaker control to hear the original score or the arrow keys to step through the animation.

## Earlier short pieces

These 14 pieces are from the first version of the project. They have no sound and no captions.

| Piece | Length |
| --- | --- |
| [The Snowman Who Wanted a Scarf](https://az9713.github.io/christmas-videos/old/p/001-snowman-scarf.html) | 36 s |
| [How a Snowflake Grows](https://az9713.github.io/christmas-videos/old/p/002-how-a-snowflake-grows.html) | 14 s |
| [Sweater Snowfall](https://az9713.github.io/christmas-videos/old/p/007-sweater-snowfall.html) | 12 s |
| [Snowball Juggle](https://az9713.github.io/christmas-videos/old/p/008-snowball-juggle.html) | 10 s |
| [Dawn Over the Snowfield](https://az9713.github.io/christmas-videos/old/p/009-dawn-over-snowfield.html) | 20 s |
| [Falling Through Flakes](https://az9713.github.io/christmas-videos/old/p/010-falling-through-flakes.html) | 15 s |
| [Sleigh Flight Plan](https://az9713.github.io/christmas-videos/old/p/012-sleigh-flight-plan.html) | 14 s |
| [Robin in the Birch](https://az9713.github.io/christmas-videos/old/p/025-robin-in-the-birch.html) | 20 s |
| [Lighthouse in the Snow](https://az9713.github.io/christmas-videos/old/p/036-lighthouse-in-the-snow.html) | 18 s |
| [Disco Tree](https://az9713.github.io/christmas-videos/old/p/038-disco-tree.html) | 10 s |
| [Bokeh Tree](https://az9713.github.io/christmas-videos/old/p/040-bokeh-tree.html) | 12 s |
| [8-Bit Fireworks](https://az9713.github.io/christmas-videos/old/p/043-eight-bit-fireworks.html) | 12 s |
| [Clock Strikes Twelve](https://az9713.github.io/christmas-videos/old/p/044-clock-strikes-twelve.html) | 12 s |
| [Party Popper](https://az9713.github.io/christmas-videos/old/p/048-party-popper.html) | 10 s |

There is also a [test page for the 3d kit](https://az9713.github.io/christmas-videos/p/000-3d-test.html).

## Story controls

Click the picture to start the sound. Browsers block sound until the first click.

| Key | Action |
| --- | --- |
| Space | Play or pause |
| ← / → | Go back or forward 5 seconds |
| M | Sound on or off |
| C | Captions on or off |
| F | Full screen |

Move the mouse to show the control bar. It also has a seek bar, the volume and the caption size.
The earlier pieces have fewer controls.

## How a page works

- Each page in `p/` has its code inside it. The only other file that it loads is the music track in `audio/`.
- The picture depends only on the frame number, at 30 frames per second. Add `?t=12.5` to the address to see the frame at 12.5 seconds.
- 2d stories use the canvas. 3d stories use [three.js](https://threejs.org) (MIT licence, see [`kit/THREE-LICENSE.txt`](kit/THREE-LICENSE.txt)).
- ElevenLabs made the music from the plans in `audio/*.plan.json`.

## Run it on your computer

```
python -m http.server 8000
```

Then open <http://localhost:8000/>.

To build and check (Node 18 or later, and Playwright installed globally):

```
node tools/build.mjs        # src/*.js + kit/*.js -> p/*.html
node tools/check.mjs        # posters, contact sheets, check/report.json
```

`python tools/music.py 001` makes a music track. It needs the `elevenlabs` package, and an ElevenLabs API key in a local `.env` file. Each run uses ElevenLabs credits.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | The gallery |
| `p/` | The built story pages |
| `src/` | The source of each piece |
| `kit/` | The player, the 3d kit and three.js |
| `audio/` | Music tracks and their plans |
| `posters/` | One picture for each gallery card |
| `manifest.json` | The briefs of the 100 stories (they tell the endings) |
| `tools/` | Build, check and music |
| `old/` | The earlier pieces |
| `HANDOFF.md` | The full spec and the work log |

Claude models (Anthropic) wrote the briefs and the code, with direction and review by the repository owner.
