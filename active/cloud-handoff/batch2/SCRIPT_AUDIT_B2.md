# Batch 2 script audit, 24 Dec 2026

**What this checks against:** the batch 1 script audit in `script_audit/REPORT.md` (22 Dec). Same tools and nine rules, so batch 2 gets checked the way batch 1 did.
- **Tools:** `hookscore.py` (word-boundary fixed copy) and `detect.py` from `skye-reels/tools/ig`.
- **Runner:** `script_audit/b2_audit.py`.

**What it covers:** 29 scripts. #1–3 are in `SCRIPTS_NEWS_v1.md`; #4–15 and #19–32 are in the three `SCRIPTS_B2_*` files. #16–18 are on hold for the morning.

## The finding
The first draft of batch 2 used the batch 1 *format* (keyword CTA, proof in the voice, global words). It did **not** go through the hook check.
- **Hooks before:** averaged **48/100**. Only #29 cleared the bar. Batch 1's rewrites averaged 81.
- **Ravion Lab missing:** five scripts never said it (#5, #6, #12, #21, #27).
- **Fixed today:** every hook rewritten and scored, and Ravion Lab added to those five calls to action.

## Hooks, before → after
Hook = the opening line, at most 12 spoken words. Where the hook is two short sentences, they're scored as one unit.

| # | File | Before | After | New hook |
|---|---|---|---|---|
| 1 | v16 | 49 | 100 | Only five companies can use OpenAI's new AI. You can't. |
| 2 | v17 | 35 | 82 | You can't use this AI. Its chip designs passed nine times in ten. |
| 3 | v18 | 60 | 100 | Your free Claude already runs Sonnet 5.6. |
| 4 | v19 | 29 | 86 | Stop paying for the big model? Google's cheaper one beat it. |
| 5 | v20 | 47 | 81 | Stop clicking. ChatGPT's Skydive can use your computer now. |
| 6 | v21 | 49 | 81 | Your Claude now works before you ask. No waitlist. |
| 7 | v22 | 60 | 84 | Free now: Google's AI agent, in four countries. Are you in? |
| 8 | v23 | 38 | 87 | Nobody noticed your bill go up. Except ChatGPT. |
| 9 | v24 | 38 | 84 | Before bed, ask your AI for three leads. Wake up to drafts. |
| 10 | v25 | 48 | 94 | Your TV got three hundred dollars cheaper. You already paid full price. |
| 11 | v26 | 30 | 81 | You don't have to teach Hermes. It writes its own skills. |
| 12 | v27 | 41 | 84 | No coding. Four commands put Hermes on your Windows laptop. |
| 13 | v28 | 46 | 81 | No server needed. Anthropic will now run your AI agent. |
| 14 | v29 | 36 | 82 | Stop making buyers wait. Anthropic's deals now close five days faster. |
| 15 | v30 | 42 | 83 | Zero to fifty AI agents in a month. Still think you're early? |
| 19 | v34 | 66 | 80 | Don't buy an AI agent for a job Zapier can do. |
| 20 | v35 | 38 | 83 | Not just a new name: Google rebuilt your Vertex AI for agents. |
| 21 | v36 | 48 | 84 | Five commands. No coding degree. Your own AI agent. |
| 22 | v37 | 44 | 81 | Only four parts make every AI agent you'll ever use. |
| 23 | v38 | 57 | 81 | Don't repeat yourself to AI. Google's agents remember you. |
| 24 | v39 | 62 | 83 | Your AI agent shouldn't live on your laptop. Google has three homes. |
| 25 | v40 | 51 | 79 | Your expenses could take half the time. Payhawk's already do. |
| 26 | v41 | 64 | 84 | 13 parts in Amazon's AI agent kit. You need only four. |
| 27 | v42 | 41 | 83 | Five commands put your AI agent on Amazon's cloud. No servers. |
| 28 | v43 | 60 | 83 | Under seven grand a million chats, before tokens. Your AWS agent. |
| 29 | v44 | 83 | 87 | Two AI models, not one, should run your agent. |
| 30 | v45 | 35 | 83 | Three ways to host an open AI model. Pick wrong, you overpay. |
| 31 | v46 | 61 | 86 | Nobody tells you the four hidden costs of hosting your own AI. |
| 32 | v47 | 51 | 84 | Four ways to rent an AI worker. Only one fits you. |
| | **Average** | **48** | **85** | Batch 1 rewrites: 81 |

Every new hook says something the script then backs up. In #28, "under seven grand" is AWS's $6,703 per million sessions, and the voice says "compute only" later.

## The nine batch 1 rules, batch 2 status

| Rule (from REPORT.md) | Status after today |
|---|---|
| 1. Hook in under 3 s, 5–12 words | ✅ All 29: score 79–100, average 85 |
| 2. Don't repeat one formula | ⚠️ 9 of 29 are counted lists (#2, 11, 12, 21, 22, 26, 27, 30, 31). The rest are news, a case story, before/after, one number, or a decision. Don't post two list reels back to back. |
| 3. The Lab speaks ("we tested") | ❌ Still the gap. Only #9 ("how we'd try it", labelled untested) and #12 ("we picked a cheap one"). Three audit rules are in our own voice (#19, #29, #30). Real tested lines come after we record #5, #6, #12, #21 and #27, and after the agent build for #16–18. Nothing is invented. |
| 4. One keyword plus what we send | ✅ 20 keyword reels, each saying what we DM. 9 follow-only reels on purpose (news and series parts): #1, 2, 4, 7, 11, 20, 22, 24, 26. |
| 5. Say "Ravion Lab" every time | ✅ 29 of 29 (was 24) |
| 6. Cost, setup time, which tool | ✅ The tool is named in all. Cost is in the voice wherever a public price exists. #20 and #24 have none published, so they say nothing. |
| 7. Name the catch | ✅ Where it applies: Skydive pauses, Duet scheduled tasks, Gemini and dots ask first, Hermes safety, ADK "not for production", AWS is a paid account, #31 is the whole catch. |
| 8. Proof in the voice | ✅ Every script names its source out loud |
| 9. Global words | ✅ No India-coded nouns. #7 names India only as an availability fact. |

**Generic-writing detector:** 15 PASS, 14 REVIEW, 0 FLAGGED (batch 1 had 6 FLAGGED). Every script scored 100 on stock phrases. REVIEW mostly means too few numbers per 100 words, not AI-sounding.

**Word counts:** 132–158, so about 42–51 s at 1.25x.
