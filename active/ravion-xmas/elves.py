"""Santa's AI elves: four agents, one job each, on Google Vertex AI.

Scout    looks at a shop photo and writes down what the business is and what must stay recognisable.
Writer   turns the Scout's notes into a 10-second Christmas story plus prompts for the next two elves.
Artist   repaints the real shop photo as a Christmas scene (image model, photo in -> photo out).
Director turns the Artist's picture into an 8-second vertical movie (video model).

Each elf's output is the next elf's input. Every run is saved under runs/<stamp>/ with timings,
token counts and an estimated cost, so the reel's numbers are real.

Auth: Application Default Credentials from `gcloud auth application-default login` (the user signs in).
No keys in this file or in any output.  Standard library only.

Usage:
  python elves.py models  --project P            list Google's image / video / Gemini models
  python elves.py before  --project P            make the plain "before" bakery photo (demo shop)
  python elves.py run     --project P --photo before.png [--no-video]
"""
from __future__ import annotations

import argparse
import base64
import json
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RUNS = ROOT / "runs"

# Newest first. The first model the project can reach is used; override with --text-model etc.
TEXT_MODELS = ["gemini-3.1-pro-preview", "gemini-3.8-flash"]
IMAGE_MODELS = ["gemini-3-pro-image", "gemini-3.1-flash-image"]
VIDEO_MODELS = ["veo-3.1-generate-001", "veo-3.1-fast-generate-001"]

# Rough list prices in USD, only for the run's cost estimate (check the Vertex pricing page).
PRICE = {
    "text_in_per_m": 2.0, "text_out_per_m": 12.0,   # Gemini Pro-class text, per 1M tokens
    "image_each": 0.134,                             # one generated image (Pro image model)
    "video_per_s": 0.40,                             # Veo with audio, per generated second
}

# ---------------------------------------------------------------- HTTP / auth

_TOKEN: str | None = None


def token() -> str:
    global _TOKEN
    if _TOKEN:
        return _TOKEN
    try:  # preferred: Google's own library reads the ADC sign-in (works even while gcloud is updating)
        import google.auth
        import google.auth.transport.requests
        creds, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
        creds.refresh(google.auth.transport.requests.Request())
        _TOKEN = creds.token
        return _TOKEN
    except ImportError:
        pass
    import os
    gcloud = os.environ.get("GCLOUD") or shutil.which("gcloud")
    if not gcloud:  # PATH can be missing the SDK in some shells; try the default install folders
        for base in (os.environ.get("LOCALAPPDATA", ""), str(Path.home() / "AppData" / "Local"),
                     os.environ.get("ProgramFiles(x86)", ""), os.environ.get("ProgramFiles", "")):
            cand = Path(base) / "Google" / "Cloud SDK" / "google-cloud-sdk" / "bin" / "gcloud.cmd"
            if base and cand.exists():
                gcloud = str(cand)
                break
    if not gcloud:
        sys.exit("gcloud not found. Install the Google Cloud CLI, then run: gcloud auth application-default login")
    out = subprocess.run([gcloud, "auth", "application-default", "print-access-token"],
                         capture_output=True, text=True)
    if out.returncode != 0 or not out.stdout.strip():
        sys.exit("No Google sign-in. Run: gcloud auth application-default login")
    _TOKEN = out.stdout.strip()
    return _TOKEN


class ApiError(Exception):
    def __init__(self, code: int, body: str):
        super().__init__(f"HTTP {code}: {body[:600]}")
        self.code = code
        self.body = body


def call(url: str, project: str, body: dict | None = None, method: str = "POST") -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": f"Bearer {token()}",
        "Content-Type": "application/json",
        "x-goog-user-project": project,
    })
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise ApiError(e.code, e.read().decode(errors="replace")) from None


def model_url(project: str, model: str, verb: str, location: str = "global") -> str:
    host = "aiplatform.googleapis.com" if location == "global" else f"{location}-aiplatform.googleapis.com"
    return (f"https://{host}/v1/projects/{project}/locations/{location}"
            f"/publishers/google/models/{model}:{verb}")


def first_working(cands: list[str], try_one):
    """Try models newest-first; skip ones this project can't see (404 / 400 not found)."""
    last = None
    for m in cands:
        try:
            return m, try_one(m)
        except ApiError as e:
            if e.code in (404,) or (e.code == 400 and "not found" in e.body.lower()):
                print(f"   (model {m} not available here, trying the next one)")
                last = e
                continue
            raise
    raise last or RuntimeError("no model worked")


# ---------------------------------------------------------------- Gemini helpers

def gemini(project: str, model: str, parts: list[dict], *, json_out: bool = False,
           image_out: bool = False, location: str = "global") -> dict:
    cfg: dict = {"temperature": 0.9 if image_out else 0.7}
    if json_out:
        cfg["responseMimeType"] = "application/json"
    if image_out:
        cfg["responseModalities"] = ["TEXT", "IMAGE"]
        cfg["imageConfig"] = {"aspectRatio": "9:16"}
    return call(model_url(project, model, "generateContent", location), project,
                {"contents": [{"role": "user", "parts": parts}], "generationConfig": cfg})


def text_of(resp: dict) -> str:
    out = []
    for c in resp.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            if "text" in p and not p.get("thought"):
                out.append(p["text"])
    return "".join(out).strip()


def image_of(resp: dict) -> bytes:
    for c in resp.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            if "inlineData" in p:
                return base64.b64decode(p["inlineData"]["data"])
    raise RuntimeError("the image model returned no image: " + json.dumps(resp)[:500])


def usage(resp: dict) -> dict:
    u = resp.get("usageMetadata", {})
    return {"in": u.get("promptTokenCount", 0),
            "out": u.get("candidatesTokenCount", 0) + u.get("thoughtsTokenCount", 0)}


def img_part(path: Path) -> dict:
    mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
    return {"inlineData": {"mimeType": mime, "data": base64.b64encode(path.read_bytes()).decode()}}


# ---------------------------------------------------------------- the elves

SCOUT = """You are the Scout elf. Look at this photo of a small business.
Return JSON only:
{"business": "what it is, 2-5 words",
 "summary": "what you see, max 12 words, plain and concrete, like a spoken line",
 "mood": "how it feels right now, 2-4 words",
 "keep": ["4-6 things that must stay recognisable: building shape, sign, window layout, colours"],
 "opportunity": "one sentence: what would make this place magical at Christmas"}"""

WRITER = """You are the Writer elf. The Scout studied a real shop photo and wrote these notes:
{notes}

Write a 10-second Christmas movie for THIS shop. Same building, same sign, same street: it is their real shop,
transformed for Christmas Eve. Warm and cosy, no brand names, no text other than the shop's own sign, no Santa face.
Return JSON only:
{{"title": "movie title, max 5 words",
  "story": "the 10-second story in 1-2 short sentences, max 25 words",
  "artist_prompt": "instructions for an image model that will repaint the real photo: keep every item in 'keep' exactly, then add snow, lights and Christmas details; vertical 9:16; photoreal, cinematic dusk light",
  "director_prompt": "instructions for a video model that animates that picture for 8 seconds: one slow camera move, what moves in the scene, the sound you would hear; photoreal, no text on screen"}}"""

ARTIST = """Repaint this exact photo for Christmas Eve. It is the same real shop: keep the building, the sign,
the windows and the street layout exactly where they are. Then: {prompt}
Things that must stay recognisable: {keep}.
Vertical 9:16, photoreal, cinematic, no added text or logos."""

BEFORE = """A realistic smartphone photo of a small, ordinary neighbourhood bakery seen from across a quiet street on
a grey, overcast winter afternoon. A simple painted sign that says only BAKERY. A few loaves and pastries in the
window, a plain wooden door, a bicycle leaning on the wall, wet pavement. No decorations at all, slightly dull
light, nobody in frame. Eye level, vertical 9:16 framing, natural colours, looks like a real photo."""


def stamp(t0: float) -> float:
    return round(time.time() - t0, 1)


def run(args) -> None:
    p = args.project
    photo = Path(args.photo).resolve()
    out = RUNS / datetime.now().strftime("%Y%m%d_%H%M%S")
    out.mkdir(parents=True)
    shutil.copy(photo, out / ("before" + photo.suffix.lower()))
    log: dict = {"project": p, "photo": photo.name, "elves": {}, "started": datetime.now().isoformat()}
    T0 = time.time()

    # 1. Scout
    print("Scout elf: studying the photo ...")
    t = time.time()
    tm, r = first_working(args.text_models, lambda m: gemini(p, m, [img_part(photo), {"text": SCOUT}], json_out=True))
    scout = json.loads(text_of(r))
    (out / "scout.json").write_text(json.dumps(scout, indent=2), encoding="utf-8")
    log["elves"]["scout"] = {"model": tm, "seconds": stamp(t), "tokens": usage(r)}
    print("   ", scout.get("summary"))

    # 2. Writer
    print("Writer elf: writing the story ...")
    t = time.time()
    r = gemini(p, tm, [{"text": WRITER.format(notes=json.dumps(scout, indent=2))}], json_out=True)
    writer = json.loads(text_of(r))
    (out / "writer.json").write_text(json.dumps(writer, indent=2), encoding="utf-8")
    log["elves"]["writer"] = {"model": tm, "seconds": stamp(t), "tokens": usage(r)}
    print("   ", writer.get("title"), "|", writer.get("story"))

    # 3. Artist
    print("Artist elf: repainting the shop ...")
    t = time.time()
    prompt = ARTIST.format(prompt=writer["artist_prompt"], keep=", ".join(scout.get("keep", [])))
    im, r = first_working(args.image_models,
                          lambda m: gemini(p, m, [img_part(photo), {"text": prompt}], image_out=True))
    after = out / "after.png"
    after.write_bytes(image_of(r))
    log["elves"]["artist"] = {"model": im, "seconds": stamp(t), "images": 1}
    print("    saved", after)

    # 4. Director
    if not args.no_video:
        print("Director elf: making the movie (this takes 1-3 minutes) ...")
        t = time.time()
        vm, mp4 = first_working(args.video_models, lambda m: veo(p, m, after, writer["director_prompt"], args.seconds))
        movie = out / "movie.mp4"
        movie.write_bytes(mp4)
        log["elves"]["director"] = {"model": vm, "seconds": stamp(t), "video_seconds": args.seconds}
        print("    saved", movie)

    log["total_seconds"] = stamp(T0)
    log["est_cost_usd"] = estimate(log)
    (out / "run.json").write_text(json.dumps(log, indent=2), encoding="utf-8")
    print(f"\nDone in {log['total_seconds']} s, estimated ${log['est_cost_usd']}  ->  {out}")


def veo(project: str, model: str, image: Path, prompt: str, seconds: int) -> bytes:
    loc = "us-central1"
    body = {"instances": [{"prompt": prompt,
                           "image": {"bytesBase64Encoded": base64.b64encode(image.read_bytes()).decode(),
                                     "mimeType": "image/png"}}],
            "parameters": {"aspectRatio": "9:16", "durationSeconds": seconds, "sampleCount": 1,
                           "generateAudio": True, "resolution": "1080p", "personGeneration": "allow_adult"}}
    op = call(model_url(project, model, "predictLongRunning", loc), project, body)
    name = op["name"]
    for _ in range(120):                      # up to ~10 minutes
        time.sleep(5)
        st = call(model_url(project, model, "fetchPredictOperation", loc), project, {"operationName": name})
        if st.get("done"):
            if "error" in st:
                raise RuntimeError("video failed: " + json.dumps(st["error"]))
            vids = st.get("response", {}).get("videos", [])
            if not vids:
                raise RuntimeError("no video returned (safety filter?): " + json.dumps(st.get("response", {}))[:500])
            return base64.b64decode(vids[0]["bytesBase64Encoded"])
    raise RuntimeError("video timed out")


def estimate(log: dict) -> float:
    e = log["elves"]
    tin = sum(e[k]["tokens"]["in"] for k in ("scout", "writer") if k in e)
    tout = sum(e[k]["tokens"]["out"] for k in ("scout", "writer") if k in e)
    cost = tin / 1e6 * PRICE["text_in_per_m"] + tout / 1e6 * PRICE["text_out_per_m"]
    cost += PRICE["image_each"] * e.get("artist", {}).get("images", 0)
    cost += PRICE["video_per_s"] * e.get("director", {}).get("video_seconds", 0)
    return round(cost, 2)


def before(args) -> None:
    out = ROOT / "shops"
    out.mkdir(exist_ok=True)
    im, r = first_working(args.image_models, lambda m: gemini(args.project, m, [{"text": BEFORE}], image_out=True))
    path = out / f"bakery_before_{datetime.now():%H%M%S}.png"
    path.write_bytes(image_of(r))
    print(f"saved {path}  (model {im})")


def models(args) -> None:
    url = "https://us-central1-aiplatform.googleapis.com/v1beta1/publishers/google/models?pageSize=300"
    names, page = [], None
    while True:
        r = call(url + (f"&pageToken={page}" if page else ""), args.project, method="GET")
        names += [m["name"].split("/")[-1] for m in r.get("publisherModels", [])]
        page = r.get("nextPageToken")
        if not page:
            break
    keep = sorted(n for n in names if any(k in n for k in ("veo", "image", "imagen", "gemini-3", "gemini-2.5")))
    print("\n".join(keep) or "(no matching models listed)")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["models", "before", "run"])
    ap.add_argument("--project", required=True)
    ap.add_argument("--photo")
    ap.add_argument("--no-video", action="store_true")
    ap.add_argument("--seconds", type=int, default=8)
    ap.add_argument("--text-model", action="append", dest="text_models")
    ap.add_argument("--image-model", action="append", dest="image_models")
    ap.add_argument("--video-model", action="append", dest="video_models")
    a = ap.parse_args()
    a.text_models = a.text_models or TEXT_MODELS
    a.image_models = a.image_models or IMAGE_MODELS
    a.video_models = a.video_models or VIDEO_MODELS
    if a.cmd == "run" and not a.photo:
        ap.error("run needs --photo")
    {"models": models, "before": before, "run": run}[a.cmd](a)


if __name__ == "__main__":
    main()
