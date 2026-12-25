# Batch 2 scripts, part C: AWS + the decision reel (#26–32), v1, 24 Dec 2026

**v1.1, 24 Dec:** every hook was rewritten and scored against the batch 1 script audit, and Ravion Lab is now said in every script. The basis and the before/after scores are in `SCRIPT_AUDIT_B2.md`.

Same rules as parts A and B: the file number is the reel number + 15, scripts run about 130–155 words, and ⚠️ = check before voicing.
**Sources:**
- AgentCore overview, pricing, product page and CLI quickstart (read 24 Dec);
- strandsagents.com;
- AWS's Managed Agents for OpenAI page;
- the Ergo items in `NEWS_SERIES_PLOTS.md`, which are still secondary ⚠️.

**Comment keywords:** AWS, PRICE, MODEL, HOST, OWN, AUDIT.

---

## #26 · v41 · Amazon's AI agent toolbox: you only need four parts

> 13 parts in Amazon's AI agent kit. You need only four. It's called Amazon Bedrock AgentCore. Part one, Runtime. It runs your agent, and every session gets its own sealed-off micro computer. Part two, Memory. Short-term memory for the conversation, and long-term memory across sessions. Part three, Gateway. It turns the APIs and Lambda functions you already have into tools an agent can use, through MCP. Part four, Identity. It signs your agent into other apps safely, with Okta, Microsoft Entra, Amazon Cognito, and others. The other nine cover browsing, running code, monitoring, testing, rules, and even payments. It works with any framework, and any model: Claude, Gemini, OpenAI, Llama, Mistral, Amazon Nova. And Druva says its agent solves 68 percent of support issues without a human. Follow Ravion Lab: next, we deploy one.

| Line | On screen | Proof |
|---|---|---|
| 13 → 4 | 13 tiles, 4 light up | AgentCore overview (service list) |
| Runtime | microVM box per session | Overview: session isolation in microVMs |
| Gateway / Identity | API → MCP tool; identity-provider logos | Overview |
| The other nine | Small tiles: Browser, Code Interpreter, Observability, Evaluations, Optimization, Policy, Registry, Payments, Harness | Overview |
| Druva | "68% of support issues, no human" | AgentCore product page |

**Cover:** "Amazon's AI agent toolbox: you need 4 parts" · chip `Bedrock AgentCore` · proof "Druva: 68% solved without a human"

---

## #27 · v42 · Put an AI agent on AWS in five commands (needs an AWS account)

> Five commands put your AI agent on Amazon's cloud. No servers. This uses the AgentCore command-line tool. One: agentcore create, with the Strands Python template. That builds a starter agent on Amazon Bedrock. Two: agentcore dev. It runs the agent on your own machine and opens an inspector in your browser, so you can watch every step. Three: agentcore build. Four: agentcore deploy. Now it's live on AWS. Five: agentcore invoke. Send it a prompt, and the answer comes back from the cloud. The agent is written with Strands Agents, AWS's open-source agent kit. It works with Bedrock, Anthropic, OpenAI, Gemini, Ollama, and more, and agents can work as a team: as tools for each other, as a swarm, or as a graph. You need an AWS account with Bedrock access, and it's billed by the second. Comment the word AWS, and Ravion Lab will DM you the commands.

```powershell
agentcore create --name MyProject --template agent-python-strands
agentcore dev --mode browser
agentcore build
agentcore deploy
agentcore invoke --runtime agent --payload '{"prompt":"Hello, what can you do?"}'
```
| Line | On screen | Proof |
|---|---|---|
| Commands | Our terminal recording | AgentCore CLI quickstart |
| Strands | Strands logo, Apache badge, Python/TypeScript/Rust | strandsagents.com |
| Team patterns | Agents-as-tools / swarm / graph icons | Strands docs |
| Billing | "Billed per second" | AgentCore pricing |

⚠️ **The deploy step uses a paid AWS account.** One test costs very little, but ask before we run it. The CLI's own install command wasn't on the pages we read, so take it from AWS's quickstart when we record. The plan title said "four commands"; it's five.
**Cover:** "Put an AI agent on AWS in 5 commands" · chip `AgentCore + Strands` · proof "From AWS's own quickstart"

---

## #28 · v43 · What an AI agent costs to run on AWS

> Under seven grand a million chats, before tokens. Your AWS agent. Here are AWS's numbers. AgentCore Runtime charges about thirteen cents per CPU hour, and under two cents per gigabyte hour of memory, billed by the second. And here's the clever part: while your agent waits for the AI model to answer, the CPU isn't billed. AWS's own example, a customer support agent, works out to about two thirds of a cent per conversation. A million conversations a month comes to about six thousand seven hundred dollars. That's compute only, and the AI model's tokens are extra. The add-ons are small. Long-term memory is seventy-five cents per thousand stored records a month. Tool calls through Gateway are half a cent per thousand. For comparison, Claude Managed Agents charges eight cents per running hour, plus tokens. Want your agent priced before you build it? Comment the word PRICE, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof (AgentCore pricing page) |
|---|---|---|
| Runtime rates | Price card: $0.1276 vCPU-hr · $0.0169 GB-hr (arm) | Runtime pricing |
| CPU not billed while waiting | Graph: CPU drops to zero during the model call | "CPU scales to zero during I/O wait" |
| Worked example | $0.006703 per session → $6,703 per 1M | AWS worked example |
| Add-ons | Memory $0.75 / 1k records-month · Gateway $0.005 / 1k calls | Pricing tables |
| Claude comparison | "$0.08 per running hour + tokens" | Claude pricing docs |

**Cover:** "What an AI agent costs on AWS" · chip `AgentCore pricing` · proof "≈ $0.0067 per conversation (AWS)"

---

## #29 · v44 · Which AI model should run your agent?

> Two AI models, not one, should run your agent. Here's why. There are two kinds. Frontier models, like Claude, Gemini, and GPT, used through an API. The best judgment, and you pay per token. And open-weight models, like Llama, Mistral, Gemma, and Amazon's new Ergo. You can download these and run them in your own cloud account, so your data stays with you. On Amazon Bedrock, you can use both kinds from one place. Here's the rule we use in our audits. Use the strongest model for the steps that need judgment: deciding, writing to a customer, handling an exception. Use a small or open model for the bulk steps: reading, sorting, pulling fields out of documents. One business, two models, and a smaller bill. Not sure which mix fits your business? Comment the word MODEL, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Two kinds | Two columns: frontier vs open-weight | — |
| Ergo | "Released 1 Dec on Bedrock; weights on Hugging Face" | ⚠️ TechRepublic / AWS Builder post. Confirm on AWS's own page |
| Bedrock | Model logos in one panel | AgentCore overview names Claude, Nova, Llama, Mistral |
| Our rule | Judgment steps → big model; bulk steps → small model | — (audit rule) |

**Cover:** "Which AI model should run your agent?" · chip `Frontier vs open models` · proof "Judgment → big · bulk → small"

---

## #30 · v45 · Three ways to host an open model, and when each wins

> Three ways to host an open AI model. Pick wrong, you overpay. On Amazon's cloud, the cheapest one depends on how busy you are. Way one: Bedrock. You pay per token, and nothing when it's quiet. Way two: a SageMaker endpoint. You rent a machine by the hour, and the model sits on it. Way three: your own GPU server. The most control, and the most work. Now the break-even. If your usage is low, or comes in bursts, pay per token wins, because you never pay for a machine sitting idle. If your usage is high and steady, all day, every day, a rented machine starts to win, because you're paying for hours, not words. The only way to know where you sit is to count your real volume first. That's the first thing we measure in an audit. Comment the word HOST, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Three ways | Three lanes: Bedrock · SageMaker · own GPU | AWS Builder post (3 ways to run Ergo) ⚠️ |
| Break-even | Animated curve: per-token line vs flat hourly line crossing | — (concept, no numbers) |

The voice gives no prices on purpose: the Ergo $1 / $3 per million tokens figure and the "5–10x cheaper" claim are still unverified. If AWS confirms them, add them as an on-screen note only.
**Cover:** "3 ways to host an open AI model" · chip `Bedrock · SageMaker · GPU` · proof "Low use → per token. Steady use → per hour."

---

## #31 · v46 · The honest catch with hosting your own AI

> Nobody tells you the four hidden costs of hosting your own AI. One: size. The big open models are huge. Amazon's Ergo is reported at around 626 gigabytes for its smallest download. You need serious GPUs just to load it. Two: the work. When you host it, safety filters, updates, security patches, and uptime are all your job. If it goes down at two in the morning, that's your problem. Three: licences. Open doesn't always mean anything goes. Some licences add conditions, for example if you offer the model as a service to others. Read it before you build. Four: legal cover. AWS offers IP protection for Ergo when you use it on Bedrock. Host it yourself, and that cover doesn't come with it. Self-hosting can be the right call. Just count the whole cost first. Comment the word OWN, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| 626 GB | Hard-drive prop "≈626 GB (reported)" | ⚠️ secondary (TechRepublic) |
| Your job | Checklist: safety, updates, patches, uptime | — |
| Licence | Licence page prop | ⚠️ Ergo licence clause, secondary report. Read the licence itself |
| Indemnity | Shield on Bedrock, no shield on own server | ⚠️ confirm on AWS's page |

**If any ⚠️ fails the check:** replace the Ergo examples with general lines ("the biggest open models run to hundreds of gigabytes"; "check the licence and whether your provider's legal cover still applies"). The reel works without the numbers.
**Cover:** "The honest catch with hosting your own AI" · chip `Self-hosting` · proof "Size · upkeep · licence · legal cover"

---

## #32 · v47 · Four ways to rent an AI worker: which one is yours?

> Four ways to rent an AI worker. Only one fits you. Here's which. If you want the least setup, and you like Claude, use Claude Managed Agents. Anthropic runs the agent and its computer, and you pay eight cents per running hour, plus tokens. If your business already lives on Google Cloud or Google Workspace, use Google's Agent Platform, and build with ADK. If you live on AWS, or you need any model with strict rules on what agents can do, use Amazon Bedrock AgentCore, with Strands. And if you specifically want OpenAI's Codex agent running inside your AWS account, there's Bedrock Managed Agents for OpenAI. It's still in preview, with no public price. The honest answer: the platform matters less than picking the right first job. Not sure where to start? That's exactly what our audit is for. Comment the word AUDIT, and we'll DM you a free Ravion Lab audit.

| Line | On screen | Proof |
|---|---|---|
| Four rows | Decision table (the one in `BATCH2_PLAN_v2.md` #32) | Claude pricing; Google launch post; AgentCore overview (Policy); AWS Managed Agents for OpenAI page ("Preview") |
| Honest answer | "Pick the job first" card | — |

**Cover:** "4 ways to rent an AI worker" · chip `Which one is yours?` · proof "Claude · Google · AWS · OpenAI-on-AWS"
**Order:** post this last in the series. It points back to #13, #20 and #26.

---

## Pronunciation
| Written | Say |
|---|---|
| AgentCore | Agent Core |
| agentcore create / dev / build / deploy / invoke | Agent Core create… (on screen only) |
| Lambda | LAM-dah |
| Okta / Entra / Cognito | OK-tah / EN-trah / COG-nee-toe |
| Druva | DROO-vah |
| SageMaker | Sage Maker |
| Ergo | AIR-go |
| 626 gigabytes | six hundred twenty-six gigabytes |
| $0.0067 | about two thirds of a cent (already spelled out) |
