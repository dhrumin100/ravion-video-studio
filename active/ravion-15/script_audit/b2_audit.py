"""Run batch 2 clean reads through the batch 1 script audit (hookscore fixed copy + rule checks)."""
import json, re, subprocess, sys
from pathlib import Path

B2 = Path('D:/Skye-Complete-Handoff/active/ravion-15/batch2')
IGFIX = Path('C:/Users/NewAdmin/AppData/Local/Temp/claude/s/626260308930/scratchpad/igfix')
IG = Path('D:/Skye-Complete-Handoff/skye-reels/tools/ig')
LEX = 'C:/Users/NewAdmin/.claude/plugins/synced/4c394ece-d93f-4f3f-b27f-98471a72d682_cc0bd860-43c5-4f8f-b7c8-5bd11d7cd4af/linkedin-agent/skills/li-human/slop.json'
OUT = Path(sys.argv[1])

reads = []
# v16-v18
t = (B2 / 'SCRIPTS_NEWS_v1.md').read_text(encoding='utf8')
for m in re.finditer(r'^## (v1[678]) · (.+?)\n.*?^> (.+?)$', t, re.M | re.S):
    reads.append((int(m.group(1)[1:]) - 15, m.group(1), m.group(2), m.group(3)))
for f in ['SCRIPTS_B2_A_news_business.md', 'SCRIPTS_B2_B_managed_google.md', 'SCRIPTS_B2_C_aws_decision.md']:
    t = (B2 / f).read_text(encoding='utf8')
    for m in re.finditer(r'^## #(\d+) · (v\d+) · (.+?)\n\n^> (.+?)$', t, re.M | re.S):
        reads.append((int(m.group(1)), m.group(2), m.group(3), m.group(4)))
reads.sort()

def sents(x):
    return [p.strip() for p in re.split(r'(?<=[.?!])\s+', x.strip()) if p.strip()]

def run(args):
    r = subprocess.run([sys.executable, '-I', *args], capture_output=True, text=True, encoding='utf8')
    return r.stdout, r.stderr

INDIA = r'\b(kurti|lakh|crore|rupee|₹|WhatsApp group|kirana)\b'
TESTED = r"\b(we (tested|tried|ran|built|installed|picked|measured)|our (test|recording)|we'd try)\b"
COST = r"(\$|cents?|dollars?|free|price|per (hour|token)|billed|cost)"
RISK = r"\b(catch|safety|asks (you )?first|approv|careful|honest|not for production|warn|risk|test it before|your job|preview|isn't on the list|still came out ahead)\b"
res = []
for n, v, title, text in reads:
    s = sents(text)
    w = len(text.split())
    row = {'n': n, 'v': v, 'title': title, 'words': w, 'secs_1_25x': round(w / 2.6 / 1.25 * 1.0, 1)}
    hook = s[0]; hook2 = ' '.join(s[:2])
    row['hook'] = hook; row['hook_words'] = len(hook.split())
    for key, h in [('hook1', hook), ('hook2', hook2)]:
        o, e = run([str(IGFIX / 'hookscore.py'), '--hook', h, '--json'])
        try:
            j = json.loads(o); row[key] = j.get('score', j.get('total', j))
        except Exception:
            row[key] = 'err ' + (o + e)[-200:]
    p = OUT / f'{v}.txt'; p.write_text('\n'.join(s) + '\n', encoding='utf8')
    o, e = run([str(IG / 'detect.py'), str(p), '--json', '--lexicon', LEX])
    try:
        j = json.loads(o); row['detect'] = {k: j[k] for k in j if k in ('score', 'verdict', 'slop_hits', 'total')}
        if not row['detect']: row['detect'] = {k: j[k] for k in list(j)[:4]}
    except Exception:
        row['detect'] = 'err ' + (o + e)[-200:]
    row['ravion'] = 'Ravion Lab' in text
    m = re.search(r'Comment (the word )?([A-Z]{3,})', text)
    row['keyword'] = m.group(2) if m else None
    row['cta_audit'] = 'free Ravion Lab audit' in text
    row['tested_line'] = bool(re.search(TESTED, text, re.I))
    row['cost_line'] = bool(re.search(COST, text, re.I))
    row['risk_line'] = bool(re.search(RISK, text, re.I))
    row['india'] = bool(re.search(INDIA, text, re.I))
    row['it_can'] = len(re.findall(r'\bit can\b', text, re.I))
    res.append(row)

(OUT / 'b2_audit.json').write_text(json.dumps(res, indent=1, ensure_ascii=False), encoding='utf8')
for r in res:
    print(f"#{r['n']:>2} {r['v']} w={r['words']:>3} hookW={r['hook_words']:>2} h1={r['hook1']} h2={r['hook2']} ravion={int(r['ravion'])} kw={r['keyword']} audit={int(r['cta_audit'])} tested={int(r['tested_line'])} cost={int(r['cost_line'])} risk={int(r['risk_line'])} india={int(r['india'])} itcan={r['it_can']} det={r['detect']}")
