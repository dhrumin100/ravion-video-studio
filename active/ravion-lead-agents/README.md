# Ravion Lab client pipeline (Claude Managed Agents)

There are three agents: **Lead Scout → Outreach Writer → Onboarding Manager**. They research, draft and prepare. They **never send** anything: Dhruvin approves and sends. The structure and the reasons behind it are in `DESIGN.md`.

## One-time setup
```powershell
cd D:\Skye-Complete-Handoff\active\ravion-lead-agents
python -m venv .venv
.venv\Scripts\python -m pip install "anthropic>=2.19"
```

Sign in, using one of these:
- `ant auth login`: a browser sign-in to the Claude Console, with no key to manage. The ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart (Windows zips at https://github.com/anthropics/anthropic-cli/releases).
- Or copy `.env.example` to `.env` and paste an API key from the Console. `.env` is gitignored.

Usage is billed to the Claude Console organization, not to a claude.ai plan. The model is Claude Opus 5.6, which needs 30-day data retention on that organization. To use Sonnet 5.6 instead, change `MODEL` in `config.py`.

Then create the environment and the agents once. This writes `agents.lock.json`; re-run it after editing a prompt to update the agents in place.
```powershell
.venv\Scripts\python setup_agents.py
```

## Daily use
```powershell
.venv\Scripts\python pipeline.py run leads\samples\cafe_ahmedabad.json
```
This runs the intake and outreach stages. Read `crm\<lead_id>\outreach_review.md`, edit it and send it yourself. When the lead books the audit:
```powershell
.venv\Scripts\python pipeline.py onboard <lead_id> --notes call_notes.txt
```

Each stage has a hard budget of $1.00 per session (`--budget-cents 100`). The real cost and runtime of every stage are saved to `crm\<lead_id>\runs.json`.

## Tests (free, no key)
```powershell
.venv\Scripts\python tests\test_offline.py
```
There are 30 checks: tool schemas, blocked private URLs, CRM validation, and a simulated session event loop.

The sample leads are fictional. `leads\samples\injection_test.json` checks that the Lead Scout ignores instructions hidden inside an enquiry.
