# Automation plan: Series B, Series C, client offers, our own production

**Status: DRAFT, 23 Dec 2026. Nothing agreed yet.** This file is updated as Dhruvin decides.
Owner: the automation session. It touches only `batch2/automation/`.
Every vendor number says who claims it ("Anthropic says") and links to the source in §6. Prices were read on 23 Dec 2026.
Cost lines marked *estimate* are our own maths from vendor prices. Real costs get measured when we build.

---

## Decisions log
| Date | Decision | Status |
|---|---|---|
| 23 Dec | Shortlist below (B4, B1, B8, B7, B2 + C-A, C-B) | **proposed** |
| 23 Dec | Build order in §5 | **proposed** |
| 23 Dec | n8n self-hosted for filming Series B, or plain code only? | **open: asking Dhruvin** |

---

## 0. My position, in short
1. **A view count is not usage.** n8n's view counts tell us what people are curious about. In voice lines, say "544,000 people **opened** this", never "use this".
2. **Building it ourselves is the best proof.** We build and film 4–5 automations. The rest can be explainer reels, or we drop them.
3. **Pick automations a small business would pay us to install.** Personal-productivity toys (Telegram life assistant) and grey-area scraping (Google Maps leads) don't help the audit pitch. Drop them.
4. **Our own production stack is code** (Python/Node, local, free), as Dhruvin's rule says. n8n is only for filming the "steal this template" reels, because a viewer can't steal a Python script. That last part needs his OK.
5. **No AI-generated video in our pipeline.** Our standard is proof plus designed props. Generated b-roll would undercut "every reel is a real test" (see §3).

---

## 1. Series B, "Steal this automation": shortlist

View counts: n8n's public template API says (read 23 Dec, sorted by views). They match the idea bank.

| Pick | Automation (n8n views) | Business problem | Tool we film | Build steps | Running cost | Reel shows | We build + film? |
|---|---|---|---|---|---|---|---|
| **1. B4** | Analyze a landing page, get optimization tips (**261,661**) | "My website gets visits and no enquiries." | **Plain code** (our own tool) + the n8n template for the hook | 1) fetch the page + a screenshot; 2) Claude grades the headline, offer, proof, CTA and speed; 3) outputs a fix list as one page | *Estimate:* ~$0.03 per site on Sonnet 5.6, ~$0.002 on Haiku 5.5 (Anthropic's prices; a ~10 kB page ≈ 2,500 tokens, Anthropic says) | A real small-business site goes in, the fix list comes out, and one fix gets applied | **Yes.** It also becomes **our audit lead magnet**: comment AUDIT, we send your site's fix list (a person checks it first) |
| **2. B1** | Building your first WhatsApp chatbot (**544,252**); WhatsApp bot with RAG (**262,921**); support bot with a Google Docs knowledge base + Gemini (**144,800**) | "I answer the same 20 questions every day." | n8n template (or code) + WhatsApp Cloud API test number | 1) Meta app + test number; 2) FAQ doc → knowledge base; 3) bot answers and hands off to a person when unsure; 4) logs to a sheet | Meta says: **1,000 free service messages per number per month**, then charged at its per-market rate (since 1 Oct 2026). Replies are only allowed inside the 24-hour window after the customer writes. *Estimate:* ~$0.0004 model cost per reply on Haiku 5.5 | Phone screen: a customer asks, the bot answers in 3 s, then a tricky question goes to the owner | **Yes** (a café or clinic demo with fake data) |
| **3. B8** | AI PDF invoice parser, Drive + Sheets | "Typing supplier bills into a sheet every week." | Plain code, or n8n | 1) watch a folder or inbox; 2) extract vendor, date, total, tax, due date; 3) write a sheet row; 4) flag anything unclear | *Estimate:* ~$0.0005 per invoice on Haiku 5.5, ~$0.009 on Sonnet 5.6 | 10 messy invoices go in and fill the sheet live; one wrong one gets flagged | **Yes** (it's our BILLS reel made real) |
| **4. B7** | Gmail AI email manager (**115,351**); basic Gmail labelling (**177,566**) | "My inbox runs my day." | n8n template, or Zapier (to compare) | 1) new email triggers it; 2) classify (lead / invoice / support / spam); 3) label it and draft a reply for approval | *Estimate:* ~$0.0002 per email on Haiku 5.5. Zapier says Pro is $19.99/mo (annual) for 750 tasks, and an AI step costs 1, 3 or 5 tasks depending on the model | A morning inbox sorting itself | **Yes** (on a test inbox) |
| **5. B2** | RAG chatbot for company documents, Drive + Gemini (**355,550**) | "New staff keep asking me." | n8n template | 1) handbook into Drive; 2) index it; 3) chat answers with the page it came from | *Estimate:* under $0.01 per question on Gemini 3.5 Flash-Lite ($0.30 in / $2.50 out per MTok, Google says) or Haiku 5.5 | A new hire asks "how do refunds work?" and gets the answer with its source | Yes, after the first four |
| explain only | B6 meeting slots (**109,152**), B3 chat with a database (**356,051**), B10 personalised emails (**71,828**) | Real problems, but hard to film without a client's data | n/a | n/a | n/a | Animated (props), no live build | No, for now |
| explain only | B12 Zapier vs Make vs n8n | "Which tool should I pick?" | n/a | n/a | Zapier says: Free 100 tasks/mo, Pro from $19.99/mo (annual). n8n says: Cloud Starter €20/mo (annual) for 2,500 executions, Pro €50/mo for 10,000, Community Edition self-hosted is free. Make: blocked our fetch, so third parties say Core is ~$9–12/mo for 10,000 credits (⚠️ check make.com before a voice line) | Price table prop | No build needed |
| optional | B9 fully automated AI video + multi-platform publishing (**409,971**) | "Auto-post 30 videos a month." | n8n template | Run it once, honestly | Video-generation credits (⚠️ not priced yet; ask first) | "We tried the 410K-view auto-video machine. Here's what it posted, and why we don't use it." | Only if Dhruvin approves the credits |
| **drop** | B11 Google Maps leads (**82,097**); the 217K "scrape business emails from Google Maps" template | Can break Google's terms | n/a | n/a | n/a | n/a | No |
| **drop** | B5 Angie, Telegram assistant (**326,067**) | Personal, not a business problem | n/a | n/a | n/a | n/a | No |

**Reel format (unchanged from the idea bank):** hook with the view count → the problem in one line → the workflow as a `flow` prop → our screen recording of it running → what it costs → "Comment X and we'll check if it fits your business." Each keyword needs a matching IG DM automation (see the sibling note on DM automations).

---

## 2. Series C, "AI agents at real companies": build on Series 3, don't repeat it

`NEWS_SERIES_PLOTS.md` Series 3 already covers: 3.1 what Managed Agents are, 3.2 Anthropic's sales agent, 3.3 ABC Legal, 3.4 "we built our first managed agent", 3.5 agent vs automation. Series C adds **our own tests**, the proof those parts don't have:

| Pick | Reel | Problem | Tool | Build steps | Running cost | We build + film? |
|---|---|---|---|---|---|---|
| **C-A** | "We built a small version of Anthropic's sales agent, for our own enquiries." | Audit requests arrive as DMs and form fills; each takes 20 min to qualify and research | **Claude Managed Agents** (judgment, web reading, a job that runs for minutes) | 1) agent = our audit checklist + web fetch; 2) a session per enquiry: read their site, ask 2–3 follow-ups, write a one-page pre-audit brief; 3) Dhruvin approves before anything is sent | Anthropic says: **$0.08 per session-hour, only while running**, plus tokens. *Estimate:* a 10-minute session on Sonnet 5.6 (~60K in / 5K out) ≈ **$0.18 per enquiry** before caching | **Yes.** Real screen recording plus the real cost receipt. Suggest to the news session: this could be 3.4's task instead of the invoice summary |
| **C-B** | "Same job, two ways: automation vs agent. We timed and priced both." | Proves 3.5's rule with our own numbers instead of a claim | B8 invoice parser (code) vs a Managed Agent on the same 20 invoices | Run both, log time, cost and errors | Measured, not estimated | **Yes** |
| C-C | "What a week of an AI agent actually cost us" | Answers the cost fear | C-A's usage after one week (Console) | n/a | Measured | Yes, after C-A has run a week |
| optional | "Three companies, three agents" (Rakuten, Notion, Sentry, from Anthropic's launch post) | Quick social proof | n/a | n/a | n/a | No build (Anthropic says only) |

---

## 3. Client offer after the free audit

**The audit's output** is a scored list of candidate automations: hours a week saved, risk, build days, and running cost. It uses the 3.5 rule: if it's the same steps every time, it's an automation; if it needs judgment over many steps, it's an agent.

**Three offers:**
1. **One automation, built and live.** Fixed scope, fixed price, picked from our *tested* menu (the shortlist above). We build it inside the tools the client already pays for: Zapier or Make if they have them; otherwise n8n on *their* server, or plain code. The client owns every account and key and pays running costs directly.
2. **Agent build.** Managed Agents for judgment-heavy work (enquiries, document review, compliance checks). A person approves at first. We test against 30–50 of their real cases before go-live, and we quote cost per task from our own C-A and C-B numbers.
3. **Run and improve** (monthly): monitoring, failure review, model and prompt updates, and a monthly "hours saved" report.

**Rules:**
- **Never host clients' workflows and credentials on our own n8n.** n8n's licence FAQ says consultants may build workflows for clients, but hosting n8n so clients build or edit there is excluded. Many clients on one instance is a grey area, and n8n points those questions to license@n8n.io. One instance per client, on the client's own account, is the safe pattern.
- **Every tested build becomes a reel, a case card and a menu item.** That's the Lab → Agency loop.
- **Pricing is Dhruvin's call.** My suggestion: price off hours saved, not hours worked. No made-up numbers on the site.

---

## 4. Automating our own video production

Today's pipeline is `README.md` steps 1–6, plus manual voice, captions and web scheduling.

| Step | Today | Automate with | Cost per reel | Verdict |
|---|---|---|---|---|
| 1. Idea → script | Claude Code session, prompted by hand | A "script pack" command: idea-bank row → script + source list + ⚠️ fact flags | $0 extra (Claude Code on the Pro plan, within plan limits) | Do it. A person still approves every fact |
| 2. Voice | Dhruvin generates it in the ElevenLabs web app. Files had spoken labels ("Video 3, Line 2") and stray noise (lab notes) | **ElevenLabs API `with-timestamps`**: one call per reel with his PVC voice, returning audio plus per-character timing (ElevenLabs docs) | ElevenLabs says **$0.08 per 1,000 characters** (v2 Multilingual). Our scripts average ~870 characters, so **~$0.07 per reel**, or drawn from his plan's character quota | **Biggest win.** No labels, no splicing, and pickups become one API call |
| 3. Transcribe | Local Whisper, which mishears names ("Claude Douay") | Replaced by step 2's timing: exact words, so the cues can't drift | $0 | Do it, along with step 2 |
| 4. Specs | Research agents in Claude Code, 4–7 min each | Keep. Add one orchestrator command | $0 extra | Small change |
| 5. Render | Automated, but two commands (1.0x vs 1.25x; see the README note) | One `make.mjs vNN`: 1.25x render, cover, share copy, checks | $0 (local GPU) | Do it |
| 6. Cover | Automated in code; `covers.json` is written by hand | An agent drafts `covers.json` from the spec | $0 | Do it |
| 7. Caption, keyword, DM | Written by hand | Generated from the spec into `captions.json`, with checks (length; keyword matches the DM-automation list) | $0 | Do it |
| 8. Schedule | Instagram web UI. The 10 MB cap forced 1.23 Mbps copies; time picker needs fragile JS key presses (README) | **Instagram Graph API content publishing**: `REELS` media type, resumable upload (no 10 MB cap), published at the slot by our own scheduler | $0. Meta's guide says **100 API posts per 24 h** (its limit-endpoint reference says 50); we need 3 | Do it last. Posting is irreversible, so: dry run first, Dhruvin approves each batch, and nothing posts without that approval. Bonus: the API supports **trial reels** (shown only to non-followers, Meta says), which suit A/B-testing hooks |
| 9. AI video generation (Veo, Seedance, Kling) | Not used | Leave it out of the pipeline | ⚠️ not priced (credits) | **No.** It clashes with our proof-first look. The only use: the optional B9 honesty reel |

**After automation:** about **$0.07 per reel** in voice. Everything else runs locally or on plans we already pay for. Dhruvin's time per batch drops from generating voices and clicking schedules to approving scripts and approving the batch.

**Order:** P1 voice API (test ≈ $0.07, **ask first**) → P2 `make.mjs` → P3 captions → P4 IG API scheduler (dry run only until approved).

---

## 5. Proposed build order (to agree)

Batch 2 news posts from 28 Dec, so builds run alongside it:

| Week | Build | Gives us |
|---|---|---|
| 1 (28 Dec–3 Jan) | **B4 website fix-list tool** (code) · **P1 voice API** · **C-A audit-intake agent** | A lead magnet for the audit, faster voice, a Managed Agents reel with real cost |
| 2 (4–10 Jan) | **B1 WhatsApp bot** · **B8 invoice parser** · P2 + P3 | The two most-viewed business templates, filmed |
| 3 (11–17 Jan) | **B7 inbox triage** · **C-B head-to-head** · P4 scheduler (dry run) | The agent-vs-automation proof; hands-off scheduling ready |
| later | B2 handbook bot · C-C week receipt · B9 (if credits are approved) | n/a |

Paid calls in this order: B4 and C-A testing (cents, Anthropic API), P1 (~$0.07, ElevenLabs). **Each needs Dhruvin's yes before the first call.**

---

## 6. Sources (read 23 Dec 2026)
- n8n template library (view counts via n8n's public API, `api.n8n.io/api/templates/search?sort=views:desc`): https://n8n.io/workflows/
- n8n pricing (Starter €20, Pro €50, executions, Community Edition): https://n8n.io/pricing/
- n8n licence FAQ (consultants and clients): https://docs.n8n.io/n8n-community-license/community-license/license-faq
- Zapier pricing (machine-readable, plan and task tiers): https://zapier.com/pricing.md · task rates (AI steps 1/3/5 tasks): https://zapier.com/pricing/rates.md
- Make pricing (our fetch was blocked; check live): https://www.make.com/en/pricing
- Anthropic pricing (Haiku 5.5, Sonnet 5.6, Managed Agents $0.08/session-hour, ~2,500 tokens per 10 kB page): https://platform.claude.com/docs/en/about-claude/pricing
- Gemini API pricing (3.5 Flash-Lite $0.30 / $2.50 per MTok): https://ai.google.dev/gemini-api/docs/pricing
- WhatsApp Business Platform pricing (1,000 free service messages, 24 h window, 1 Oct 2026 changes): https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- Instagram content publishing (REELS, resumable upload, 100/24 h, trial reels): https://developers.facebook.com/documentation/instagram-platform/content-publishing · limit endpoint (says 50): https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit
- ElevenLabs API pricing ($0.08 / 1K chars v2 Multilingual, $0.04 Flash): https://elevenlabs.io/pricing/api
- ElevenLabs text-to-speech with timestamps: https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps
- Anthropic case studies (already in Series 3): see `batch2/NEWS_SERIES_PLOTS.md` sources
