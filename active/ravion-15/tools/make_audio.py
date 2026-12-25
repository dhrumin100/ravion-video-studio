"""Synthesise the Ravion Lab music bed + sound effects (no licences needed).

Music: 112 BPM, A minor, Am F C G (one chord per bar), soft pad + plucked arpeggio + light kick/hat, 80 s.
Effects: whoosh 220->2200 Hz, ticks 1.5-2.4 kHz, stamp 180->70 Hz, ding 1320 Hz (AI) / 990 Hz (Automate),
impact (brand), click (button). 48 kHz stereo WAV into edit/public/sfx/.
usage: python make_audio.py <out_dir>
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def save(path: Path, x: np.ndarray, peak=0.9):
    x = np.asarray(x, np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * peak
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t_(d):
    return np.arange(int(SR * d)) / SR


def lowpass(x, a):
    """one-pole low-pass; a in (0,1], smaller = darker"""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def note_hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def music(out: Path, dur=80.0):
    bpm = 112
    beat = 60 / bpm
    bar = beat * 4
    n = int(SR * dur)
    L = np.zeros(n)
    R = np.zeros(n)
    # chords (midi): Am, F, C, G
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bass = [45, 41, 48, 43]
    nbars = int(dur / bar) + 1
    for b in range(nbars):
        c = chords[b % 4]
        s0 = int(b * bar * SR)
        seg = t_(bar + 0.6)
        env = np.minimum(1, seg / 0.35) * np.exp(-np.maximum(0, seg - bar) * 6)
        pad = np.zeros_like(seg)
        for k, m in enumerate(c):
            f = note_hz(m)
            det = 1 + (k - 1) * 0.0015
            pad += 0.5 * np.sin(2 * np.pi * f * det * seg) + 0.18 * np.sin(2 * np.pi * 2 * f * seg) + 0.07 * np.sin(2 * np.pi * 3 * f * seg)
        pad *= env * 0.16
        fb = note_hz(bass[b % 4])
        bs = (np.sin(2 * np.pi * fb * seg) + 0.3 * np.sin(2 * np.pi * 2 * fb * seg)) * np.exp(-seg * 1.2) * 0.22
        e = min(n, s0 + len(seg))
        L[s0:e] += (pad + bs)[: e - s0]
        R[s0:e] += (pad * 0.95 + bs)[: e - s0]
        # plucked arpeggio, eighth notes
        arp = [c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[2] + 12]
        for i, m in enumerate(arp):
            p0 = s0 + int(i * beat / 2 * SR)
            pt = t_(0.5)
            f = note_hz(m)
            pl = (np.sin(2 * np.pi * f * pt) + 0.25 * np.sin(2 * np.pi * 2 * f * pt)) * np.exp(-pt * 9) * 0.075
            e = min(n, p0 + len(pt))
            if p0 >= n:
                continue
            pan = 0.35 + 0.3 * (i % 2)
            L[p0:e] += pl[: e - p0] * (1 - pan) * 2
            R[p0:e] += pl[: e - p0] * pan * 2
        # kick on 1 and 3, hat on offbeats
        for k in range(4):
            k0 = s0 + int(k * beat * SR)
            if k0 >= n:
                continue
            if k in (0, 2):
                kt = t_(0.3)
                kick = np.sin(2 * np.pi * (50 + 70 * np.exp(-kt * 30)) * kt) * np.exp(-kt * 10) * 0.28
                e = min(n, k0 + len(kt))
                L[k0:e] += kick[: e - k0]
                R[k0:e] += kick[: e - k0]
            h0 = k0 + int(beat / 2 * SR)
            ht = t_(0.05)
            hat = rng.standard_normal(len(ht)) * np.exp(-ht * 90) * 0.03
            hat = hat - lowpass(hat, 0.3)
            e = min(n, h0 + len(ht))
            if h0 < n:
                L[h0:e] += hat[: e - h0]
                R[h0:e] += hat[: e - h0]
    fade = np.minimum(1, np.minimum(np.arange(n) / (SR * 1.0), (n - np.arange(n)) / (SR * 2.0)))
    save(out / "music.wav", np.stack([L * fade, R * fade], 1), peak=0.5)


def sfx(out: Path):
    # whoosh: noise through a band that sweeps 220 -> 2200 Hz
    d = 0.6
    t = t_(d)
    f = 220 * (10 ** (t / d))
    noise = rng.standard_normal(len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    band = noise * (0.6 + 0.4 * np.sin(ph))
    a = np.clip(f / SR * 2 * np.pi, 0.01, 0.9)
    y = np.empty_like(band)
    acc = 0.0
    for i, v in enumerate(band):
        acc += a[i] * (v - acc)
        y[i] = acc
    y = y - lowpass(y, 0.02)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    save(out / "whoosh.wav", y * env, peak=0.6)
    # tick
    t = t_(0.06)
    tick = np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120) + 0.3 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 160)
    save(out / "tick.wav", tick, peak=0.5)
    # stamp 180 -> 70 Hz
    t = t_(0.35)
    f = 70 + 110 * np.exp(-t * 18)
    st = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    st[: int(0.008 * SR)] += rng.standard_normal(int(0.008 * SR)) * 0.6
    save(out / "stamp.wav", st, peak=0.8)
    # dings
    for name, f0 in (("ding_ai", 1320), ("ding_auto", 990)):
        t = t_(1.0)
        dg = (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * f0 * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 4.5)
        save(out / f"{name}.wav", dg, peak=0.5)
    # impact
    t = t_(1.6)
    boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 2.8)
    hit = rng.standard_normal(len(t)) * np.exp(-t * 18) * 0.5
    save(out / "impact.wav", boom + lowpass(hit, 0.15), peak=0.85)
    # click
    t = t_(0.04)
    save(out / "click.wav", rng.standard_normal(len(t)) * np.exp(-t * 200) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 150), peak=0.5)


if __name__ == "__main__":
    o = Path(sys.argv[1])
    o.mkdir(parents=True, exist_ok=True)
    sfx(o)
    music(o)
    print("ok", sorted(p.name for p in o.glob("*.wav")))
