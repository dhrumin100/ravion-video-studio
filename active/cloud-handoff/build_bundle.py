"""Assemble the cloud build bundle: batch 2 reel scripts + the Christmas films, with their assets.

Run with the ravion-xmas venv (it imports santa2.py for the shot prompts):
  D:/Skye-Complete-Handoff/active/ravion-xmas/.venv/Scripts/python.exe build_bundle.py
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ACTIVE = HERE.parent
R15 = ACTIVE / "ravion-15"
XMAS = ACTIVE / "ravion-xmas"
V2 = XMAS / "santa" / "v2"
sys.path.insert(0, str(XMAS))


def cp(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def ff(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


# ---------------------------------------------------------------- batch 2
B2 = HERE / "batch2"
for f in ["SCRIPTS_NEWS_v1.md", "SCRIPTS_B2_A_news_business.md", "SCRIPTS_B2_B_managed_google.md",
          "SCRIPTS_B2_C_aws_decision.md", "SCRIPT_AUDIT_B2.md"]:
    cp(R15 / "batch2" / f, B2 / f)
(B2 / "HOLD_v31-v33.md").write_text("""# Reels #16–18 (v31–v33): "We built it" — NOT WRITTEN YET

These three are on hold on purpose. They tell the story of our own Managed Agents pipeline
(leads → outreach → onboarding), and we only script them after its first live run, so every line is true.

| # | File | Working title | Status |
|---|---|---|---|
| 16 | v31 | We built it 1: the lead agent | Not written. Needs the live run of `ravion-lead-agents` |
| 17 | v32 | We built it 2: the outreach agent | Not written |
| 18 | v33 | We built it 3: the onboarding agent + the receipt | Not written |

Blocked on: the lead-agent pipeline has passed 30/30 offline checks but has never run live
(it needs Dhruvin's Anthropic sign-in or API key). Don't invent results for these reels.
""", encoding="utf-8")

# ---------------------------------------------------------------- Christmas: Santa's Inbox (v2)
SI = HERE / "christmas" / "santas-inbox"
import santa2  # noqa: E402  (shot prompts live in the pipeline)

spec = json.loads((R15 / "edit" / "src" / "film" / "santa2.json").read_text(encoding="utf-8"))
shot = {s[0]: s for s in santa2.SHOTS}
take = {"a01": "t1", "a02": "t1", "a03": "t1", "a04": "t2", "a05": "t2", "a06": "t1", "a07": "t1", "a09": "t2"}
lines = {"a02": "\"I'll never make it.\"", "a03": "\"Can you sort these by country?\"", "a07": "\"Where do I start?\"",
         "a09": "\"That's it?\""}

rows = []
for c in spec["cuts"]:
    t = f"{c['t']:.1f}–{c['t'] + c['d']:.1f}"
    if c.get("clip"):
        sid = Path(c["clip"]).stem
        if sid == "s08":
            rows.append(f"| {t} | Sleigh launches off the roof into the aurora (v1 shot s08, reused) | — | Veo clip `clips/s08.mp4` |")
        else:
            rows.append(f"| {t} | Shot {sid} (see prompts below) | {lines.get(sid, '—')} | Veo clip `clips/{sid}.mp4` (take {take[sid]}) |")
    elif c.get("agent"):
        a = c["agent"]
        body = " / ".join(s.replace("#2000878355", "2,000,878,355") for s in a.get("steps", [])) or " / ".join(a["answer"])
        rows.append(f"| {t} | Agent screen insert (designed): Santa's ask, then {'the plan, typed live' if a.get('steps') else 'the answer'} | ask: \"{a['ask']}\" → {body} | `keys/c02.png` + typed UI |")
    elif c.get("grid"):
        rows.append(f"| {t} | All 195 country sacks fill (designed). Opens close on United States / UK / Canada, Christian-majority countries first, pulls back to all 195 | counter 0→195 · 2,000,878,355 letters | `data/countries195.json` |")
    elif c.get("map"):
        rows.append(f"| {t} | Route map (designed): midnight sweeps west from Kiribati, all 195 capitals light up | counter 0→195 · \"Midnight now in …\" | `data/countries195.json`, `data/land.json` |")
    elif c.get("end"):
        rows.append(f"| {t} | End card | Even Santa needed an AI agent. · Ravion Lab · Comment SANTA · We'll show you what an agent would sort in your inbox. | Ledger white |")

caps = []
for o in spec["overlays"]:
    if o["kind"] == "hook":
        caps.append(f"- {o['t']:.1f} s, {o['d']} s: **{o['label']} / {o['big']}** (Ledger card, top)")
    elif o["kind"] == "math":
        caps.append(f"- {o['t']:.1f} s, {o['d']} s: **{o['label']} / {o['big']} / {o['small']}** (Ledger card, bottom). 2,000,878,355 ÷ 43,200 s = 46,317")
    else:
        caps.append(f"- {o['t']:.1f} s, {o['d']} s: **{o['label']} {o['to']}/{o['to']} ✓ {o['after']}** (Ledger counter card, top)")

prompts = []
for sid, ref, key, vid, secs in santa2.SHOTS:
    prompts.append(f"### {sid} ({'still only' if not vid else f'{secs} s video'}; reference: {ref})\n\n"
                   f"**Keyframe (Gemini 3 Pro Image, 9:16):** {key}\n\n" + (f"**Video (Veo 3.1 standard, 1080p, audio on):** {vid}\n" if vid else ""))

total = spec["cuts"][-1]["t"] + spec["cuts"][-1]["d"]
(SI / "SCRIPT.md").parent.mkdir(parents=True, exist_ok=True)
(SI / "SCRIPT.md").write_text(f"""# Santa's Inbox — Christmas film v2 ({total:.0f} s, vertical)

**Status:** final cut rendered 25 Dec 2026, waiting for Dhruvin's review. Not posted.
**Story:** 2 billion letters arrive on Dec 24. Santa can't sort them by hand. He asks his AI agent, a modern
device on his desk. The agent plans, then switches on the workshop's own machines (ice-blue = the agent at work),
sorts every letter into 195 country sacks, plans a route that follows midnight west from Kiribati, and Santa
delivers to all 195 countries before sunrise. Payoff: "That's it?" End line: "Even Santa needed an AI agent."
Why v2: v1's brass console read as magic, not AI. An unrelated elf gag confused the logic, and only 4 countries were shown.
The full analysis is in `SANTA_V2.md`.

## Cut list (timeline)
| Time (s) | Picture | Dialogue / screen text | Source |
|---|---|---|---|
{chr(10).join(rows)}

## Captions
{chr(10).join(caps)}

## Sound
- Dialogue and effects come from the Veo clips (kept). Music ducks to 45% under dialogue shots.
- Music (Lyria 2): `music/chaos.mp3` 0–12 s → `music/agent.mp3` 11.6–41.4 s → `music/finale.mp3` 40.8 s–end, crossfaded.
- SFX: a key click when Santa's ask appears and a soft AI ding when the agent starts answering, on both screen inserts.
- Master at -14 LUFS.

## Data (real)
- Letters = children aged 0–14 per country, World Bank WDI `SP.POP.0014.TO`, latest year. Total across 195 countries: **2,000,878,355**.
- 195 = 193 UN members + 2 observer states. The Holy See has no figure, so it shows "<1K".
- Midnight order uses capital longitude ÷ 15, plus real December offsets for Kiribati (+14) and for Samoa, Tonga and New Zealand (+13).

## Shot prompts (exact, as generated)
Character and set references are in `refs/`. Image 1 is always the character sheet. Veo prompts call him "the white-bearded
man" where a hat kept appearing.

{chr(10).join(prompts)}
""", encoding="utf-8")
cp(XMAS / "SANTA_V2.md", SI / "SANTA_V2.md")
for sid in take:
    cp(V2 / "keys" / f"{sid}.png", SI / "keys" / f"{sid}.png")
    cp(V2 / "clips" / f"{sid}_{take[sid]}.mp4", SI / "clips" / f"{sid}.mp4")
cp(V2 / "keys" / "c02.png", SI / "keys" / "c02.png")
cp(R15 / "edit" / "public" / "media" / "santa" / "s08.mp4", SI / "clips" / "s08.mp4")
cp(XMAS / "santa" / "look" / "A_santa_sheet.png", SI / "refs" / "santa_character_sheet.png")
cp(V2 / "look" / "room.png", SI / "refs" / "mailroom.png")
cp(V2 / "look" / "device.png", SI / "refs" / "ai_agent_device.png")
cp(V2 / "keys" / "a05.png", SI / "refs" / "sorting_hall.png")
cp(V2 / "data" / "countries195.json", SI / "data" / "countries195.json")
cp(R15 / "edit" / "public" / "media" / "santa2" / "land.json", SI / "data" / "land.json")
for name, src in [("chaos", R15 / "edit/public/media/santa/chaos.wav"), ("agent", V2 / "music/agent_t1.wav"),
                  ("finale", V2 / "music/finale_t1.wav")]:
    (SI / "music").mkdir(parents=True, exist_ok=True)
    ff("-i", str(src), "-c:a", "libmp3lame", "-b:a", "192k", str(SI / "music" / f"{name}.mp3"))
film = R15 / "renders" / "film" / "RavionLab_SantasInbox_v2_preview.mp4"
if film.exists():
    cp(film, SI / "RavionLab_SantasInbox_v2_preview.mp4")

# ---------------------------------------------------------------- Christmas: Santa's AI elves (bakery demo)
EL = HERE / "christmas" / "santas-ai-elves"
cp(XMAS / "SCRIPT.md", EL / "SCRIPT.md")
cp(R15 / "edit" / "src" / "specs" / "v90.json", EL / "scene_spec_v90.json")
run = XMAS / "runs" / "20261224_214644"
for f in ["before.png", "after.png", "run.json", "scout.json", "writer.json"]:
    cp(run / f, EL / "run_20261224" / f)
ff("-i", str(run / "movie.mp4"), "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-c:a", "aac", "-b:a", "160k",
   "-movflags", "+faststart", str(EL / "run_20261224" / "movie.mp4"))

total_mb = sum(p.stat().st_size for p in HERE.rglob("*") if p.is_file()) / 1e6
print(f"bundle ready: {HERE} ({total_mb:.0f} MB)")
