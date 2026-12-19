# Draws the PWA icons (192, 512, maskable 512) with no external libraries:
# a teal rounded tile with a cream speech bubble and three dots.
# Usage: python scripts/make_icons.py
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "client" / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

TEAL = (14, 124, 107)
TEAL_DARK = (10, 90, 78)
CREAM = (255, 246, 229)
CORAL = (217, 79, 43)
SUN = (224, 155, 0)


def inside_round_rect(x, y, x0, y0, x1, y1, r):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def in_triangle(px, py, a, b, c):
    def side(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])

    d1, d2, d3 = side((px, py), a, b), side((px, py), b, c), side((px, py), c, a)
    has_neg = d1 < 0 or d2 < 0 or d3 < 0
    has_pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (has_neg and has_pos)


def pixel(u, v, maskable):
    """Colour of the icon at normalised coordinates (u, v) in 0..1."""
    if not maskable and not inside_round_rect(u, v, 0.0, 0.0, 1.0, 1.0, 0.22):
        return (0, 0, 0, 0)

    # Teal tile with a slight vertical gradient.
    bg = tuple(int(TEAL[i] * (1 - 0.25 * v) + TEAL_DARK[i] * 0.25 * v) for i in range(3))

    # Maskable icons keep the artwork inside the central 80 % safe zone.
    scale = 0.8 if maskable else 1.0

    def s(val):
        return 0.5 + (val - 0.5) * scale

    # Three dots (checked first so they sit on top of the bubble).
    for cx, cy, colour in ((0.35, 0.42, TEAL), (0.5, 0.42, CORAL), (0.65, 0.42, SUN)):
        dx = (u - s(cx)) / scale
        dy = (v - s(cy)) / scale
        if dx * dx + dy * dy <= 0.052 ** 2:
            return (*colour, 255)

    # Speech bubble body and tail.
    if inside_round_rect(u, v, s(0.16), s(0.2), s(0.84), s(0.64), 0.16 * scale):
        return (*CREAM, 255)
    if in_triangle(u, v, (s(0.26), s(0.62)), (s(0.24), s(0.82)), (s(0.42), s(0.64))):
        return (*CREAM, 255)

    return (*bg, 255)


def render(size, maskable=False):
    ss = 2  # 2x2 supersampling for smooth edges
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            acc = [0, 0, 0, 0]
            for oy in range(ss):
                for ox in range(ss):
                    rgba = pixel((x + (ox + 0.5) / ss) / size, (y + (oy + 0.5) / ss) / size, maskable)
                    for i in range(4):
                        acc[i] += rgba[i]
            row.extend(int(c / (ss * ss)) for c in acc)
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        body = struct.pack(">I", len(data)) + tag + data
        return body + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


for name, size, maskable in (
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-maskable-512.png", 512, True),
):
    data = render(size, maskable)
    (OUT / name).write_bytes(data)
    print(f"wrote {name} ({len(data)} bytes)")
