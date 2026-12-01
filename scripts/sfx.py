"""Synthesizes the kit's sound effects from scratch (no samples, no licensing) into public/sfx/*.wav.

    python3 scripts/sfx.py
"""
import math
import os
import random
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
random.seed(7)


def blank(sec):
    return [0.0] * int(SR * sec)


def lowpass(x, fc):
    """One-pole low-pass; fc may be a number or a function of sample index."""
    y, out = 0.0, []
    for i, v in enumerate(x):
        f = fc(i) if callable(fc) else fc
        a = 1 - math.exp(-2 * math.pi * f / SR)
        y += a * (v - y)
        out.append(y)
    return out


def noise(sec):
    return [random.uniform(-1, 1) for _ in range(int(SR * sec))]


def add(dst, src, at=0.0, gain=1.0):
    o = int(at * SR)
    for i, v in enumerate(src):
        if o + i < len(dst):
            dst[o + i] += v * gain


def tone(sec, freq, decay, phase_fn=None):
    """Sine with exponential decay; freq may be a function of time."""
    out, ph = [], 0.0
    for i in range(int(SR * sec)):
        t = i / SR
        f = freq(t) if callable(freq) else freq
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * decay))
    return out


def env(x, fn):
    return [v * fn(i / SR) for i, v in enumerate(x)]


def save(name, x, peak=0.9):
    m = max(abs(v) for v in x) or 1
    x = [v / m * peak for v in x]
    # 4 ms fade-out so nothing clicks at the end
    fade = int(0.004 * SR)
    for i in range(fade):
        x[-1 - i] *= i / fade
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, f"{name}.wav"), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in x))
    print(f"{name}.wav  {len(x) / SR:.2f}s")


# Stamp / slam: low thump with a paper slap on top.
x = blank(0.45)
add(x, tone(0.45, lambda t: 40 + 75 * math.exp(-t * 18), 9))
add(x, env(lowpass(noise(0.08), 1800), lambda t: math.exp(-t * 70)), gain=0.7)
add(x, env(noise(0.03), lambda t: math.exp(-t * 160)), gain=0.25)
save("thud", x)

# Soft pop for labels appearing.
x = blank(0.12)
add(x, tone(0.12, lambda t: 520 + 600 * min(1, t / 0.025), 38))
add(x, env(lowpass(noise(0.01), 5000), lambda t: math.exp(-t * 400)), gain=0.15)
save("pop", x, peak=0.8)

# Whoosh for chapter cards: band of noise sweeping up then down.
dur = 0.75
n = noise(dur)
sweep = lambda i: 250 + 3200 * math.sin(math.pi * min(1, i / (SR * dur))) ** 2
band = [a - b for a, b in zip(lowpass(lowpass(n, sweep), sweep), lowpass(n, 180))]
save("whoosh", env(band, lambda t: math.sin(math.pi * t / dur) ** 2))

# Cash register: drawer clack, "ching" bell, a few coins.
x = blank(1.1)
add(x, env(lowpass(noise(0.06), 2500), lambda t: math.exp(-t * 60)), gain=0.8)
for f, d, g in [(2637, 5, 0.5), (3951, 6, 0.35), (5274, 8, 0.25), (7040, 10, 0.15)]:
    add(x, tone(0.95, f, d), at=0.11, gain=g)
for k in range(7):
    add(x, tone(0.05, random.uniform(5000, 8000), 90), at=0.18 + k * random.uniform(0.04, 0.08), gain=0.12)
save("cash", x)

# Typewriter: a burst of key strikes.
x = blank(1.25)
t = 0.0
for _ in range(10):
    add(x, env(noise(0.02), lambda s: math.exp(-s * 300)), at=t, gain=0.7)
    add(x, tone(0.03, random.uniform(1600, 2100), 120), at=t, gain=0.25)
    t += random.uniform(0.085, 0.14)
save("typewriter", x)

# Gavel: two hard wooden knocks.
x = blank(0.75)
for at in (0.0, 0.3):
    for f, g in [(185, 1.0), (610, 0.5), (1450, 0.25)]:
        add(x, tone(0.3, f, 28), at=at, gain=g)
    add(x, env(lowpass(noise(0.02), 4000), lambda s: math.exp(-s * 250)), at=at, gain=0.5)
save("gavel", x)

# Old camera shutter + flash whine.
x = blank(0.35)
add(x, env(noise(0.012), lambda s: math.exp(-s * 500)), gain=0.9)
add(x, env(lowpass(noise(0.1), 900), lambda s: math.sin(math.pi * s / 0.1)), at=0.02, gain=0.3)
add(x, env(noise(0.012), lambda s: math.exp(-s * 500)), at=0.13, gain=0.7)
add(x, tone(0.2, lambda s: 3000 + 2000 * s, 12), at=0.14, gain=0.06)
save("camera", x)

# Stock crash: falling tone with a wobble, slightly gritty.
dur = 1.2
x = tone(dur, lambda t: 110 + 620 * math.exp(-t * 2.4) + 6 * math.sin(t * 38), 1.2)
x = [math.tanh(2.2 * v) for v in x]
x = env(x, lambda t: min(1, t / 0.02) * (1 - t / dur) ** 0.6)
save("crash", x, peak=0.7)

# Paper shredder: grinding motor and shredded noise.
dur = 1.6
saw = [((i * 96 / SR) % 1) * 2 - 1 + 0.5 * (((i * 192 / SR) % 1) * 2 - 1) for i in range(int(SR * dur))]
grind = lowpass(noise(dur), 1600)
x = [0.5 * s + g * (0.6 + 0.4 * math.sin(i / SR * 2 * math.pi * 13)) for i, (s, g) in enumerate(zip(saw, grind))]
x = lowpass(x, 2400)
save("shred", env(x, lambda t: min(1, t / 0.08) * min(1, (dur - t) / 0.2)), peak=0.6)
