# Batch 2 plan, v2 (24 Dec 2026): 32 reels

This replaces the order in `NEWS_IDEAS_LIST.md`. Changes from your 24 Dec call:
- **Skydive:** the two reels are now one.
- **Claude Duet:** the three reels are now one.
- **Managed Agents:** the series is built around our own pipeline. Old #22 ("we build one") is now three build reels, #16–18: leads → outreach → onboarding. The code is at `D:\Skye-Complete-Handoff\active\ravion-lead-agents\`.
- **Google ADK and AWS Bedrock:** both go deeper. ADK gets a building-blocks reel and a hosting reel. AWS gets three AgentCore reels: what it is, build and deploy, and what it costs.
- **"Four ways to rent an AI worker"** is now one reel. It's the decision reel after the deep series.

The total stays at **32**.

**Scripts (24 Dec):**
- Part A, #4–12: `SCRIPTS_B2_A_news_business.md`
- Part B, #13–15 and #19–25: `SCRIPTS_B2_B_managed_google.md`
- Part C, #26–32: `SCRIPTS_B2_C_aws_decision.md`
- #1–3: `SCRIPTS_NEWS_v1.md`
- #16–18 are on hold for the morning session.

The video file number is the reel number + 15 (#4 = v19).

**Corrected 24 Dec:** the Gemini agent runs on 4 Hydrogen, not Helium (9to5Google), and Helium's model card doesn't say it replaces Hydrogen. ⚠️ = check again before it goes into a voice line.

| # | Reel | Series | Status |
|---|---|---|---|
| 1 | OpenAI built an AI you can't use (GPT-Ada) | News | Scripted, v16 |
| 2 | What GPT-Ada actually built | News | Scripted, v17 |
| 3 | Free Claude just got an upgrade (Opus/Sonnet 5.6) | News | Scripted, v18 |
| 4 | Gemini Helium: Google's cheaper model beat its big brother | News | Scripted, part A (v19) |
| 5 | **Skydive, all in one** | News | Scripted, part A (v20) |
| 6 | **Claude Duet, all in one** | News | Scripted, part A (v21) |
| 7 | Google just made its AI agent free | News | Scripted, part A (v22) |
| 8–10 | ChatGPT dots for small business: bills · overnight lead · price-drop refund | Business | Scripted, part A (v23–v25) |
| 11–12 | Hermes Agent: what it is · set it up on our laptop | Business | Scripted, part A (v26–v27) |
| 13 | What Claude Managed Agents is | Managed Agents | Scripted, part B (v28) |
| 14 | Anthropic's own sales agent (our model to copy) | Managed Agents | Scripted, part B (v29) |
| 15 | ABC Legal: 50+ agents | Managed Agents | Scripted, part B (v30) |
| 16 | **We built it 1: the lead agent** | Managed Agents | **On hold:** script together in the morning (v31) |
| 17 | **We built it 2: the outreach agent** | Managed Agents | **On hold:** script together in the morning (v32) |
| 18 | **We built it 3: the onboarding agent + the receipt** | Managed Agents | **On hold:** script together in the morning (v33) |
| 19 | Do you need an agent, or just an automation? | Managed Agents | Scripted, part B (v34) |
| 20 | Google's new home for building agents | Google | Scripted, part B (v35) |
| 21 | Build an agent in five commands (ADK) | Google | Scripted, part B (v36) |
| 22 | **How an ADK agent is put together** | Google | Scripted, part B (v37) |
| 23 | Agents that remember you (sessions + Memory Bank) | Google | Scripted, part B (v38) |
| 24 | **Where to host an ADK agent, and how to control 100 of them** | Google | Scripted, part B (v39) |
| 25 | Real companies on Google's platform | Google | Scripted, part B (v40) |
| 26 | **AWS Bedrock AgentCore in plain words** | AWS | Scripted, part C (v41) |
| 27 | **Build and deploy an agent on AWS in five commands** | AWS | Scripted, part C (v42) |
| 28 | **What an AI agent costs to run on AWS** | AWS | Scripted, part C (v43) |
| 29 | Which model should run your agent? (open models + Bedrock's line-up) | AWS | Scripted, part C (v44) |
| 30 | Three ways to host an open model, and the break-even | AWS | Scripted, part C (v45) |
| 31 | The honest catch with hosting your own AI | AWS | Scripted, part C (v46) |
| 32 | **Four ways to rent an AI worker: which one is yours?** | Decision | Scripted, part C (v47) |

Plot 5.3 ("one complete automation on AWS") is folded into 27, where we deploy a real agent instead.

---

## 5 · Skydive, all in one (about 55 s at 1.25x)
1. **Hook:** "ChatGPT can now use your computer. You just talk."
2. **What it is:** launched 14 Dec. It sees your screen, clicks, types and moves between apps, and you can cut in mid-task.
3. **Turn it on:** ChatGPT desktop app on **Mac or Windows** → the Skydive icon, bottom-left → allow screen recording, accessibility and the mic. To stop it: the stop button, or Esc twice.
4. **The tutor trick:** ask "where do I click?" and it circles the spot. OpenAI's own example is layer masks in a photo editor.
5. **The honest part:** it pauses before sending messages or deleting files for good. OpenAI says it doesn't keep screen images, video or mic audio. The speed claims ("over 10x faster") are OpenAI's own.
6. **Who gets it:** Pro and Business Premium. Plus and Business Standard get up to an hour a week **free until 2 Jan**.
- **CTA:** comment SKYDIVE for the setup steps.
- **Overlap:** batch 1's v04 (old software, posts 27 Dec) stays a different angle.

## 6 · Claude Duet, all in one (about 60 s at 1.25x, our screen recording)
1. **Hook:** "This AI starts working before you ask."
2. **What changed (10 Dec):** out of preview, no waitlist, 150+ countries. It has its own cloud computer and browser. Mac app. It asks about a third less often. It now runs Opus 5.6 and Sonnet 5.6 (rolling out per Anthropic's 21 Dec post).
3. **Setup on screen:** app or claude.ai/duet → connect Gmail, Calendar and Drive → first task, Anthropic's example: "Check Stripe for unpaid invoices and draft reminder emails for me to approve."
4. **Set the rules:** "Allow once" vs standing rules (Settings → Rules). It always asks before paying. Scheduled tasks won't always ask, so set them carefully. "Pause all scheduled tasks" stops everything.
5. **Who gets it:** Pro, Max, Ultra and Team at no extra cost. Not in the EEA, UK or Switzerland.
- **CTA:** comment DUET for the setup checklist.
- **Overlap:** batch 1's v10 (morning brief, posts 25 Dec) stays a different angle.

---

## 16–18 · "We built it" (old #22): Ravion Lab's client pipeline on Claude Managed Agents

The build is at `D:\Skye-Complete-Handoff\active\ravion-lead-agents\`, and `DESIGN.md` there holds the full structure.

**Three agents, one job each. A person approves between them, and nothing gets sent without Dhruvin.**

```
Comment / DM / form / email
        │
        ▼
[1] Lead Scout ── reads the enquiry + their website, scores the fit, writes a pre-audit brief
        │                                         → crm/<lead>/lead.json + brief.md
        ▼
[2] Outreach Writer ── first reply + 2 follow-ups in Dhruvin's voice, drafts only
        │                                         → crm/<lead>/outreach.json (awaiting approval)
        ▼  Dhruvin reviews and sends; the lead books the free audit
[3] Onboarding Manager ── welcome note, intake questionnaire, access checklist, 2-week audit plan, kickoff agenda
                                                  → crm/<lead>/onboarding/
```

### 16 · "We built it 1: an AI that reads every enquiry before we do"
1. **Hook:** "Every enquiry we get is now researched before we open it."
2. **The problem:** each audit enquiry took about 20 minutes to look up and qualify (our own estimate, to be timed for real).
3. **The agent:** reads the message and their website, works out what the business does, scores the fit from 0 to 100, and writes a one-page brief: three likely AI wins and the questions to ask on the call.
4. **On screen:** a sample café enquiry goes in, the brief comes out, and the timer shows how long it took.
5. **The safety line:** it can read, but it can't send anything. Website text is treated as data, not instructions.
- **CTA:** "Comment AGENT and we'll check if your business needs one."

### 17 · "We built it 2: the follow-up message nobody forgets to send"
1. **Hook:** "Most leads go cold because nobody followed up."
2. **The agent:** takes the brief and drafts the first reply in the channel they used, plus two follow-ups (day 2, day 5) and a polite close. It mentions one real detail about their business.
3. **The rule:** drafts only. They sit in a review queue, and Dhruvin presses send.
4. **On screen:** the three drafts side by side, one edit, approve.
- **CTA:** audit.

### 18 · "We built it 3: from yes to kickoff in minutes, and what it cost"
1. **Hook:** "They said yes. Here's what the AI did next."
2. **The agent:** builds the onboarding pack: welcome message, a questionnaire tailored to their business, a list of read-only access we need, a 2-week audit plan, and a kickoff agenda.
3. **The receipt:** real runtime and real cost per lead, read from each session's own usage (Managed Agents prices running time at $0.08/hour, plus tokens). We show the numbers from our actual runs, not estimates.
4. **Lesson:** this is the same pattern as Anthropic's sales agent (reel 14), at small-business size.
- **CTA:** audit.

---

## 22 · How an ADK agent is put together (animated, 50 s)
1. **Hook:** "An AI agent is four things. Here's how Google's ADK builds each one."
2. **The model:** Gemini by default, but ADK also runs Claude, GPT and Gemma, plus "100+ more models" through LiteLLM. Local models work too, through Ollama or vLLM (adk.dev).
3. **The instructions + tools:** plain Python functions become tools. It also takes MCP tools and OpenAPI tools, and a tool can require a person to confirm.
4. **The workflow:** ADK 2.0 adds graph workflows that mix agent steps with plain-code steps, plus sequential, parallel and loop templates. One agent can hand work to others (multi-agent).
5. **The memory:** sessions, state, events, memory and artifacts.
6. **Licence and languages:** open source (Apache 2.0), in Python, TypeScript, Go, Java and Kotlin.
- **CTA:** follow for part 5 (hosting).
- ⚠️ Class names (`SequentialAgent` and so on) weren't on the pages we read, so the voice uses plain words, not class names.

## 24 · Where to host an ADK agent, and how to control 100 of them (50 s)
1. **Three homes (adk.dev):**
   - **Agent Runtime:** Google's "fully managed auto-scaling service".
   - **Cloud Run:** your agent as a container.
   - **GKE:** when you need more control or want to run open models.
   - It also runs anywhere containers do, even offline.
2. **The control layer on Gemini Enterprise Agent Platform (Google Cloud docs):**
   - **Agent Identity:** every agent gets its own ID, so it gets exactly the permissions it needs.
   - **Agent Registry:** deployed agents are listed automatically, with their versions and tools.
   - **Agent Gateway:** the "runtime enforcement point" that checks every tool and agent call.
3. **Observability:** traces, logs and metrics, collected by default when you deploy with ADK.
- ⚠️ No Agent Runtime price is published on the pages we read, so the reel states no price.

## 26 · AWS Bedrock AgentCore in plain words (55 s, animated)
1. **Hook:** "Amazon's toolbox for running AI agents has 13 parts. You only need four."
2. **The four that matter for a small business (AWS docs):**
   - **Runtime:** runs your agent, each session in its own isolated microVM.
   - **Memory:** short-term memory for the chat, long-term memory across sessions.
   - **Gateway:** turns your existing APIs and Lambda functions into MCP tools.
   - **Identity:** logs the agent in to other apps safely, with Okta, Entra ID, Cognito and others.
3. **The rest, in one line each:** Harness (a ready-made agent loop from one API call), Browser, Code Interpreter, Observability, Evaluations, Optimization, Policy (hard rules on every tool call), Registry, Payments.
4. **Any framework, any model:** AWS names Strands, LangGraph, CrewAI, LlamaIndex, Google ADK and the OpenAI Agents SDK, and models including Claude, Gemini, OpenAI, Nova, Llama and Mistral.
5. **Proof (AWS's page):**
   - Druva: "solves 68 percent of support issues without human intervention".
   - Thomson Reuters: "70% automation" in platform engineering.
   - Cox Automotive: 17 production agents in under a year.
- **CTA:** follow for part 2 (we deploy one).

## 27 · Build and deploy an agent on AWS in four commands (our recording, needs an AWS account)
1. `agentcore create --name MyProject --template agent-python-strands`: a Strands agent on Bedrock, with Memory added.
2. `agentcore dev --mode browser`: run it locally and open the Agent Inspector.
3. `agentcore build` then `agentcore deploy`
4. `agentcore invoke --runtime agent --payload '{"prompt":"Hello"}'`
- **Strands Agents:** AWS's open-source agent SDK (Apache), in Python, TypeScript and Rust. It works with Bedrock, Anthropic, OpenAI, Gemini, Ollama, LiteLLM and more. Its multi-agent patterns are agents-as-tools, swarm, graph and workflow.
- ⚠️ This needs an AWS account with Bedrock access. The deploy is pay-as-you-go: tiny for one test, but ask before running it.

## 28 · What an AI agent costs to run on AWS (45 s, price table prop)
1. **Runtime:** $0.1276 per vCPU-hour and $0.0169 per GB-hour (arm), billed per second. CPU isn't billed while the agent waits on I/O.
2. **AWS's own example:** a support agent comes to about **$0.0067 per session**, so **$6,703 for a million sessions** a month. That's compute only; model tokens are extra.
3. **The add-ons (per AWS):** Memory $0.75 per 1,000 long-term records a month. Gateway $0.005 per 1,000 tool calls. Identity free inside Runtime or Gateway. Browser about $0.012 per session in AWS's example.
4. **Compare:** Claude Managed Agents charges $0.08 per running hour plus tokens (Anthropic's pricing docs).
- **CTA:** audit ("we'll price your agent before you build it").

## 29 · Which model should run your agent? (widened from 5.1)
1. **Frontier models through an API** (Claude, Gemini, GPT): best judgment, pay per token.
2. **Open-weight models you can download** (Llama, Mistral, Gemma, Amazon Ergo): your data stays in your account; you run them on Bedrock or your own GPUs.
3. **The rule we use in audits:** the big model for judgment steps, a small or open model for bulk steps (reading, sorting, extracting).
- ⚠️ Ergo's numbers (price, 626 GB) are still from secondary sources. Check AWS before voicing them.

## 32 · Four ways to rent an AI worker: which one is yours? (decision reel)
| If you… | Pick |
|---|---|
| Want the least setup, and Claude | **Claude Managed Agents**: Anthropic runs the loop and the sandbox. $0.08 per running hour + tokens |
| Live on Google Cloud / Workspace | **Gemini Enterprise Agent Platform + ADK** |
| Live on AWS, or need any model with hard governance | **Bedrock AgentCore** (+ Strands) |
| Want OpenAI's Codex harness inside AWS | **Bedrock Managed Agents for OpenAI**: preview, no public price |
- **CTA:** audit ("not sure? that's what the free audit is for").

---

## Sources added 24 Dec
- AWS AgentCore overview (13 services, frameworks, models): https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
- AWS AgentCore pricing (Runtime rates, worked examples): https://aws.amazon.com/bedrock/agentcore/pricing/
- AWS AgentCore product page (Druva, Thomson Reuters, Cox): https://aws.amazon.com/bedrock/agentcore/
- AgentCore CLI quickstart (create/dev/build/deploy/invoke): https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-get-started-cli.html
- Strands Agents: https://strandsagents.com/
- Bedrock Managed Agents for OpenAI (preview): https://aws.amazon.com/bedrock/managed-agents-openai/
- ADK home (2.0, models, tools, workflows, deploy targets): https://adk.dev/ , https://adk.dev/deploy/
- Agent Platform agent services (Identity, Registry, Gateway, Memory Bank): https://docs.cloud.google.com/gemini-enterprise-agent-platform/agents?hl=en
- Anthropic, Opus 5.6 / Sonnet 5.6 (Duet rollout): https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6
