"""Christmas music bed for the v90 elves reel (synthesised, no licences).

120 BPM, C major, C Am F G (one chord per bar): warm pad, glockenspiel arpeggio, sleigh bells on eighths,
soft kick on 1 and 3. 60 s, 48 kHz stereo -> edit/public/sfx/music_xmas.wav.
The spec selects it with "music": "sfx/music_xmas.wav".
usage: python make_xmas_music.py <out_dir>
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from make_audio import SR, lowpass, note_hz, save, t_  # noqa: E402

rng = np.random.default_rng(25)


def glock(f, d=0.9):
    t = t_(d)
    # bar-like partials (inharmonic) give the bell colour
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)
         + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 10))
    return x * np.exp(-t * 4.5)


def sleigh(d=0.09):
    t = t_(d)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 0.6)                      # keep only the bright part
    jing = sum(np.sin(2 * np.pi * f * t) for f in rng.uniform(5200, 9200, 6)) / 6
    return (0.6 * n + 0.8 * jing) * np.exp(-t * 55)


def music(out: Path, dur=60.0):
    bpm = 120
    beat = 60 / bpm
    bar = beat * 4
    n = int(SR * dur)
    L = np.zeros(n)
    R = np.zeros(n)
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]   # C, Am, F, G
    bass = [48, 45, 41, 43]
    for b in range(int(dur / bar) + 1):
        c = chords[b % 4]
        s0 = int(b * bar * SR)
        if s0 >= n:
            break
        seg = t_(bar + 0.6)
        env = np.minimum(1, seg / 0.4) * np.exp(-np.maximum(0, seg - bar) * 6)
        pad = sum(0.5 * np.sin(2 * np.pi * note_hz(m) * (1 + (k - 1) * 0.0015) * seg)
                  + 0.15 * np.sin(2 * np.pi * 2 * note_hz(m) * seg) for k, m in enumerate(c))
        pad = pad * env * 0.14
        fb = note_hz(bass[b % 4])
        bs = (np.sin(2 * np.pi * fb * seg) + 0.3 * np.sin(2 * np.pi * 2 * fb * seg)) * np.exp(-seg * 1.1) * 0.22
        e = min(n, s0 + len(seg))
        L[s0:e] += (pad + bs)[: e - s0]
        R[s0:e] += (pad * 0.95 + bs)[: e - s0]
        arp = [c[0] + 24, c[1] + 24, c[2] + 24, c[1] + 24, c[0] + 36, c[2] + 24, c[1] + 24, c[2] + 24]
        for i, m in enumerate(arp):
            p0 = s0 + int(i * beat / 2 * SR)
            if p0 >= n:
                continue
            g = glock(note_hz(m)) * 0.06
            e = min(n, p0 + len(g))
            pan = 0.3 + 0.4 * (i % 2)
            L[p0:e] += g[: e - p0] * (1 - pan) * 2
            R[p0:e] += g[: e - p0] * pan * 2
        for k in range(8):                        # sleigh bells on every eighth, accent on the off-beat
            q0 = s0 + int(k * beat / 2 * SR)
            if q0 >= n:
                continue
            sb = sleigh() * (0.05 if k % 2 else 0.03)
            e = min(n, q0 + len(sb))
            L[q0:e] += sb[: e - q0] * 0.8
            R[q0:e] += sb[: e - q0] * 1.2
        for k in (0, 2):
            k0 = s0 + int(k * beat * SR)
            if k0 >= n:
                continue
            kt = t_(0.3)
            kick = np.sin(2 * np.pi * (50 + 70 * np.exp(-kt * 30)) * kt) * np.exp(-kt * 10) * 0.22
            e = min(n, k0 + len(kt))
            L[k0:e] += kick[: e - k0]
            R[k0:e] += kick[: e - k0]
    fade = np.minimum(1, np.minimum(np.arange(n) / (SR * 1.0), (n - np.arange(n)) / (SR * 2.0)))
    save(out / "music_xmas.wav", np.stack([L * fade, R * fade], 1), peak=0.5)


if __name__ == "__main__":
    o = Path(sys.argv[1])
    o.mkdir(parents=True, exist_ok=True)
    music(o)
    print("wrote", o / "music_xmas.wav")
