# Hearthlight

**05 A • The Smallest Christmas Gift**  
A3 is a 15-second, four-shot animatic of Pip and Biscuit. The production folder uses 902 to keep this study separate from the anthology numbering. The C ending is the story choice. A3 identifies the third animatic.

Open Story-902-A3.mp4 for the scored film. Hearthlight-A3.html embeds the same file and four stills. It starts muted. Use the speaker control for the score, arrow keys to step by one frame or the loop button to repeat the last four seconds.

| Seconds | Blender frames | Staging |
| --- | --- | --- |
| 0–5 | 1–150 | Pip slows and waits. Biscuit lifts his head. |
| 5–11 | 151–330 | Their noses meet. He shelters her with his tail. Her own tip falls just short of his paw. |
| 11–12.8 | 331–384 | Biscuit closes the gap. Only then does Pip curl her tail around his toe. |
| 12.8–15 | 385–450 | She looks up. He leans down and both close their eyes. |

## Rebuild in a fresh folder

The supplied Blender scene contains generated geometry, lights, materials, camera animation and 450 poses. The two tails use absolute shape keys. The score is synthesized separately and muxed into the movie. Blender shows the picture only.

Use Blender 5.3, Python with NumPy, SciPy, Pillow and Playwright, installed Chrome, FFmpeg and FFprobe. The render driver targets NVIDIA OptiX. Use a new directory to keep the original render and review intact. Run the following PowerShell commands from that directory after placing the source files there. Adjust the Blender path for your installation.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender -b -t 6 --factory-startup --python-exit-code 1 -P hearth.py -- bake 1280 9
& $blender -b -t 6 --factory-startup --python-exit-code 1 Hearthlight-A3.blend -P clearance.py -P verify.py
python audit.py --preflight
& $blender -b -t 6 --factory-startup --python-exit-code 1 Hearthlight-A3.blend -P driver.py -- 1 450 g
python score.py
ffmpeg -n -v error -framerate 30 -start_number 1 -i work/g%04d.png -i work/score.wav -c:v libx264 -threads 4 -preset fast -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 15 Story-902-A3.mp4
python audit.py
python screening.py
python playback.py
python offline_test.py
```

For quick stills use `& $blender -b --factory-startup -P hearth.py -- test 640 5 68 165 353 375 410 438`. The stills go into work. The render driver renders 375 first as a visual check. FFmpeg reads in numbered order. Persistent caching is disabled to avoid a material loss observed during earlier revisions.

## Source and review

- scene.py supplies the original cast and room. hearth.py replaces the earlier motion and segmented tails and sets all four shots. The approval reference is the studio cast still in evidence/cast0.png. The new continuous tails and the singled-out outer toe change the silhouettes slightly.
- verify.py checks reopened transforms, shape keys and anatomical joins. clearance.py measures separation between the two tails. audit.py compares every decoded frame with the lossless source and calculates the motion channels. plan.md describes tolerances.
- score.py synthesizes the score and fire bed at 48 kHz. screening.py makes the offline player. playback.py and offline_test.py test the encoded cut and the standalone player.
- The review uses zero-based decoded frames and end-exclusive ranges. Add one for Blender numbering. Each new encode needs fresh visual review and evidence because the existing files are tied to a specific SHA-256 hash.

Contacts use posed surfaces and sampled envelopes. The fur is stylized. There is no dynamic fur, cloth or soft-body solver. The far hind leg is hidden in the retriever's resting pose. The close shot deliberately crops much of the cast. Small contour and denoising changes can show at full resolution.

