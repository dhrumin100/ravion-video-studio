"""Build the script-check report (REPORT.md + report.html) from out/results.json and analysis.json.

usage: python build_report.py
"""
import html
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = json.loads((HERE / 'out' / 'results.json').read_text(encoding='utf8'))
A = json.loads((HERE / 'analysis.json').read_text(encoding='utf8'))
V = sorted(R)

avg = lambda xs: sum(xs) / len(xs)
hook_raw = avg([R[v]['hook_raw']['score'] for v in V])
hook_fix = avg([R[v]['hook_fixed']['score'] for v in V])
hook_new = avg([A[v]['hook_new_score'] for v in V])
hook_secs = [R[v]['beats']['beats'][0]['dur'] for v in V]
hook_words = [len(R[v]['hook'].split()) for v in V]
human = [R[v]['detect']['human_score'] for v in V]
verdicts = {k: sum(1 for v in V if R[v]['detect']['verdict'] == k) for k in ('PASS', 'REVIEW', 'FLAGGED')}

BOTTOM = [
    f"<b>The ideas are strong and the problems are real.</b> Every script stays on one concrete business pain, and none uses hype words: the slop check scored 100 on all 15, with no em dashes or stock phrases. The payoff lines are quotable.",
    f"<b>Every hook is too long.</b> First lines run {min(hook_words)}–{max(hook_words)} words ({min(hook_secs):.1f}–{max(hook_secs):.1f} s); the checker wants 5–12 words in under 3 s. They average {hook_fix:.0f}/100. The rewrites below average {hook_new:.0f}/100.",
    "<b>The Lab is missing from its own videos.</b> No script says \"we tried\" or \"we tested\". Ravion's whole pitch is that the Lab tests what the Agency sells, but the scripts read as commentary on other people's news.",
    "<b>The ask is inconsistent.</b> Four scripts have no spoken call to action. Eight say \"comment it\" without saying what the DM link is. Three sell an audit without saying what the audit is. Only 3 of 15 say \"Ravion Lab\".",
]

GAPS = [
    ("Every hook runs past 3 seconds", f"All 15 first lines are {min(hook_words)}–{max(hook_words)} words, about {min(hook_secs):.0f}–{max(hook_secs):.0f} s spoken. The longest is v04: 31 words, 11 s. The stranger decides in under 3 s.",
     "Split the turn into two short sentences. \"Your CCTV recorded 300 hours last month. Nobody watched one.\" (84/100, from 42)."),
    ("One formula, fifteen times", "15 of 15 turn on \"[pain], but AI can now…\" (14 in sentence 1, v10 in sentence 2). Then comes a list of what \"it can\" do: \"It can…\" appears 3–6 times in 7 scripts, and the rest use three-item lists. Then a payoff line and a question. Watch three and you can predict the fourth.",
     "Vary the device across the series: one small case that grows, a before/after, a mistake, a countdown, one number that lands. The skye-writer rule: an explainer without a spine turns into a list."),
    ("The Lab is silent", "0 of 15 contain a first-person tested line. The only \"we\" is \"we'll DM you a link\", and \"I\" appears only in the viewer's imagined objection.",
     "One honest line each, from a real Lab test: \"We ran 40 of our own bills through it. It misread two.\" This is the single biggest credibility upgrade, and it needs real tests behind it."),
    ("The call to action has three shapes and a gap", "v01–v04: none spoken (only the end card). v05–v12: \"Comment it and we'll DM you a link\", which never says what the link is, and \"comment it\" isn't a keyword an auto-DM tool can trigger on. v13–v15: \"Book a free audit\", which never says what the audit is.",
     "One keyword per video plus the deliverable: \"Comment BILLS and we'll send the 15-minute bill check.\" Say what the audit is at least once in the series."),
    ("Nobody knows who's talking", "\"Ravion Lab\" is spoken in 3 of 15 (v13–v15). A stranger who sees v01–v12 can't tell who made them or why to trust them.",
     "A five-word sign-off in every script, the same each time, near the end."),
    ("The owner's first three questions go unanswered", "What does it cost? How long to set up? Which tool? Only v15 talks money. A tool is named in 6 of 15 (v03, v04, v09, v10, v12, v13). Setup time is in none.",
     "One line per script: \"About $20 a month, an afternoon to set up.\" Use real figures from the research, or say \"we'll price it in the audit\"."),
    ("No risk line where the viewer will object", "CCTV of staff and customers (v03), call-recording consent (v09), cold-email law (v11), WhatsApp access and supplier photo rights (v07), an agent clicking inside billing software (v04). The scripts that admit a limit (v06, v10, v12, v14) feel the most trustworthy.",
     "One sentence that names the catch and how you handle it. Honesty sells an audit firm."),
    ("Proof lives on screen, not in the voice", "4 scripts name no source in the voice (v06, v07, v08, v11), and v01 and v02 each rest on one viral demo. Viewers who listen without watching hear only claims.",
     "Say the source once (\"Zendesk shipped this in June\") and put the number in the voice, not only on the card."),
    ("India-coded words in a global series", "v07: kurti and WhatsApp supplier groups. v05: milk supplier, vegetable vendor, WhatsApp photo. v08: home loans and property inquiries. The visuals are now global; the voice isn't.",
     "Decide the audience per video. For global, swap in neutral nouns at the next re-record (\"the new dress range\", \"a photo from the supplier\")."),
]

TOOL_NOTES = [
    "Scripts checked: Whisper transcripts of your 15 MP3s (your typed scripts aren't in the project). The known mishearings were fixed first (Claude Duet, kurti, Ravion Lab, \"$5 to 26 cents\"). Cleaned copies are in <code>script_audit/scripts/</code>.",
    "<b>Bug in hookscore.py:</b> the weak-opener check matches word prefixes, so \"Your…\" counts as the weak opener \"yo\" and \"Some…\" as \"so\" (−30 on FRONTLOAD). It cost v01, v02, v03, v05 and v13 3.6–5.6 points. I scored with a fixed copy; your file is unchanged.",
    "<b>tools/ig has no slop.json</b>, so detect.py and humanize.py crash as shipped. I used the identical lexicon from the li-human skill.",
    "Whisper's punctuation joins some sentences, which produces the long \"beats\" (up to 27 s) and lowers the detector's burstiness score. It also spells numbers as words, which lowers SPECIFICITY. Read the detector as \"how generic\", not \"how AI-written\": your voice is human.",
    "<b>Correction:</b> v03's \"$5.26\" was a Whisper error. The voice says about $5 to 26 cents, which matches the source. I've removed that flag from REVIEW.md.",
    "caption.py wasn't run: there are no captions yet. The CTA problems above are the caption's job too.",
]

STRENGTHS = [
    ("v05", "The typing was never the real job. Knowing what you owe was."),
    ("v07", "You stop scrolling and start selling."),
    ("v09", "Your calling team doesn't need more calls. It needs to hear the ones it's already made."),
    ("v10", "You stay in charge. You just stop being the search engine."),
    ("v04", "Nobody had to rebuild the old software. Something new just learned how to use it."),
    ("v06", "Your inbox stops being a pile and becomes a queue."),
]

e = html.escape


def bar(score, w=90):
    col = '#D8344D' if score < 50 else ('#0B0C10' if score < 75 else '#1F8A4C')
    return f'<span class="bar"><span style="width:{max(2, score) * w / 100:.0f}px;background:{col}"></span></span><span class="num">{score:.0f}</span>'


rows = []
for v in V:
    r, a = R[v], A[v]
    d = r['detect']
    rows.append(f"""<tr><td class="vid">{v}</td><td><b>{e(a['title'])}</b><div class="sub">{e(a['promotes'])}</div></td>
<td>{e(a['cta'])}</td><td class="nowrap">{bar(r['hook_fixed']['score'])}<div class="sub">{len(r['hook'].split())} words · {r['beats']['beats'][0]['dur']:.1f} s</div></td>
<td class="nowrap">{bar(a['hook_new_score'])}</td><td class="nowrap">{bar(d['human_score'])}<div class="sub">{d['verdict']}</div></td></tr>""")

gaps = ''.join(f"""<div class="gap"><div class="gn">{i + 1:02d}</div><div><h3>{e(t)}</h3><p>{e(ev)}</p><p class="fix"><span>Fix</span> {e(fx)}</p></div></div>""" for i, (t, ev, fx) in enumerate(GAPS))

cards = []
for v in V:
    r, a = R[v], A[v]
    hk = r['hook_fixed']
    miss = ''.join(f'<li>{e(m)}</li>' for m in a['missing'])
    cards.append(f"""<div class="card"><div class="ch"><span class="vid">{v}</span><h3>{e(a['title'])}</h3></div>
<div class="grid2"><div><div class="lab">Promotes</div><p>{e(a['promotes'])}</p>
<div class="lab">Proof in the voice</div><p>{e(a['proof'])}</p>
<div class="lab">Call to action</div><p>{e(a['cta'])}</p>
<div class="lab">Strongest line</div><p class="quote">“{e(a['best'])}”</p></div>
<div><div class="lab">Missing</div><ul>{miss}</ul></div></div>
<div class="hooks"><div><div class="lab">Hook now · {hk['score']:.0f}/100 · weakest: {hk['weakest'].lower()}</div><p class="old">“{e(r['hook'])}”</p></div>
<div><div class="lab">Hook rewrite · {a['hook_new_score']:.0f}/100 · {a['hook_new_words']} words</div><p class="new">“{e(a['hook'])}”</p></div></div></div>""")

strengths = ''.join(f'<li><span class="vid">{v}</span> “{e(q)}”</li>' for v, q in STRENGTHS)
notes = ''.join(f'<li>{n}</li>' for n in TOOL_NOTES)
bottom = ''.join(f'<li>{b}</li>' for b in BOTTOM)

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Ravion Lab: script check of the 15 voiceovers</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{{--ink:#0B0C10;--grey:#6B717D;--red:#D8344D;--redf:#F0576C;--redl:#FCE4E8;--fill:#F1F2F5;--mid:#B9BDC6;--grid:#ECEEF2}}
*{{box-sizing:border-box}} body{{margin:0;background:#fff;background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:40px 40px;color:var(--ink);font:16px/1.5 Geist,system-ui,sans-serif}}
.wrap{{max-width:1180px;margin:0 auto;padding:48px 40px 80px}}
.kick{{font:500 13px 'Geist Mono',monospace;letter-spacing:.14em;color:var(--grey);text-transform:uppercase}}
h1{{font-size:56px;line-height:1.02;letter-spacing:-.03em;margin:10px 0 14px}} h1 em{{font-style:normal;color:var(--red)}}
h2{{font-size:30px;letter-spacing:-.02em;margin:56px 0 18px}} h3{{margin:0 0 6px;font-size:19px;letter-spacing:-.01em}}
.lede{{color:var(--grey);max-width:820px;font-size:18px}}
.box{{background:#fff;border:2px solid var(--ink);box-shadow:6px 6px 0 var(--ink);padding:26px 30px;margin-top:22px}}
.box.red{{box-shadow:6px 6px 0 var(--red)}} .box ul{{margin:0;padding-left:20px}} .box li{{margin:8px 0}}
table{{width:100%;border-collapse:collapse;font-size:14.5px}} th{{font:500 12px 'Geist Mono',monospace;letter-spacing:.1em;text-transform:uppercase;text-align:left;padding:8px 10px;border-bottom:2px solid var(--ink)}}
td{{padding:12px 10px;border-bottom:1px solid var(--grid);vertical-align:top}} .sub{{color:var(--grey);font-size:13px;margin-top:3px}}
.vid{{font:600 13px 'Geist Mono',monospace;background:var(--ink);color:#fff;padding:2px 7px;display:inline-block}}
.bar{{display:inline-block;width:90px;height:8px;background:var(--fill);vertical-align:middle;margin-right:8px}} .bar span{{display:block;height:8px}}
.num{{font:600 14px 'Geist Mono',monospace}} .nowrap{{white-space:nowrap}}
.gap{{display:grid;grid-template-columns:64px 1fr;gap:6px;padding:18px 0;border-bottom:1px solid var(--grid)}} .gap p{{margin:4px 0;color:#2A2D35}}
.gn{{font:600 28px 'Geist Mono',monospace;color:var(--red)}} .fix span{{font:600 11px 'Geist Mono',monospace;background:var(--redl);color:var(--red);padding:2px 6px;margin-right:6px;letter-spacing:.08em;text-transform:uppercase}}
.card{{background:#fff;border:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink);padding:22px 26px;margin:22px 0}}
.ch{{display:flex;gap:12px;align-items:center;margin-bottom:12px}} .ch h3{{margin:0;font-size:22px}}
.grid2{{display:grid;grid-template-columns:1fr 1fr;gap:30px}} .lab{{font:500 11.5px 'Geist Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--grey);margin-top:10px}}
.card p{{margin:3px 0 6px}} .card ul{{margin:4px 0;padding-left:18px}} .card li{{margin:5px 0}}
.quote{{font-weight:600}} .hooks{{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:14px;padding-top:12px;border-top:1px dashed var(--mid)}}
.old{{color:var(--grey);text-decoration:line-through;text-decoration-color:var(--redf)}} .new{{font-weight:600;font-size:17px}}
.strong li{{margin:10px 0;font-weight:600}} code{{font:13px 'Geist Mono',monospace;background:var(--fill);padding:1px 5px}}
.notes li{{margin:8px 0;color:#2A2D35}}
</style></head><body><div class="wrap">
<div class="kick">Ravion Lab · script check · 22 Dec 2026</div>
<h1>15 scripts through <em>our Instagram checkers</em></h1>
<p class="lede">Each voiceover went through the skye-reels <code>tools/ig</code> toolkit: <b>hookscore</b> (the first line), <b>beats</b> (timing per line), <b>detect</b> (how generic or machine-like the writing reads) and <b>humanize</b> (stock phrases and structural tells). It was then read against the skye-writer hook rules and the Ravion audit-first goal: what each script promotes, and what it's missing.</p>
<div class="box red"><div class="kick" style="margin-bottom:6px">Bottom line</div><ul>{bottom}</ul></div>

<h2>Scoreboard</h2>
<div class="box"><table><tr><th>#</th><th>Script · what it promotes</th><th>Call to action</th><th>Hook now</th><th>Hook rewrite</th><th>Detector (human)</th></tr>{''.join(rows)}</table>
<p class="sub" style="margin-top:12px">Averages: hook {hook_fix:.0f} now (raw tool {hook_raw:.0f}), {hook_new:.0f} rewritten · detector {avg(human):.0f}/100 ({verdicts['PASS']} pass, {verdicts['REVIEW']} review, {verdicts['FLAGGED']} flagged) · slop and fingerprint 100 on all 15.</p></div>

<h2>What all 15 are promoting</h2>
<div class="box"><p style="margin-top:0">One offer, the <b>free Ravion Lab audit</b>, sold through 12 capability demos and 3 strategy pieces.</p>
<ul><li><b>Capabilities, each applied to a back-office chore:</b> stock counting (v01), machine sounds (v02), CCTV reports (v03), old software (v04), supplier bills (v05), inbox sorting (v06), supplier catalogs (v07), lead follow-up (v08), sales calls (v09), the morning brief (v10), prospecting (v11) and image edits (v12).</li>
<li><b>Strategy:</b> find the leak before you buy the tool (v13), AI still needs a manager (v14) and stop overpaying for AI (v15). These three sell the audit directly.</li>
<li><b>The same four promises come back:</b> no new system needed (v01, v04, v12) · you stay in control (v06, v10, v11, v14) · cheaper than you think (v03, v09, v15) · your time back (most).</li></ul></div>

<h2>What's missing across all 15</h2><div class="box">{gaps}</div>

<h2>What's already working (keep it)</h2><div class="box"><ul class="strong">{strengths}</ul>
<p class="sub">Also: the doubt is named and answered in v06, v10 and v15 ("Now you're probably thinking…"), and the limits are admitted honestly in v12 and v14. Spread both across the series.</p></div>

<h2>Script by script</h2>{''.join(cards)}

<h2>About the tools</h2><div class="box"><ul class="notes">{notes}</ul></div>
</div></body></html>"""
(HERE / 'report.html').write_text(page, encoding='utf8')

# markdown twin
md = ['# Ravion Lab: script check of the 15 voiceovers (22 Dec 2026)', '',
      'Tools: skye-reels `tools/ig` (hookscore, beats, detect, humanize), read against the skye-writer hook rules and the audit-first goal. Visual version: `report.html`.', '', '## Bottom line', '']
md += ['- ' + b.replace('<b>', '**').replace('</b>', '**').replace('&quot;', '"') for b in BOTTOM]
md += ['', '## Scoreboard', '', '| # | Script | Promotes | CTA | Hook now | Rewrite | Detector |', '|---|---|---|---|---|---|---|']
for v in V:
    r, a = R[v], A[v]
    md.append(f"| {v} | {a['title']} | {a['promotes']} | {a['cta']} | {r['hook_fixed']['score']:.0f} ({len(r['hook'].split())} w, {r['beats']['beats'][0]['dur']:.1f} s) | {a['hook_new_score']:.0f} | {r['detect']['human_score']:.0f} {r['detect']['verdict']} |")
md += ['', '## Missing across all 15', '']
for i, (t, ev, fx) in enumerate(GAPS):
    md += [f'{i + 1}. **{t}.** {ev}', f'   - Fix: {fx}']
md += ['', '## Script by script', '']
for v in V:
    r, a = R[v], A[v]
    md += [f"### {v} · {a['title']}", f"- **Promotes:** {a['promotes']}", f"- **Proof in the voice:** {a['proof']}", f"- **CTA:** {a['cta']}",
           f"- **Strongest line:** \"{a['best']}\"", '- **Missing:**'] + [f'  - {m}' for m in a['missing']] + [
           f"- **Hook now ({r['hook_fixed']['score']:.0f}):** \"{r['hook']}\"", f"- **Hook rewrite ({a['hook_new_score']:.0f}):** \"{a['hook']}\"", '']
md += ['## About the tools', ''] + ['- ' + n.replace('<b>', '**').replace('</b>', '**').replace('<code>', '`').replace('</code>', '`') for n in TOOL_NOTES]
(HERE / 'REPORT.md').write_text('\n'.join(md) + '\n', encoding='utf8')
print('wrote', HERE / 'report.html', 'and', HERE / 'REPORT.md')
