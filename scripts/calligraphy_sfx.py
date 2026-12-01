"""Soundtrack for the calligraphy reveal (src/styles/calligraphy/CalligraphyReveal.tsx) -> public/sfx/calligraphy-reveal.wav

Brush-on-paper swishes per stroke, an ink-drop + bell for the dot, a shimmer for the gold sheen,
over a warm pad. Synthesized from scratch (no samples).

    python3 voiceover/calligraphy_sfx.py
"""
import math
import os
import random
import struct
import wave

SR = 44100
FPS = 30
STROKE_TIMES = [(12, 46), (36, 70), (60, 76), (70, 84), (80, 86), (84, 100)]
DOT_AT = 104
SHINE_AT = 122
DUR = 180 / FPS
N = int(SR * DUR)
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
random.seed(5)


def add(dst, src, at=0.0, gain=1.0):
    o = int(at * SR)
    for i, v in enumerate(src):
        if 0 <= o + i < len(dst):
            dst[o + i] += v * gain


def bandnoise(sec, lo, hi):
    """Noise between two one-pole filters (cheap band-pass); lo/hi may be functions of t."""
    a = b = 0.0
    out = []
    for i in range(int(SR * sec)):
        t = i / SR
        fl = lo(t) if callable(lo) else lo
        fh = hi(t) if callable(hi) else hi
        v = random.uniform(-1, 1)
        a += (1 - math.exp(-2 * math.pi * fh / SR)) * (v - a)
        b += (1 - math.exp(-2 * math.pi * fl / SR)) * (a - b)
        out.append(a - b)
    return out


def sine(f, sec, decay=0.0, phase=0.0):
    return [math.sin(2 * math.pi * f * i / SR + phase) * math.exp(-i / SR * decay) for i in range(int(SR * sec))]


mix = [0.0] * N

# Warm pad: A, C#, E, G# sines, swelling in and out.
for f, g in [(110, 1.0), (138.6, 0.5), (164.8, 0.6), (207.7, 0.3), (220, 0.4)]:
    s = [math.sin(2 * math.pi * f * i / SR) * (1 + 0.1 * math.sin(i / SR * 3 + f)) for i in range(N)]
    add(mix, [v * min(1, (i / SR) / 2.0) * min(1, (DUR - i / SR) / 1.2) for i, v in enumerate(s)], 0, 0.035 * g)

# Brush swish per stroke: band-passed noise whose brightness follows the pen speed (ease in-out).
for a, b in STROKE_TIMES:
    sec = (b - a) / FPS + 0.12
    T = (b - a) / FPS
    speed = lambda t, T=T: math.sin(math.pi * min(1, t / T)) if t < T else 0.0
    n = bandnoise(sec, lambda t, s=speed: 500 + 900 * s(t), lambda t, s=speed: 2500 + 4500 * s(t))
    env = [v * (0.15 + 0.85 * speed(i / SR)) * min(1, (sec - i / SR) / 0.1) for i, v in enumerate(n)]
    # paper grain: sparse ticks riding on the swish
    for k in range(int(sec * 120)):
        if random.random() < 0.5:
            p = int(random.uniform(0, sec) * SR)
            for j in range(40):
                if p + j < len(env):
                    env[p + j] += random.uniform(-1, 1) * 0.25 * math.exp(-j / 8) * speed(p / SR)
    add(mix, env, a / FPS, 0.55)

# Dot: low ink-drop "tok" and a soft bell.
t0 = DOT_AT / FPS
tok = [math.sin(2 * math.pi * (180 * math.exp(-i / SR * 30) + 120) * i / SR) * math.exp(-i / SR * 28) for i in range(int(SR * 0.3))]
add(mix, tok, t0, 0.7)
for f, g, dcy in [(880, 1.0, 2.2), (880 * 2.76, 0.35, 4.0), (880 * 5.4, 0.15, 6.0), (1320, 0.4, 2.8)]:
    add(mix, sine(f, 2.5, dcy), t0 + 0.01, 0.18 * g)

# Sheen: a run of high sparkle tinkles across the sweep, plus an airy breath.
for k in range(16):
    tt = SHINE_AT / FPS + k * 0.065 + random.uniform(-0.01, 0.01)
    f = random.choice([2637, 2960, 3322, 3520, 3951, 4434])
    add(mix, sine(f, 0.6, 9), tt, 0.05 + 0.03 * math.sin(k / 15 * math.pi))
air = bandnoise(1.2, 3000, 9000)
add(mix, [v * math.sin(math.pi * i / len(air)) for i, v in enumerate(air)], SHINE_AT / FPS, 0.12)

m = max(abs(v) for v in mix) or 1
mix = [math.tanh(v / m * 1.2) for v in mix]
m = max(abs(v) for v in mix)
mix = [v / m * 0.9 for v in mix]
fade = int(0.05 * SR)
for i in range(fade):
    mix[-1 - i] *= i / fade
os.makedirs(OUT, exist_ok=True)
with wave.open(os.path.join(OUT, "calligraphy-reveal.wav"), "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in mix))
print(f"reveal.wav  {len(mix) / SR:.2f}s")
