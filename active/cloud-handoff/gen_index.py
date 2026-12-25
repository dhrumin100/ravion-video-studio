"""Write index.html for the bundle artifact: the status of every video + links to every file."""
from __future__ import annotations

import html
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
readme = (HERE / "README.md").read_text(encoding="utf-8")

rows = []
for ln in readme.splitlines():
    m = re.match(r"\| (\d+) \| (v\d+) \| (.+?) \| (.+?) \| (.+?) \|$", ln)
    if m:
        rows.append(m.groups())
kind = lambda s: next((k for k in ("HOLD", "RECORD", "CHECK", "READY") if s.startswith(k)), "READY")
counts = {k: sum(kind(r[3]) == k for r in rows) for k in ("READY", "RECORD", "CHECK", "HOLD")}

SKIP = {"index.html", "build_bundle.py", "gen_index.py"}
files = sorted(p for p in HERE.rglob("*") if p.is_file() and p.name not in SKIP)
groups: dict[str, list[Path]] = {}
for p in files:
    rel = p.relative_to(HERE)
    groups.setdefault(str(rel.parent).replace("\\", "/") if rel.parent != Path(".") else "(top)", []).append(rel)

def size(p: Path) -> str:
    n = (HERE / p).stat().st_size
    return f"{n / 1e6:.1f} MB" if n > 1e6 else f"{max(1, n // 1000)} KB"

e = html.escape
status_rows = "".join(
    f"<tr><td>{e(n)}</td><td>{e(v)}</td><td>{e(t)}</td><td><span class='k {kind(s).lower()}'>{kind(s)}</span> {e(s[len(kind(s)):].strip(' ()+—-').strip()) if s != kind(s) else ''}</td></tr>"
    for n, v, t, s, _ in rows)
file_groups = "".join(
    f"<section><h3>{e(g)}</h3><ul>" + "".join(
        f"<li><a href='{e(str(p).replace(chr(92), '/'))}'>{e(p.name)}</a><span>{size(p)}</span></li>" for p in ps) + "</ul></section>"
    for g, ps in groups.items())
total = len(rows)
bars = "".join(f"<div class='bar {k.lower()}' style='flex:{v}'><b>{v}</b> {k.lower()}</div>" for k, v in counts.items())

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ravion Lab cloud build bundle</title>
<meta name="claude:search" content="A file bundle for building Ravion Lab videos: every batch 2 Instagram reel script with its status, plus two Christmas films with keyframes, clips, music and data. A status table shows which reels are ready to build, need a screen recording, need a source check, or are on hold, and every file links below it. Like a production handoff folder or asset index.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600&family=Geist+Mono:wght@500&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0b0c10);--ink:light-dark(#0b0c10,#f1f2f5);--grey:light-dark(#6b717d,#9aa0ab);--line:light-dark(#ecEEF2,#23262d);--red:#d8344d}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Geist,system-ui,sans-serif;overflow-x:clip}}
main{{max-width:1080px;margin:0 auto;padding:40px 20px 80px}}
h1{{font-size:44px;line-height:1.05;letter-spacing:-1.5px;margin:0 0 12px}}
h2{{font-size:28px;letter-spacing:-.6px;margin:48px 0 14px}}
h3{{font-size:17px;margin:22px 0 6px}}
p{{max-width:70ch;color:var(--grey);margin:0 0 10px}}
.bars{{display:flex;gap:6px;margin:26px 0 8px;flex-wrap:wrap}}
.bar{{padding:14px 14px;border:2px solid var(--ink);font-size:15px;white-space:nowrap}}
.bar b{{font-size:30px;letter-spacing:-1px;margin-right:4px}}
.bar.ready{{background:var(--ink);color:var(--bg)}}.bar.record{{border-color:var(--red);color:var(--red)}}
.scroll{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;font-size:15px}}
th,td{{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{font-weight:600;font-size:13px;color:var(--grey)}}
.k{{font:500 12px 'Geist Mono',monospace;padding:2px 6px;border:1.5px solid currentColor;margin-right:6px;white-space:nowrap}}
.k.ready{{color:var(--ink)}}.k.record{{color:var(--red)}}.k.check{{color:#b8860b}}.k.hold{{color:var(--grey)}}
.films{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}}
.film{{border:2px solid var(--ink);padding:16px 18px}}.film b{{display:block;font-size:19px;margin-bottom:4px}}
ul{{list-style:none;padding:0;margin:0;columns:2 300px;column-gap:28px}}
li{{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--line);break-inside:avoid}}
li span{{color:var(--grey);font:500 13px 'Geist Mono',monospace;flex:none}}
a{{color:var(--ink);text-decoration-color:var(--red);text-underline-offset:3px;overflow-wrap:anywhere}}
</style></head><body><main>
<h1>Cloud build bundle: batch 2 + Christmas films</h1>
<p>Everything needed to build Ravion Lab's next videos: {total} batch 2 reel scripts with voiceover text, on-screen and proof notes, plus two Christmas films with their keyframes, clips, music and real data. Start with README.md and STYLE.md.</p>
<p>Batch 2 has no voiceovers yet: each reel needs its ElevenLabs "Alex" voice and proof screenshots. Never post anything without Dhruvin's yes.</p>
<div class="bars">{bars}</div>
<h2>Christmas films</h2>
<div class="films">
<div class="film"><b>Santa's Inbox v2 · 59 s</b>Final cut rendered 25 Dec, waiting for review. The script, every shot prompt, keyframes, chosen Veo clips, refs, music and 195-country data are in <a href="christmas/santas-inbox/SCRIPT.md">christmas/santas-inbox</a>.</div>
<div class="film"><b>Santa's AI elves · ~32 s</b>Draft demo reel (DEMO SHOP bakery). The script, scene spec and real elf-run outputs are in <a href="christmas/santas-ai-elves/SCRIPT.md">christmas/santas-ai-elves</a>. Only worth posting 25–26 Dec.</div>
</div>
<h2>Batch 2 reels</h2>
<div class="scroll"><table><thead><tr><th>#</th><th>File</th><th>Title</th><th>Status</th></tr></thead><tbody>{status_rows}</tbody></table></div>
<h2>All files</h2>
{file_groups}
</main></body></html>"""
(HERE / "index.html").write_text(page, encoding="utf-8")
print("index.html:", len(rows), "reels,", len(files), "files", counts)
