# Ravion Lab 15-video sprint: scene spec (v1, 22 Dec 2026)

Project root: `D:\Skye-Complete-Handoff\active\ravion-15\`
- `audio/vNN.mp3`: final voice (already recorded, do not regenerate)
- `transcripts/vNN.txt` + `transcripts/vNN.words.json`: whisper transcript with word times (`words[].w`, `.s`, `.e`)
- `edit/`: Remotion project (the engine renders a video from a spec)
- `edit/src/specs/vNN.json`: **the scene spec you write**
- `edit/public/media/vNN/`: proof media you capture (screenshots, short clips)
- `research/vNN.md`: your research notes (claims, sources, verdicts)

Look: Ravion Lab "Ledger" design (white page, black ink, coral red #F0576C, red text #D8344D, Geist + Geist Mono,
sharp corners, cards with hard black shadows, black chapter tab, hand-drawn red circles/strikes). Vertical 1080x1920.
Reference: `reference/intro_sheet.jpg` (the Ravion intro video). The engine draws all of it; you only write content.

## The job of a spec
The voice plays start to end. The spec is a list of **beats**. Each beat starts on a spoken phrase and stays until
the next beat starts. Aim for a new beat every 3-5 s (12-20 beats for a 55-65 s video) and sub-items cued inside
beats so something on screen changes every 1-2 s. Every factual claim in the voice gets a **proof** beat with the
real source on screen. The viewer must believe it: real names, real dates, real numbers, real links.

## Cueing: `"at"`
`"at"` is a phrase of 1-6 consecutive words copied from `transcripts/vNN.words.json` (case and punctuation are
ignored, so `"$5.26"` matches `5.26`). Beats are searched in order: each beat's phrase is found after the previous
beat's phrase. Item phrases (`items[].at`, `lines[].at`, `mark.at`, `subAt`) are searched from their beat's start.
The visual appears ~0.15 s before the word. Use the word the viewer must picture (the noun), not filler.
Run the checker after writing: `node tools/check.mjs vNN` (from the project root). Fix every MISSING line.

## Spec format
```json
{
  "id": "v01",
  "title": "Your phone can count stock",
  "beats": [ ... ]
}
```
Common beat fields: `at` (required), `type` (required), `tag` (optional chapter tab text, e.g. `"01 THE PROBLEM"`;
it stays until another beat sets a new one; changing it plays the red hatch wipe; use 3-5 chapters per video,
e.g. THE PROBLEM / THE PROOF / IN YOUR BUSINESS / WHAT IT UNLOCKS / YOUR MOVE).
`title` on any beat is the big headline (Geist SemiBold ~92 px, max ~22 characters per line, use `\n` for line
breaks, max 3 lines). `red` = a substring of `title` drawn in red. `mark` = a hand-drawn mark on a substring of
the title: `{"type":"circle"|"strike"|"underline","text":"<substring of title>","at":"<phrase>"}`.
`sub` = supporting line (Geist Medium ~48 px, grey, max ~70 characters), `subAt` = when it appears.

Beat types:
1. `headline`: `title`, optional `red`, `mark`, `sub`, `subAt`. Use for hooks, turns, punchlines.
2. `cards`: `title` + `items: [{"label":"SOURCE","text":"Paper bill","at":"paper","hot":false}]` (2-9 items,
   grid of 3 columns if > 4 items, else stacked full width). `label` = tiny mono caption (CAPS, <= 14 chars),
   `text` <= 22 chars. `hot: true` = red shadow highlight.
3. `rows`: `title` + `items: [{"text":"Qualify the lead","tag":"AI"|"AUTOMATE"|"WORKS"|"","at":"..."}]`
   (2-7 rows, numbered automatically 01, 02...). A tag stamps in on its own `tagAt` phrase if given, else with the row.
   Use for processes, workflows, lists of jobs.
4. `proof`: the evidence card. Fields:
   `title` (short, optional), `kind` ("post" | "article" | "paper" | "video" | "doc"),
   `source` (who published: "OpenAI" / "@handle on X" / "The Verge"), `date` ("12 Dec 2026"),
   `headline` (the post or article title, <= 90 chars), `quote` (an EXACT short quote from the source, <= 160 chars,
   optional), `stat` ({"value":"1.5M","label":"views"}, optional), `url` (shown small as the source line; use the
   real URL), `media` (optional path under `edit/public/`, e.g. `"media/v01/taxi.mp4"` or `"media/v01/blog.png"`),
   `mediaKind` ("video" | "image"), `items` (optional 1-3 cue points `{"text":"...","at":"..."}` shown as
   bullet facts under the card). Never invent a quote, a number or a post. If you can't verify a claim,
   say so in research/vNN.md and use a `headline` beat with honest wording instead of a proof card.
5. `stat`: one big number. `value` ("10x", "$5.26", "1.5M"), optional `from` (a smaller "before" value shown
   crossed out, e.g. "$5.26" -> value "$0.40"), `label` (what it measures, <= 40 chars), `source` (short source
   line, e.g. "OpenAI, Dec 2026"), optional `title`.
6. `compare`: `title` + `left: {"label":"TODAY","items":["...","..."]}` + `right: {"label":"WITH AI","items":[...]}`
   (2-4 items each, <= 26 chars). Optional `at` per side: `leftAt`, `rightAt`.
7. `prompt`: things you would type or say to an AI. `title` + `lines: [{"text":"Download today's orders","at":"..."}]`
   (1-4 lines, each typed out in a command box; <= 60 chars).
8. `chat`: a message thread, e.g. an AI sorting or answering. `title` + `items: [{"from":"Customer","text":"...",
   "tag":"REFUND", "at":"..."}]` (1-4 bubbles, tag optional, <= 70 chars text).
9. `cta`: closing call to action. `title` (the question), `button` (e.g. "Comment it"), `sub`
   (e.g. "We'll DM you a link."). Use when the voice asks people to comment.
10. `brand`: "Ravion Lab" end card (use as the last beat, cued on the last 1-3 words, when there is no CTA,
    or right after the CTA line if the voice ends there). Optional `sub`.

## Media (proof) capture
- Put files in `edit/public/media/vNN/`. Reference them as `media/vNN/<file>`.
- Screenshot a public page: `node D:/Skye-Complete-Handoff/skye-reels/tools/shoot_page.mjs <url> <out.png> 1080 1400`
  (headless Chrome, no login). Look at the PNG before using it; drop it if it shows a login wall or cookie banner.
- X posts: `https://api.fxtwitter.com/status/<tweet_id>` (or `https://api.fxtwitter.com/<handle>/status/<id>`) returns
  JSON with the exact text, date, views, likes and media URLs without login. Use it to verify text and numbers.
- Short public video clip (max 12 s): `yt-dlp -f "bv*[ext=mp4]/bv*" --download-sections "*0-12" -o <tmp> <url>`, then
  `ffmpeg -y -i <tmp> -an -t 12 -vf "scale=1080:-2" -c:v libx264 -crf 20 -pix_fmt yuv420p -r 30 -bf 0 -g 30 media/vNN/<name>.mp4`.
  (No B-frames: Remotion fails on them. No audio: the voice owns the track.)
- Keep it to 1-3 media files per video. Text-only proof cards are fine when media isn't available.
- Never use a login, cookies or anything paywalled. Public pages only.

## Writing rules
- Headlines are short and concrete (the Ravion voice: plain, confident, no hype). No emoji.
- Don't restate the whole sentence on screen. Show the noun, the number, the proof.
- Whisper can mishear names (e.g. a product name). Fix the name in the spec from the real source, and note it.
- Sentence-case headlines. Labels in CAPS.

---

# v2 additions (22 Dec, visual pass): real visuals on every beat

Goal: the viewer sees the real thing behind every claim (the actual post, the news headline, the official demo,
the product page, a real photo of the place we talk about), timed to the words, with motion. Aim: at least 60% of
beats carry real media. Headline-only beats are fine for the hook, the turn and the punchline, nowhere else.

## New: `media` on ANY beat (headline, cards, rows, prompt, chat, compare, stat, cta)
```json
"media": "media/v01/verge_headline.png",   // under edit/public/
"mediaKind": "image" | "video",
"mediaAt": "<phrase>",                      // optional: when the media appears (default: with the beat)
"caption": "Gavin Purcell's taxi test",     // optional, mono label under the media (<= 50 chars)
"credit": "source: x.com/gavinpurcell",     // REQUIRED for media: who made it (short url or name + licence)
"pan": {"from": 0, "to": 0.35},             // optional for tall screenshots: scroll the image from 0% to 35% of its height over the beat
"focus": {"x": 0.08, "y": 0.42, "w": 0.6, "h": 0.12, "at": "<phrase>"}, // optional red highlight box over part of the image
                                             // (fractions of the image's width/height; image is shown full width, top-aligned)
"note": "slow push-in, highlight the $0.26 figure"  // treatment notes for the catalog (what moves, why)
```
The media fills the space under the beat's text in a framed card (2 px ink border, hard shadow), slow push-in.
Videos play muted from the beat start (keep clips <= 12 s, H.264, no audio, no B-frames, see Media capture).

## New beat type: `media` (big visual)
`{"type":"media","at":"...","title":"optional short headline","media":"...","mediaKind":"...","caption":"...","credit":"...","pan":{...},"focus":{...}}`
Use for b-roll moments: the real place, the real product, the real demo.

## New beat type: `news` (headline stack, "it's real, it's reported")
`{"type":"news","at":"...","title":"optional","items":[{"outlet":"The Verge","date":"14 Dec 2026","headline":"exact headline","image":"media/v03/verge.png","at":"<phrase>"}]}`
1-3 items, they land one by one as a fanned stack. `image` = a screenshot crop of the article top (headline + hero),
optional. Headline text must be the exact published headline.

## New beat type: `post` (the original social post, rebuilt from real data in Ravion style)
`{"type":"post","at":"...","network":"X","name":"Gavin Purcell","handle":"@gavinpurcell","avatar":"media/v01/avatar.jpg",
  "date":"14 Dec 2026","text":"exact post text (trim with … if long, max 220 chars)","views":"2.0M","likes":"18K",
  "media":"media/v01/taxi.mp4","mediaKind":"video","url":"https://x.com/..."}`
Get everything from `https://api.fxtwitter.com/status/<id>` (tweet.text, author.name, author.screen_name,
author.avatar_url, views, likes, created_at, media.photos[].url / media.videos[].url). Download avatar + media with curl.

## Finding visuals (all public, no logins)
- X posts: fxtwitter JSON as above; media URLs are direct (pbs.twimg.com / video.twimg.com). Videos: download the mp4 url,
  then cut + re-encode per Media capture.
- News / blogs: `node D:/Skye-Complete-Handoff/skye-reels/tools/shoot_page.mjs <url> <out.png> 1080 1600`, then crop to the
  headline + hero image with ffmpeg (`-vf crop=w:h:x:y`). Also the article's `og:image` (curl the page, grep `og:image`).
  Prefer the publisher's headline screenshot over re-hosting a photographer's photo.
- Official demo videos: YouTube / company page via `yt-dlp --download-sections "*a-b"` (official channels only).
- Real-world b-roll photos (a shop shelf, a CCTV camera, a compressor, a warehouse): Openverse, commercial-use licences only:
  `curl -s "https://api.openverse.org/v1/images/?q=<words>&license_type=commercial&page_size=10"` → pick one, download `url`,
  credit = `"photo: <creator> / <license> via Openverse"`. Check the photo yourself (Read it) before using it.
- Everything you download goes in `edit/public/media/vNN/`. Never execute anything you download.

## Catalog
For every beat add `"note"` (the visual treatment). After the spec passes `node tools/check.mjs vNN`, run
`node tools/catalog.mjs vNN` → writes `catalog/vNN.md` (timeline table: time, duration, spoken words, visual, asset,
source, treatment). Read it and make sure every row has a visual that matches its words.

## v3 additions: premium props, centred layout (22 Dec, 17:00)

The bar is now: every beat shows something worth looking at. Use real proof (post, news, proof with a real screenshot) for claims,
designed props for "how it works / in your business" moments, and HD video clips for scene-setting. Generic stock photos
are out. Visuals read GLOBAL: $ prices, generic names, global news sources (not India-only), no region-specific scenes.

Layout is centred automatically (titles centre-aligned, column centred, chapter tab centred). Nothing to set.

### Full-frame and big video (type `media`)
- `"full": true`: the clip fills the whole page inside the border, and the title sits on a white label card at the top. Best for
  vertical 1080x1920 clips. Optional `items` = numbered chips (`{text, at}`) laid over the clip.
- `"fill": true`: a wide card (860 px) cover-cropped to all the space under the title. Best for 16:9 clips.
  Optional `items` = chips on the picture.
- Clips: `node tools/mixkit.mjs <slug> <slug>` lists Mixkit free-licence clips (id | name | licence | url) for category slugs
  such as `office`, `typing`, `warehouse`, `store`, `smartphone`, `restaurant`, `factory`, `delivery`, `meeting`, `call-center`,
  `money`, `cafe`, `cooking`, `security-camera`, `laptop`, `city`, `night`. Download `https://assets.mixkit.co/videos/ID/ID-1080.mp4`
  (or `-720`) to `edit/public/media/vNN/mk_ID.mp4`, then re-encode in place:
  `ffmpeg -y -i in.mp4 -t 12 -an -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -movflags +faststart out.mp4`.
  Credit: `"video: Mixkit (free licence)"`. Look at a frame of every clip before using it.
- Product or object stills for props: crop frames from those clips with ffmpeg (`-ss T -frames:v 1 -vf crop=w:h:x:y,scale=600:-2`)
  into `edit/public/media/vNN/p_name.jpg`.

### Designed props (type `prop`, field `prop`)
Every prop beat takes `title` (keep it 1-2 short lines), optional `tag`/`red`/`mark`. Set `credit` to `"Illustration"`, or
`"Illustration · <what the photos are>"`. Values inside props are example values, so keep them plausible and modest.
Item cue words go in `at` (searched after the beat's own cue). `pre: true` = the item is already on screen.
`keep: true` on the NEXT prop beat (same prop type) carries the prop over with no re-entrance. Give those beats titles of the same
size (all two lines).
- `phone`: a chat on a phone. `chat`, `chatSub`, `chatColor`. `items` = messages `{kind: text|photo|album|voice|post, from, text,
  image, images[], len, mark, time, out, hot, lines["Name|$29"] (post only), at}`. `flood: {count, every, start, images[], from[]}`
  = a fast photo stream. `stat: {label, value, sub, at, d, groups:[{name, n}]}` = a counter card beside the phone.
  `side: [{label, text, at, hot}]` = callout cards beside the phone.
- `notify`: a lock screen. `time`, `date`. `items` = notifications `{app, title, text, when, hot, at}`, newest on top. `side` as for phone.
- `inbox`: a chat or email list. `chat` (header). `items` = `{name, last, unread, time, image, at}`. `totalSub`.
- `table`: a sheet. `sheet`, `sheetSub`. `cols` = `["Name", {name, w, chip:true}]`. `items` = rows `{cells:[...], at, hot, flipAfter}`.
  A cell `"Due→Overdue"` or `"4→12"` flips from old to new about 0.7 s after the row lands. `chip` columns render status pills
  (red for low/late/overdue/urgent/risk, ink for ok/done/paid/sent).
- `flow`: 2-4 stacked steps joined by drawn connectors. `items` = `{label, text, image, at, hot}`; a label of `AI` makes that
  step the dark, hot one.
- `extract`: one picture in, fields out. `image`, `imageLabel`. `items` = `{label, text, at, hot}` (up to 4).
- `screen`: a desktop app window; the cursor visits each field and types the value. `app`, `badge`. `items` = `{label, text, at}`.
  `button`, `buttonAt`, `done`.
- `wave`: live audio (a machine, a call). `source`, `idle`, `alert`. `items` = `{label | who, text, at, hot, mark}`; the hot item
  turns the signal red and drops a marker.
- `grid`: a catalog or gallery filling up. `chat` (header label), `chatSub`, `base` (count before), `cols` (2-3), `step` (stagger s).
  `items` = `{name, price, sizes, image, at}`.
- `merge`: duplicates collapse into one. `image`. `items` = `{from, time, name, price, image, at}`. `mergeOn` (cue). `result`.
- `soldout`: a status flip with a stamp. `product: {name, price, sizes, image}`, `message: {from, text, time, at}`, `flipAt`, `done`.
- `price`: their number struck, yours lands. `from: {label, text, image}`, `to: {label, text, image, at}`, `strikeAt`, `via`, `foot`.

Never put on-screen words in `note`: it is the catalog's treatment note.
