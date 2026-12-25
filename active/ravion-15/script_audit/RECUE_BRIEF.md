# Re-cue brief: Ravion Lab v3 voice (read all of this first)

Project root: `D:\Skye-Complete-Handoff\active\ravion-15\`. Remotion reels, 1080x1920. Read `SPEC.md` (beat schema, props,
media rules) before editing. The engine (`edit/src/engine/*`) is final: do NOT edit engine code, other videos' specs,
or anything outside your own `edit/src/specs/vNN.json` (and new files under `edit/public/media/vNN/` if you truly need one).

## What changed
The voiceovers were patched: new hooks, named models (GPT-6.3 Astra etc.), one call to action, a few risk lines.
- New word timings: `transcripts/vNN.words.json` (= `edit/src/words/vNN.json`). Words from new lines carry `"new": "Pxx"`.
- What changed and why: `script_audit/out/patch_plan.json` (per video: `ops` with `orig` = removed words, `new` = new words)
  and the readable `SCRIPTS_v3.md` (section per video).
- Your spec before this change: `specs_v1/vNN_v3pre.json` (same as the current `edit/src/specs/vNN.json`).
- Sources for every claim: `research/vNN.md`. Existing media: `edit/public/media/vNN/`.

## Your job per video
1. Make every beat cue on words that are now spoken: `at`, and every nested `at` (items, lines, mark, focus, tagAt), in
   order. `node tools/check.mjs vNN` (run from the project root) lists what is missing. Get it to 0 problems
   ("note:" lines about spacing are fine if beats are at least ~1 s apart).
2. Redesign the beats for the changed lines so the screen says what the voice now says:
   - **Hook** (first 2-4 s): the new hook text, big. Reuse the existing first-beat media/prop where it fits; titles must match
     the new words (e.g. v01 "Still counting stock by hand?" then "Your phone can do it now."). A visual change every
     1-2 s still applies.
   - **Named models**: where the voice now names GPT-6.3 Astra / GPT-6.2 Sol / GPT-6 Astra / Nano Banana 3 / Zendesk, put
     the name on screen at that moment (title, tag, or the existing post/news/proof beat re-cued onto the name).
   - **Risk lines** (v03 privacy, v04 test on a copy, v09 call recording, v11 email rules): one clean beat each, a designed
     prop or text card. No law names or numbers that `research/vNN.md` doesn't hold; designed props say "Illustration".
   - **Removed lines**: delete or re-cue beats whose words are gone (e.g. v04 "on Mac for now", v06 "Right now a person
     reads...", v10 "signs" must not appear on screen anymore, v07 "kurti" becomes "dress").
   - **Call to action** (every video ends with it): one `cta` beat cued on `"Comment the word"`:
     `{"type":"cta","at":"Comment the word","title":"<short line, 2-3 lines max>","button":"Comment <KEYWORD>","sub":"We'll DM you a free Ravion Lab audit."}`
     KEYWORD in capitals (STOCK, NOISE, CCTV, SOFTWARE, BILLS, INBOX, CATALOG, LEADS, CALLS, BRIEF, CLIENTS, DESIGN, LEAK,
     MANAGER, COST). If the spec has a `brand` end card, keep it as the last beat, cued after the CTA words (or on the last
     words of the extra line in v13/v14/v15).
3. Keep everything else: the Ledger look, the proof beats, credits, the order of the story. Don't invent quotes, numbers
   or posts. Every factual beat keeps its source credit.

## Check your work visually (required)
From `edit/`, with TEMP on D: (C: is nearly full):
```
export TEMP="D:/Skye-Complete-Handoff/active/ravion-15/edit/out/tmp_<your-name>" TMP="D:/Skye-Complete-Handoff/active/ravion-15/edit/out/tmp_<your-name>"
mkdir -p "$TEMP" && node stills.mjs vNN out/stills_v3b beats
```
This writes a contact sheet `edit/out/stills_v3b/vNN_sheet.jpg` (one still per beat). Open it with the Read tool and look:
text fits, nothing overlaps, the new lines show what the voice says, the CTA reads clearly. Fix and re-run until clean.
Remove your `$TEMP` folder at the end with an absolute path.

## Report back (short)
Per video: check.mjs result, the beats you changed/added/removed (one line each), anything you were unsure about.
