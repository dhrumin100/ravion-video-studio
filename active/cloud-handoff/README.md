# Ravion Lab: cloud build bundle (25 Dec 2026)

Everything needed to build batch 2 (reels #1–32, files v16–v47) and the Christmas films into videos.
Read `STYLE.md` first: format, the Ledger look, voice, and the rules every video follows.

| Folder | What's inside |
|---|---|
| `STYLE.md` | Format, design tokens, voice, claim rules, the Christmas film look |
| `batch2/` | The reel scripts: voiceover text, an on-screen + proof table per line, cover text, keyword, pronunciation. Also the hook audit, and a hold note for #16–18 |
| `christmas/santas-inbox/` | Christmas film v2: script and cut list, every shot prompt, keyframes, chosen Veo clips, character/set refs, music, real data, preview render |
| `christmas/santas-ai-elves/` | The bakery "AI elves" demo reel: script, scene spec, and the real outputs of the elf run (before/after photo, 8 s movie, notes) |

## Status of every video

**Legend**
- **READY**: the script is locked, so build it.
- **RECORD**: needs our own screen recording first.
- **CHECK**: a ⚠️ source or pronunciation check comes before voicing.
- **HOLD**: not written yet.

**Batch 2 has no voiceovers yet.** Each reel needs its ElevenLabs "Alex" voice generated from the `>` quote block. Proof screenshots of each named source still need capturing too.

| # | File | Title | Status | Script file |
|---|---|---|---|---|
| 1 | v16 | OpenAI built an AI you can't use | READY | SCRIPTS_NEWS_v1 |
| 2 | v17 | What GPT-Ada actually built | READY | SCRIPTS_NEWS_v1 |
| 3 | v18 | Free Claude just got an upgrade | READY | SCRIPTS_NEWS_v1 |
| 4 | v19 | Google's cheaper model beat its big brother | READY | B2_A |
| 5 | v20 | Skydive, all in one | RECORD (Plus/Pro screen recording). Post before 2 Jan, or cut the free-hour line | B2_A |
| 6 | v21 | Claude Duet, all in one | RECORD (Pro plan) + CHECK the model name on Duet's settings screen | B2_A |
| 7 | v22 | Google just made its AI agent free | CHECK: find Google's own post (9to5Google is secondary) | B2_A |
| 8 | v23 | An AI that watches your bills (dots 1/3) | READY | B2_A |
| 9 | v24 | An AI that finds a client while you sleep (dots 2/3) | READY ("how we'd try it", labelled untested) | B2_A |
| 10 | v25 | The refund you never claimed (dots 3/3) | READY | B2_A |
| 11 | v26 | The free AI agent that writes its own skills (Hermes 1/2) | READY + CHECK how "Nous" is said | B2_A |
| 12 | v27 | Install Hermes Agent on Windows (Hermes 2/2) | RECORD first, then lock the script | B2_A |
| 13 | v28 | Anthropic will now run your AI agent for you | READY | B2_B |
| 14 | v29 | Anthropic let an AI agent run its sales inbox | READY | B2_B |
| 15 | v30 | From zero to 50 AI agents in a month | READY | B2_B |
| 16 | v31 | We built it 1: the lead agent | HOLD (see `HOLD_v31-v33.md`) | — |
| 17 | v32 | We built it 2: the outreach agent | HOLD | — |
| 18 | v33 | We built it 3: the onboarding agent + the receipt | HOLD | — |
| 19 | v34 | Do you need an AI agent, or just an automation? | READY | B2_B |
| 20 | v35 | Google rebuilt its AI cloud around agents | READY (no price published, so none said) | B2_B |
| 21 | v36 | Build an AI agent in five commands | RECORD (Windows laptop, ADK) | B2_B |
| 22 | v37 | Every AI agent is four parts (ADK) | READY | B2_B |
| 23 | v38 | Agents that remember you | READY + CHECK how "UMAME!" is said | B2_B |
| 24 | v39 | Where your AI agent lives, and how to control 100 | READY (no price published) | B2_B |
| 25 | v40 | Four big companies, four real AI agents | READY | B2_B |
| 26 | v41 | Amazon's AI agent toolbox: you need four parts | READY | B2_C |
| 27 | v42 | Put an AI agent on AWS in five commands | RECORD (paid AWS account: ask Dhruvin before running the deploy) | B2_C |
| 28 | v43 | What an AI agent costs to run on AWS | READY | B2_C |
| 29 | v44 | Which AI model should run your agent? | READY + CHECK the Ergo row in its proof table | B2_C |
| 30 | v45 | Three ways to host an open model | CHECK: Ergo sources are secondary | B2_C |
| 31 | v46 | The honest catch with hosting your own AI | CHECK: 4 Ergo claims are secondary. Fallback lines are in the script if they fail | B2_C |
| 32 | v47 | Four ways to rent an AI worker | READY | B2_C |

Totals: **21 READY** (3 of them, #11, #23 and #29, with a small pronunciation or table check), **5 RECORD**, **3 CHECK**, **3 HOLD** = 32.
- Posting order rule: don't post two counted-list reels back to back (#2, 11, 12, 21, 22, 26, 27, 30, 31).
- Earlier plan, not yet decided: cut batch 2 to 26 reels and post one a day.

| Christmas film | Status |
|---|---|
| Santa's Inbox v2 (59 s) | Final cut rendered 25 Dec, waiting for Dhruvin's review. All shots, refs, music and data are included, so it can be re-cut or rebuilt |
| Santa's AI elves (bakery demo, ~32 s at 1.25x) | Draft. The script and scene spec are ready, and the real run is included. Only worth posting 25–26 Dec |
| Santa's Inbox v1 (43 s) | Superseded by v2, so not included |

## Hard rules for whoever builds these
- Never post or schedule without Dhruvin's explicit yes for that post.
- Fictional shops say DEMO SHOP on screen.
- Only say "we tested" when we did.
- Every claim needs a real source on screen.
