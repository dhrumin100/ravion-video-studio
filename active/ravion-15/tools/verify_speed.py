"""Check sped-up renders: voice-to-cue sync (Whisper on the render vs scaled word times) and a late-in-beat contact sheet.

usage (skye-reels venv): python tools/verify_speed.py <speed> v01 [v02 ...]
Prints per video: words matched, median offset, 90th-percentile spread, drift start->end.
Writes edit/out/verify/speed/<id>_late.jpg (one frame 0.5 s before each next cue; the exit wipe starts later).
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
speed = float(sys.argv[1])
ids = sys.argv[2:]
out = ROOT / "edit" / "out" / "verify" / "speed"
out.mkdir(parents=True, exist_ok=True)
model = WhisperModel("small.en", device="cpu", compute_type="int8")  # CUDA here lacks cublas64_12.dll


def norm(t):
    return re.sub(r"[^a-z0-9]", "", t.lower())


for vid in ids:
    src = ROOT / "renders" / "speed" / f"RavionLab_{vid}_x{sys.argv[1]}.mp4"
    W = json.loads((ROOT / "edit" / "src" / "words" / f"{vid}.json").read_text(encoding="utf8"))["words"]
    S = json.loads((ROOT / "edit" / "src" / "specs" / f"{vid}.json").read_text(encoding="utf8"))["beats"]
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                                     capture_output=True, check=True).stdout, np.float32)
    segs, _ = model.transcribe(a, language="en", word_timestamps=True, condition_on_previous_text=False, vad_filter=True)
    got = [(norm(w.word), w.start) for sg in segs for w in sg.words]
    exp = [(norm(w["w"]), w["s"] / speed) for w in W]
    sm = difflib.SequenceMatcher(None, [g[0] for g in got], [e[0] for e in exp], autojunk=False)
    d = np.array([got[x + k][1] - exp[y + k][1] for x, y, n in sm.get_matching_blocks() for k in range(n)])
    med = np.median(d)
    print(f"{vid}: {len(d)}/{len(exp)} words, offset {med:+.3f}s, 90% within {np.percentile(np.abs(d - med), 90):.3f}s, "
          f"drift {np.mean(d[-20:]) - np.mean(d[:20]):+.3f}s", flush=True)

    n = [norm(w["w"]) for w in W]
    cur, starts = 0, []
    for b in S:
        p = [norm(x) for x in b["at"].split() if norm(x)]
        k = next(i for i in range(cur, len(n) - len(p) + 1) if n[i:i + len(p)] == p)
        starts.append(W[k]["s"] / speed)
        cur = k
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                               capture_output=True, text=True).stdout)
    ts = [max(starts[k] + 0.5, (starts[k + 1] if k + 1 < len(starts) else dur) - 0.5) for k in range(len(starts))]
    tiles = []
    for k, t in enumerate(ts):
        f = out / f"_{vid}_{k:02d}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(src), "-frames:v", "1", "-vf", "scale=216:-1", str(f)])
        tiles.append(f)
    cols = 7
    inputs = sum([["-i", str(f)] for f in tiles], [])
    layout = "|".join(f"{(i % cols) * 216}_{(i // cols) * 384}" for i in range(len(tiles)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex",
                    "".join(f"[{i}:v]" for i in range(len(tiles))) + f"xstack=inputs={len(tiles)}:layout={layout}:fill=black",
                    str(out / f"{vid}_late.jpg")])
    for f in tiles:
        f.unlink()
