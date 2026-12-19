# Generates one pronunciation clip per card word (MP3) with the edge-tts neural voice.
# Usage: python scripts/make_audio.py      (needs: python -m pip install edge-tts)
# Clips are committed under client/public/audio/ — this script is only how they were made.
import asyncio
from pathlib import Path

import edge_tts

VOICE = "en-US-AnaNeural"   # a clear, friendly child voice
RATE = "-12%"               # slightly slower than normal speech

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
