# Real AI agents running end-to-end flows: a long list (searched 23 Dec 2026)

Dhruvin asked for real examples from X and other platforms, not ideas from my own head. Every entry below comes from a search. For each: the problem, how the flow works, the result and **who claims it**, and the lesson.

**How to read the numbers:** almost every result is self-reported, by the company itself, by the vendor that sold the agent, or by the person posting on X. None is independently audited. "X says" means exactly that.
**Where I searched:** X (search engine, then each post's exact text read through fxtwitter), company engineering blogs, vendor case studies, the ZenML database of production case studies, TechCrunch, and an arXiv study. **Reddit was blocked** for my search tool, and Hacker News returned nothing relevant.
★ = a strong candidate for a Series C reel ("AI agents at real companies").

---

## A. Customer support and calls

**1. Klarna, support assistant** ★ (the honest version)
- Problem: millions of payment, refund and dispute chats.
- How it works: an assistant built on LangGraph (LangChain says) handles payments, refunds and escalations, and hands off to people.
- Result: Klarna said in Feb 2024 that it took 75% of chats (2.3M conversations) in its first month, with CSAT on par with humans. **In 2025 the CEO said a cost-first push had hurt quality**, and Klarna started hiring humans again for complex conversations while keeping the AI.
- Lesson: the best-known "AI replaced 700 agents" story ended up hybrid. Plan for a hand-off to a person from day one.
- Sources: [LangChain on Klarna](https://blog.langchain.com/customers-klarna) · [CBS News](https://www.cbsnews.com/news/klarna-ceo-ai-chatbot-replacing-workers-sebastian-siemiatkowski/) · [Entrepreneur, on the reversal](https://www.entrepreneur.com/business-news/klarna-ceo-reverses-course-by-hiring-more-humans-not-ai/491396)

**2. WeightWatchers × Sierra**
- Problem: member support at scale.
- How it works: the agent was given WeightWatchers' knowledge base, policies and brand guidelines, guardrails set by the team, and **access to the key systems so it can act, not just answer**. Sierra prices by outcome (paid per resolved conversation) and uses forward-deployed engineers to tune each customer's agent.
- Result: ~70% of cases resolved, CSAT 4.6 (Sierra says).
- Lesson: "act, not just answer" plus an engineer at the customer's side is the same shape as our FDE offer.
- Sources: [Sierra customer page](https://sierra.ai/customers/weightwatchers) · [Contrary Research on Sierra](https://research.contrary.com/company/sierra)

**3. DoorDash, voice support for Dashers**
- Problem: drivers calling mid-delivery need answers in seconds.
- How it works: a voice agent on Amazon Bedrock with Claude 3 Haiku answers from a knowledge base in **2.5 s or less**. It was built in 2 months.
- Result: hundreds of thousands of calls a day, and thousands fewer escalations to live agents each day (AWS says).
- Lesson: a small, fast model is the right choice when speed matters more than deep reasoning.
- Sources: [AWS case study](https://aws.amazon.com/solutions/case-studies/doordash-bedrock-case-study) · [AWS Contact Center blog](https://aws.amazon.com/blogs/contact-center/cx-gen-ai-delivering-results-now)

**4. Cars24 (India), voice and chat agents across the funnel**
- Problem: buyers and sellers drop off between enquiry, inspection, financing and follow-up.
- How it works: voice and chat agents on OpenAI's APIs cover buying, selling, financing, follow-up and support, and they call lost seller leads back.
- Result: OpenAI says support resolution rose 50%, turnaround on key workflows fell 80%, and 12% of previously lost seller leads were recovered.
- Lesson: "re-engage the leads you already lost" is a revenue story, not a cost story. It's easier to sell.
- Source: [OpenAI customer story](https://openai.com/index/cars24)

---

## B. Small-business front desk: the most-copied agent on X

**5. Dental after-hours voice receptionist (n8n + ElevenLabs)** ★
- Problem: post says the practice lost $6,000+ a month to missed after-hours calls (20–25 patients).
- How it works: answer the call → collect patient details and insurance → check the calendar live → book → log to a Google Sheet.
- Result: **none measured.** The "$24,000 a year" in the headline is what *another* entrepreneur sold a similar system for. The poster gives the template away as a lead magnet. The post itself has 354K views.
- Lesson: shows what the market wants, not proof that it works. If we build one, we measure it.
- Source: [@recap_david on X, 26 Sep 2025](https://x.com/recap_david/status/1971642101302780371)

**6. Home-services missed-call agent**
- How it works: answers in under a second, books into the calendar, texts the owner when a call sounds urgent.
- Result: in one week, 17 calls that would have gone to voicemail, 7 jobs booked, $6,175 captured, and $31.46 in voice cost (poster says; 651 views).
- Source: [@cryppinfluence on X, 18 Jun 2026](https://x.com/cryppinfluence/status/2067609127673540885)

**7. Family practice, "Ani" receptionist by Skrypt Health**
- Result: in one month, 4,714 calls, 355 after-hours calls answered, and ~190 staff hours freed. That's the voice vendor's own customer story.
- Source: [@FishAudio on X, 16 Nov 2026](https://x.com/FishAudio/status/2122383249687384117) · [Fish Audio case](https://fish.audio/customers/?case=skrypt)

**8. Agency "speed-to-lead" offer**
- How it works: Claude watches missed calls, forms, WhatsApp and social DMs, spots which enquiries are turning into real opportunities, and prepares a reply before the customer moves on to the next business on Google. The owner sees booked appointments plus a **weekly recovered-revenue report**.
- Result: the agency owner says it took him to $20K a month, at $1,250–$4,000 per client per month (claimed).
- Lesson: the weekly "money we recovered for you" report is what keeps the retainer. Copy that idea.
- Source: [@kepochnik on X, 10 Jul 2026](https://x.com/kepochnik/status/2075641315052937541)

---

## C. Finance and back office

**9. Ramp Policy Agent** ★
- Problem: finance teams check every expense against the policy by hand.
- How it works: the agent reads your **written** expense policy and checks each card transaction and reimbursement. It auto-approves only inside rules the admin sets (a dollar limit, a department, low-risk categories). Anything it isn't confident about is marked "Requires review" and goes to a person, and admins can make it recommend-only.
- Result: Ramp says early customers cut manual reviews by ~85% at 99%+ accuracy, and only 10–15% of expenses get escalated.
- Lesson: thresholds plus "unsure goes to a human" is the safe pattern for anything involving money.
- Sources: [Ramp help: Policy Agent](https://support.ramp.com/hc/en-us/articles/44072387128979-Policy-agent) · [Ramp agents announcement](https://ramp.com/blog/ramp-agents-announcement)

**10. Deel × Akai, expense review learned from a screen recording**
- How it works: Deel recorded one person reviewing one expense while explaining it. The agent picked up the rules behind the process, including ones nobody had said out loud.
- Result: 10,000+ expenses a month, and review time fell from 40+ hours to under 1 (X post, **labelled a paid partnership**).
- Source: [@ShishirShelke1 on X, 21 Sep 2026](https://x.com/ShishirShelke1/status/2102129188304220525)

**11. FIEGE (logistics), carrier claims**
- Problem: filing and chasing damage claims with carriers.
- Result: 70–90% of claims processed fully automatically (the vendor's figures, not independently verified).
- Source: [ZenML LLMOps database: FIEGE](https://www.zenml.io/llmops-database/automated-carrier-claims-management-using-ai-agents)

**12. Long Lake: buy service businesses, then run them with agents** ★
- How it works: Long Lake acquires traditional businesses (HOA and property management, architecture, HR services) and builds specialised agents for their workflows, from invoice processing to architectural design. Autonomy is staged: co-pilot first, co-worker later, and each step has to be earned.
- Result: OpenAI says Long Lake's engineers take an agent from idea to production in under a day. Long Lake says it has acquired 35 businesses (company claim).
- Lesson: "when the AI fails, it's our problem, not the customer's." That's the strongest outside case for our FDE approach.
- Sources: [OpenAI customer story](https://openai.com/business/customer-stories/long-lake-agents-api/) · [AI Engineer World's Fair talk](https://www.ai.engineer/talks/B0fjR3yaZFU-do-you-diffuse-ai-into-real-world) · [talk summary](https://www.sean-weldon.com/blog/2026-08-30-how-do-you-diffuse-ai-into-the-real-world-varun-shenoy-long-lake)

---

## D. Sales and recruiting

**13. Anthropic's inbound sales agent.** Already planned in Series 3.2 (`NEWS_SERIES_PLOTS.md`).

**14. LinkedIn Hiring Assistant**
- How it works: each recruiter gets their own instance with its own identity and mailbox, coordinated by a supervisor agent. It runs dozens of searches, scores candidates against the role, drafts personalised outreach and pre-screens the people who reply.
- Result: recruiters review 83% fewer profiles and find interview-ready applicants 33% faster (LinkedIn says).
- Sources: [LinkedIn news](https://news.linkedin.com/2025/hiring-assistant-globally-available) · [ByteByteGo on the architecture](https://blog.bytebytego.com/p/how-linkedin-built-an-ai-powered)

**15. 11x, the AI sales rep (cautionary)** ★ for an honesty reel
- What happened: TechCrunch found 11x showing logos of companies that said they weren't customers. Former employees told TechCrunch churn was 70–80%; 11x said retention was 79%, and the CEO disputed the reporting.
- Lesson: fully autonomous outbound sales agents are the most oversold category. Keep a person on anything sent under the client's name.
- Source: [TechCrunch, 24 Mar 2025](https://techcrunch.com/2025/03/24/a16z-and-benchmark-backed-11x-has-been-claiming-customers-it-doesnt-have)

---

## E. Engineering and big migrations

**16. Airbnb, test migration**
- How it works: a step-by-step LLM pipeline. Each file goes through fixed stages, each stage is validated before the next one starts, and failures retry with the error message fed back.
- Result: ~3,500 test files migrated in 6 weeks, against an estimated ~1.5 years by hand (Airbnb says).
- Lesson: checks between steps matter more than the model.
- Sources: [Airbnb Tech](https://airbnb.tech/?p=366) · [InfoQ](https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/)

**17. Amazon Q code transformation**
- Result: upgrading an app to Java 17 went from ~50 developer-days to a few hours. Amazon estimates 4,500 developer-years saved and $260M a year in savings (Amazon says; Andy Jassy's Aug 2024 post; outlets disagree on whether he posted it on X or LinkedIn).
- Sources: [AWS DevOps blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone) · [Simon Willison quoting Jassy](https://www.simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo)

**18. Nubank × Devin**
- Result: a 6-million-line migration (~100,000 data classes, planned at 18 months for 1,000+ engineers) ran 8–12x more efficiently, at 20x lower cost (Cognition says).
- Source: [Devin customers](https://devin.ai/customers)

**19. Uber.** A LangGraph network of agents writes unit tests during large code migrations (LangChain says). Source: [LangChain: is LangGraph used in production?](https://blog.langchain.com/is-langgraph-used-in-production)

---

## F. Security

**20. Elastic.** LangGraph orchestrates a network of agents for real-time threat detection (LangChain says). Source: [LangChain built-with page](https://langchain.com/built-with-langgraph)

---

## G. Honest experiments

**21. Anthropic Project Vend: Claude runs a small office shop** ★
- How it works: an agent (Claudius) set prices, ordered stock and talked to customers over Slack.
- Result: phase 1 lost money, falling from ~$1,000 to just under $800 in about a month. Phase 2 used newer models plus a "CEO" agent, and Anthropic says losing weeks were largely eliminated. A later deployment at the Wall Street Journal, against deliberately tricky users, lost heavily (press reports).
- Lesson: agents are much better than a year ago, but users who try to game them can still break them.
- Sources: [Anthropic, phase 1](https://www.anthropic.com/research/project-vend-1) · [Anthropic, phase 2](https://www.anthropic.com/research/project-vend-2)

---

## H. How serious teams run agents (a practitioner thread on X)

**22. "From an employee's laptop to enterprise production, in 15 steps"** (23K views, 14 Dec 2026). Five of the steps:
- Run every task in a throwaway sandbox.
- Keep credentials outside the sandbox.
- Allow outbound traffic only to the exact endpoints the agent needs.
- Send every model call through one gateway.
- **Keep anything a script can check in plain code, not in the model's judgment.**

Source: [@mardehaym on X](https://x.com/mardehaym/status/2132389630641414201)

**The data behind it all:** a study of 306 practitioners found that 68% of production agents run **10 steps or fewer before a person steps in**, 70% use off-the-shelf models with prompts, and 74% rely mainly on human evaluation. [arXiv 2512.04123](https://arxiv.org/abs/2512.04123v1)

---

## What the working ones have in common
1. **One narrow job with a number attached:** calls answered, expenses approved, files migrated.
2. **Real policies plus real system access.** Sierra and Ramp feed the agent the company's own written rules and let it act.
3. **Money and anything irreversible sit behind thresholds**, and "not sure" goes to a person (Ramp, Klarna's hand-offs).
4. **Plain-code checks around the model** (Airbnb's stage checks, the practitioner thread's step 7).
5. **Results reported in the owner's units:** hours, booked jobs, recovered revenue (the X front-desk posts, the weekly report in #8).
6. **How the failures happened:** cutting cost first (Klarna), users gaming the agent (the WSJ Vend test), overclaiming (11x).

## What this means for Ravion (my read)
- **The front-desk / speed-to-lead agent (#5–8) is the most proven small-business offer on X**, and it fits the audit perfectly ("how many enquiries did you miss last month?").
- **The back-office pattern (#9–11)** is policy doc + thresholds + review queue. It suits invoice, expense and claims work for SMB clients, and builds on the invoice parser we're keeping.
- **Long Lake (#12) and Sierra (#2)** are the best outside proof that "an engineer sits with you and owns the result" is how agents actually reach production.
