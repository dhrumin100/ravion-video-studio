"""Run the 15 Ravion voice scripts through the skye-reels Instagram checkers.

usage: python run_checks.py
Reads transcripts/vNN.txt, fixes the known Whisper mishearings so each script reads as
spoken, writes one sentence per line to script_audit/scripts/, then runs hookscore,
beats, detect and humanize (report only) from skye-reels/tools/ig. Results go to
script_audit/out/results.json.

hookscore runs twice: the tool as shipped, and a copy (scratchpad/igfix) whose weak-opener
check matches whole words. The shipped one reads "Your..." as the weak opener "yo" and
"Some..." as "so".
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IG = Path('D:/Skye-Complete-Handoff/skye-reels/tools/ig')
LEX = 'C:/Users/NewAdmin/.claude/plugins/synced/4c394ece-d93f-4f3f-b27f-98471a72d682_cc0bd860-43c5-4f8f-b7c8-5bd11d7cd4af/linkedin-agent/skills/li-human/slop.json'  # tools/ig ships without slop.json; same lexicon as li-human
IGFIX = Path('C:/Users/NewAdmin/AppData/Local/Temp/claude/s/626260308930/scratchpad/igfix')
OUT = ROOT / 'script_audit'

# spoken length of each final video, from renders/RavionLab_vNN.mp4 (s)
DUR = {'v01': 57.1, 'v02': 55.5, 'v03': 56.4, 'v04': 61.7, 'v05': 61.5, 'v06': 61.3, 'v07': 65.2,
       'v08': 59.1, 'v09': 63.9, 'v10': 58.2, 'v11': 55.4, 'v12': 60.2, 'v13': 62.1, 'v14': 66.7, 'v15': 68.5}

# Whisper small.en mishearings (README lab notes), so the checkers read what was said
FIX = [('Claude Douay', 'Claude Duet'), ('Kirti', 'kurti'), ('RaveonLab', 'Ravion Lab'),
       ('RavianLab', 'Ravion Lab'), ('about $5.26', 'about $5 to 26 cents'), ('AI6', 'AI 6'),
       ('chat GPT', 'ChatGPT')]


def run(args, stdin=None):
    r = subprocess.run([sys.executable, '-I', *args], input=stdin, capture_output=True, text=True, encoding='utf8')
    return r.stdout, r.stderr


def sentences(text):
    parts = re.split(r'(?<=[.?!])\s+', text.strip())
    return [p.strip() for p in parts if p.strip()]


results = {}
for vid in sorted(DUR):
    text = (ROOT / 'transcripts' / f'{vid}.txt').read_text(encoding='utf8').strip()
    for a, b in FIX:
        text = text.replace(a, b)
    sents = sentences(text)
    script = OUT / 'scripts' / f'{vid}.txt'
    script.write_text('\n'.join(sents) + '\n', encoding='utf8')
    hook = sents[0]
    hook2 = ' '.join(sents[:2])
    res = {'hook': hook, 'words': len(text.split()), 'sentences': len(sents), 'duration': DUR[vid]}
    for key, tool, h in [('hook_raw', IG, hook), ('hook_fixed', IGFIX, hook), ('hook2_fixed', IGFIX, hook2)]:
        o, e = run([str(tool / 'hookscore.py'), '--hook', h, '--json'])
        res[key] = json.loads(o) if o.strip().startswith(('{', '[')) else {'error': (o + e)[-400:]}
    o, e = run([str(IG / 'beats.py'), str(script), '--target', str(DUR[vid]), '--json'])
    res['beats'] = json.loads(o) if o.strip().startswith('{') else {'error': (o + e)[-400:]}
    o, e = run([str(IG / 'detect.py'), str(script), '--json', '--lexicon', LEX])
    res['detect'] = json.loads(o) if o.strip().startswith('{') else {'error': (o + e)[-400:]}
    o, e = run([str(IG / 'humanize.py'), str(script), '--json', '--lexicon', LEX])
    res['humanize'] = json.loads(o) if o.strip().startswith('{') else {'error': (o + e)[-400:]}
    results[vid] = res
    print(vid, 'done')

(OUT / 'out' / 'results.json').write_text(json.dumps(results, indent=1, ensure_ascii=False), encoding='utf8')
print('wrote', OUT / 'out' / 'results.json')
