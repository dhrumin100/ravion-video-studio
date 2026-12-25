"""Transcribe every audio/vNN.mp3 with word timestamps.

Writes transcripts/vNN.txt (plain text) and transcripts/vNN.words.json:
  {"duration": s, "segments": [{"s","e","text"}], "words": [{"w","s","e","seg"}]}
Audio is decoded with ffmpeg (faster-whisper + PyAV 15 breaks on open(); see skye-reels lab notes).
Usage: python transcribe.py <project_dir> [vNN ...]
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.float32)


def main() -> None:
    root = Path(sys.argv[1])
    only = set(sys.argv[2:])
    out = root / "transcripts"
    out.mkdir(exist_ok=True)
    try:
        model = WhisperModel("small.en", device="cuda", compute_type="float16")
        dev = "cuda"
    except Exception:
        model = WhisperModel("small.en", device="cpu", compute_type="int8")
        dev = "cpu"
    print("device", dev, flush=True)
    for mp3 in sorted((root / "audio").glob("v*.mp3")):
        name = mp3.stem
        if only and name not in only:
            continue
        audio = load(mp3)
        try:
            segs, _ = model.transcribe(audio, language="en", word_timestamps=True, beam_size=5, vad_filter=False)
            segs = list(segs)
        except Exception as e:  # CUDA runtime libs missing -> retry on CPU
            if dev == "cuda":
                print("cuda failed, cpu fallback:", e, flush=True)
                model = WhisperModel("small.en", device="cpu", compute_type="int8")
                dev = "cpu"
                segs, _ = model.transcribe(audio, language="en", word_timestamps=True, beam_size=5)
                segs = list(segs)
            else:
                raise
        words, seglist = [], []
        for i, s in enumerate(segs):
            seglist.append({"s": round(s.start, 3), "e": round(s.end, 3), "text": s.text.strip()})
            for w in s.words or []:
                words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "seg": i})
        text = " ".join(x["text"] for x in seglist)
        (out / f"{name}.txt").write_text(text + "\n", encoding="utf-8")
        (out / f"{name}.words.json").write_text(
            json.dumps({"duration": round(len(audio) / 16000, 3), "segments": seglist, "words": words}, indent=1),
            encoding="utf-8",
        )
        print(f"{name}: {len(words)} words, {len(audio)/16000:.1f}s", flush=True)


if __name__ == "__main__":
    main()
