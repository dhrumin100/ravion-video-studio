# Ravion Lab 15 videos: sources and flags (22 Dec 2026)

Finals: `renders/RavionLab_vNN.mp4` (1080x1920, 30 fps, AAC 48 kHz stereo, about -14 LUFS).
Full research notes for each video: `research/vNN.md`. Scene files: `edit/src/specs/vNN.json`.

## Fix before posting (the voice says something the sources don't support)
| Video | Voice line | What's true | Suggested fix |
|---|---|---|---|
| v04 | "It's on Mac for now" | Skydive came to Windows on 18 Dec (@ChatGPT post) | Re-record the line; the screen shows "Update: now on Windows too" for now |
| v07 | auto-posts new arrivals to your customer group, reads supplier groups | Not confirmed that WhatsApp's official API/terms allow this | Soften, or check the WhatsApp Business API before selling it |
| v10 | asks before it "signs" | Anthropic's Claude Duet docs list send, pay and delete, not sign; scheduled tasks "won't always ask first" | Screen shows send/pay/delete only; consider re-recording "signs" |
| v14 | "you wake up to a mess" right before the Kingy test | In the Kingy test all 30 jobs passed later checks; it shows the risk, not a mess | Acceptable as framing; the card states what happened |

## Lighter caveats (screen wording already handles them)
- v01: the taxi post has 2.0M views (voice says 1.5M, an understatement). The post doesn't say the cars were named "live", so the screen never says live.
- v02: one user's demo (@atareh, 5.8M views), no published method. "Most breakdowns make a noise first" is unsourced; the screen says "often".
- v03: checked by re-transcribing 18.8–23 s: the voice says "from about five dollars to twenty-six cents", which matches OpenAI's $5.11 to $0.26 (LVBench estimate per answer).
- v05: MiniCPM-OCR 1.0 lists Chinese and English only; benchmarks are the vendor's own. The bill examples are labelled.
- v06: Zendesk intelligent triage (High/Medium/Low confidence) needs the paid Copilot add-on.
- v08: HBR "Short Life of Online Sales Leads" is from 2011 and US-only; the date is on screen.
- v09: Cohere Transcribe 2 keeps recordings in-house only when self-hosted.
- v11: Hunter's +56% reply rate is for personalised vs non-personalised email, not AI-written email.
- v12: "Testers found it loses shadows" rests mainly on one vendor test (Overchat) plus Renoise.
- v13: OpenAI compares the top 10% with typical (median) firms, measured by AI usage, not results. Screen says "top 10% vs typical".
- v15: "a 10th of the price" holds for some open models (DeepSeek); the average is nearer 6x. The $3/$40 pair (Vals Vibe Code Bench) uses an older model for $40, and the score gap is within error bars.

## Proof used, by video
- v01: @gavinpurcell on X, 14 Dec 2026 (GPT-6.3 Astra taxi clip); ShelfScout App Store listing
- v02: @atareh on X, 13 Dec 2026; Fraunhofer IKTS CompWatch
- v03: @OpenAI on X + openai.com (GPT-6.3 Astra), 11 Dec 2026; Unite.AI
- v04: @OpenAI on X (Skydive), 14 Dec 2026, 39.5M views; openai.com/index/meet-skydive; @ChatGPT Windows post, 18 Dec
- v05: Hugging Face openbmb/MiniCPM-OCR-1.0, 27 Oct 2026
- v06: Zendesk Help, intelligent triage, edited 3 Dec 2026
- v07: Meta Newsroom, Business AI on WhatsApp in India, 14 May 2026; Google Gemini image understanding docs
- v08: Harvard Business Review, March 2011
- v09: cohere.com/blog/transcribe-2, 7 Dec 2026; Hugging Face model card
- v10: claude.com Claude Duet article (21 Oct, updated 10 Dec 2026) + help centre
- v11: HubSpot Prospecting Agent + Spring 2026 Spotlight; Hunter State of Email Outreach 2026
- v12: blog.google Nano Banana 3, 8 Dec 2026; Overchat test, 9 Dec 2026
- v13: openai.com "AI use is accelerating. So is the gap between companies.", 15 Dec 2026; @OpenAI on X
- v14: Anthropic Opus 5.6 / Sonnet 5.6 announcement, 21 Dec 2026; Fortune, 4 Aug 2026; Kingy AI test, 12 Dec 2026
- v15: Vals AI Vibe Code Bench, 21 Dec 2026; Epoch AI, 29 May 2026; Artificial Analysis Coding Agent Index

## v2 visual pass (22 Dec): what to know before posting
Every beat's asset, source and treatment is in `catalog/index.html` (visual) and `catalog/vNN.md` (text).

**Stand-in photos (illustrative, not the business in the script)**
- v05: bills, receipts and the greengrocer are stock/Commons photos, not real customers' bills. No milk-delivery photo was found, so the milk beat shows a paper bill.
- v06: the "CRM" beat shows Zendesk's ticket-field workflow table, not a CRM. The dashboard behind "10x" is Zendesk demo data.
- v07: Meta and Deccan Herald visuals show WhatsApp's own customer-reply AI. They don't show building a catalogue from supplier photos (the voice claim). The auto-post-to-groups flag above still applies.
- v08: the photos (US "For Sale" sign, 1977 office desk, men on phones) don't look Indian; swap them if you have better ones. The only news headline is from 2011, like the HBR study.
- v11: the HubSpot demo uses fictional data. The inbox clip behind "track who replied" shows the sent email, not reply tracking. The calendar photo is captioned "Illustration".
- v12: the gift box ("cut out your product") and the make-up flat lay are stock photos, not Nano Banana output.
- v13/v14: the "supplier bills" photo is payroll binders and timesheets. The Unite.AI hero images are labelled AI-generated by that publisher.
- v15: the "contract" photo is a signed letter, captioned "A signed document".

**Possible confusion**
- v11: the news stack shows Salesforce's new sales agent "Hunter". The +56% report later is from Hunter.io, a different company; the proof card now says "Hunter.io (email-finder company)".
- v04: the voice still says "Mac for now". The screen shows the 18 Dec @ChatGPT Windows post. Re-recording the line is the clean fix.
- v10: the voice says Duet asks before it "signs"; no Anthropic source says "signs", so the screen doesn't repeat it.

**Licences and faces**
- Photos come from Wikimedia Commons, Flickr and StockSnap (Openverse was rate-limited). CC BY and CC BY-SA photos have their credit on screen; repeat the credits in the post description. CC BY-SA carries share-alike terms, so swap those photos if that matters for a commercial reel.
- Publisher screenshots, company demo clips and X posts are shown as cited proof with the source on screen, not re-licensed.
- Identifiable people appear in some photos (v03 shop/counter, v07 shoe stall and Jaipur shop, v08 phone calls, v05/v06/v10 Shixart1985 photos). Swap any you'd rather not use.
- Sites that showed bot checks or 403s were skipped, not bypassed (Inc, MediaPost, Cybernews, Cryptobriefing, ppc.land, MarkTechPost page, TechSpot/PetaPixel/TweakTown screenshots). Where only the headline was available (from og:title), the news card is text-only.

## v3 premium-props pilot (v07, 22 Dec, 16:40)
- What changed: 16 of 17 beats now carry a visual. 9 are designed props (animated mock-ups in the Ledger style: supplier chat, unread inbox, AI field extraction, catalog grid, duplicate merge, sold-out stamp, price swap). 3 are full-frame or big HD clips from Mixkit (free licence, commercial use allowed, no attribution required; credited anyway).
- Every designed prop carries "Illustration" on screen. The prices, names and counts in them are example values, not claims.
- India-only news was swapped for global coverage: Meta Newsroom "Be There for Every Customer With Meta Business Agent" and TechCrunch "Meta's AI agent for WhatsApp Business is now available globally" (both 3 Jun 2026).
- The voice still says "kurti". The title shows that word because it is what the viewer hears; the pictures are generic fashion.
- Backups: v2 renders in renders_v2/, v1 in renders_v1/, the v2 spec of v07 in specs_v1/v07_v2.json.

## v3 rollout: premium props on all 15 (22 Dec, evening)

The other 14 videos now follow the v07 pilot:
- Generic stock photos are replaced by designed props (credited "Illustration") or Mixkit HD clips (free licence).
- Real proof (posts, news, official pages, demo clips) is kept.
- Nothing India-specific is on screen; prices are in $.
- The layout is centred.
- Backups of the v2 specs are in `specs_v1/vNN_v2.json`.

Values inside props (hours, counts, $ amounts, call lengths) are example values, not data.

**Voice vs screen (re-record or accept):**
- v03: no problem. The voice says "about five dollars to twenty-six cents", which matches the source (see line 17). An earlier flag here misread the Whisper transcript "$5.26".
- v04: the voice says "on Mac for now", and the TestingCatalog headline also ends "on Mac". Re-record the line (ElevenLabs credits, needs approval).
- v05: the voice says "WhatsApp photo"; the screen says "blurry photo".
- v10: the voice says Duet asks before it "signs"; I found no source for "signs". "It doesn't send for you" is stronger than Anthropic's wording.

**Claims to soften or accept as opinion:**
- v08: HBR lead data is US data from 2011 (both shown on screen). "Forgetting, not competitors" is the script's view.
- v09: "World's best" is Cohere's own claim. "Audio stays yours" holds only if self-hosted.
- v11: the beat titled "Reviews and recent news" shows only news. Hunter.io's +56% is personalised vs generic email, not AI-written.
- v12: "about five minutes" is the script's estimate. The tester claim comes from one vendor that resells the model.
- v13: OpenAI compares the top 10% with *typical* firms, using output tokens per user, not business results.
- v14: in the Kingy test, the jobs were marked complete with parts unverified. That is not "a mess" (the caption says they passed later checks).
- v15: $3 vs $40 is the most extreme pair on the Vals board. "A tenth of the price" holds for some open models, not on average.

**Visual near-misses:**
- v02: the "cold room in a restaurant" clip looks like a home fridge (caption: "Inside a fridge").
- v03: the "loading dock" clip shows a warehouse clerk.
- v06: Zendesk auto-triage needs a paid add-on; the video doesn't say so.
- Every closing card still shows the +91 phone number. Change it in the engine if the audience is global.
- **Script check (22 Dec, 18:00):** all 15 scripts ran through the skye-reels IG checkers. See `script_audit/report.html`.

## v3b: new voice lines (23 Dec 2026), flags before posting
- v15: "GPT-6 Astra ... scored lower": 77.53% vs 79.48% on Vals, inside the error bars (±3.8). The newer GPT-6.3 Astra
  ($16.01, 85.22%) beats GPT-6.2 Sol, so a commenter may push back. Consider "and scored about the same".
- v09: the voice says Cohere's model is "open source"; Cohere calls it open-weight (on-screen cards say open-weight).
- v09 / v03 / v11 risk lines ("In many places, you have to", "that's the law", email rules) have no specific source in
  research/: they are general advice, shown as Illustration with "rules vary by place". v11 "5 a day" is an example value.
- v13 "8 times more": OpenAI's output-per-user measure among its enterprise customers (usage, not results).
- v02: Whisper hears "whines" as "winds" in the new hook; listen once.
- Not changed: the end card still shows the +91 phone number.
