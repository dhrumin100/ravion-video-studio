# Session state — ravion-15

---

## 2026-12-22 17:47 — ravion-15 | All 15 Ravion Lab reels re-rendered with premium props and a centred layout

**Worked on:**
- Engine:
  - Centred the layout for every beat type (`L.left` 170, wide column 860 centred, chapter tab centred).
  - Added 5 props (table, flow, wave, notify, screen), for 12 designed props in total in `edit/src/engine/props.tsx`.
- Specs:
  - 7 Sonnet agents (2 videos each) rewrote the 14 non-pilot specs to the v07 standard: designed props, Mixkit HD clips (`full`/`fill`), real proof kept, nothing India-specific on screen, prices in $.
  - Backups are in `specs_v1/vNN_v2.json`.
- Disk:
  - C: had filled to 0 MB: each Remotion `bundle()` left a ~450 MB copy of `public/` in %TEMP% (about 27 GB in all). Deleted the stale ones.
  - `stills.mjs` and `render_all.mjs` now remove their bundle on exit.
- Renders:
  - `render_all.mjs` now retries a failed video once at concurrency 4 and never stops the batch.
  - Rendered all 15 into `renders/` (1080×1920, 55–68 s, matching the voice). TEMP was on D: (`edit/out/tmp_render`).
- Catalog rebuilt (`catalog/index.html`, 266 beats; visual beats now 89–95%).
- Smaller copies (crf 25, 11–14 MB) are in `renders/share/` and were sent to the user.
- Added the v3 rollout flags to `REVIEW.md` and a lab note on the C: temp problem to `README.md`.

**Decisions locked:**
- Visual standard: premium designed props (credited "Illustration") plus HD Mixkit clips; real proof only where claims are made; world-scale, not India-only; layout centred.
- v07 pilot approved by the user, with the one change (centre the content) now applied everywhere.

**Pending — blocked on:**
- The user's review of the 15 v3 videos.
- Voice re-records need ElevenLabs credits plus approval: v04 "on Mac for now", v03 "$5.26", v05 "WhatsApp photo", v10 "signs".
- Whether to keep the +91 phone number on the closing cards, given the global audience.

**Exact next step:**
> Read the top of REVIEW.md ("v3 rollout" section), get the user's feedback on the 15 videos in `renders/`, apply spec fixes to `edit/src/specs/vNN.json`, then `node tools/gen_registry.mjs && node tools/check.mjs vNN`, and re-render with TEMP on D:: `cd edit && node render_all.mjs vNN`.

**Open questions:**
- Re-record the four overclaiming voice lines, or post as is?
- Swap the +91 number on the closing card for an email-only or global contact?
- v02's "cold room" clip shows a home fridge, and v03's "loading dock" clip shows a warehouse clerk. Acceptable, or find better clips?

---
