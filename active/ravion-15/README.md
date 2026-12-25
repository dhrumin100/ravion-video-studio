# Ravion Lab video factory (built 22 Dec 2026)

Voice MP3 + Ravion "Ledger" design system → researched, proof-backed 1080x1920 reels.
Design source: the brand spec pasted on 22 Dec + `reference/` (the Ravion intro, "full border frame").

## Make a batch
1. Put the voices in `audio/vNN.mp3` and copy them to `edit/public/audio/`.
2. Transcribe with word times:
   `D:/Skye-Complete-Handoff/skye-reels/tools/.venv/Scripts/python.exe tools/transcribe.py .`
   then copy `transcripts/vNN.words.json` to `edit/src/words/vNN.json`.
3. Write `edit/src/specs/vNN.json` per `SPEC.md` (one research agent per 1-2 videos worked well:
   about 4-7 min each, run in parallel). Check: `node tools/check.mjs all`.
4. `node tools/gen_registry.mjs`
5. Look before rendering: `cd edit && node stills.mjs vNN out/stills auto 12` (contact sheet).
6. Render + master: `cd edit && node render_all.mjs all` → `renders/RavionLab_vNN.mp4` (about 1 min per video).

Music and effects are synthesised by `tools/make_audio.py` (112 BPM, A minor, Am F C G; whoosh, ticks, stamp, dings, impact).
`edit/node_modules` is a junction to the skye-reels Remotion install (Remotion 4.0.542).

## Engine
- `edit/src/engine/theme.ts`: tokens (colours, Geist / Geist Mono, layout).
- `timeline.ts`: cues beats on spoken phrases (same matcher as `tools/check.mjs`), sound events.
- `ui.tsx`: grid page, border frame, chapter tab, hatch wipe, hand-drawn marks, rich headline.
- `beats.tsx`: headline, cards, rows (AI / AUTOMATE / WORKS), proof, stat, compare, prompt, chat, cta, brand.
- `Video.tsx`: assembles one video; brand-ending videos get a 2.8 s tail and the card waits for the last word.
- `media.tsx` (v2): real visuals. `MediaCard` fills the space left in the column; `MediaView` shows the image full
  width (top for .png screenshots, centre for photos), slow push-in, optional `pan`; a `focus` makes the camera
  glide + zoom onto the spoken line, dim the rest and circle it by hand. Videos loop muted from `mediaAt`.
  New beat types in `beats.tsx`: `media` (b-roll), `news` (headline stack), `post` (X post rebuilt in Ravion style).
- `tools/media_sizes.mjs` → `edit/src/mediaSizes.json` (pixel sizes for layout; `gen_registry.mjs` runs it).
- `tools/catalog.mjs` → `catalog/vNN.md/.json`; `tools/catalog_html.mjs` → `catalog/index.html` (thumbnail per beat
  from the final render). `edit/stills.mjs v01,v02 out/stills_v2 beats` = one still per beat, one bundle.

## Lab notes
- SVG draw-on marks: `pathLength=1` + `stroke-dasharray` breaks under `vector-effect: non-scaling-stroke`
  (the dash is then 1 screen pixel, so the mark renders dashed). Draw marks in pixel units sized from
  canvas `measureText` instead.
- A `stat` with `from` crosses out the first number, which reads as "it changed". Use it only for a real
  before/after, not to compare two different products (v15 fix).
- Whisper `small.en` turns spoken prices into digits ("five dollars to twenty-six cents" → "$5.26").
  Re-transcribe a short clip with `initial_prompt` asking for prices in words to hear what was really said.
- Product names whisper mishears in these scripts: "Claude Douay" = Claude Duet, "Kirti" = kurti,
  "RaveonLab/RavianLab" = Ravion Lab. ("Skydive" is real.)
- Measuring DOM text in Remotion (for media layout): measure only after `loadFont(...).waitUntilDone()`.
  `document.fonts.status/check/load/ready` all report "ready" before the Geist face is even registered, so the
  first measurement uses the fallback font, Geist arrives later, text re-wraps and cards overflow into the chapter
  tab with no re-render. Fix in `media.tsx`: `delayRender` until `fontsDone()` then re-measure.
- Openverse rate-limits (429) after a few dozen calls; Wikimedia Commons, Flickr (CC) and StockSnap (CC0) were the
  fallbacks. Sites with bot checks were skipped, never bypassed.
- Designed props (`edit/src/engine/props.tsx`, beat type `prop`): phone, inbox, extract, grid, merge, soldout, price.
  Items keep their cue words in `at`; `pre: true` = already on screen; `keep: true` on the next beat = same prop
  carries over with no re-entrance (titles must be the same size, or the prop jumps). Media beats take `full: true`
  (clip fills the frame, title on a white label) or `fill: true` (wide card, cover-cropped to all the space left).
- HD b-roll: `node tools/mixkit.mjs <category-slug ...>` lists Mixkit free-licence clips (no key needed). Pexels,
  Pixabay, Unsplash and StockSnap all sit behind bot checks from scripts; Openverse throttles. Re-encode 1080p
  Mixkit clips (crf 22, 12 s, no audio) before use: the originals are 40-55 MB and slow down bundling.
- Never use `note` as an on-screen field: it is the catalog's treatment note (the price prop showed it once).
- **C: drive filled up (Dec 2026).** Every `bundle()` call copies `edit/public/` (~450 MB) into a new `%TEMP%\remotion-webpack-bundle-*` folder and never deletes it. 90 stills runs left ~27 GB on C:, and renders failed with ENOSPC. Fix: `stills.mjs` and `render_all.mjs` now delete their bundle on exit (`process.on('exit', rmSync)`). For long renders, also set `TEMP`/`TMP` to `edit/out/tmp_render` on D:.
- **Script check with the skye-reels IG tools** (`script_audit/run_checks.py`, then `build_report.py`): two problems with the shipped tools.
  - `tools/ig` has no `slop.json`, so `detect.py` and `humanize.py` crash. Pass `--lexicon` pointing at the li-human skill's `slop.json`.
  - In `hookscore.py`, the weak-opener check is a prefix match, so "Your…" counts as "yo" and "Some…" as "so" (−30 on FRONTLOAD). Score with a word-boundary copy.
  - `hookscore.py` also misses some real specifics. CamelCase brands (OpenAI, ChatGPT) don't count as names. The spoken number list skips "thirteen", "fourteen" and the like, so write "13". "Yours" doesn't count as speaking to the viewer, but "your" does. Score a two-sentence hook as one unit. Batch 2 audit: `batch2/SCRIPT_AUDIT_B2.md`, script `script_audit/b2_audit.py`.

## Pickup splicing (v3 script fixes, Dec 2026)
- Changes live in `script_audit/patches.py`; `python script_audit/build_scripts.py` writes `SCRIPTS_v3.md` (original vs revised),
  `PICKUPS_ElevenLabs.md` (what to generate, where each line goes) and `script_audit/out/patch_plan.json`.
- Stitch: `<skye-reels venv python> tools/splice_pickups.py <out_dir> pickups_in/*.mp3`, check: `tools/verify_splice.py <out_dir>`.
  Every edit starts and ends at a sentence pause; pickups are whole sentences so the joins sit in silence.
- Lab notes:
  - CUDA here loads but fails on encode (`cublas64_12.dll` missing): faster-whisper must fall back to CPU int8.
  - Whisper on a whole 60 s file sometimes skips 10-20 s of speech (seen on v10, v11). For checks use
    `condition_on_previous_text=False` and re-read in 16 s chunks before believing a "missing" span.
  - Whisper word starts after a silence are often 0.3-0.5 s early: cut at energy edges, not at Whisper times.
  - Some originals hold a 1.4-1.6 s pause (v07 after the hook); the splicer caps pauses next to a new line at 0.8 s.
  - A new hook can orphan the next original line ("that digging" in v10): read the stitched text, not just the new line.
  - Real run (23 Dec): the user's ElevenLabs files (Alex - Conversational Business, PVC, stability 50, multilingual v2) had
    spoken labels ("Video 3, Line 2") and stray sounds between lines. The splicer marks "video N line M" as labels and cuts
    each line at the quietest point between it and its transcript neighbours, so labels and noise stay out.
  - The PVC voice has room noise and breaths at -60..-50 dBFS inside pauses: the silence threshold is peak(p95) - 34 dB
    (pause detection inside a line: p95 - 30), else pauses read as speech and can't be shortened.
  - ElevenLabs held a 1.3 s pause after a question inside a hook (v01): pauses inside new lines are capped at 0.6 s.
  - Installed: audio/ + edit/public/audio/ + transcripts/ + edit/src/words/ from audio_v3/. Backups: audio_v2orig/,
    transcripts_v2orig/, edit/src/words_v2orig/, specs_v1/vNN_v3pre.json.
- GPU (23 Dec): `chromiumOptions.gl: 'vulkan'` renders on the RTX 4060 (NVIDIA load ~10%), 11.6 s vs 17.0 s per 300 frames
  with 'angle' (ANGLE picks the Intel Iris Xe), pixel-identical (SSIM 0.997). 'angle-egl' was slowest (26 s).
  render_all.mjs tries vulkan, then angle. Encoding stays x264 inside Remotion (its ffmpeg has no NVENC path on Windows).
- An orphaned `render_all.mjs all` from an earlier session sat stuck for 9 h holding 30 Chrome processes: after stopping a
  render task, check `Get-CimInstance Win32_Process -Filter "Name='node.exe'"` for leftovers.
- NVENC (h264_nvenc) fails here: ffmpeg needs NVIDIA driver >= 610, installed 595.71. Updating the driver would make
  share-copy encodes GPU-fast; until then use libx264.

## Faster voice (23 Dec, pilot on v01)
- `ffmpeg -i edit/public/audio/vNN.mp3 -af "rubberband=tempo=1.25:pitchq=quality:formant=preserved:window=standard:transients=mixed" ...
  edit/public/audio_speed/vNN_x1.25.mp3`, then `cd edit && node render_speed.mjs 1.25 vNN [vNN...]` → `renders/speed/`.
  render_speed divides word times by the speed and passes them as inputProps (registry and main renders untouched).
- Checked: Whisper on the render matches the scaled cues within 0.04 s (no drift); at 1.25x the shortest beat is 1.31 s
  and every beat's animation completes. Sample "late in beat" frames 0.5 s before the next cue, not 0.1 s (exit wipe).
- 23 Dec: 1.25x approved for all 15. Finals in renders/ are now the 1.25x renders (copied from renders/speed/);
  the 1.0x finals and their share copies are in renders_v3b_1x/. NOTE: render_all.mjs still renders 1.0x. For a
  final, run render_speed.mjs 1.25 and copy to renders/. Catalog timestamps are 1.0x times (divide by 1.25).
- verify_speed.py: all 15 matched the scaled cues (90% of words within 0.04-0.09 s, drift <= 0.08 s). Every beat's
  animation completes. Shortest beat: v05 "Snap a photo." at 0.78 s, readable from 0.15 s, an intended quick punch.
- A long background render (14 videos) died silently after v12 during a context compaction. When batching, log to a file
  (not grep-piped) so a crash shows, and re-run the missing ids.

## Instagram covers (23 Dec)
- Frame grabs were rejected ("random, doesn't say what the video is about"). Covers are now designed in code:
  `edit/src/Cover.tsx` + `edit/src/covers.json` (kicker = the tool/source, title with red word + mark, hero = one of the
  reel's props by beat index or a stat, proof line + source). `cd edit && node render_covers.mjs [vNN...]` ->
  `renders/covers/vNN_cover.jpg`. Old frame grabs are in renders/covers_frame/.
- Everything that matters sits in y 240-1680 (Instagram's 3:4 profile-grid crop). profile_grid.jpg previews the grid.
- Hero fit: props are drawn at their reel size (852x690), then Cover measures the drawn boxes (background/border/img/text;
  clipped containers count as their own box; svg marks skipped), scales to fill and centres. Without this, props that
  top-align (table, price, extract) left big gaps.
- Hand-drawn circles collide with neighbouring words at cover size: use circle only when the marked text is a whole line.
- Upload copies for the web uploader (10 MB limit): renders/upload/RavionLab_vNN_ig.mp4, 2-pass x264 to ~9.1 MB.

## Instagram web scheduling (23 Dec): what tripped me up
- All 15 were scheduled from instagram.com (Create -> Post) in the in-app browser. Uploads must be under 10 MB (renders/upload/*_ig.mp4).
- The crop step defaults to **1:1**, which cuts the top and bottom off a 9:16 reel. Every time: open the crop icon (bottom-left) and pick **Original**.
- Cover: on the Edit step, "Select from computer" is a hidden file input. Set renders/covers/vNN_cover.jpg on it.
- Schedule time = three ARIA spinbuttons (Hours / Minutes / AM PM). Clicking them by coordinates is unreliable. Focus them from JS
  (`querySelector('[role=spinbutton][aria-label=Hours]').focus()`), then send keys:
  typing one digit works for Hours (1-9); "12" typed becomes 2, so use ArrowDown from the default; Minutes ignores typing,
  so press ArrowDown N times (N = current value); ArrowUp on AM PM flips to PM. Read the values back before you click Schedule.
- The time picker defaults to the current local time (IST), so "12:00 AM on Thu 24" is the 00:00 slot that starts Thursday.
- If the browser pane changes width, the screenshot coordinate frame changes (814x573 -> 995x700). Take a new screenshot before clicking again.

## Instagram profile edits on the web (23 Dec)
- Bio: instagram.com/accounts/edit → Submit. Website links can only be changed in the mobile app.
- Display name: not on that page. Change it in Accounts Center → Profiles → ravionlab → Name (2 changes per 14 days).
- Category: in Professional account settings, picking a category and clicking Done does NOT save it. You must also click the page's **Submit**. Email, phone and "Display contact info" save with the same Submit.
- Contact buttons (email/call) only show in the mobile app, never on the web profile.

## Christmas film "Santa's Inbox" (25 Dec)
- Shots are made in D:/Skye-Complete-Handoff/active/ravion-xmas/santa.py (Vertex AI: Gemini 3 Pro Image stills -> Veo 3.1 image-to-video, Lyria 2 music). The edit is the `santa` composition here: src/film/SantaFilm.tsx, timed by src/film/santa.json. Render: `node render_film.mjs` -> renders/film/RavionLab_SantasInbox.mp4.
- Unlike the reel engine, the film plays the Veo clips WITH their sound (dialogue + effects). Music ducks under any cut marked `"duck": true`.
- Veo adds a Santa hat (and gloves) mid-shot whenever the prompt says "Santa", even when the first frame has none. Describe him as "the white-bearded man" in the VIDEO prompt; the first frame already says who he is.
- Gemini image calls 429 (RESOURCE_EXHAUSTED) at 5 in parallel on this project. santa.py retries with backoff; run at most 2-3 at once.
- `imageConfig.imageSize: "2K"` is silently ignored by gemini-3-pro-image on Vertex here: output stays 768x1376.
- Lyria (`lyria-002:predict`) returns audio in `predictions[].bytesBase64Encoded` (not `audioContent`), ~32.8 s WAV 48 kHz, and gives 1 take even when asked for 2.
- faster-whisper on CUDA loads, then fails mid-run on a missing cublas64_12.dll: ravion-xmas/heard.py forces CPU (fine for short clips).
- The image model copies a reference image's camera unless told not to: the prompt says "use image 2 only for the look of the room, not its framing".
