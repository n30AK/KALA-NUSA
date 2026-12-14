#!/usr/bin/env python3
"""Generate two short original offline synthesis demos; no sampled recordings are used."""
import math
import random
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'assets'
RATE = 22050
SECONDS = 45
FRAMES = RATE * SECONDS


def bell_track():
    left = [0.0] * FRAMES
    right = [0.0] * FRAMES
    scale = [196.0, 220.0, 261.63, 293.66, 329.63]
    sequence = [0, 2, 1, 4, 3, 2, 0, 1, 3, 4, 2, 1, 0, 3, 2, 4, 1, 0]
    events = []
    for i, index in enumerate(sequence):
        events.append((.45 + i * 2.35, scale[index] * (1.0 if i % 6 else .5), .46 if i % 3 else .64, 3.7, i % 2))
    for start in (.3, 15.3, 30.3):
        events.append((start, 65.4, .22, 10.5, 0))
        events.append((start + 1.2, 98.0, .12, 7.0, 1))
    for start, freq, volume, duration, pan in events:
        start_frame = int(start * RATE)
        length = min(int(duration * RATE), FRAMES - start_frame)
        if length <= 0:
            continue
        for n in range(length):
            t = n / RATE
            attack = min(1.0, t / .018)
            envelope = attack * math.exp(-t * (1.08 if freq < 100 else 1.48))
            partials = (
                math.sin(2 * math.pi * freq * t) * .65
                + math.sin(2 * math.pi * freq * 2.01 * t + .1) * .22
                + math.sin(2 * math.pi * freq * 2.76 * t + .4) * .105
                + math.sin(2 * math.pi * freq * 3.91 * t + .2) * .055
            )
            sample = partials * envelope * volume
            idx = start_frame + n
            if pan:
                left[idx] += sample * .68
                right[idx] += sample
            else:
                left[idx] += sample
                right[idx] += sample * .68
    return left, right


def flute_track():
    left = [0.0] * FRAMES
    right = [0.0] * FRAMES
    scale = [220.0, 246.94, 293.66, 329.63, 369.99]
    sequence = [0, 2, 3, 1, 4, 3, 2, 0, 1, 3, 4, 2]
    noise = random.Random(20261213)
    for i, index in enumerate(sequence):
        start = .65 + i * 3.55
        start_frame = int(start * RATE)
        length = min(int(4.25 * RATE), FRAMES - start_frame)
        freq = scale[index]
        pan = -.12 if i % 2 == 0 else .12
        for n in range(length):
            t = n / RATE
            attack = min(1.0, t / .55)
            release = min(1.0, max(0.0, (4.25 - t) / .7))
            envelope = attack * release * (.77 + .23 * math.sin(math.pi * min(t / 4.25, 1.0)))
            vibrato = 1.0 + .0035 * math.sin(2 * math.pi * 4.2 * t)
            tone = (
                math.sin(2 * math.pi * freq * vibrato * t) * .73
                + math.sin(2 * math.pi * freq * 2 * vibrato * t) * .16
                + math.sin(2 * math.pi * freq * 3 * vibrato * t) * .045
            )
            # A faint synthesized breath-noise bed; this is not a sampled flute.
            breath = (noise.random() - .5) * .012
            sample = (tone + breath) * envelope * .31
            idx = start_frame + n
            left[idx] += sample * (1 - pan)
            right[idx] += sample * (1 + pan)
    # Soft, low drone to make the short melodic phrases feel connected.
    for n in range(FRAMES):
        t = n / RATE
        drone = (.018 * math.sin(2 * math.pi * 110 * t) + .008 * math.sin(2 * math.pi * 165 * t))
        left[n] += drone
        right[n] += drone
    return left, right


def write_wav(name, channels):
    left, right = channels
    peak = max(max(abs(v) for v in left), max(abs(v) for v in right), .001)
    gain = min(.88 / peak, 1.0)
    fade = RATE * 1.1
    out = bytearray()
    for i, (l, r) in enumerate(zip(left, right)):
        edge = min(1.0, i / fade, (FRAMES - 1 - i) / fade)
        l = max(-1.0, min(1.0, l * gain * edge))
        r = max(-1.0, min(1.0, r * gain * edge))
        out.extend(struct.pack('<hh', int(l * 32767), int(r * 32767)))
    target = OUT / name
    with wave.open(str(target), 'wb') as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(out)
    print(target, target.stat().st_size)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    random.seed(20261213)
    write_wav('gamelan-sintetis-refleksi.wav', bell_track())
    write_wav('suling-sintetis-refleksi.wav', flute_track())
