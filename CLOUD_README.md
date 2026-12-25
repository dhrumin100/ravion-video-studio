# Ravion Lab video studio: cloud copy (25 Dec 2026)

Scripts, pipelines and docs for Ravion Lab's Instagram reels and Christmas films. The laptop folder is about 25 GB.
This repo holds only the text, code and reference images, about 100 MB.

## Where things stand
| Work | Status | Start here |
|---|---|---|
| Santa's Inbox **v3**, "Every letter, read" | Story locked, **nothing generated yet**: next to build | `active/ravion-xmas/SANTA_V3.md` |
| Santa's Inbox v2 (59 s) | Rendered on the laptop, waiting for Dhruvin's review | `active/ravion-xmas/SANTA_V2.md`, `santa2.py`, `active/ravion-15/edit/src/film/Santa2.tsx` |
| Batch 2 reels (32, v16–v47) | Scripts written. 21 READY, 5 need a screen recording, 3 need a source check, 3 on hold. No voiceovers yet | `active/cloud-handoff/README.md`, `active/ravion-15/batch2/` |
| Santa's AI elves (bakery demo) | Draft, only worth posting 25–26 Dec | `active/ravion-xmas/SCRIPT.md`, `elves.py` |
| Lead-agent pipeline | Built, 30/30 offline checks pass, never run live | `active/ravion-lead-agents/README.md` |

House style, voice and claim rules: `active/cloud-handoff/STYLE.md`.

## What is NOT in this repo
- **Media:** Veo clips, renders, voice and music files.
  - They're on Dhruvin's laptop.
  - The Christmas film media is also in a private artifact in Dhruvin's claude.ai account: https://claude.ai/artifact/CRHpM7HGGsQfCNTv9dMvsu
- **Keys and credentials:** never commit them, not even to this private repo.
  - On the laptop, `santa.py`, `santa2.py` and `elves.py` call Vertex AI through Dhruvin's local Google sign-in (ADC).
  - In the cloud there is no sign-in. To generate images or video here, Dhruvin adds a Google AI Studio key as the environment variable `GEMINI_API_KEY` in this cloud environment's settings.
  - Then switch the `image()` and Veo calls to the Gemini API, which serves both Gemini 3 Pro Image and Veo 3.1, and read the key from the environment.
  - Without that key, the cloud can write and revise scripts, captions and shot lists, but it can't generate media.

## Main job in the cloud: build the batch 2 reels
Dhruvin wants the batch 2 videos made here. The scripts are in `active/ravion-15/batch2/` (`SCRIPTS_NEWS_v1.md`,
`SCRIPTS_B2_A/B/C_*.md`). `active/cloud-handoff/README.md` says which reels are READY. Start with the READY ones, in posting order.

The pipeline is the batch 1 "video factory": `active/ravion-15/README.md` ("Make a batch"), `SPEC.md` and the
engine in `active/ravion-15/edit/`. Steps per reel:
1. **Voice:** generate the `>` voiceover block with ElevenLabs voice "Alex" (see `STYLE.md`), once per script, then save it to `audio/vNN.mp3` and `edit/public/audio/`.
   - Use the ElevenLabs connector if this session has it. Otherwise Dhruvin adds `ELEVENLABS_API_KEY` to this environment's settings.
   - Each generation spends credits: never retry by calling twice.
2. **Word times:** run `tools/transcribe.py` (faster-whisper). Windows paths in the README are laptop paths, so adapt them.
3. **Spec:** write `edit/src/specs/vNN.json` per `SPEC.md`, using the script's on-screen/proof table. Proof images need real screenshots of each named source.
4. **Build and render:** `node tools/gen_registry.mjs`, then `node edit/stills.mjs` to look first, then `node edit/render_all.mjs`.
   - On the laptop, `edit/node_modules` was a link to another folder, so run `npm install remotion@4.0.542 @remotion/cli@4.0.542 ...` (match the imports) in `edit/` first.
5. **Props and b-roll:** images with Gemini 3 Pro Image and video with Veo 3.1 need `GEMINI_API_KEY` in this environment.

Batch 1's sound effects and music bed are in `edit/public/sfx/`. Batch 1 voices and media are not in the repo, and batch 2 doesn't need them.

## Known small fixes
- `santa2.py` `NAMES`: Nauru shows as "Naoero" (a World Bank label). Add `"NRU": "Nauru"`, regenerate `countries195.json`, and copy it to `active/ravion-15/edit/src/film/`.

## Rules
- Never post or schedule anything without Dhruvin's explicit yes for that post.
- Creative work uses top models only (Veo 3.1 standard, Gemini 3 Pro Image), never Fast drafts.
- In video prompts, write "the white-bearded man" instead of Santa, or Veo adds a hat.
- ElevenLabs generations spend credits: never retry by calling twice.
- Fictional businesses say DEMO SHOP on screen.
- Every claim shows a real source.
