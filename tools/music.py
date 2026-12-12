# python tools/music.py 001  ->  audio/001.mp3 from audio/001.plan.json (ElevenLabs music_v2)
import json, os, sys
from pathlib import Path
from elevenlabs import ElevenLabs

root = Path(__file__).resolve().parent.parent
key = next(l.split("=", 1)[1].strip() for l in (root / ".env").read_text().splitlines()
           if l.lower().startswith("elevenlabs_api_key="))
n = sys.argv[1]
plan = json.loads((root / "audio" / f"{n}.plan.json").read_text())
audio = ElevenLabs(api_key=key).music.compose(composition_plan=plan, model_id="music_v2")
out = root / "audio" / f"{n}.mp3"
with open(out, "wb") as fh:
    for chunk in audio:
        fh.write(chunk)
print(out, out.stat().st_size, "bytes")
