"""Santa's Inbox v2: the agent is a modern AI device that runs the workshop's machines (SANTA_V2.md).

Same Vertex helpers as santa.py (Gemini 3 Pro Image keyframes, Veo 3.1 standard clips, Lyria music).

  python santa2.py room  --project P            new mailroom reference with the AI agent device
  python santa2.py keys  --project P [--only a01,a02] [--jobs 2]
  python santa2.py clips --project P [--only ...] [--takes 2] [--jobs 2]
  python santa2.py music --project P            agent + finale cues (the chaos cue from v1 is kept)
  python santa2.py data                         195 countries: children 0-14 (World Bank) + midnight order

Outputs: santa/v2/{look,keys,clips,music,data}. Calls are logged in santa/log.jsonl.
"""
from __future__ import annotations

import argparse
import base64
import json
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from elves import img_part
from santa import HATLESS, NOTEXT, SHEET_A, STYLES, VEO, VOICE, call, image, log, model_url, retry, veo_takes

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "santa" / "v2"
ROOM2 = OUT / "look" / "room.png"

# The agent: one modern machine, visibly out of place in the old wooden room. Ice-blue = the agent at work.
DEVICE = ("THE AGENT: a sleek, ultra-modern AI agent device that looks like brand-new technology in the old "
          "wooden room: a slim rectangular screen of glossy black glass, about the size of a laptop screen, in a "
          "thin brushed-silver aluminium frame on a minimal silver stand, with a thin softly glowing ice-blue light "
          "strip along its bottom edge")

ROOM_PROMPT = f"""Use the attached character sheet: this exact Santa, same face, beard, round gold glasses, red
velvet coat, belt and the pencil behind his ear. Vertical 9:16 frame, cinematic composition.
Santa's mailroom office inside a cosy old wooden North Pole workshop on Christmas Eve, early evening. Santa sits at
a big oak desk, overwhelmed, half-buried in a mountain of colourful letters and envelopes that spill onto the floor.
Behind him: a large plain old world map on the wall (no strings, no pins), a big round wall clock, a round frosted
window with snow falling outside. Along the back wall stands an old idle mail-sorting machine: a wooden conveyor belt
on brass rollers and a wall of brass pneumatic tubes, each tube with a small round indicator lamp that is switched
off. On the desk beside Santa: {DEVICE}. Its screen is dark except for one tiny glowing ice-blue dot in the centre,
as if asleep. Warm lamplight everywhere; the only cool light in the room is the agent's small ice-blue glow.
Style: {STYLES['A']}. No readable text anywhere, no logos, no watermark."""

KEY_HEAD = ("Use the attached references. Image 1 is the character sheet: this exact Santa, same face, beard, "
            "round gold glasses, red velvet coat, belt and the pencil behind his ear. {ref}"
            "Vertical 9:16 frame, cinematic composition. Style: " + STYLES["A"] + ". "
            "No readable text, no logos, no watermark, unless the shot below asks for specific words.\n\nSHOT: ")
REF_NOTE = {
    "room": ("Image 2 is the mailroom set: same wooden room, oak desk, the modern AI agent device (black glass "
             "screen in a thin silver frame on a silver stand, ice-blue light strip), the conveyor belt and brass "
             "pneumatic tubes, world map, round clock and round window. Use image 2 ONLY for the look of the room "
             "and props: do NOT copy its camera position or framing. Use the new camera angle, distance and pose "
             "the shot below describes. "),
    "hall": ("Image 2 is the sorting hall: same rows of burlap sacks, brass chutes, glowing ice-blue tags and "
             "warm light. Use it ONLY for the look of the place: use the new camera position the shot describes. "),
    "sheet": "",
    "device": ("Image 2 shows the AI agent device: a LANDSCAPE black glass screen with square corners in a thin "
               "brushed-silver frame on a low silver stand, a thin ice-blue light strip along its bottom edge, an "
               "ice-blue orb glowing on its screen. Use exactly this design and size (like a laptop screen). "),
}
REF_IMG = {"room": ROOM2, "hall": OUT / "keys" / "a05.png", "sheet": None, "device": OUT / "look" / "device.png"}
MAN = HATLESS.replace("Santa", "The white-bearded man")   # Veo adds a hat when the prompt says "Santa"

# id, ref, keyframe prompt, video prompt, seconds
SHOTS = [
    ("a01", "room",
     "High-angle shot looking down at the desk: Santa sits at his desk looking up in alarm with his arms half "
     "raised, as a towering, leaning wall of thousands of colourful letters and envelopes looms over him, a split "
     "second before it topples. The AI agent device sits on the corner of the desk, dark and asleep with a tiny "
     "ice-blue dot. Dramatic and funny.",
     MAN + "The towering pile of letters topples and avalanches onto the white-bearded man, burying him up to his "
     "beard in envelopes; letters flutter through the air and settle. High angle with a small camera shake on "
     "impact. Sound: a big whoosh and rustle of paper, a muffled surprised 'oof', paper settling. " + NOTEXT, 4),
    ("a02", "room",
     "CLOSE-UP framed from mid-chest up (no desk legs, no floor, no wide view of the room): Santa is buried up to "
     "his chest in a mountain of colourful letters that fills the bottom of the frame. Glasses crooked, one envelope "
     "stuck in his beard, he squints at a single letter held up close to his face in his right hand. Behind him, "
     "soft-focus and large in frame, the round wall clock with its hands at six o'clock. Camera close, slightly "
     "low, three-quarter angle. Overwhelmed but funny.",
     HATLESS + "Santa squints at the letter, then looks up at the wall clock; his shoulders drop and he sighs. "
     f"Santa says {VOICE}: \"I'll never make it.\" Slow push-in. Sound: rustling paper, a loud ticking clock. "
     + NOTEXT, 6),
    ("a03", "device",
     "MEDIUM CLOSE SHOT, camera about one metre from Santa, framed from his belt up: Santa sits at his oak desk in "
     "his cosy wooden mailroom (warm lamplight, brass pipes and a round clock soft-focus behind him, letters piled "
     "on the desk around him) and leans towards the AI agent device, which stands on the desk in the right "
     "foreground, turned three-quarters towards camera so its glowing ice-blue orb is visible on its black glass "
     "screen. Santa's face and round glasses are lit cool ice-blue on the side facing the screen and warm "
     "lamplight on the other side. Hopeful, a little desperate, about to ask it something.",
     HATLESS + "Santa leans in towards the device and says " + VOICE + ": \"Can you sort these by country?\" The "
     "ice-blue orb on the screen ripples and pulses in time with his words, as if listening, then glows brighter. "
     "Sound: a soft rising electronic chime, a gentle hum. " + NOTEXT, 6),
    ("a04", "room",
     "Wide shot of the mailroom from a low angle: the AI agent device on the desk glows bright ice-blue, and the old "
     "mail machines have switched themselves on: every indicator lamp on the wall of brass pneumatic tubes glows "
     "ice-blue, and the wooden conveyor belt is running, carrying a thick river of letters from the piles up into "
     "the tube mouths, letters flying up into the tubes. Santa stands beside the desk (not sitting), stepping back "
     "in surprise with his arms out. Warm wood and lamplight with cool ice-blue accents.",
     MAN + "The machines come alive: the tube lamps blink on one after another in ice-blue, the conveyor belt rolls "
     "faster and faster, letters stream off the piles onto the belt and get sucked up into the tubes with a whoosh; "
     "the white-bearded man turns around, amazed, as letters fly past him. Slow push-in. Sound: machines whirring "
     "to life, clicks, pneumatic whooshes, a storm of fluttering paper, a soft electronic hum. " + NOTEXT, 8),
    ("a05", "sheet",
     "Epic extreme wide establishing shot from high above: a vast cathedral-like wooden sorting hall beneath "
     "Santa's workshop, so big that its far end fades into warm golden haze. Hundreds and hundreds of bulging "
     "burlap sacks stand in long, perfectly straight rows that run to the horizon, each sack under its own brass "
     "chute, each with a small glowing ice-blue tag. Glowing streams of letters pour down from the chutes into the "
     "sacks like rivers of light; conveyor belts with ice-blue indicator lights weave between the rows. Tiny in the "
     "centre aisle, Santa in his red coat looks up in awe. Tall arched windows with falling snow. Warm golden light "
     "with cool blue accents. Majestic, breathtaking scale.",
     "Letters pour from hundreds of chutes into hundreds of sacks, which plump up; the conveyor belts run; a slow, "
     "majestic crane-down camera move toward the tiny white-bearded figure in the aisle. Sound: a vast echoing hall, "
     "an ocean of fluttering paper, a distant machine hum, soft chimes. " + NOTEXT, 8),
    ("a06", "hall",
     "Medium-wide shot at eye level inside the same sorting hall: Santa walks towards camera down a long aisle "
     "between two rows of bulging burlap sacks that stretch far into the distance. Each sack has a large "
     "rectangular tag hanging at its neck, glowing ice-blue with bold white capital letters. The nearest tags read, "
     "left row from front to back: JAPAN, KENYA, BRAZIL, NORWAY; right row from front to back: INDIA, PERU, EGYPT, "
     "CANADA. Tags further away blur into the distance. Letters drop from brass chutes into the sacks. Santa laughs "
     "in disbelief, one hand patting the JAPAN sack.",
     MAN + "The white-bearded man walks slowly down the aisle, patting the bulging sacks and laughing in disbelief "
     "as letters keep dropping into them; slow tracking shot backwards. Keep every tag word exactly as it is. "
     "Sound: fluttering paper, a soft echo, a warm hearty chuckle. " + NOTEXT, 6),
    ("a07", "room",
     "Close-up of Santa back at his desk, now clear of letters: his face lit by the cool ice-blue glow of the AI "
     "agent device's screen on one side and by warm lamplight on the other, the blue light reflected in his round "
     "glasses, eyebrows raised, curious and hopeful. The edge of the device's silver frame in the soft-focus "
     "foreground.",
     HATLESS + "Santa leans closer to the screen and says " + VOICE + ": \"Where do I start?\" The blue light "
     "flickers gently across his face. Slight push-in. Sound: a soft electronic hum. " + NOTEXT, 4),
    ("a09", "room",
     "Cosy wide shot: the same mailroom, now empty and tidy, at dawn, one lamp on. Santa sits happily slumped in a "
     "red armchair by a small fire holding a mug of cocoa; a sleepy reindeer is curled up on the rug at his feet. "
     "On the desk behind him the AI agent device glows a calm, soft ice-blue. The round window shows soft dawn "
     "light and snow. Peaceful relief.",
     HATLESS + "Santa lowers his mug of cocoa, looks around the empty, tidy room in amused disbelief, then says "
     "slowly and clearly " + VOICE + ", with a smile: \"That's it?\" He chuckles softly. The reindeer keeps "
     "sleeping peacefully. Slow pull-back. Sound: a crackling fire, the soft chuckle. " + NOTEXT, 6),
    # still only: the agent's screen front-on, for the chat / plan / answer inserts animated in the edit
    ("c02", "room",
     "Extreme close-up, perfectly front-on, of the AI agent device's screen: the glossy black glass screen fills the "
     "middle of the frame, centred and straight, framed by its thin brushed-silver aluminium bezel, with the thin "
     "glowing ice-blue light strip along its bottom edge. The screen itself is completely blank, a deep black-navy "
     "glass with a faint soft reflection of warm lamplight. Behind it, soft-focus, the warm wooden mailroom.",
     None, 0),
]
SHOT = {s[0]: s for s in SHOTS}


def pick(only: str | None) -> list[str]:
    ids = [s.strip() for s in only.split(",")] if only else [s[0] for s in SHOTS]
    bad = [i for i in ids if i not in SHOT]
    if bad:
        sys.exit(f"unknown shot ids: {bad}")
    return ids


def room(args) -> None:
    (OUT / "look").mkdir(parents=True, exist_ok=True)
    for n in range(1, args.takes + 1):
        m, png, s = image(args.project, [img_part(SHEET_A), {"text": ROOM_PROMPT}], "9:16")
        f = OUT / "look" / f"room_t{n}.png"
        f.write_bytes(png)
        log({"step": "v2 room", "model": m, "seconds": s, "file": f.name})
        print(f"{f.name} {s}s", flush=True)


def one_key(project: str, sid: str) -> str:
    _, ref, key, _, _ = SHOT[sid]
    parts = [img_part(SHEET_A)]
    if REF_IMG[ref]:
        parts.append(img_part(REF_IMG[ref]))
    parts.append({"text": KEY_HEAD.format(ref=REF_NOTE[ref]) + key})
    m, png, s = image(project, parts, "9:16")
    d = OUT / "keys"
    d.mkdir(parents=True, exist_ok=True)
    (d / f"{sid}.png").write_bytes(png)
    log({"step": "v2 key", "shot": sid, "model": m, "seconds": s})
    return f"{sid} key {s}s"


def keys(args) -> None:
    with ThreadPoolExecutor(args.jobs) as ex:
        futs = [ex.submit(one_key, args.project, i) for i in pick(args.only)]
        for f in futs:
            try:
                print(f.result(), flush=True)
            except Exception as e:
                print("FAILED:", e, flush=True)


def one_clip(project: str, sid: str, takes: int) -> str:
    _, _, _, prompt, secs = SHOT[sid]
    t = time.time()
    vids = veo_takes(project, VEO["std"], OUT / "keys" / f"{sid}.png", prompt, secs, takes)
    d = OUT / "clips"
    d.mkdir(parents=True, exist_ok=True)
    for n, mp4 in enumerate(vids, 1):
        (d / f"{sid}_t{n}.mp4").write_bytes(mp4)
    s = round(time.time() - t, 1)
    log({"step": "v2 clip", "shot": sid, "model": VEO["std"], "seconds": s, "video_seconds": secs,
         "takes": len(vids)})
    return f"{sid} clip ({secs}s x {len(vids)} takes) in {s}s"


def clips(args) -> None:
    with ThreadPoolExecutor(args.jobs) as ex:
        futs = [ex.submit(one_clip, args.project, i, args.takes) for i in pick(args.only) if SHOT[i][3]]
        for f in futs:
            try:
                print(f.result(), flush=True)
            except Exception as e:  # one failed shot shouldn't lose the others
                print("FAILED:", e, flush=True)


MUSIC = {
    "agent": "Magical orchestral Christmas film score with a modern twist: a soft pulsing electronic arpeggio under "
             "shimmering celesta, glockenspiel and warm strings, a growing sense of wonder and momentum, light "
             "sleigh bells, cinematic, instrumental",
    "finale": "Triumphant, joyful orchestral Christmas film finale: soaring strings and brass, sleigh bells, "
              "timpani, a heartwarming flying-through-the-night feeling that resolves into a warm, gentle ending, "
              "cinematic, instrumental",
}


def music(args) -> None:
    d = OUT / "music"
    d.mkdir(parents=True, exist_ok=True)
    for name, prompt in MUSIC.items():
        for n in range(1, args.takes + 1):   # Lyria returns one take per call
            t = time.time()
            r = retry(lambda: call(model_url(args.project, "lyria-002", "predict", "us-central1"), args.project, {
                "instances": [{"prompt": prompt,
                               "negative_prompt": "vocals, singing, lyrics, low quality, distorted"}],
                "parameters": {"sample_count": 1}}))
            p = r["predictions"][0]
            (d / f"{name}_t{n}.wav").write_bytes(base64.b64decode(p["bytesBase64Encoded"]))
            s = round(time.time() - t, 1)
            log({"step": "v2 music", "cue": name, "model": "lyria-002", "seconds": s})
            print(f"{name}_t{n} in {s}s", flush=True)


# ---------------------------------------------------------------- data: every country, real numbers

# 193 UN member states + the 2 UN observer states (Holy See, Palestine) = 195
UN195 = """AFG ALB DZA AND AGO ATG ARG ARM AUS AUT AZE BHS BHR BGD BRB BLR BEL BLZ BEN BTN BOL BIH BWA BRA BRN BGR
BFA BDI CPV KHM CMR CAN CAF TCD CHL CHN COL COM COG COD CRI CIV HRV CUB CYP CZE PRK DNK DJI DMA DOM ECU EGY SLV GNQ
ERI EST SWZ ETH FJI FIN FRA GAB GMB GEO DEU GHA GRC GRD GTM GIN GNB GUY HTI HND HUN ISL IND IDN IRN IRQ IRL ISR ITA
JAM JPN JOR KAZ KEN KIR KWT KGZ LAO LVA LBN LSO LBR LBY LIE LTU LUX MDG MWI MYS MDV MLI MLT MHL MRT MUS MEX FSM MDA
MCO MNG MNE MAR MOZ MMR NAM NRU NPL NLD NZL NIC NER NGA MKD NOR OMN PAK PLW PAN PNG PRY PER PHL POL PRT QAT KOR ROU
RUS RWA KNA LCA VCT WSM SMR STP SAU SEN SRB SYC SLE SGP SVK SVN SLB SOM ZAF SSD ESP LKA SDN SUR SWE CHE SYR TJK TZA
THA TLS TGO TON TTO TUN TUR TKM TUV UGA UKR ARE GBR USA URY UZB VUT VEN VNM YEM ZMB ZWE VAT PSE""".split()

NAMES = {"KOR": "South Korea", "PRK": "North Korea", "EGY": "Egypt", "IRN": "Iran", "VEN": "Venezuela",
         "YEM": "Yemen", "GMB": "The Gambia", "BHS": "The Bahamas", "COD": "DR Congo", "COG": "Congo",
         "FSM": "Micronesia", "LAO": "Laos", "KGZ": "Kyrgyzstan", "SVK": "Slovakia", "TUR": "Türkiye",
         "RUS": "Russia", "SYR": "Syria", "VNM": "Vietnam", "BRN": "Brunei", "CIV": "Côte d'Ivoire",
         "STP": "São Tomé & Príncipe", "KNA": "St Kitts & Nevis", "LCA": "Saint Lucia",
         "VCT": "St Vincent", "PSE": "Palestine", "VAT": "Vatican City", "SOM": "Somalia",
         "BIH": "Bosnia & Herzegovina", "ATG": "Antigua & Barbuda", "TTO": "Trinidad & Tobago",
         "CAF": "Central African Rep.", "DOM": "Dominican Rep.", "GNQ": "Equatorial Guinea",
         "MKD": "North Macedonia", "ARE": "UAE", "GBR": "United Kingdom", "USA": "United States",
         "PNG": "Papua New Guinea", "SLB": "Solomon Islands", "MHL": "Marshall Islands", "CZE": "Czechia"}
# capital coordinates the World Bank list lacks
CAPITAL = {"VAT": (12.45, 41.90), "PSE": (35.23, 31.90)}
# local midnight on 24 Dec arrives by UTC offset, not by longitude, for the date-line nations
OFFSET = {"KIR": 14, "WSM": 13, "TON": 13, "NZL": 13}


def data(args) -> None:
    d = OUT / "data"
    kids = {r["countryiso3code"]: (r["value"], r["date"])
            for r in json.loads((d / "kids_mrv.json").read_text(encoding="utf-8"))[1] if r["value"] is not None}
    meta = {c["id"]: c for c in json.loads((d / "countries.json").read_text(encoding="utf-8"))[1]}
    rows, missing = [], []
    for iso in UN195:
        m = meta.get(iso, {})
        name = NAMES.get(iso) or m.get("name") or iso
        lon, lat = CAPITAL.get(iso) or (float(m["longitude"]), float(m["latitude"]))
        k, year = kids.get(iso, (None, None))
        if k is None:
            missing.append(iso)
        offset = OFFSET.get(iso, lon / 15)
        rows.append({"iso": iso, "name": name, "kids": k, "year": year, "lon": lon, "lat": lat,
                     "offset": round(offset, 2)})
    rows.sort(key=lambda r: r["name"])
    order = sorted(rows, key=lambda r: -r["offset"])
    for i, r in enumerate(order):
        r["midnight"] = i
    total = sum(r["kids"] or 0 for r in rows)
    out = {"source": "World Bank WDI, SP.POP.0014.TO (population ages 0-14), most recent value",
           "count": len(rows), "total_kids": total, "missing": missing, "countries": rows}
    (d / "countries195.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(rows)} countries, total children 0-14: {total:,}; missing: {missing}")
    print("midnight order:", " > ".join(r["name"] for r in order[:8]), "...", order[-1]["name"])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["room", "keys", "clips", "music", "data"])
    ap.add_argument("--project")
    ap.add_argument("--only", help="comma-separated shot ids, e.g. a01,a02")
    ap.add_argument("--takes", type=int, default=2)
    ap.add_argument("--jobs", type=int, default=2)
    a = ap.parse_args()
    if a.cmd != "data" and not a.project:
        sys.exit("--project is required")
    {"room": room, "keys": keys, "clips": clips, "music": music, "data": data}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
