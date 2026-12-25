"""Check a splice run: re-transcribe every cut line and every stitched video, compare with the intended words.

usage: python tools/verify_splice.py <out_dir>   (skye-reels venv)
Prints, per line and per video, how closely Whisper's reading matches the intended text, and every word that differs.
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

out = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
model = WhisperModel("small.en", device="cpu", compute_type="int8")  # CUDA here lacks cublas64_12.dll
NUM = {"ten": "10", "three": "3", "forty": "40", "eight": "8", "five": "5", "six": "6", "seven": "7", "300": "300"}


def toks(text):
    t = re.sub(r"[^a-z0-9' ]", " ", text.lower().replace("-", " ").replace("%", " percent").replace("$", " "))
    return [NUM.get(w, w) for w in t.split()]


def read(path):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                                     check=True, capture_output=True).stdout, np.float32)  # PyAV 15 breaks av.open
    segs, _ = model.transcribe(a, language="en", beam_size=5, condition_on_previous_text=False, vad_filter=True,
                               initial_prompt="Ravion Lab. GPT-6.3 Astra. GPT-6.2 Sol. Zendesk. Nano Banana 3. CCTV.")
    return " ".join(s.text for s in segs)


def compare(want, got):
    a, b = toks(want), toks(got)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    diffs = [f"{op}: '{' '.join(a[i1:i2])}' -> '{' '.join(b[j1:j2])}'" for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    return sm.ratio(), diffs


plan = json.loads((ROOT / "script_audit" / "out" / "patch_plan.json").read_text(encoding="utf8"))
text = {o["pickup"]: o["new"] for v in plan for o in plan[v]["ops"] if o.get("pickup")}
print("== lines")
for wav in sorted((out / "lines").glob("P*.wav")):
    r, d = compare(text[wav.stem], read(wav))
    print(f"{wav.stem} {r:.2f} {'; '.join(d[:4])}")
print("== videos")
for mp3 in sorted(out.glob("v*.mp3")):
    want = " ".join(w["w"] for w in json.loads((out / f"{mp3.stem}.words.json").read_text(encoding="utf8"))["words"])
    r, d = compare(want, read(mp3))
    print(f"{mp3.stem} {r:.3f} {'; '.join(d[:8])}")
