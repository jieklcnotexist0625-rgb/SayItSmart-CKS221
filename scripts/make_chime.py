# Generates the short reward chime (a soft two-note bell) as a 16-bit mono WAV.
# Usage: python scripts/make_chime.py
import math
import struct
import wave
from pathlib import Path

RATE = 22050
DURATION = 1.1
out = Path(__file__).resolve().parent.parent / "client" / "public" / "audio" / "chime.wav"
out.parent.mkdir(parents=True, exist_ok=True)

frames = []
for i in range(int(RATE * DURATION)):
    t = i / RATE
    # Two bell notes: E6 then A6, the second starting at 0.18 s.
    value = 0.0
    for freq, start, amp in ((1318.5, 0.0, 0.55), (1760.0, 0.18, 0.45)):
        if t >= start:
            dt = t - start
            env = math.exp(-dt * 5.0) * min(1.0, dt * 200.0)
            value += amp * env * (math.sin(2 * math.pi * freq * dt) + 0.35 * math.sin(2 * math.pi * freq * 2 * dt))
    value = max(-1.0, min(1.0, value))
    frames.append(struct.pack("<h", int(value * 32767)))

with wave.open(str(out), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b"".join(frames))

print(f"wrote {out} ({out.stat().st_size} bytes)")
