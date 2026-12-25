# Batch 2 scripts, part B: Claude Managed Agents + Google (#13–15, 19–25), v1, 24 Dec 2026

**v1.1, 24 Dec:** every hook was rewritten and scored against the batch 1 script audit, and Ravion Lab is now said in every script. The basis and the before/after scores are in `SCRIPT_AUDIT_B2.md`.

Same rules as part A: the file number is the reel number + 15, scripts run about 130–155 words, and ⚠️ = check before voicing.
**#16–18 (v31–v33) are on hold** for the morning session, after the live run of our own agents.
The facts come from the plots in `NEWS_SERIES_PLOTS.md` (sources at its foot), Anthropic's Managed Agents docs, and adk.dev plus Google Cloud docs (read 24 Dec).

**Comment keywords:** AGENT, SALES, SCALE, AUTOMATE, ADK, MEMORY, GOOGLE.

---

## #13 · v28 · Anthropic will now run your AI agent for you

> No server needed. Anthropic will now run your AI agent. It's called Claude Managed Agents. Think of it like hiring someone. The agent is the job description: which Claude model, what instructions, and which tools. The environment is the desk: a safe computer in Anthropic's cloud. A session is one job. And events are the messages back and forth while it works. You can steer it mid-job, stop it, or hand it a quality checklist, and a separate grader checks the work before it's done. You can even cap what one job is allowed to spend. And it's not Claude Code: Claude Code helps you build the agent, and Managed Agents is where it lives and works. The price: normal model tokens, plus eight cents for every hour it's actually running. Idle time is free. Comment the word AGENT, and we'll check if your business needs one, with a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Four pieces | Hiring animation: job description → desk → one job → messages | Managed Agents overview (agent, environment, session, events) |
| Steer / checklist / cap | Three chips: interrupt · outcome rubric + grader · spend cap | Docs: outcomes (rubric, grader), session budgets |
| Not Claude Code | Two boxes: "build" (Claude Code) → "run" (Managed Agents) | — (how we use them) |
| Price | "$0.08 per running hour + tokens · idle = free" | Claude pricing docs |

**Cover:** "Anthropic will run your AI agent for you" · chip `Claude Managed Agents` · proof "$0.08 per running hour"
**Hand-off:** this reel sets up #16–18. Once those are scripted, the morning session can add "next week: the three agents we built".

---

## #14 · v29 · Anthropic let an AI agent run its sales inbox

> Stop making buyers wait. Anthropic's deals now close five days faster. Here's how. The problem: tens of thousands of enquiries a month, and some buyers waited days for a reply. So they built an agent on Claude Managed Agents. It asks what the team needs, with a few follow-up questions. It answers pricing, security, and data questions. It recommends a plan and a seat count. And every chat ends one of three ways: a purchase, a hand-off to a human, or a quick answer. Anthropic says it now handles thousands of conversations a day. Leads it passes to a person turn into real opportunities more than twice as often. And one engineer built the first version in a few weeks. Your enquiry form has the same problem, just smaller. Comment the word SALES, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof (Anthropic sales-team blog) |
|---|---|---|
| Problem | Inbox counter, "waited days" tag | Tens of thousands of inbound requests a month |
| What it does | Four-step flow | Needs → questions → plan + seats → three endings |
| Results | Three stat cards: thousands/day · >2x · ~5 days faster | Anthropic-reported figures |
| One engineer | "1 engineer · a few weeks" | Same post |

Optional line if there's time: deals that need a person to close are down by about half.
**Cover:** "Anthropic let an AI run its sales inbox" · chip `Managed Agents` · proof "Deals ~5 days faster (Anthropic)"

---

## #15 · v30 · From zero to 50 AI agents in a month

> Zero to fifty AI agents in a month. Still think you're early? That's ABC Legal, a legal services company. Before, its AI helpers lived on individual desktops, one person at a time. After moving to Claude Managed Agents, it had more than fifty agents in production within about a month. Three examples. When a court rejects an e-filing, an agent works out why, and posts the reason in Slack in about a minute. Other agents check court websites. And a compliance agent agrees with the human compliance team about 98 percent of the time. The company reports up to about half the cost on some tasks people used to do. And most of these agents started with a human checking their work. That's the right way to start. Comment the word SCALE, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof (Anthropic ABC Legal story) |
|---|---|---|
| Before / after | Desktop icons → 50+ agent grid | "50+ agents… within about a month" |
| Three examples | Slack message mock, court site, 98% gauge | Story examples |
| Cost | "Up to ~50% lower cost (company-reported)" | Story |
| Human in the loop | Person-checkmark icon | Story |

**Cover:** "From zero to 50 AI agents in a month" · chip `ABC Legal × Managed Agents` · proof "98% agreement with compliance"

---

## #19 · v34 · Do you need an AI agent, or just an automation?

> Don't buy an AI agent for a job Zapier can do. Here's the rule we use in every audit. If the steps are the same every time, you need an automation, like Zapier, Make, or n8n. A form comes in, a row goes into a sheet, a message goes out. If the job needs judgment, with steps that change every time, that's an agent. Reading a messy enquiry, researching the business, deciding if it's a good fit, and drafting the reply. And a lot of work sits in the middle: an automation that calls AI for one step, like pulling the totals out of an invoice. The cost is different too. An automation is priced per task. A Claude managed agent costs eight cents per running hour, plus the AI tokens. Pick the simplest thing that does the job. Comment the word AUTOMATE, and we'll tell you which one your business needs, with a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Automation side | Linear flow: form → sheet → message | — (our rule) |
| Agent side | Branching flow: read → research → decide → draft | Matches our own Lead Scout, shown in #16 |
| Middle | Flow with one AI box | — |
| Cost | "Per task" vs "$0.08/running hour + tokens" | Claude pricing docs |

**Cover:** "Agent or automation? The rule we use" · chip `Ravion Lab audit rule` · proof "Same steps → automation. Judgment → agent."

---

## #20 · v35 · Google rebuilt its AI cloud around agents

> Not just a new name: Google rebuilt your Vertex AI for agents. It's now called Gemini Enterprise Agent Platform. Google launched it in April, and calls it the evolution of Vertex AI. Every Vertex AI service now lives inside it. There are two ways to build. Agent Studio is visual and low-code, so a non-developer can put an agent together. ADK, the Agent Development Kit, is code-first, for developers. You get more than 200 models in Model Garden, including Anthropic's Claude and Google's own open Gemma 4. And when an agent is ready, employees reach it inside the Gemini Enterprise app. Over the next parts, we'll build an agent with ADK, give it memory, put it online, and look at real companies using it. Follow Ravion Lab for part two: build an agent in five commands.

| Line | On screen | Proof |
|---|---|---|
| Launch | Google Cloud blog header, 23 Apr 2026 | "Introducing Gemini Enterprise Agent Platform" |
| Two ways | Split screen: Studio vs code | Same post |
| 200+ models | Model Garden tiles, Claude + Gemma 4 | Same post |
| Gemini Enterprise app | App mock | Same post |

⚠️ Google publishes no platform price, so the voice gives none.
**Cover:** "Google's new home for AI agents" · chip `Gemini Enterprise Agent Platform` · proof "200+ models, incl. Claude"

---

## #21 · v36 · Build an AI agent in five commands (our recording, Windows laptop)

> Five commands. No coding degree. Your own AI agent. This is Google's ADK, the Agent Development Kit. One: pip install google-adk. Two: adk create my_agent. That makes the project folder for you. Three: open agent dot py, and give it a tool. A tool is just a normal Python function, like one that checks stock in a spreadsheet. Four: get an API key from Google AI Studio, and put it in the dot env file. Five: adk web. Open localhost eight thousand, chat with your agent in the browser, and watch every step it takes. ADK is free and open source, under Apache 2.0, and it comes in Python, TypeScript, Go, Java, and Kotlin. One honest note: Google says this web screen is for testing, not for production. Comment the word ADK, and Ravion Lab will DM you the commands.

```powershell
pip install google-adk
adk create my_agent
# add a tool function in my_agent\agent.py
# put GOOGLE_API_KEY=... in my_agent\.env   (never show the key on screen)
adk web
```
| Line | On screen | Proof |
|---|---|---|
| Commands | Our terminal recording | adk.dev Python quickstart |
| Licence + languages | Five language logos, Apache badge | adk.dev |
| Not for production | Warning card | ADK docs note on ADK Web |

**Recording rule:** blur or crop the `.env` line. The key never appears in the video.
**Cover:** "Build an AI agent in 5 commands" · chip `Google ADK` · proof "Free · open source · Apache 2.0"

---

## #22 · v37 · Every AI agent is four parts (ADK)

> Only four parts make every AI agent you'll ever use. Here's how Google's ADK builds each one. Part one, the model. Gemini by default, but ADK also runs Claude, GPT, and Gemma, plus more than a hundred other models through a tool called LiteLLM. Even local models, through Ollama or vLLM. Part two, tools. Any Python function becomes a tool. ADK also connects to MCP servers, and to any API with an OpenAPI spec. And you can make a tool wait for a human to confirm. Part three, the workflow. ADK 2.0 adds graph workflows that mix AI steps with plain code, plus ready-made sequential, parallel, and loop patterns. One agent can also hand work to others. Part four, memory: sessions, state, and long-term memory. Model, tools, workflow, memory. Learn those four, and you can read any agent. Follow Ravion Lab: next, agents that remember you.

| Line | On screen | Proof (adk.dev) |
|---|---|---|
| Model | Model logos + "100+ via LiteLLM" | Models page |
| Tools | Function → MCP → OpenAPI → "confirm" badge | Tools pages (FunctionTool with confirmation) |
| Workflow | Graph with code nodes and agent nodes | ADK 2.0 workflows |
| Memory | Session / state / memory stack | Sessions & memory docs |

**Cover:** "Every AI agent is 4 parts" · chip `Google ADK` · proof "Model · tools · workflow · memory"

---

## #23 · v38 · Agents that remember you

> Don't repeat yourself to AI. Google's agents remember you. Most AI chats forget you the moment you close them. Two pieces make it work. First, Agent Runtime. It runs long-lived agents that keep their state for days, so a job can pause and pick up again. Second, Memory Bank. That's long-term memory across conversations: what you like, what you asked last time, what was decided. A real example: Gurunavi, the Japanese restaurant platform, built its UMAME! restaurant app on it, and Gurunavi says customer satisfaction went up by 30 percent or more. Now think small business. A booking assistant that remembers a regular's usual order. A support agent that knows the last three complaints before you say a word. Comment the word MEMORY, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Agent Runtime | Timeline: day 1 → day 3, same agent | Agent Platform docs (Agent Runtime) |
| Memory Bank | Memory cards stacking up | Agent Platform docs (Memory Bank) |
| Gurunavi | "30%+ satisfaction (company-reported)" | Google Cloud launch post |
| Small business | Two mock chats, tagged "Our example" | — |

⚠️ Check how "UMAME!" is said (likely oo-MAH-meh) before voicing.
**Cover:** "AI agents that remember you" · chip `Memory Bank` · proof "Gurunavi: 30%+ satisfaction"

---

## #24 · v39 · Where your AI agent lives, and how to control 100 of them

> Your AI agent shouldn't live on your laptop. Google has three homes. Build it with ADK, and pick one. Agent Runtime: Google's fully managed service, which scales on its own. Cloud Run: your agent packed into a container. Or GKE, Google's Kubernetes, when you need full control or want to run open models yourself. ADK agents can also run anywhere a container runs, even offline. Now, what if you have a hundred agents? Google adds three controls. Agent Identity: every agent gets its own ID, so it only gets the access it needs. Agent Registry: one list of every agent, with its version and its tools. And Agent Gateway, which checks every tool call and every agent-to-agent call as it happens. The agents talk to each other over open standards, A2A and MCP. Follow Ravion Lab: next, the real companies doing this.

| Line | On screen | Proof |
|---|---|---|
| Three homes | Three house icons | adk.dev deploy page |
| Anywhere | Container icon + "offline" tag | adk.dev deploy page |
| Identity / Registry / Gateway | Three-layer control diagram | Agent Platform docs ("runtime enforcement point") |
| A2A + MCP | Two protocol badges | Google launch post |

⚠️ No Agent Runtime price on the pages we read, so the voice gives none.
**Cover:** "Where your AI agent lives" · chip `ADK + Agent Platform` · proof "Runtime · Cloud Run · GKE"

---

## #25 · v40 · Four big companies, four real AI agents

> Your expenses could take half the time. Payhawk's already do. Four big companies, four real AI agents on Google Cloud. Payhawk, the expense company, built an agent that cut the time to submit an expense by more than half. Color Health built a cancer screening assistant. It checks if you're eligible, connects you with clinicians, and books the appointment. Comcast rebuilt its Xfinity Assistant with ADK, Google's open-source agent kit. And L'Oréal connects its agents to company data through MCP, the open standard for plugging AI into tools. Notice the pattern. None of them replaced a whole department. Each agent took one slow, repeated job and made it faster. Expenses. Screening. Support. Data. That's how a small business should start too: one job, measured, then the next. Comment the word GOOGLE, and we'll find the first job for your agent, with a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Payhawk | ">50% faster expense submission" | Google Cloud launch post |
| Color Health | Three-step flow: eligible → clinician → booked | Same |
| Comcast | Xfinity Assistant + ADK badge | Same |
| L'Oréal | MCP connector graphic | Same |
| Pattern | Four boxes: one job each | — |

**Cover:** "4 companies, 4 real AI agents" · chip `Google Cloud` · proof "Payhawk: expenses >50% faster"

---

## Pronunciation
| Written | Say |
|---|---|
| ADK | A D K |
| pip install google-adk | pip install google dash A D K |
| adk create my_agent | A D K create my agent |
| agent dot py | agent dot pie |
| LiteLLM / vLLM | Lite L L M / V L L M |
| MCP / A2A / GKE | M C P / A to A / G K E |
| Ollama | oh-LAH-mah |
| Gemma 4 | Gemma four |
| L'Oréal | lor-ay-AL |
| Payhawk / Gurunavi | Pay-hawk / Guru-navi |
