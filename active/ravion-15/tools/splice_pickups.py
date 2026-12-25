"""Cut the ElevenLabs pickup lines out of one or more audio files and stitch them into the 15 voiceovers.

Reads script_audit/out/patch_plan.json (built by script_audit/build_scripts.py): for every video, which span of the
original recording to replace, delete, or where to add a line, and the text of each pickup line (P01..P44).

Steps
  1. decode the pickup files (44.1 kHz mono), join them, transcribe with word timestamps (faster-whisper small.en)
  2. find every pickup line by its text (character alignment, so "GPT-6.3" vs "GPT 6.3" or "ten" vs "10" don't matter)
  3. trim each line to its speech, at the silence around it, and match its loudness to the original voice
  4. in each original, find the exact speech edges near the cut (energy, not just Whisper's word times) and stitch:
     replace = keep the pause before, the new line, the pause after; add = the line plus a pause of the same length;
     delete = drop the sentence and the pause after it. 8 ms fades at every join (all joins sit in silence).
  5. write <out>/vNN.mp3, <out>/vNN.words.json (original words shifted + the new lines' words, with script spelling),
     <out>/lines/Pnn.wav (every cut line, to listen to) and <out>/splice_report.json

usage (skye-reels venv has faster-whisper):
  python tools/splice_pickups.py <out_dir> pickups_1.mp3 [pickups_2.mp3 ...]
  The order of lines doesn't matter. A retake goes in its own, later file: a line found in a later file wins.
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
HOP = 0.010  # energy frame, seconds
PAD = 0.020  # kept around speech edges
FADE = 0.008
MAXIN = 0.6  # longest pause kept inside a new line (ElevenLabs sometimes holds 1-1.5 s after a question)
MAXGAP = 0.8  # longest pause kept next to a new line (some originals hold 1.4-1.6 s)
PROMPT = ("Ravion Lab. OpenAI's new GPT-6.3 Astra. GPT-6.2 Sol. GPT-6 Astra. Zendesk. Nano Banana 3. CCTV. "
          "Comment the word stock, and we'll DM you a free Ravion Lab audit.")


def decode(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def env_db(x):
    n = int(HOP * SR)
    m = len(x) // n
    fr = x[: m * n].reshape(m, n)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)


def threshold(db):
    floor = np.percentile(db, 10)
    # 34 dB under the voice peaks: the PVC voice carries room noise and breaths at -60..-50 dBFS in its pauses
    return max(floor + 15, np.percentile(db, 95) - 34, -55)


def speech_runs(db, thr, min_gap=0.12, min_len=0.04):
    """Speech regions (frame index pairs), joining runs split by less than min_gap of quiet."""
    on = db > thr
    runs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            runs.append([i, j])
            i = j
        else:
            i += 1
    merged = []
    for r in runs:
        if merged and (r[0] - merged[-1][1]) * HOP < min_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [(a * HOP, b * HOP) for a, b in merged if (b - a) * HOP >= min_len]


def quietest(db, t0, t1, win=0.03):
    """Time of the quietest 30 ms between t0 and t1 (the natural place to cut)."""
    a, b = max(0, int(t0 / HOP)), min(len(db), int(t1 / HOP) + 1)
    if b - a < 3:
        return (t0 + t1) / 2
    k = max(1, int(win / HOP))
    seg = np.convolve(db[a:b], np.ones(k) / k, mode="same")
    return (a + int(np.argmin(seg))) * HOP


def onset_after(db, thr, t):
    i = int(t / HOP)
    while i < len(db) and db[i] <= thr:
        i += 1
    return i * HOP


def offset_before(db, thr, t):
    i = min(len(db) - 1, int(t / HOP))
    while i > 0 and db[i] <= thr:
        i -= 1
    return (i + 1) * HOP


def norm_chars(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


def char_map(words):
    """Concatenated normalised characters and, for each character, the index of its word."""
    chars, owner = [], []
    for k, w in enumerate(words):
        for c in norm_chars(w):
            chars.append(c)
            owner.append(k)
    return "".join(chars), owner


_MODEL = []


def transcribe(audio44):
    from faster_whisper import WhisperModel
    a16 = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-f", "f32le",
                          "-ar", "16000", "-ac", "1", "-"], input=audio44.tobytes(), check=True,
                         capture_output=True).stdout
    a16 = np.frombuffer(a16, np.float32)
    kw = dict(language="en", word_timestamps=True, beam_size=5, initial_prompt=PROMPT)
    try:
        if not _MODEL:
            _MODEL.append(WhisperModel("small.en", device="cuda", compute_type="float16"))
        segs = list(_MODEL[0].transcribe(a16, **kw)[0])
    except Exception:
        _MODEL[:] = [WhisperModel("small.en", device="cpu", compute_type="int8")]
        segs = list(_MODEL[0].transcribe(a16, **kw)[0])
    return [{"w": w.word.strip(), "s": w.start, "e": w.end} for s in segs for w in (s.words or [])]


def locate_lines(audio, words, lines):
    """For each pickup (id, text): (start, end) in the joined audio and per-script-word times, by char alignment."""
    script_words, line_of = [], []
    for li, (_, text) in enumerate(lines):
        for w in text.split():
            script_words.append(w)
            line_of.append(li)
    sc, sown = char_map(script_words)
    tc, town = char_map([w["w"] for w in words])
    sm = difflib.SequenceMatcher(None, sc, tc, autojunk=False)
    hit, nchar = {}, {}  # script word -> transcript word indices; matched character count
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            hit.setdefault(sown[a + k], set()).add(town[b + k])
            nchar[sown[a + k]] = nchar.get(sown[a + k], 0) + 1
    hit = {k: v for k, v in hit.items() if nchar[k] >= 0.6 * max(1, len(norm_chars(script_words[k])))}
    db = env_db(audio)
    thr = threshold(db)
    owner = [None] * len(words)  # transcript word -> line index, or "label" for spoken "Video 3, Line 2"
    for k, ts in hit.items():
        for t in ts:
            owner[t] = line_of[k]
    norm = [norm_chars(w["w"]) for w in words]
    for t in range(len(words)):
        if norm[t] == "video" and t + 3 < len(words) and norm[t + 2] == "line":
            for u in range(t, t + 4):
                owner[u] = "label"
    found = {}
    for li, (pid, text) in enumerate(lines):
        idx = [k for k in range(len(script_words)) if line_of[k] == li]
        matched = [k for k in idx if k in hit]
        if len(matched) < 0.6 * len(idx):
            found[pid] = None
            continue
        tf = min(hit[matched[0]])
        tl = max(hit[matched[-1]])
        # absorb unmatched transcript words only as far as the line has unmatched words at its edges
        lead = idx.index(matched[0])
        trail = len(idx) - 1 - idx.index(matched[-1])
        while lead > 0 and tf > 0 and owner[tf - 1] is None:
            tf -= 1
            lead -= 1
        while trail > 0 and tl + 1 < len(words) and owner[tl + 1] is None:
            tl += 1
            trail -= 1
        t_first, t_last = words[tf]["s"], words[tl]["e"]
        prev_e = words[tf - 1]["e"] if tf > 0 else 0.0
        next_s = words[tl + 1]["s"] if tl + 1 < len(words) else len(audio) / SR
        q0 = quietest(db, min(prev_e - 0.10, t_first - 0.15), t_first + 0.10) if tf > 0 else 0.0
        start = onset_after(db, thr, q0)
        q1 = quietest(db, t_last - 0.10, max(next_s + 0.10, t_last + 0.15)) if tl + 1 < len(words) else len(audio) / SR
        end = offset_before(db, thr, q1)
        times = []
        for k in idx:
            if k in hit:
                ts = sorted(hit[k])
                times.append([words[ts[0]]["s"], words[ts[-1]]["e"]])
            else:
                times.append(None)
        # fill unmatched words by spreading them between known neighbours
        known = [i for i, t in enumerate(times) if t]
        for i, t in enumerate(times):
            if t is None:
                lo = max([j for j in known if j < i], default=None)
                hi = min([j for j in known if j > i], default=None)
                t0 = times[lo][1] if lo is not None else start
                t1 = times[hi][0] if hi is not None else end
                gaps = (hi if hi is not None else len(times)) - (lo if lo is not None else -1)
                step = (t1 - t0) / gaps
                pos = i - (lo if lo is not None else -1)
                times[i] = [t0 + step * (pos - 1), t0 + step * pos]
        found[pid] = dict(start=max(0.0, start - PAD), end=min(len(audio) / SR, end + PAD + 0.01),
                          words=[{"w": script_words[k], "s": t[0], "e": t[1]} for k, t in zip(idx, times)],
                          matched=round(len(matched) / len(idx), 2))
    return found, thr


def fade(x):
    n = min(int(FADE * SR), len(x) // 2)
    if n > 0:
        r = np.linspace(0, 1, n, dtype=np.float32)
        x = x.copy()
        x[:n] *= r
        x[-n:] *= r[::-1]
    return x


def active_rms(x):
    db = env_db(x)
    thr = threshold(db)
    n = int(HOP * SR)
    fr = x[: len(db) * n].reshape(len(db), n)
    sel = fr[db > thr]
    return float(np.sqrt((sel ** 2).mean())) if sel.size else 1e-4


def tighten(audio, words, thr):
    """Trim a cut line to its speech and shorten any pause inside it to MAXIN; word times follow."""
    db = env_db(audio)
    runs = speech_runs(db, max(thr, np.percentile(db, 95) - 30))  # breaths in a pause count as pause here
    if not runs:
        return audio, words
    keep = []  # (t0, t1) of the clip to keep
    t0 = max(0.0, runs[0][0] - PAD)
    for (a, b), (c, _) in zip(runs, runs[1:]):
        if c - b > MAXIN:
            keep.append((t0, b + MAXIN / 2))
            t0 = c - MAXIN / 2
    keep.append((t0, min(len(audio) / SR, runs[-1][1] + PAD + 0.01)))
    out, starts, pos = [], [], 0.0
    for a, b in keep:
        starts.append(pos)
        out.append(fade(audio[int(a * SR): int(b * SR)]))
        pos += (int(b * SR) - int(a * SR)) / SR

    def move(t):
        for (a, b), st in zip(keep, starts):
            if t <= b:
                return st + max(0.0, t - a)
        return pos
    moved = [{**w, "s": move(w["s"]), "e": max(move(w["e"]), move(w["s"]) + 0.03)} for w in words]
    return np.concatenate(out), moved


def silence(sec):
    return np.zeros(int(round(sec * SR)), np.float32)


def main():
    out = Path(sys.argv[1])
    files = [Path(p) for p in sys.argv[2:]]
    plan = json.loads((ROOT / "script_audit" / "out" / "patch_plan.json").read_text(encoding="utf8"))
    lines = [(o["pickup"], o["new"]) for v in sorted(plan) for o in plan[v]["ops"] if o.get("pickup")]
    (out / "lines").mkdir(parents=True, exist_ok=True)

    # 1-2. transcribe each file and find the lines in it; a line found again in a later file replaces the earlier take
    clips, report = {}, {"files": [str(f) for f in files], "lines": {}, "videos": {}}
    for f in files:
        audio = decode(f)
        found, fthr = locate_lines(audio, transcribe(audio), lines)
        for pid, hit in found.items():
            if hit is None:
                continue
            a, b = int(hit["start"] * SR), int(hit["end"] * SR)
            clip, cw = tighten(audio[a:b].copy(), [{**w, "s": w["s"] - hit["start"], "e": w["e"] - hit["start"]}
                                                  for w in hit["words"]], fthr)
            clips[pid] = dict(audio=clip, words=cw)
            report["lines"][pid] = dict(file=f.name, start=round(hit["start"], 3), end=round(hit["end"], 3), matched=hit["matched"])
        print(f"{f.name}: found {sum(1 for h in found.values() if h)} lines")
    missing = [p for p, _ in lines if p not in clips]
    report["missing"] = missing
    if missing:
        print("MISSING pickup lines (not found in the audio):", " ".join(missing))

    # 3-4. stitch each video
    for vid in sorted(plan):
        wd = json.loads((ROOT / "transcripts" / f"{vid}.words.json").read_text(encoding="utf8"))
        W = wd["words"]
        orig = decode(ROOT / "audio" / f"{vid}.mp3")
        db = env_db(orig)
        thr = threshold(db)
        ref = active_rms(orig)
        dur = len(orig) / SR

        def onset(i):  # speech start of word i, searched from the quietest point before it
            lo = W[i - 1]["e"] - 0.10 if i > 0 else 0.0
            q = quietest(db, lo, W[i]["s"] + 0.10) if i > 0 else 0.0
            return max(0.0, onset_after(db, thr, q) - PAD)

        def offset(j):  # speech end of word j, searched back from the quietest point after it
            hi = W[j + 1]["s"] + 0.10 if j + 1 < len(W) else dur
            q = quietest(db, W[j]["e"] - 0.10, hi) if j + 1 < len(W) else dur
            return min(dur, offset_before(db, thr, q) + PAD)

        ops = sorted(plan[vid]["ops"], key=lambda o: (o["t0"], o["kind"] != "insert"))
        pieces, new_words, cursor, shift_log, skipped = [], [], 0.0, [], []
        t_out = 0.0

        def emit(x):
            nonlocal t_out
            pieces.append(fade(x))
            t_out += len(x) / SR

        segs = []  # (t0, t1, out_start) of every kept piece of the original

        def keep(t0, t1):  # copy original audio t0..t1
            if t1 <= t0:
                return
            segs.append((t0, t1, t_out))
            emit(orig[int(t0 * SR): int(t1 * SR)])

        def put(pid):
            c = clips[pid]
            gain = float(np.clip(ref / active_rms(c["audio"]), 0.5, 2.0))
            base = t_out
            for w in c["words"]:
                new_words.append({"w": w["w"], "s": round(base + w["s"], 3), "e": round(base + w["e"], 3), "new": pid})
            emit(c["audio"] * gain)
            return gain

        for o in ops:
            pid = o.get("pickup")
            if pid and pid not in clips:
                skipped.append(pid)
                continue
            if o["kind"] == "insert":
                j = o["at_word"]
                if j < 0:  # new line in front of the first word
                    a = onset(0)
                    keep(cursor, a)
                    g = put(pid)
                    emit(silence(0.5))
                    cursor = a
                elif j + 1 < len(W):
                    a = onset(j + 1)
                    pe = offset(j)
                    pause = float(np.clip(a + PAD - pe, 0.35, MAXGAP))
                    if pe >= cursor and a - pe > MAXGAP:
                        keep(cursor, pe + MAXGAP / 2)
                        cursor = a - MAXGAP / 2
                    keep(cursor, a)
                    g = put(pid)
                    emit(silence(pause))
                    cursor = a
                else:
                    end = offset(j)
                    keep(cursor, end)
                    emit(silence(0.55))
                    g = put(pid)
                    emit(silence(0.6))
                    cursor = dur
                shift_log.append(dict(op=o["kind"], pickup=pid, gain_db=round(20 * np.log10(g), 1)))
            elif o["kind"] == "replace":
                a = onset(o["w0"])
                b = offset(o["w1"])
                if o["w0"] > 0:  # shorten an over-long pause before the new line
                    pe = offset(o["w0"] - 1)
                    if pe >= cursor and a - pe > MAXGAP:
                        keep(cursor, pe + MAXGAP / 2)
                        cursor = a - MAXGAP / 2
                keep(cursor, a)
                g = put(pid)
                cursor = b
                if o["w1"] + 1 >= len(W):
                    emit(silence(0.6))
                    cursor = dur
                else:  # and after it
                    n = onset(o["w1"] + 1)
                    if n - b > MAXGAP:
                        cursor = n - MAXGAP
                shift_log.append(dict(op="replace", pickup=pid, cut=[round(a, 3), round(b, 3)], gain_db=round(20 * np.log10(g), 1)))
            elif o["kind"] == "cut":
                a = onset(o["w0"])
                b = onset(o["w1"] + 1) if o["w1"] + 1 < len(W) else dur
                keep(cursor, a)
                cursor = b
                shift_log.append(dict(op="cut", cut=[round(a, 3), round(b, 3)]))
        keep(cursor, dur)
        cut_idx = {k for o in ops if o["kind"] != "insert" and (not o.get("pickup") or o["pickup"] in clips)
                   for k in range(o["w0"], o["w1"] + 1)}
        for k, w in enumerate(W):  # every word not cut goes to the kept piece holding its middle (or the nearest)
            if k in cut_idx:
                continue
            mid = (w["s"] + w["e"]) / 2
            t0, t1, base = min(segs, key=lambda sg: 0 if sg[0] <= mid < sg[1] else min(abs(mid - sg[0]), abs(mid - sg[1])))
            s0 = min(max(w["s"], t0), t1)
            e0 = min(max(w["e"], s0), t1)
            new_words.append({"w": w["w"], "s": round(base + s0 - t0, 3), "e": round(base + e0 - t0, 3)})
        new_words.sort(key=lambda w: w["s"])
        audio = np.concatenate(pieces)
        peak = float(np.max(np.abs(audio)))
        if peak > 0.98:
            audio *= 0.98 / peak
        mp3 = out / f"{vid}.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a",
                        "libmp3lame", "-q:a", "2", str(mp3)], input=audio.astype(np.float32).tobytes(), check=True)
        new_dur = round(len(audio) / SR, 3)
        (out / f"{vid}.words.json").write_text(json.dumps({"duration": new_dur, "words": new_words}, indent=1,
                                                          ensure_ascii=False), encoding="utf8")
        report["videos"][vid] = dict(before=round(dur, 2), after=round(new_dur, 2), ops=shift_log, skipped=skipped)
        print(f"{vid}: {dur:.1f}s -> {new_dur:.1f}s  ({len(shift_log)} edits{', SKIPPED ' + ' '.join(skipped) if skipped else ''})")

    for pid, c in clips.items():
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        str(out / "lines" / f"{pid}.wav")], input=c["audio"].tobytes(), check=True)
    (out / "splice_report.json").write_text(json.dumps(report, indent=1), encoding="utf8")
    print(f"lines found {len(clips)}/{len(lines)}; report {out / 'splice_report.json'}")


if __name__ == "__main__":
    main()
