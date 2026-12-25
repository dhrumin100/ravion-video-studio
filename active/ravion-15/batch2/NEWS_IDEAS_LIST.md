# Batch 2: the idea list (23 Dec 2026, from the call)

News first, for views. Then the business how-to series. Automations (Series B/C) and our own video pipeline are in the separate session
"Ravion automations"; its plan goes to `batch2/automation/AUTOMATION_PLAN.md`.
Plots for the Skydive, Duet, Managed Agents, Google and AWS series are in `NEWS_SERIES_PLOTS.md`.

⚠️ = needs one more check before it goes into a voice line.

---

## A. News (views): post while it's hot

| # | Reel | The story, in one breath | Proof |
|---|---|---|---|
| 1 | **"OpenAI built a model it won't let you use"** | 21 Dec: OpenAI's new **Voyager** program gives **GPT-Ada** to a small group of partners, for specific projects only. The partners are AMD (chip design), Shopify (hardest engineering problems), Epic Games (games, Unreal Engine), Higgsfield (filmmaking) and Diode Computers (circuit boards). Why it's locked: OpenAI says it meets the **Critical** threshold for cybersecurity, and High for bio/chemical and AI self-improvement. No price, and no public release. | [OpenAI Voyager](https://openai.com/index/voyager/), [@OpenAI](https://x.com/OpenAI/status/2135014448427565210), [Digital Trends](https://www.digitaltrends.com/computing/gpt-ada-can-build-chips-robots-and-games-openai-just-wont-let-you-near-it/) |
| 2 | **"Why OpenAI named its strongest AI after a woman born in 1815"** | OpenAI says GPT-Ada is named after **Ada Lovelace**, the 19th-century mathematician who first imagined that a machine could do more than calculate. NVIDIA had already named a GPU architecture after her: **Ada Lovelace**, the one behind the RTX 40 series. Story reel: her idea, 180 years later. | [OpenAI Voyager](https://openai.com/index/voyager/) (naming); NVIDIA's Ada Lovelace architecture page ⚠️ link to add |
| 3 | **"What GPT-Ada actually did"** | OpenAI's proof: it designed a 64-bit RISC-V CPU core from a spec (90% of designs passed; it boots Linux, **in simulation**); one engineer built a JavaScript engine in two days with **about 70 agents at a time** (OpenAI: "includes work with several models"); a Shopify engineer says it "got further in two hours than previous versions did in days". All of these are OpenAI's or its partners' own claims. | [OpenAI Voyager](https://openai.com/index/voyager/), [@OpenAI thread](https://x.com/OpenAI/status/2135014452965642287) |
| 4 | **"Claude Opus 5.6 and Sonnet 5.6 are out"** | Released 21 Dec. Opus 5.6 is for long-running agent work, has a 1M-token context, and costs $4 / $20 per million tokens. Sonnet 5.6 costs $2 / $10. What it means for a normal user. ✓ Sonnet 5.6 is now the Free-plan default (Anthropic's post, checked 24 Dec). Scripted as v18 in `SCRIPTS_NEWS_v1.md`. | [Claude docs: Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/overview), [Anthropic announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) |
| 5 | **"Google's new fast model runs its free agent"** | 18 Dec: **Gemini Helium** replaces Hydrogen. It's built for high-volume work and sub-agents, and it becomes the default model behind the new Gemini agent. | [Gemini Helium model card](https://deepmind.google/models/model-cards/gemini-helium/), [The New Stack](https://thenewstack.io/google-gemini-helium-model/) |
| 6 | Skydive part 1: **"ChatGPT can now use your computer. You just talk."** | Now on Windows too; how to turn it on; the free hour for Plus ends 2 Jan. | plot 1.1 |
| 7 | Skydive part 2: **"Stuck in an app? Ask it where to click."** | It circles where to click, plus the honest limits. | plot 1.2 |
| 8 | Duet part 1: **"Claude Duet is out of preview. Here's what changed."** | Own cloud computer, Mac app, asks a third less often. | plot 2.1 |
| 9 | Duet part 2: **"Set up Claude Duet, start to finish"** | Our own screen recording. | plot 2.2 |
| 10 | Duet part 3: **"Before you let an AI into your inbox, set these rules"** | Allow once, standing rules, pause. | plot 2.3 |
| 11 | **"Google just made its AI agent free"** | Free in the US, Canada, Australia and South Korea; not in India yet. | plot 4.6 |

## B. Business how-to series (the new one from the call)

| # | Series | Parts | What each part shows | Proof |
|---|---|---|---|---|
| 12 | **ChatGPT dots for a small business** | 3 | (1) "It watches your bills." (2) "It finds a lead overnight and writes the pitch." (3) "It spots a price drop and asks before claiming the refund." All three are OpenAI's own examples; we add the shop/agency version. Dots reached Plus worldwide on 2 Dec. | [OpenAI dots](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/) |
| 13 | **"Four ways to rent an AI worker"** | 1–2 | Claude Managed Agents ($0.08 per running hour + tokens) vs **Amazon Bedrock AgentCore** (AWS's platform for any model and framework) vs **Bedrock Managed Agents** (OpenAI's Codex harness run by AWS; ⚠️ AWS says limited preview) vs Google's Agent Platform. Who should pick which. | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [AgentCore FAQ](https://aws.amazon.com/bedrock/agentcore/faqs/), [AWS: Managed Agents powered by OpenAI](https://aws.amazon.com/bedrock/managed-agents-openai/) |
| 14 | **Hermes Agent: the free agent you run yourself** | 2 | (1) What it is: Nous Research's open-source (MIT) agent. It remembers you, writes its own new skills, works with any model, and you can talk to it on Telegram, WhatsApp, Slack or email. (2) Setting it up on our laptop with a cheap model, on screen. ⚠️ Check the GitHub README before scripting. | [Hermes Agent](https://hermes-agent.nousresearch.com/) |
| 15 | Claude Managed Agents (planned) | 5 | What it is, Anthropic's sales agent, ABC Legal, we build one, agent vs automation. | plots 3.1–3.5 |
| 16 | Google's agent platform (planned) | 5 | What it is, ADK in five commands, memory, governance, real companies. | plots 4.1–4.5 |
| 17 | AWS + open models (planned) | 4 | Open models explained, three ways to run them, one full automation, the honest catch. AgentCore can join part 2. | plots 5.1–5.4 |

**Total: 11 news reels + 21 how-to reels = 32** (corrected 24 Dec: the how-to parts add up to 3+2+2+5+5+4 = 21, not 22). Pick 20–30 of them.
The full count of every idea discussed, including Series B, our own tests and the 22 real-agent stories, is in the 24 Dec chat answer: 89 total, 15 made, 74 new.

---

## Timing problem worth deciding now
GPT-Ada (21 Dec), Opus 5.6 (21 Dec) and Gemini Helium (18 Dec) are hot today. Batch 1 fills every slot until **Mon 28 Dec 00:00**, and by then these stories are a week old.
Option: add a **4th daily slot for news** from Fri 25 Dec (for example 12:00 IST), so reels 1, 3 and 4 go out this week. The 15 scheduled posts stay as they are.
