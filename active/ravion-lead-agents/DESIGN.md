# Ravion Lab client pipeline on Claude Managed Agents: design

**Goal:** every enquiry gets researched, answered and onboarded fast, and nothing reaches a lead without Dhruvin reading it first. It's also the build behind reels 16–18 in `active/ravion-15/batch2/BATCH2_PLAN_v2.md`.

## The structure: three agents, one job each, a person between them

```
 Instagram comment / DM · website form · email · WhatsApp
                │  (today: pasted into a lead JSON; later: Meta API / form webhook)
                ▼
 ┌────────────────────────────┐   custom tool fetch_website (runs on OUR machine, public URLs only)
 │ 1. Lead Scout               │──▶ reads their site
 │    qualify + pre-audit brief│──▶ save_lead_record → crm/<lead>/lead.json
 └────────────────────────────┘    outputs → crm/<lead>/intake/brief.md
                │ automatic
                ▼
 ┌────────────────────────────┐
 │ 2. Outreach Writer          │──▶ save_outreach_drafts → crm/<lead>/outreach.json  (status: awaiting approval)
 │    reply + 2 follow-ups     │    crm/<lead>/outreach_review.md
 └────────────────────────────┘
                │ HUMAN GATE: Dhruvin edits, sends, and the lead books the free audit
                ▼
 ┌────────────────────────────┐
 │ 3. Onboarding Manager       │──▶ 01_welcome · 02_intake_questionnaire · 03_access_checklist
 │    onboarding pack          │    04_audit_plan · 05_kickoff_agenda → crm/<lead>/onboard/
 └────────────────────────────┘──▶ save_onboarding_summary → crm/<lead>/onboarding.json
```

## Why it's built this way

| Decision | Why |
|---|---|
| **Managed Agents**, not our own loop | Anthropic runs the agent loop and a sandbox per session, and keeps versioned agent configs. We write about 400 lines of Python instead of hosting a harness. |
| **Three agents, not one big one** | Each has one job, one short prompt and one rubric. It's easier to test, cheaper to fix, and the human gate sits naturally between stage 2 and stage 3. |
| **No send tool, anywhere** | The worst a bad run can do is write a bad draft. Sending stays manual until we trust the drafts (Ramp-style: autonomy only within limits). |
| **Web reading through a custom tool** | The sandbox has deny-by-default networking and no web tools. Our code fetches public pages only (private and metadata IPs are blocked, including after redirects), and labels the text as untrusted. |
| **Outcomes (task + rubric)** | A grader checks each stage against concrete criteria (sections, word limits, no invented claims), and the agent revises up to 2 rounds. |
| **Hard budget per session** | `$1.00` list-price cap by default (`--budget-cents`). A runaway session pauses instead of spending. |
| **Untrusted-input rule** | Enquiries and websites are wrapped as untrusted, and the prompts say to ignore instructions inside them. `leads/samples/injection_test.json` tests this. |
| **Local CRM folder** | `crm/` is gitignored, because it holds personal data. Supabase comes later. |

## Cost (estimate until the first real runs; then runs.json has the real figures)
- Managed Agents: **$0.08 per running hour** plus tokens (Anthropic pricing docs).
- Model: Claude Opus 5.6, $4 / $20 per million tokens. Switching `MODEL` in `config.py` to Sonnet 5.6 ($2 / $10) roughly halves token cost.
- Rough guess per lead on Opus 5.6, all three stages with grading: **about $0.50–1.00**. Running time is a few cents at most. The reel will only show the measured numbers from `runs.json`.

## What's next (not built)
1. Intake from the real channels: Instagram DMs and comments via the Meta API, and a website form webhook.
2. Scheduled deployment: a daily 9 am digest of new leads.
3. Supabase instead of the `crm/` folder.
4. After 30 approved drafts with few edits, consider a `send` tool with `always_ask` (a person still taps approve).
