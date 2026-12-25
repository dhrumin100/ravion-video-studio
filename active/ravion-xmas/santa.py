"""Santa's Inbox: the Christmas film pipeline (Story 1 in IDEAS_SANTA.md).

Reuses the Vertex AI helpers from elves.py (same sign-in, same project).

  python santa.py look --project P     two candidate looks: character sheet + mailroom test frame each
                                       (A = stylized 3D animated, B = photoreal cinematic)

Outputs go to santa/look/. Every image call is logged with its model and seconds in santa/log.jsonl.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

from elves import IMAGE_MODELS, call, first_working, image_of, img_part, model_url

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "santa"
LOG = OUT / "log.jsonl"

STYLES = {
    "A": "High-end stylized 3D animated feature film look: appealing proportions, soft cinematic lighting, "
         "rich detailed materials (velvet, fur, wood, brass), warm colour palette",
    "B": "Photoreal cinematic look, like a still from a premium live-action Christmas film shot on 35mm: "
         "natural skin texture, real fabric and fur, warm practical lighting, shallow depth of field",
}

SANTA = ("Santa Claus as a warm, kind, slightly overworked hero: big round build, rosy cheeks, full soft white "
         "beard to mid-chest, bushy white eyebrows, small round gold-rimmed glasses, classic deep red velvet coat "
         "with white fur trim, wide black leather belt with a brass buckle, black boots, a yellow pencil tucked "
         "behind his right ear")

SHEET = """Character design sheet for an original short film. {santa}.
Show this same character four times on a plain warm-grey studio background: full body front view, full body
three-quarter view, full body side view, and a large face close-up row with three expressions: overwhelmed,
determined, relieved laughing. Identical design in every view.
Style: {style}. No text, no labels, no logos, no watermark."""

MAILROOM = """Use the attached character sheet: this exact Santa, same face, beard, glasses, coat, belt and pencil.
Vertical 9:16 frame. Santa's mailroom office inside a cosy wooden North Pole workshop on Christmas Eve, early
evening. Santa sits at a big oak desk, overwhelmed, half-buried in a mountain of colourful letters and envelopes
that spill over the desk onto the floor. Behind him: a large wall map of the world covered in tangled red strings
and pins, a big round wall clock, a round frosted window with snow falling outside. On the desk beside him: a sleek
glowing console with a wooden and brass frame and a softly glowing amber glass screen that is completely blank.
Warm lamplight, cinematic composition, depth of field.
Style: {style}. No readable text anywhere, no logos, no watermark."""


def retry(fn, tries: int = 6):
    """Vertex returns 429 when too many requests run at once: wait and try again (10, 20, 40 ... s)."""
    from elves import ApiError
    for n in range(tries):
        try:
            return fn()
        except ApiError as e:
            if e.code != 429 or n == tries - 1:
                raise
            wait = 10 * 2 ** n
            print(f"   (busy, retrying in {wait}s)", flush=True)
            time.sleep(wait)


IMAGE_SIZE = "2K"   # Gemini 3 Pro Image can render 1K / 2K / 4K; 2K gives Veo a sharper first frame


def image(project: str, parts: list[dict], aspect: str) -> tuple[str, bytes, float]:
    t = time.time()
    cfg = {"aspectRatio": aspect}
    if IMAGE_SIZE:
        cfg["imageSize"] = IMAGE_SIZE
    body = lambda m: retry(lambda: call(model_url(project, m, "generateContent"), project, {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {"temperature": 0.9, "responseModalities": ["TEXT", "IMAGE"],
                             "imageConfig": cfg}}))
    model, resp = first_working(IMAGE_MODELS, body)
    return model, image_of(resp), round(time.time() - t, 1)


def log(entry: dict) -> None:
    OUT.mkdir(exist_ok=True)
    entry["at"] = datetime.now().isoformat(timespec="seconds")
    with LOG.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry) + "\n")


def one_look(project: str, key: str) -> str:
    d = OUT / "look"
    d.mkdir(parents=True, exist_ok=True)
    style = STYLES[key]
    m, png, s = image(project, [{"text": SHEET.format(santa=SANTA, style=style)}], "16:9")
    sheet = d / f"{key}_santa_sheet.png"
    sheet.write_bytes(png)
    log({"step": "sheet", "look": key, "model": m, "seconds": s, "file": sheet.name})
    m2, png2, s2 = image(project, [img_part(sheet), {"text": MAILROOM.format(style=style)}], "9:16")
    room = d / f"{key}_mailroom.png"
    room.write_bytes(png2)
    log({"step": "mailroom", "look": key, "model": m2, "seconds": s2, "file": room.name})
    return f"look {key}: sheet {s}s, mailroom {s2}s ({m})"


def look(args) -> None:
    with ThreadPoolExecutor(2) as ex:
        for line in ex.map(lambda k: one_look(args.project, k), ["A", "B"]):
            print(line)
    print("saved in", OUT / "look")


# ---------------------------------------------------------------- the film (Look A, chosen 25 Dec)

SHEET_A = OUT / "look" / "A_santa_sheet.png"
ROOM_A = OUT / "look" / "A_mailroom.png"
VOICE = "in a deep, warm, slightly gravelly older man's voice"
NOTEXT = ("Stylized 3D animated feature film look. No background music (the score is added later). "
          "No subtitles, no captions, no on-screen text.")
# Veo likes to add a Santa hat and gloves mid-shot; the character sheet has neither (continuity)
HATLESS = ("Continuity: Santa has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare "
           "hands), exactly as in the first frame. ")

KEY_HEAD = ("Use the attached references. Image 1 is the character sheet: this exact Santa, same face, beard, "
            "round gold glasses, red velvet coat, belt and the pencil behind his ear. {room}"
            "Vertical 9:16 frame, cinematic composition. Style: " + STYLES["A"] + ". "
            "No readable text, no logos, no watermark, unless the shot below asks for specific words.\n\nSHOT: ")
ROOM_NOTE = ("Image 2 is the mailroom set: same wooden room, oak desk, wood-and-brass console with the glowing "
             "amber screen, world map, round clock and round window. Use image 2 ONLY for the look of the room and "
             "props: do NOT copy its camera position or framing. Use the new camera angle, distance and pose the "
             "shot below describes. ")

# id, refs, keyframe prompt, video prompt, seconds
SHOTS = [
    ("s01", "room",
     "High-angle shot looking down at the desk: Santa sits at his desk looking up in alarm with his arms half "
     "raised, as a towering, leaning wall of thousands of colourful letters and envelopes looms over him, a "
     "split second before it topples. Dramatic and funny.",
     "The towering pile of letters topples and avalanches onto Santa, burying him up to his beard in envelopes; "
     "letters flutter through the air and settle. High angle with a small camera shake on impact. Sound: a big "
     "whoosh and rustle of paper, a muffled surprised 'oof' from Santa, paper settling. " + NOTEXT, 4),
    ("s02", "room",
     "Medium close-up from a low three-quarter angle, camera close to Santa: only his head, shoulders and chest "
     "show above a mountain of letters that buries him up to his chest. Glasses crooked, one envelope stuck in "
     "his beard, he holds up a single letter in his right hand and looks wide-eyed up at the round wall clock "
     "(hands at six o'clock) in the soft-focus background. Overwhelmed but funny.",
     "Santa shrugs letters off his shoulders, looks from the letter in his hand up to the wall clock, his "
     f"shoulders drop and he sighs. Santa says {VOICE}: \"I'll never make it.\" Slow push-in. Sound: rustling "
     "paper, a loud ticking clock. " + NOTEXT, 6),
    ("s03", "room",
     "Close shot of the world map on the wall: a chaotic web of tangled red strings and pins, pins popping out "
     "and falling, and a small elf in a green outfit hopelessly tangled in red string, dangling in front of the "
     "map. Warm lamplight. Comedic chaos.",
     "More pins pop out of the map and red strings snap loose; the tangled elf spins slowly and wriggles, trying "
     "to get free. Gentle camera drift. Sound: pins pinging, strings twanging, a tiny exasperated grumble. "
     + NOTEXT, 4),
    ("s04", "room",
     "Medium close shot from behind and beside the console, looking back at Santa: the console's wooden back and "
     "brass edge fill the soft-focus left foreground, and Santa, surrounded by piles of letters, leans in "
     "towards it, his face and glasses lit warmly by its amber glow. Hopeful, a little desperate.",
     "Santa turns to the glowing console, leans in and taps a brass key. Santa says " + VOICE + ": \"Can you sort "
     "these by country?\" The amber glow brightens softly. The screen stays blank. Sound: a soft key clack, a "
     "warm electronic hum. " + NOTEXT, 6),
    ("s05", "room",
     "Wide shot from a low angle across the room, Santa standing on the floor (not sitting at the desk): the "
     "wood-and-brass console on the desk is the source of the action: bright beams of warm amber light shoot "
     "out of its glowing screen, catch thousands of letters off the piles and carry them through the air in "
     "glowing streams into a neat row of burlap sacks along the wall. Each sack has one country name stencilled "
     "on it in big black capitals: JAPAN, BRAZIL, INDIA, KENYA, FRANCE. Santa stands beside the desk, mouth open "
     "in amazement, letters swirling around him. Warm golden magical glow.",
     HATLESS.replace("Santa", "The white-bearded man") + "The console's screen pulses and its amber light beams sweep across the room, lifting streams of letters "
     "that swirl through the air like flocks of birds and dive neatly into the labelled sacks, which fill up and "
     "plump out; the white-bearded man turns slowly, amazed, as letters whoosh past him. Slow orbiting camera. Keep the "
     "stencilled sack labels exactly as they are. Sound: a rising electronic hum from the console, a magical "
     "whoosh and flutter of thousands of letters, soft chimes. Stylized 3D animated feature film look. No "
     "background music. No subtitles, no captions.", 8),
    ("s06", "room",
     "Close-up of Santa's face lit by the amber glow of the console, his round glasses reflecting the light, "
     "eyebrows raised, hopeful and curious. Behind him, soft-focus, the tidy mailroom with full sacks.",
     "Santa leans a little closer to the console. Santa says " + VOICE + ": \"Where do I start?\" Slight push-in. "
     "Sound: a soft electronic hum. " + NOTEXT, 4),
    ("s07", "room",
     "Close shot of the world map on the wall, now clean: no red strings at all. A thin beam of warm amber "
     "light comes from the console's screen at the lower left of the frame and touches one small glowing golden "
     "dot on a tiny island in the central Pacific Ocean. Warm lamplight, calm and satisfying.",
     "Guided by the console's amber beam, a glowing golden line draws itself out of the dot and travels westward "
     "across the map, country after country lighting up with small golden pins, until it circles the globe. "
     "Slow push-in. Sound: a soft electronic hum and a satisfying rising shimmer. " + NOTEXT, 6),
    ("s08", "sheet",
     "Night exterior: the snowy rooftop of Santa's wooden workshop at the North Pole under a starry sky with "
     "green aurora. Santa sits in his sleigh piled high with bulging burlap sacks; his team of reindeer leaps "
     "off the rooftop into the sky, kicking up snow. Epic, joyful wide shot.",
     "The reindeer team leaps off the roof and the sleigh lifts into the night sky, streaking across the aurora "
     "toward a distant glowing town and leaving a trail of sparkling snow. The camera tilts up to follow. Sound: "
     "sleigh bells, a rushing whoosh, Santa's hearty laugh. " + NOTEXT, 8),
    ("s09", "room",
     "Cosy wide shot: the same mailroom, now empty and tidy, one lamp on. Santa sits happily slumped in a red "
     "armchair by a small fire holding a mug of cocoa; a sleepy reindeer is curled up on the rug at his feet. "
     "The round window shows soft dawn light and snow. Peaceful relief.",
     HATLESS + "Santa lowers his mug of cocoa, looks around the empty, tidy room in amused disbelief, then says "
     "slowly and clearly " + VOICE + ", with a smile: \"That's it?\" He chuckles softly. The reindeer keeps "
     "sleeping peacefully. Slow pull-back. Sound: a crackling fire, the soft chuckle. " + NOTEXT, 6),
    # still only (no video): the agent's screen, front-on, for the text inserts we animate in the edit
    ("c01", "room",
     "Extreme close-up, perfectly front-on, of the wood-and-brass console's glowing amber glass screen: the "
     "screen fills the middle of the frame, centred and straight, with a little of the polished wood and brass "
     "frame and a few brass keys visible around it. The screen is completely blank, a soft warm amber glow with "
     "faint scanlines. Cosy, magical, warm lamplight.",
     None, 0),
]
SHOT = {s[0]: s for s in SHOTS}
VEO = {"fast": "veo-3.1-fast-generate-001", "std": "veo-3.1-generate-001"}


def pick(only: str | None) -> list[str]:
    ids = [s.strip() for s in only.split(",")] if only else [s[0] for s in SHOTS]
    bad = [i for i in ids if i not in SHOT]
    if bad:
        sys.exit(f"unknown shot ids: {bad}")
    return ids


def one_key(project: str, sid: str) -> str:
    _, refs, key, _, _ = SHOT[sid]
    parts = [img_part(SHEET_A)]
    if refs == "room":
        parts.append(img_part(ROOM_A))
    parts.append({"text": KEY_HEAD.format(room=ROOM_NOTE if refs == "room" else "") + key})
    m, png, s = image(project, parts, "9:16")
    d = OUT / "keys"
    d.mkdir(parents=True, exist_ok=True)
    (d / f"{sid}.png").write_bytes(png)
    log({"step": "key", "shot": sid, "model": m, "seconds": s})
    return f"{sid} key {s}s"


def keys(args) -> None:
    with ThreadPoolExecutor(args.jobs) as ex:
        for line in ex.map(lambda i: one_key(args.project, i), pick(args.only)):
            print(line, flush=True)


def veo_takes(project: str, model: str, image: Path, prompt: str, secs: int, takes: int) -> list[bytes]:
    """Image-to-video with several takes in one request, so the best one can be picked."""
    import base64
    loc = "us-central1"
    body = {"instances": [{"prompt": prompt,
                           "image": {"bytesBase64Encoded": base64.b64encode(image.read_bytes()).decode(),
                                     "mimeType": "image/png"}}],
            "parameters": {"aspectRatio": "9:16", "durationSeconds": secs, "sampleCount": takes,
                           "generateAudio": True, "resolution": "1080p", "personGeneration": "allow_adult"}}
    op = retry(lambda: call(model_url(project, model, "predictLongRunning", loc), project, body))
    for _ in range(180):                      # up to ~15 minutes
        time.sleep(6)
        st = retry(lambda: call(model_url(project, model, "fetchPredictOperation", loc), project,
                                {"operationName": op["name"]}))
        if st.get("done"):
            if "error" in st:
                raise RuntimeError("video failed: " + json.dumps(st["error"]))
            vids = st.get("response", {}).get("videos", [])
            if not vids:
                raise RuntimeError("no video returned (safety filter?): " + json.dumps(st.get("response", {}))[:500])
            return [base64.b64decode(v["bytesBase64Encoded"]) for v in vids]
    raise RuntimeError("video timed out")


def one_clip(project: str, sid: str, tier: str, takes: int) -> str:
    _, _, _, prompt, secs = SHOT[sid]
    t = time.time()
    vids = veo_takes(project, VEO[tier], OUT / "keys" / f"{sid}.png", prompt, secs, takes)
    d = OUT / "clips"
    d.mkdir(parents=True, exist_ok=True)
    for n, mp4 in enumerate(vids, 1):
        (d / f"{sid}_{tier}_t{n}.mp4").write_bytes(mp4)
    s = round(time.time() - t, 1)
    log({"step": "clip", "shot": sid, "model": VEO[tier], "seconds": s, "video_seconds": secs, "takes": len(vids)})
    return f"{sid} clip ({tier}, {secs}s x {len(vids)} takes) in {s}s"


def clips(args) -> None:
    with ThreadPoolExecutor(args.jobs) as ex:
        futs = [ex.submit(one_clip, args.project, i, args.tier, args.takes) for i in pick(args.only)
                if SHOT[i][3]]
        for f in futs:
            try:
                print(f.result(), flush=True)
            except Exception as e:  # one failed shot shouldn't lose the others
                print("FAILED:", e, flush=True)


FIXES = {  # targeted edits of a good keyframe: keep the composition, change one thing
    "s09": "Edit this image. Keep everything exactly the same (Santa, armchair, cocoa, sleeping reindeer, fire, "
           "console, clock, window, framing and lighting) and change ONLY the world map on the wall: remove all the "
           "red strings and pins, and instead show one single clean glowing golden route line that circles the "
           "globe from east to west, with small golden pins along it. No text, no logos.",
}


def fix(args) -> None:
    for sid in pick(args.only):
        src = OUT / "keys" / f"{sid}.png"
        bak = OUT / "keys_prev"
        bak.mkdir(exist_ok=True)
        (bak / f"{sid}.png").write_bytes(src.read_bytes())
        m, png, s = image(args.project, [img_part(src), {"text": FIXES[sid]}], "9:16")
        src.write_bytes(png)
        log({"step": "fix", "shot": sid, "model": m, "seconds": s})
        print(f"{sid} fixed in {s}s", flush=True)


# Two cues, crossfaded where the agent takes over (shot 5): chaos -> magic.
MUSIC = {
    "chaos": "Playful, tense orchestral Christmas film score: fast ticking pizzicato strings, nervous woodwinds, a "
             "ticking-clock rhythm, comedic urgency building up, light sleigh bells, warm and cinematic, instrumental",
    "magic": "Magical, joyful orchestral Christmas film score: shimmering celesta and glockenspiel, soaring warm "
             "strings, sleigh bells, a sense of wonder that builds to a triumphant, heartwarming finale, cinematic, "
             "instrumental",
}


def music(args) -> None:
    import base64
    d = OUT / "music"
    d.mkdir(parents=True, exist_ok=True)
    for name, prompt in MUSIC.items():
        t = time.time()
        r = retry(lambda: call(model_url(args.project, "lyria-002", "predict", "us-central1"), args.project, {
            "instances": [{"prompt": prompt, "negative_prompt": "vocals, singing, lyrics, low quality, distorted"}],
            "parameters": {"sample_count": 2}}))
        preds = r.get("predictions", [])
        for n, p in enumerate(preds, 1):
            (d / f"{name}_t{n}.wav").write_bytes(base64.b64decode(p.get("bytesBase64Encoded") or p["audioContent"]))
        s = round(time.time() - t, 1)
        log({"step": "music", "cue": name, "model": "lyria-002", "seconds": s, "takes": len(preds)})
        print(f"{name}: {len(preds)} takes in {s}s", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["look", "keys", "clips", "music", "fix"])
    ap.add_argument("--project", required=True)
    ap.add_argument("--only", help="comma-separated shot ids, e.g. s01,s02")
    ap.add_argument("--tier", choices=list(VEO), default="std")
    ap.add_argument("--takes", type=int, default=2, help="video takes per shot (1-4)")
    ap.add_argument("--jobs", type=int, default=2, help="requests running at once")
    a = ap.parse_args()
    {"look": look, "keys": keys, "clips": clips, "music": music, "fix": fix}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
