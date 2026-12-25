# Batch 2 news scripts, v1 (24 Dec 2026)

**v1.1, 24 Dec:** every hook was rewritten and scored against the batch 1 script audit, and Ravion Lab is now said in every script. The basis and the before/after scores are in `SCRIPT_AUDIT_B2.md`.

Three news reels for a 4th daily slot at **12:00 IST**, so the GPT-Ada and Claude 5.6 stories go out this week instead of after 28 Dec.
The batch 1 slots (08:00, 16:00, 00:00) don't change.

| Reel | Title | Posts | Words | Length at 1.25x | CTA |
|---|---|---|---|---|---|
| v16 | OpenAI built an AI you can't use | Fri 25 Dec, 12:00 IST | ~130 | ~42 s | Follow for part 2 |
| v17 | What GPT-Ada actually built | Sat 26 Dec, 12:00 IST | ~145 | ~47 s | Comment question + follow |
| v18 | Free Claude just got an upgrade | Sun 27 Dec, 12:00 IST | ~145 | ~47 s | Comment **PLAN** → free audit |

**Why this order:** v16 ends with "tomorrow: what it built", so v17 has to follow the next day. v18 still has a deadline inside the reel: double usage ends 3 Jan.
The GPT-Ada reels get a follow CTA because nobody can buy GPT-Ada. v18 gets the audit CTA, because anyone can act on it.

**Fact check, 24 Dec.** Re-read today from openai.com/index/voyager and anthropic.com/claude-opus-5-6-and-sonnet-5-6. Three things changed from the idea list:
- **The JS engine:** about 70 agents worked at a time, under one engineer. OpenAI says the final result "includes work with several models". So the script says other models helped too.
- **The chip:** a 64-bit RISC-V core designed from a written spec. 90% of designs passed all checks, and it boots Linux **in simulation**. Nothing was manufactured. OpenAI gives no design time, so the script doesn't give one.
- **The page never says the safety rating is why GPT-Ada is locked.** The script states the rating and the access rules side by side, without "because".
- Sonnet 5.6 as the free default is now confirmed: "We've made it the new default model on our Free plan on claude.ai" (Anthropic).

---

## v16 · OpenAI built an AI you can't use

**Clean read**

> Only five companies can use OpenAI's new AI. You can't. It's called GPT-Ada, and here's who has it. AMD, for chip design. Shopify, for its hardest engineering problems. Epic Games, the makers of Unreal Engine. Higgsfield, for filmmaking. And Diode, for circuit boards. Here's the line that stands out. OpenAI's own safety framework rates its cybersecurity skill as Critical, its top level, and High for biology, chemistry, and AI improving itself. There's no price, and no public release date. Partners get it only for specific projects, and OpenAI says what it learns will shape who gets access next. And the name? It comes from Ada Lovelace, the 1800s mathematician who imagined a calculating machine could one day compose music. Tomorrow: what GPT-Ada actually built. Follow Ravion Lab so you don't miss it.

| Line | On screen | Proof |
|---|---|---|
| Hook | GPT-Ada name card, lock prop | OpenAI Voyager page header |
| Five companies | Five partner logos, one row each | Voyager page partner quotes (AMD: "complex silicon design tasks"; Shopify: "my toughest engineering problems"; Epic COO; Higgsfield; Diode CEO) |
| Critical / High | Rating meter prop: Cyber = Critical, Bio/Chem = High, Self-improvement = High | Voyager: "meets the Critical threshold for cybersecurity" + "the High thresholds for biological and chemical capabilities and AI self-improvement". Critical is the higher of the two levels in OpenAI's Preparedness Framework |
| No price, specific projects | "Price: not stated · Release: not stated" card | Voyager: "We will grant access to partners on specific use cases…" |
| Who gets access next | Quote card | Voyager: "What we learn together will inform how we think about expanding access…" |
| Ada Lovelace | Her 1836 portrait (Margaret Sarah Carpenter; public domain) | Voyager: "We named GPT-Ada after Ada Lovelace…" |
| CTA | "Part 2 tomorrow" card | — |

**Cover:** "OpenAI built an AI you can't use" · chip `GPT-Ada · OpenAI Voyager` · proof line "Only 5 partners: AMD, Shopify, Epic, Higgsfield, Diode"

---

## v17 · What GPT-Ada actually built

**Clean read**

> You can't use this AI. Its chip designs passed nine times in ten. It's GPT-Ada, OpenAI's locked model. One: OpenAI gave it one written spec for a 64-bit RISC-V processor core, and let the model decide the design. The core boots Linux, in simulation. Two: one engineer built a whole JavaScript engine in two days, with about seventy AI agents working at once. It passes more than 98 percent of the standard tests. Other models helped too. Three: after two weeks of testing, a Shopify engineer said it got further in two hours than earlier versions did in days. And with it, a robot went from missing 12 piano notes out of 59 to playing all 59, in under twenty minutes. Every result here is OpenAI's own report. Would you trust an AI with your hardest problem? Tell us in the comments, and follow Ravion Lab.

| Line | On screen | Proof |
|---|---|---|
| Hook / chip | Spec page → chip diagram prop; "in simulation" tag stays on screen | Voyager: "an out-of-order RISC-V CPU core from scratch", RV64GC, from "a written specification"; "90% of designs… met all three criteria"; boots Linux in simulation |
| JS engine | Counter prop: 2 days · ~70 agents · >98% | Voyager: built "in two days", "~70 GPT-Ada agents at a time", ">98% conformance pass rate", "includes work with several models" |
| Shopify | Quote card, Tom Pritchard, Staff Engineer | Voyager: "It got further in two hours than previous versions did in days." |
| Robot piano | 12/59 missed → 59/59 bar | Voyager robotics section |
| Honesty line | "Source: OpenAI" stamp | — |

Optional extra beat if you want it longer: the passing designs ran at an estimated 5.0x the reference core, against 2.1x for GPT-6.3 Astra (OpenAI's estimate).

**Cover:** "What GPT-Ada actually built" · chip `GPT-Ada` · proof line "A processor core, and a JS engine in 2 days"

---

## v18 · Free Claude just got an upgrade

**Clean read**

> Your free Claude already runs Sonnet 5.6. Anthropic released it on December 21st, as the new default on the free plan, with Opus 5.6 for paid plans. It reads dense charts and documents better, checks its own work more, and can even make images and videos, by writing code. Here's the number that matters for a business. On AutomationBench, a test of business workflows, Opus 5.6 scored 63 percent. The last version scored 27. Google's Gemini 4 Neon still leads, at 71. Anthropic also says that without safeguards, Opus 5.6 would cross its own risk line for chemical and biological weapons, so risky questions get passed to a weaker model. And on most paid plans, you get up to double usage until January 3rd. Not sure which AI your business actually needs? Comment the word PLAN, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Free default | Plan table prop: Free = Sonnet 5.6 | Anthropic: "We've made it the new default model on our Free plan on claude.ai" |
| Opus 5.6 skills | Three chips: charts & docs · checks its work · images/video via code | Anthropic: "reading dense charts and documents"; "doing more to check its work"; "It is not an image or video model… It does so by writing software." |
| AutomationBench | Bar chart: Opus 5.5 27% → Opus 5.6 63%, Gemini 4 Neon 71% | Anthropic's benchmark table (AutomationBench 1.5) |
| Safety line | "CB-2 threshold" card + redirect arrow | Anthropic: "without safeguards, Opus 5.6 meets this threshold"; harmful queries redirected "to a less capable model" |
| Double usage | Countdown card to 3 Jan | Anthropic: "up to twice the usage on eligible Pro, Max, Ultra, Team, and seat-based Enterprise plans… until January 3 at 4 p.m. PT" |
| CTA | PLAN keyword card | — |

On screen only, not in the voice: API prices are unchanged at $4 / $20 per million tokens (Opus 5.6) and $2 / $10 (Sonnet 5.6).

**Cover:** "Free Claude just got an upgrade" · chip `Claude Sonnet 5.6 · Opus 5.6` · proof line "Business workflows: 27% → 63%"

**DM keyword:** PLAN (to be added to your manual DM reply list).

---

## ElevenLabs paste block (Alex voice, as in batch 1)

The words are spelled out for pronunciation. Generate one file per reel: `v16.mp3`, `v17.mp3`, `v18.mp3`. About 2,700 characters in total.

**v16**
```
Only five companies can use OpenAI's new AI. You can't. It's called G P T Ada, and here's who has it. A M D, for chip design. Shopify, for its hardest engineering problems. Epic Games, the makers of Unreal Engine. Higgsfield, for filmmaking. And Diode, for circuit boards. Here's the line that stands out. OpenAI's own safety framework rates its cybersecurity skill as Critical, its top level, and High for biology, chemistry, and AI improving itself. There's no price, and no public release date. Partners get it only for specific projects, and OpenAI says what it learns will shape who gets access next. And the name? It comes from Ada Lovelace, the eighteen-hundreds mathematician who imagined a calculating machine could one day compose music. Tomorrow: what G P T Ada actually built. Follow Ravion Lab so you don't miss it.
```

**v17**
```
You can't use this AI. Its chip designs passed nine times in ten. It's G P T Ada, OpenAI's locked model. One: OpenAI gave it one written spec for a sixty-four-bit risk-five processor core, and let the model decide the design. The core boots Linux, in simulation. Two: one engineer built a whole JavaScript engine in two days, with about seventy AI agents working at once. It passes more than ninety-eight percent of the standard tests. Other models helped too. Three: after two weeks of testing, a Shopify engineer said it got further in two hours than earlier versions did in days. And with it, a robot went from missing twelve piano notes out of fifty-nine to playing all fifty-nine, in under twenty minutes. Every result here is OpenAI's own report. Would you trust an AI with your hardest problem? Tell us in the comments, and follow Ravion Lab.
```

**v18**
```
Your free Claude already runs Sonnet five point six. Anthropic released it on December twenty-first, as the new default on the free plan, with Opus five point six for paid plans. It reads dense charts and documents better, checks its own work more, and can even make images and videos, by writing code. Here's the number that matters for a business. On Automation Bench, a test of business workflows, Opus five point six scored sixty-three percent. The last version scored twenty-seven. Google's Gemini four Neon still leads, at seventy-one. Anthropic also says that without safeguards, Opus five point six would cross its own risk line for chemical and biological weapons, so risky questions get passed to a weaker model. And on most paid plans, you get up to double usage until January third. Not sure which AI your business actually needs? Comment the word PLAN, and we'll DM you a free Ravion Lab audit.
```

---

## After the voice files arrive

1. Transcribe to `words/v16–v18.json`.
2. A research agent writes `specs/v16–v18.json` from the proof tables above.
3. Render at 1.25x, plus the cover and share copy.
4. You approve the covers, captions and times. Then I schedule at 12:00 IST on 25, 26 and 27 Dec.

**Deadline:** v16 posts Fri 25 Dec 12:00 IST. Its voice file has to reach me by about 08:00 IST on 25 Dec, which leaves time to build it and for you to approve it.
