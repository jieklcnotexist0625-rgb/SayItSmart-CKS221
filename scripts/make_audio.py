# Generates one pronunciation clip per card word (MP3) with the edge-tts neural voice.
# Usage: python scripts/make_audio.py   (needs: python -m pip install edge-tts)
import asyncio
from pathlib import Path

import edge_tts

VOICE = "en-US-AnaNeural"
RATE = "-12%"

WORDS = [
    "cat", "dog", "fish", "bird", "duck", "cow", "frog", "bee",
    "apple", "banana", "orange", "grapes", "mango", "pear", "watermelon", "strawberry",
    "run", "jump", "eat", "drink", "sleep", "wash", "wave", "clap",
]

OUT = Path(__file__).resolve().parent.parent / "client" / "public" / "audio"
OUT.mkdir(parents=True, exist_ok=True)


async def main():
    for word in WORDS:
        target = OUT / f"{word}.mp3"
        if target.exists() and target.stat().st_size > 1000:
            continue
        await edge_tts.Communicate(word, VOICE, rate=RATE).save(str(target))
        print(f"wrote {target.name} ({target.stat().st_size} bytes)")


asyncio.run(main())
