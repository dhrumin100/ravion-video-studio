# Ravion reels, batch 2: idea bank (research 23 Dec 2026)

This is the analysis step. Nothing is scripted or rendered yet. Pick the ideas, then we script.
Every number below needs re-checking at script time. Vendor figures are labelled "X says".

> **Corrections after the 23 Dec fact check** (details and new plots in `NEWS_SERIES_PLOTS.md` and `NEWS_IDEAS_LIST.md`):
> - **Skydive is on Windows too** since 18 Dec (OpenAI's update note). Plus and Business Standard get up to an hour a week free until 2 Jan. So it isn't Mac-only, and we can film our own demo if you have Plus.
> - **The Skydive demos in A1 were wrong.** OpenAI shows no Illustrator clock and no Gmail restyle. CNBC's live demo: it drew and typed on screen, played 2048, drafted an email and made a graphic. OpenAI's teaching example is layer masks.
> - **ChatGPT dots:** there's no "4,000+ connections" figure. OpenAI says 10,000+ plugins, and dots reached Plus worldwide on 2 Dec.
> - **Claude Duet:** it has a Mac app now, over 15,000 connectors and plugins, and asks about a third less often.
> - **Managed Agents price:** $0.08 per session-hour, confirmed in Anthropic's own pricing docs (counted only while running).

---

## 0. Quality and sound: what I found first

### Upload quality
- The 15 scheduled reels went up as **1.23 Mbps** copies, compressed to fit the in-app browser's 10 MB upload limit. The masters are **4.2 Mbps**.
- **The loss is barely visible.** Measured against the master: SSIM 0.986, PSNR 41 dB average. A side-by-side crop of headline text looks the same (`batch2/qc/v01_master_vs_upload.png`). The 15 scheduled posts don't need redoing.
- **Batch 2: upload the masters anyway.**
  - (a) You pick the file in Instagram's upload dialog and I do crop, cover, caption and schedule, or
  - (b) post from your phone with *Settings → Data usage → Upload at highest quality* on ([Instagram Help](https://help.instagram.com/1038071743007909)).
- Instagram's creator team says playback is prioritized up to **2K / 60 fps** ([Instagram Creators](https://creators.instagram.com/blog/best-camera-settings-instagram-reels)). Rendering at 1440×2560 would make text sharper, at roughly 1.8x the render time. Worth testing on one reel.

### Sound
- Today every reel has the same baked music bed (`edit/public/sfx/music.wav`) plus SFX.
- **A business account can't use trending licensed music.** Instagram gives business accounts the **Meta Sound Collection** instead: 14,000+ royalty-free tracks cleared for commercial use and ads ([Soundstripe](https://www.soundstripe.com/blogs/instagram-music-library), [Lilach Bullock](https://www.lilachbullock.com/instagram-music-library-business-accounts/)). Trending audio would be muted if we ever boost a reel.
- Options:
  1. **Per-series music beds** (one bed per series below, voice ducked). Easy, done in our engine.
  2. Export voice-only and add a Sound Collection track in the app at upload. That shows an audio label, but it's phone-only.
  3. Our voice track becomes "original audio" others can reuse. That happens anyway.
- Recommendation: **1**, with three or four beds chosen once and reused.

---

## Series A: "AI news, explained" (for views)
Format: what launched → how to turn it on → three real examples → who can get it. CTA: follow, or "comment X for the prompts". This series builds reach, so it doesn't push the audit.

| # | Hook | What it shows | Proof / source |
|---|---|---|---|
| A1 | "ChatGPT can now use your Mac while you talk to it." | **OpenAI Skydive** (14 Dec): sees your screen, clicks, types, switches apps; you can interrupt mid-task. OpenAI demos: draws a clock in Illustrator for someone who had never used it; drafts and restyles a Gmail email; circles buttons in Photoshop while explaining masks. | [CNBC](https://www.cnbc.com/2026/12/14/openai-rolls-out-skydive-lets-users-control-computer-by-talking-to-it.html), [Zapier](https://zapier.com/blog/openai-skydive/), [OpenAI forum](https://community.openai.com/t/meet-skydive-use-your-computer-at-the-speed-of-thought/1431315) |
| A2 | "Never watch a 20-minute software tutorial again." | Skydive's "show me where to click" mode: learn Excel, Canva or any app with the AI pointing at the screen. Hands-free origami demo. | [MindStudio](https://www.mindstudio.ai/blog/chatgpt-skydive-overview), [Geeky Gadgets](https://www.geeky-gadgets.com/openai-skydive-desktop-automation-examples/) |
| A3 | "What OpenAI's Skydive demo didn't show you." | The honest version: Mac only, Windows "soon"; missed the video scrub on the first try; speed claims are OpenAI's own (10x, or 17x/26x per one report). OpenAI says it doesn't keep the audio or video. | [Axios](https://www.axios.com/2026/12/14/openai-skydive-speech-computing), [DataCamp](https://www.datacamp.com/blog/openai-skydive) |
| A4 | "This AI starts working before you ask it to." | **Claude Duet**: watches email, calendar and chats, sends a morning summary, runs its own cloud computer and browser. Built on Opus 5.5, out of preview ~11 Dec in 150+ countries, on Pro and up. **We can film our own demo** (you're on Pro). | [MacRumors](https://www.macrumors.com/2026/10/21/anthropic-claude-duet/), [The Decoder](https://the-decoder.com/anthropic-officially-launches-claude-duet-in-more-than-150-countries-without-a-waitlist/), [TechRadar](https://www.techradar.com/ai-platforms-assistants/anthropic-finally-ends-the-wait-list-for-its-proactive-claude-duet-ai-agent-but-some-users-arent-happy-it-comes-as-a-separate-app) |
| A5 | "Claude Duet vs ChatGPT dots: which assistant should run your day?" | Both are always-on. dots: 4,000+ app connections, an activity view, approval rules. Duet: proactive morning brief, its own cloud computer. Who each is for. | [OpenAI dots](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/), [TechCrunch](https://techcrunch.com/2026/10/26/how-openai-turned-its-coding-tools-into-dots-an-always-on-personal-assistant/) |
| A6 | "Three AIs that click buttons for you, compared." | Skydive (desktop, voice) vs Claude for Chrome (browser) vs Google's free Gemini Agent. Same task, three ways. | [Mind & Machine Weekly](https://mindandmachineweekly.substack.com/p/mind-and-machine-weekly-13-december), [Farhan AI Agents](https://farhanaiagents.substack.com/p/ai-news-week-dec-21-2026) |
| A7 | "Google just made its AI agent free." | Gemini Agent rolling out free in the US, Canada, Australia and South Korea; a business version works across Workspace, Slack, M365 and Salesforce. | same as A6 (check against Google's blog) |
| A8 | "Your customers' AI now books for them inside WhatsApp." | Meta's **Muse** agent in WhatsApp (now in the EU) books shopping and travel through connected brands. Business angle: can an AI find and book your business? | [Mind & Machine Weekly](https://mindandmachineweekly.substack.com/p/mind-and-machine-weekly-13-december) |
| A9 | "Run AI on your own computer. Your data never leaves." | Open models: Meta **Glimmer 1.5** (30B, runs on one 24 GB GPU), Amazon **Ergo** (Amazon's first open-weight model). Links to our COST reel. | [Medium roundup](https://medium.com/@slc168/11-new-ai-tools-you-need-to-try-december-2026-462ce70ae847), [Farhan AI Agents](https://farhanaiagents.substack.com/p/ai-news-week-dec-21-2026) |
| A10 | "Anthropic will now run your AI agent for you." | **Claude Managed Agents** in plain words: a ready-made agent harness on Anthropic's servers, for long-running jobs. Business examples are in Series C. | [Claude docs](https://platform.claude.com/docs/en/managed-agents/overview), [Claude blog](https://claude.com/blog/claude-managed-agents) |

**Time-sensitive:** Skydive is free for Plus users (about 1 hour a week) **only until 2 Jan**. A1–A5 go stale fast; they need to post within about 10 days.

---

## Series B: "Steal this automation" (problem → workflow → how it works for you)
Format: "**544,000 people** opened this workflow. Here's the problem it solves, and how it would work in *your* business." The view counts come from n8n's public template library (live API, read 23 Dec). Each reel ends: "Comment X and we'll check if it fits your business" (audit CTA).

| # | Template (n8n views) | Business problem → reel angle |
|---|---|---|
| B1 | Building your first WhatsApp chatbot (**544K**); AI WhatsApp bot for text/voice/images/PDF with RAG (**263K**) | "You answer the same 20 questions on WhatsApp every day." Shop, clinic or coaching class bot. Note: WhatsApp template messages need Meta pre-approval. |
| B2 | RAG chatbot for company documents, Google Drive + Gemini (**356K**) | "New staff keep asking you. Let them ask the handbook instead." |
| B3 | Chat with a database using AI (**356K**) | "Ask your sales data a question in plain English: 'what sold most in Diwali week?'" |
| B4 | Analyze a landing page with OpenAI and get optimization tips (**262K**) | "Paste your website, get a fix list." **Ties straight into the free audit.** |
| B5 | Angie, personal AI assistant with Telegram voice and text (**326K**) | "Send a voice note; your calendar and notes update themselves." |
| B6 | Suggest meeting slots using AI (**109K**) | "Stop the six-email back-and-forth to book one call." |
| B7 | Gmail AI email manager (**115K**) / basic Gmail labelling (**178K**) | Our INBOX reel, as a "build it in 10 minutes" version. |
| B8 | AI PDF invoice parser, Drive + Sheets + OpenAI ([ClickUp list](https://clickup.com/blog/n8n-workflow-templates/)) | Our BILLS reel, as a build version. |
| B9 | Fully automated AI video generation and multi-platform publishing (**410K**) | "How people auto-post 30 videos a month, and why most of it flops." Honest and meta; it's what we do, done right. |
| B10 | Personalize marketing emails using customer data and AI (**72K**) | "Same offer, 500 customers, 500 different emails." |
| B11 | Generate leads with Google Maps (**82K**) | "Find every local business that needs you." ⚠️ Scraping can break Google's terms; frame it carefully or drop it. |
| B12 | Zapier vs Make vs n8n | "Which automation tool should a small business pick?" Zapier is easiest; Make is cheaper for branching logic; n8n is free if you host it yourself ([Make](https://www.make.com/en/blog/how-to-automate-your-small-business-7-examples), [Zapier](https://zapier.com/blog/small-business-automation-software/)). Prices vary by source; check at script time. |

Source for the view counts: [n8n template library](https://n8n.io/workflows/), sorted by views.

---

## Series C: "AI agents at real companies" (Managed Agents, business use)
Format: company → problem → what the agent does → result ("Anthropic says"). CTA: audit.

| # | Hook | Content | Source |
|---|---|---|---|
| C1 | "Anthropic's own sales team let an agent close deals." | A buying agent takes a prospect from interest to completed purchase: a prompt, a few tools, Claude on Managed Agents. | [Claude blog](https://claude.com/blog/how-anthropics-sales-team-rebuilt-inbound-with-claude-managed-agents) |
| C2 | "A legal company where every employee builds AI agents." | ABC Legal: 50+ agents in production; up to about 50% cost cut on some tasks (company-reported). | [Claude blog](https://claude.com/blog/how-abc-legal-turned-every-employee-into-a-builder-with-claude-managed-agents) |
| C3 | "One new AI specialist, every week." | Rakuten deploys a specialist agent for each business function within about a week. | [Claude customers](https://claude.com/customers/rakuten-qa) |
| C4 | "10 minutes saved, 300 times a day." | Notion customer: about 10 min per search across 300 daily queries. | [Claude customers](https://claude.com/customers/notion) |
| C5 | "Do you need an AI agent, or just an automation?" | Decision rule: fixed steps → Zapier/n8n; judgment plus long-running work → agent. Our best explainer for the audit pitch. | [Claude agent use cases](https://claude.com/resources/guides/building-effective-ai-agents/common-use-cases-and-applications-for-ai-agents) |
| C6 | "What an AI employee actually costs per hour." | Managed Agents: about $0.08 per active session-hour plus model tokens (**third-party figure, check official pricing**). | [Medium](https://medium.com/@marc.bara.iniesta/anthropic-just-updated-managed-agents-here-is-what-that-actually-means-for-your-business-de604ecf5a7e) |

---

## Series D: "Ravion Lab tests it" (our own footage, the strongest proof)

| # | Idea | Needs |
|---|---|---|
| D1 | "We gave Claude Duet our inbox for a week. Here's what it did." | Your Pro account; screen recordings |
| D2 | "We rebuilt the 544K-view WhatsApp bot for a café in 30 minutes." | n8n self-hosted (free), test WhatsApp number |
| D3 | "Same task, three AIs: who finished first?" | Skydive is Mac-only and Gemini Agent isn't in India yet, so likely Claude for Chrome vs Duet |

---

## Recommended first 10 (mix of reach and business)
**A1, A4, A5, A10** (news, fast), **B1, B2, B4, B6** (steal this automation), **C1, C5** (agents at work).
Post the news ones first; they expire.

## How production changes vs batch 1
- **Same engine** (Remotion + Ledger design + code covers). New: three or four music beds, one per series; masters uploaded at full quality.
- **Proof visuals:** screenshots of official posts and pages with credit (as in batch 1). We don't re-upload OpenAI or Anthropic demo videos; they're copyrighted. Our own screen recordings are best (Series D, plus n8n runs for Series B).
- **Voice:** you generate it in ElevenLabs as before, or I can use the ElevenLabs connector (spends your credits).
