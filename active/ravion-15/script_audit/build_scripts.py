"""Build SCRIPTS_v3.md (original vs revised, every change timed) and out/patch_plan.json (for the splicer).

usage: python build_scripts.py
"""
import json
import re
import subprocess
import sys
from pathlib import Path

from patches import CHANGES, LATER

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
HOOKFIX = 'C:/Users/NewAdmin/AppData/Local/Temp/claude/s/626260308930/scratchpad/igfix/hookscore.py'
TITLES = {k: v['title'] for k, v in json.loads((HERE / 'analysis.json').read_text(encoding='utf8')).items()}
OLD_HOOK = {k: v['hook_fixed']['score'] for k, v in json.loads((HERE / 'out' / 'results.json').read_text(encoding='utf8')).items()}
FIX = [('Claude Douay', 'Claude Duet'), ('Kirti', 'kurti'), ('RaveonLab', 'Ravion Lab'), ('RavianLab', 'Ravion Lab'),
       ('$5 .26', '$5 to 26 cents'), ('AI6', 'AI six'), ('chat GPT', 'ChatGPT'), ('follow -up', 'follow-up'),
       ('full -time', 'full-time'), ('10 %', '10%'), ('skydive', 'Skydive')]


def norm(t):
    return re.sub(r"[.,?!:;\"]", '', t.lower().replace('’', "'")).strip()


def fixtext(s):
    for a, b in FIX:
        s = s.replace(a, b)
    return s


def find(toks, phrase, start=0):
    p = [norm(x) for x in phrase.split()]
    for i in range(start, len(toks) - len(p) + 1):
        if toks[i:i + len(p)] == p:
            return i, i + len(p) - 1
    raise ValueError(f'phrase not found: {phrase!r}')


def hookscore(h):
    o = subprocess.run([sys.executable, '-I', HOOKFIX, '--hook', h, '--json'], capture_output=True, text=True, encoding='utf8').stdout
    return json.loads(o)['score']


plan, md_videos, pickups, summary = {}, [], [], []
orig_chars = pick_chars = 0
pid = 0
for vid in sorted(CHANGES):
    d = json.loads((ROOT / 'transcripts' / f'{vid}.words.json').read_text(encoding='utf8'))
    W, dur = d['words'], d['duration']
    toks = [norm(w['w']) for w in W]
    orig_text = fixtext(' '.join(w['w'] for w in W))
    orig_chars += len(orig_text)
    rate = len(W) / dur
    ops, rows = [], []
    for c in CHANGES[vid]:
        if c['kind'] == 'insert':
            j = find(toks, c['before'])[0] - 1 if 'before' in c else find(toks, c['after'])[1]
            t = 0.0 if j < 0 else (W[j]['e'] + W[j + 1]['s']) / 2 if j + 1 < len(W) else dur
            op = dict(kind='insert', at_word=j, t0=round(t, 3), t1=round(t, 3), orig='')
        else:
            i, _ = find(toks, c['a'])
            _, j = find(toks, c['b'], i)
            t0 = (W[i - 1]['e'] + W[i]['s']) / 2 if i > 0 else 0.0
            t1 = (W[j]['e'] + W[j + 1]['s']) / 2 if j + 1 < len(W) else dur
            op = dict(kind=c['kind'], w0=i, w1=j, t0=round(t0, 3), t1=round(t1, 3), orig=fixtext(' '.join(w['w'] for w in W[i:j + 1])))
        if c['kind'] != 'cut':
            pid += 1
            op['pickup'] = f'P{pid:02d}'
            op['new'] = c['new']
            pickups.append((op['pickup'], vid, c['new']))
            pick_chars += len(c['new'])
        op['why'] = c['why']
        ops.append(op)
    plan[vid] = dict(duration=dur, ops=ops)

    # revised text, marked: ~~cut~~ and **new**
    by_start = {o.get('w0'): o for o in ops if o['kind'] != 'insert'}
    by_after = {o['at_word']: o for o in ops if o['kind'] == 'insert'}
    out, k = [], 0
    if -1 in by_after:
        out.append(f"**{by_after[-1]['new']}**")
    while k < len(W):
        if k in by_start:
            o = by_start[k]
            out.append(f"~~{o['orig']}~~" + (f" **{o['new']}**" if o.get('new') else ''))
            k = o['w1'] + 1
            continue
        out.append(fixtext(W[k]['w']))
        if k in by_after:
            out.append(f"**{by_after[k]['new']}**")
        k += 1
    revised = ' '.join(out)
    clean = re.sub(r'~~.*?~~ ?', '', revised).replace('**', '')
    removed = sum(o['t1'] - o['t0'] for o in ops)
    added = sum(len(o.get('new', '').split()) / rate + 0.45 for o in ops if o.get('new'))
    new_dur = dur - removed + added
    hook_op = next(o for o in ops if o.get('new') and o['t0'] == 0)
    new_hook = re.split(r'(?<=[.?!])\s+', hook_op['new'])
    new_hook = ' '.join(new_hook[:2])
    hs = hookscore(new_hook)
    summary.append((vid, len(ops), sum(1 for o in ops if o.get('pickup')), OLD_HOOK[vid], hs, dur, new_dur))
    rows_md = '\n'.join(
        f"| {o.get('pickup', '—')} | {o['t0']:.2f}{'' if o['kind'] == 'insert' else f'–{o[chr(116) + chr(49)]:.2f}'} s | {o['kind']} | {('“' + o['orig'] + '”') if o['orig'] else '(after this point)'} | {('“' + o['new'] + '”') if o.get('new') else '(nothing)'} | {o['why']} |"
        for o in ops)
    md_videos.append(f"""## {vid} · {TITLES[vid]}

**Hook score** {OLD_HOOK[vid]:.0f} → **{hs:.0f}** · **length** {dur:.1f} s → about {new_dur:.1f} s

**Your original (as recorded)**

> {orig_text}

**Revised** (~~struck~~ = cut from your recording · **bold** = new pickup line · everything else = your audio, untouched)

> {revised}

**Clean read of the revised script**

> {clean}

| Pickup | Where in your audio | Action | Your words | New words | Why |
|---|---|---|---|---|---|
{rows_md}
""")

(HERE / 'out' / 'patch_plan.json').write_text(json.dumps(plan, indent=1, ensure_ascii=False), encoding='utf8')

save = 100 * (1 - pick_chars / orig_chars)
sum_md = '\n'.join(f"| {v} | {TITLES[v]} | {n} | {p} | {a:.0f} → **{b:.0f}** | {d:.1f} s → ~{nd:.1f} s |" for v, n, p, a, b, d, nd in summary)
ref = '\n'.join(f'| {p} | {v} | {t} |' for p, v, t in pickups)
paste = '\n<break time="1.5s" />\n'.join(t for _, _, t in pickups)
later = '\n'.join(f'- **{k}:** {v}' for k, v in LATER.items())

md = f"""# Ravion Lab: the 15 scripts, v3 (yours, and my revision)

Each video has **your original** (transcribed from the voiceover you gave me), **my revision** with every change marked, a **clean read**, and a **change table** with the exact second in your recording where it happens.

**The plan you proposed works, and it's the cheap way to do it.** Only the changed lines get regenerated: {len(pickups)} pickup lines, about {pick_chars:,} characters against {orig_chars:,} for full re-records. That's about {save:.0f}% fewer ElevenLabs characters. You generate them as **one audio**. I transcribe it word by word, cut out each pickup, and splice it into your original voiceover at the marked second. Everything not marked stays your original audio.

What changed, in every video:
- **Hooks:** cut to two short lines that land in under 3 s. The average hook score goes from 32 to about 80 (your hookscore checker, with its bug fixed).
- **GPT-6.3 Astra and the other models are now named in the voice** where they are the proof: v01 (taxi demo), v02 (car sounds), v03 (CCTV), v14 (the 30-job test), v15 (GPT-6.2 Sol vs GPT-6 Astra). Google's Nano Banana 3 is named in v12, and Zendesk in v06.
- **One call to action in all 15:** *"Comment the word stock, and we'll DM you a free Ravion Lab audit."* (stock / noise / cctv / software / bills / inbox / catalog / leads / calls / brief / clients / design / leak / manager / cost) Each video has its own keyword for your auto-DM tool, and Ravion Lab is named every time.
- **Fixes:** v04 "on Mac for now" removed, v10 "signs" removed, v02's doubled ending removed, v13 reframed accurately, v07 "kurti" → "dress".
- **Risk lines added where viewers will object:** CCTV privacy (v03), testing on a copy (v04), call-recording consent (v09), email rules (v11).

| Video | Title | Changes | Pickups | Hook score | Length |
|---|---|---|---|---|---|
{sum_md}

---

{chr(10).join(md_videos)}
---

## The pickup script: generate this as ONE audio

**Before you generate:**
1. **Use the same voice, model and settings** (stability, similarity, style, speed) as the 15 originals. A mismatch is the only thing that makes splices audible. If you're not sure of the settings, generate P01–P03 first and send them; I'll check the match before you spend the rest.
2. Paste the block below as is. The `<break time="1.5s" />` tags give me clean gaps between lines. If your model ignores them (eleven_v3 does), leave each line on its own paragraph instead; I match by text, so either works.
3. Same output format as before: MP3, 44.1 kHz. Send me the file (or 2–3 files if the box hits its character limit, in order).

**What I do with it:** transcribe it word by word → find each P line by its text → cut at the silence around it → splice it into vNN at the marked second with a 20 ms crossfade, matched loudness and a natural pause → re-time the words → re-cue the visuals → re-render all 15 → send you before/after.

### Reference (which line goes where)

| ID | Video | Line |
|---|---|---|
{ref}

### Paste block

```
{paste}
```

---

## Not recorded yet (needs a decision or a real test)

{later}
"""
(ROOT / 'SCRIPTS_v3.md').write_text(md, encoding='utf8')
print(f'pickups={len(pickups)} chars={pick_chars} orig={orig_chars} saving={save:.0f}%')
for row in summary:
    print(row[0], 'ops', row[1], 'pickups', row[2], 'hook', row[3], '->', row[4], 'len', row[5], '->', round(row[6], 1))


# ---- the ElevenLabs sheet: where each line goes, then the text to generate, in 3 parts ----
def mmss(t):
    return f'{int(t // 60)}:{t % 60:04.1f}'


KIND = {'replace': 'Replace', 'insert': 'Add here', 'cut': 'Delete (no audio needed)'}
PARTS = [('Part 1', ['v01', 'v02', 'v03', 'v04', 'v05']), ('Part 2', ['v06', 'v07', 'v08', 'v09', 'v10']),
         ('Part 3', ['v11', 'v12', 'v13', 'v14', 'v15'])]
where_md, part_md = [], []
for vid in sorted(plan):
    rows = []
    for o in plan[vid]['ops']:
        span = f"{mmss(o['t0'])}" if o['kind'] == 'insert' else f"{mmss(o['t0'])} – {mmss(o['t1'])}"
        old = f"“{o['orig']}”" if o['orig'] else '(new line, nothing removed)'
        new = f"**“{o['new']}”**" if o.get('new') else '—'
        rows.append(f"| **{o.get('pickup', '—')}** | {span} | {KIND[o['kind']]} | {old} | {new} |")
    where_md.append(f"### {vid} · {TITLES[vid]}\n\n| ID | Where in {vid}.mp3 | Edit | Your recording says | Generate this |\n|---|---|---|---|---|\n" + '\n'.join(rows) + '\n')
for name, vids in PARTS:
    lines = [(p, t) for p, v, t in pickups if v in vids]
    chars = sum(len(t) for _, t in lines)
    block = '\n<break time="1.5s" />\n'.join(t for _, t in lines)
    part_md.append(f"### {name}: {vids[0]}–{vids[-1]} ({lines[0][0]}–{lines[-1][0]}, {len(lines)} lines, {chars:,} characters)\n\nSave as `pickups_{name[-1]}.mp3`\n\n```\n{block}\n```\n")

sheet = f"""# ElevenLabs pickup sheet: Ravion Lab v3

**How this works**
1. You generate **only the new lines** below: {len(pickups)} lines, {pick_chars:,} characters (full re-records would be {orig_chars:,}).
2. You put the audio files in `D:\\Skye-Complete-Handoff\\active\\ravion-15\\pickups_in\\` (or attach them in chat).
3. I transcribe them word by word, find each line by its text, cut it out at the silence around it, and stitch it into the right video at the exact second listed. Everything not listed stays your original recording.

**Before you generate (this is what makes the stitches invisible)**
- **Same voice, same model, same settings** (stability, similarity, style, speaker boost, speed) as the 15 originals.
- Output **MP3 44.1 kHz** (the default), same as the originals.
- Paste each part as is, in 3 generations. The `<break time="1.5s" />` tags give clean gaps. If your model is Eleven v3 (it ignores break tags), delete the tags and put a blank line between lines instead.
- Order doesn't matter, and an extra take doesn't matter: I match by text. If one line comes out wrong, regenerate only that line and send it as an extra file.
- Unsure about the settings? Generate Part 1 first and send it. I'll check the match before you spend the rest.

---

## 1. Where each line goes

Times are in your current voice files (`audio/vNN.mp3`). Every edit starts and ends at a pause between sentences.

{chr(10).join(where_md)}
---

## 2. Generate this (3 parts)

{chr(10).join(part_md)}"""
(ROOT / 'PICKUPS_ElevenLabs.md').write_text(sheet, encoding='utf8')
print('sheet written', len(sheet))
