"""What does Santa actually say in each clip, and when? (faster-whisper, word timestamps)

Usage: <skye-reels venv python> heard.py clip1.mp4 [clip2.mp4 ...]
Prints one line per clip: the words with start/end seconds, so the edit can trim around the line.
"""
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel


def load(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def main() -> None:
    # CPU on purpose: the CUDA build here loads, then fails mid-run on a missing cublas64_12.dll
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    for p in sys.argv[1:]:
        segs, _ = model.transcribe(load(p), word_timestamps=True, vad_filter=False)
        words = [w for s in segs for w in (s.words or [])]
        line = " ".join(f"{w.word.strip()}[{w.start:.2f}-{w.end:.2f}]" for w in words)
        print(f"{p.split('/')[-1].split(chr(92))[-1]}: {line or '(no speech)'}", flush=True)


if __name__ == "__main__":
    main()
