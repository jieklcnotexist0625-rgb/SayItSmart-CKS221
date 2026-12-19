# Generates the spoken narrator prompts (MP3) with the same friendly US girl voice as the word
# clips (edge-tts, en-US-AnaNeural). Played by client/src/lib/speech.js through speakPrompt().
# Usage: python scripts/make_narrator.py      (needs: python -m pip install edge-tts)
import asyncio
from pathlib import Path

import edge_tts

VOICE = "en-US-AnaNeural"
RATE = "-10%"

# file name -> sentence spoken
PROMPTS = {
    "who": "Who is learning today? Tap your picture.",
    "pin": "Tap your three pictures in order.",
    "try-again": "Let's try again.",
    "almost": "Almost! Try again.",
    "well-done": "Well done!",
    "hello-aisyah": "Hello Aisyah! Tap your three pictures in order.",
    "hello-danish": "Hello Danish! Tap your three pictures in order.",
    "hello-meiling": "Hello Mei Ling! Tap your three pictures in order.",
    "packs-aisyah": "Hello Aisyah. Which pack shall we play? Tap a picture.",
    "packs-danish": "Hello Danish. Which pack shall we play? Tap a picture.",
    "packs-meiling": "Hello Mei Ling. Which pack shall we play? Tap a picture.",
    "well-done-aisyah": "Well done, Aisyah!",
    "well-done-danish": "Well done, Danish!",
    "well-done-meiling": "Well done, Mei Ling!",
}

OUT = Path(__file__).resolve().parent.parent / "client" / "public" / "audio" / "narrator"
OUT.mkdir(parents=True, exist_ok=True)


async def main():
    for name, text in PROMPTS.items():
        target = OUT / f"{name}.mp3"
        if target.exists() and target.stat().st_size > 1000:
            continue
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(target))
        print(f"wrote {target.name} ({target.stat().st_size} bytes)")


asyncio.run(main())
