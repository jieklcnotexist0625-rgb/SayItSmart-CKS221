# Generates the short reward chime (a soft two-note bell) as a 16-bit mono WAV.
# Usage: python scripts/make_chime.py
import math
import struct
import wave
from pathlib import Path

RATE = 22050
DURATION = 1.1
OUT = Path(__file__).resolve().parent.parent / "client" / "public" / "audio" / "chime.wav"
OUT.parent.mkdir(parents=True, exist_ok=True)

samples = []
for i in range(int(RATE * DURATION)):
    t = i / RATE
    value = 0.0
    # Two bell notes: E6, then A6 a moment later. Each note decays exponentially.
    for freq, start, amp in ((1318.5, 0.0, 0.55), (1760.0, 0.18, 0.45)):
        if t >= start:
            dt = t - start
            envelope = math.exp(-dt * 5.0) * min(1.0, dt * 200.0)
            value += amp * envelope * (
                math.sin(2 * math.pi * freq * dt) + 0.35 * math.sin(2 * math.pi * freq * 2 * dt)
            )
    samples.append(struct.pack("<h", int(max(-1.0, min(1.0, value)) * 32767)))

with wave.open(str(OUT), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b"".join(samples))

print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")
