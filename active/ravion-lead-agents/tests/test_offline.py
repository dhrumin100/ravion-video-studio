"""Offline checks: no API key, no cost. Run: .venv\\Scripts\\python tests\\test_offline.py"""
from __future__ import annotations

import asyncio
import json
import pathlib
import sys
import tempfile
from types import SimpleNamespace as NS

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import config  # noqa: E402
import host_tools  # noqa: E402
import pipeline  # noqa: E402

passed = 0


def check(label: str, condition: bool) -> None:
    global passed
    if not condition:
        raise AssertionError(label)
    passed += 1
    print(f"  ok  {label}")


def raises(fn, *args) -> bool:
    try:
        fn(*args)
    except Exception:
        return True
    return False


print("1. Tool schemas")
for key, spec in config.AGENTS.items():
    for tool in spec["custom_tools"]:
        schema = tool["input_schema"]
        check(f"{key}/{tool['name']}: required fields exist", set(schema["required"]) <= set(schema["properties"]))
        check(f"{key}/{tool['name']}: no extra fields allowed", schema["additionalProperties"] is False)
    check(f"{key}: prompt + rubric files exist",
          (config.ROOT / "agents" / f"{key}.md").exists() and (config.ROOT / "rubrics" / f"{key}.md").exists())
    toolset = config.agent_tools(key)[0]
    check(f"{key}: web tools off in sandbox", all(not c["enabled"] for c in toolset["configs"]))

print("2. fetch_website safety")
for bad in ["http://localhost/", "http://127.0.0.1/", "http://169.254.169.254/latest/meta-data", "file:///etc/passwd", "ftp://example.com"]:
    check(f"blocks {bad}", raises(host_tools.fetch_website, bad))
try:
    page = host_tools.fetch_website("https://example.com")
    check("fetches a public page (example.com)", "Example Domain" in page.get("title", "") + page.get("text", ""))
except OSError as error:  # offline machine
    print(f"  skip public fetch ({error})")

print("3. CRM writers")
with tempfile.TemporaryDirectory() as tmp:
    tools = host_tools.HostTools(pathlib.Path(tmp) / "lead")
    record = {"business_name": "X", "channel": "email", "fit_score": 50, "priority": "warm",
              "score_breakdown": {"business_fit": 10, "repetitive_process": 10, "ability_to_pay": 10, "intent": 10, "reachability": 10},
              "top_opportunities": [{"process": "p", "why_ai_helps": "w", "effort": "S"}],
              "questions_for_call": ["q"], "next_step": "n", "summary": "s"}
    check("lead record saves when the score adds up", "Saved" in tools.call("save_lead_record", record))
    check("lead record rejected when the score doesn't add up", raises(tools.call, "save_lead_record", {**record, "fit_score": 99}))
    msgs = [{"label": l, "subject": "", "body": "b"} for l in ["first_reply", "follow_up_day_2", "follow_up_day_5", "polite_close"]]
    check("outreach saves with all four drafts",
          "Saved" in tools.call("save_outreach_drafts", {"channel": "instagram_dm", "personal_detail_used": "d", "messages": msgs}))
    check("outreach marked awaiting approval",
          json.loads((tools.lead_dir / "outreach.json").read_text())["status"].startswith("awaiting_approval"))
    check("outreach rejected with a missing draft",
          raises(tools.call, "save_outreach_drafts", {"channel": "x", "personal_detail_used": "d", "messages": msgs[:2]}))
    check("unknown tool rejected", raises(tools.call, "send_email", {}))

print("4. Task text")
with tempfile.TemporaryDirectory() as tmp:
    pipeline.CRM = pathlib.Path(tmp)
    lead_id = pipeline.new_lead(config.ROOT / "leads" / "samples" / "cafe_ahmedabad.json")
    text = pipeline.task_description("intake", pipeline.CRM / lead_id)
    check("intake task wraps the enquiry as untrusted", '<enquiry untrusted="true">' in text and "Chai & Crumb" in text)

print("5. Event loop (simulated session)")


class FakeEvents:
    def __init__(self) -> None:
        self.sent: list[dict] = []

    async def send(self, session_id, events):
        self.sent.extend(events)


async def simulate() -> list[dict]:
    with tempfile.TemporaryDirectory() as tmp:
        fake = NS(beta=NS(sessions=NS(events=FakeEvents())))
        runner = pipeline.SessionRunner(fake, "sesn_test", host_tools.HostTools(pathlib.Path(tmp)), interactive=False)
        msgs = [{"label": l, "subject": "", "body": "hi"} for l in ["first_reply", "follow_up_day_2", "follow_up_day_5", "polite_close"]]
        events = [
            NS(id="e1", type="agent.custom_tool_use", processed_at="t", name="save_outreach_drafts", evaluated_permission="allow",
               input={"channel": "instagram_dm", "personal_detail_used": "2 cafes", "messages": msgs}, session_thread_id=None),
            NS(id="e2", type="agent.tool_use", processed_at="t", name="bash", evaluated_permission="ask",
               input={"command": "rm -rf /"}, session_thread_id=None),
        ]
        async with asyncio.TaskGroup() as group:
            for event in events:
                runner.track(event)
                runner.update_tasks(group)
        runner.track(NS(id="e3", type="session.status_idle", processed_at="t", stop_reason=NS(type="end_turn")))
        check("idle at end_turn ends the loop", runner.done)
        return fake.beta.sessions.events.sent


sent = asyncio.run(simulate())
result = next(e for e in sent if e["type"] == "user.custom_tool_result")
check("allowed custom tool ran and its result was sent", result["custom_tool_use_id"] == "e1" and not result["is_error"])
confirm = next(e for e in sent if e["type"] == "user.tool_confirmation")
check("unattended run denies a paused sandbox call", confirm["tool_use_id"] == "e2" and confirm["result"] == "deny")

print(f"\nAll {passed} checks passed.")
