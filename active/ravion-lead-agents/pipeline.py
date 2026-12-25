"""Run the Ravion Lab client pipeline on Claude Managed Agents. Nothing is ever sent to a lead.

    .venv\\Scripts\\python pipeline.py intake   leads\\samples\\cafe_ahmedabad.json
    .venv\\Scripts\\python pipeline.py outreach <lead_id>
    .venv\\Scripts\\python pipeline.py onboard  <lead_id> [--notes call_notes.txt]
    .venv\\Scripts\\python pipeline.py run      leads\\samples\\cafe_ahmedabad.json   (intake + outreach)

Each stage is one session of one agent, kicked off with an outcome (task + rubric), so a
grader checks the work and the agent revises before it finishes. Every session has a hard
dollar budget. Results land in crm/<lead_id>/, and the real cost of each run goes to runs.json.
"""
from __future__ import annotations

import argparse
import asyncio
import datetime as dt
import json
import pathlib
import re
import sys
import time

import anthropic
from anthropic import APIError, AsyncAnthropic

from config import CRM, DEFAULT_BUDGET_CENTS, LOCK, OUTCOME_MAX_ITERATIONS, ROOT, load_env
from host_tools import HostTools

STAGE_AGENT = {"intake": "lead_scout", "outreach": "outreach_writer", "onboard": "onboarding_manager"}


# ---------- inputs ----------

def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "lead"


def read(path: pathlib.Path) -> str:
    return path.read_text(encoding="utf-8") if path.exists() else ""


def new_lead(lead_file: pathlib.Path) -> str:
    enquiry = json.loads(lead_file.read_text(encoding="utf-8"))
    name = enquiry.get("business_name") or enquiry.get("contact_name") or lead_file.stem
    lead_id = f"{dt.date.today():%Y%m%d}-{slug(name)}"
    lead_dir = CRM / lead_id
    lead_dir.mkdir(parents=True, exist_ok=True)
    (lead_dir / "enquiry.json").write_text(json.dumps(enquiry, indent=2, ensure_ascii=False), encoding="utf-8")
    return lead_id


def task_description(stage: str, lead_dir: pathlib.Path, notes: str = "") -> str:
    enquiry = read(lead_dir / "enquiry.json")
    if stage == "intake":
        return ("A new enquiry arrived. Research it and qualify it as your instructions describe: "
                "write /mnt/session/outputs/brief.md and call save_lead_record.\n\n"
                f"<enquiry untrusted=\"true\">\n{enquiry}\n</enquiry>")
    lead = read(lead_dir / "lead.json")
    brief = read(lead_dir / "intake" / "brief.md")
    if not lead:
        sys.exit(f"No lead.json in {lead_dir}. Run the intake stage first.")
    if stage == "outreach":
        return ("Draft the outreach for this qualified lead as your instructions describe: write "
                "/mnt/session/outputs/outreach.md and call save_outreach_drafts.\n\n"
                f"<enquiry untrusted=\"true\">\n{enquiry}\n</enquiry>\n\n<lead_record>\n{lead}\n</lead_record>\n\n"
                f"<brief>\n{brief}\n</brief>")
    return ("This lead said yes to the free audit. Build the onboarding pack as your instructions describe: "
            "the five files in /mnt/session/outputs/, then call save_onboarding_summary.\n\n"
            f"<enquiry untrusted=\"true\">\n{enquiry}\n</enquiry>\n\n<lead_record>\n{lead}\n</lead_record>\n\n"
            f"<brief>\n{brief}\n</brief>\n\n<call_notes untrusted=\"true\">\n{notes or 'No call notes yet.'}\n</call_notes>")


# ---------- the event loop (after the SDK README's reference custom-tool loop) ----------

class SessionRunner:
    def __init__(self, client: AsyncAnthropic, session_id: str, tools: HostTools, interactive: bool) -> None:
        self.sessions = client.beta.sessions
        self.session_id = session_id
        self.tools = tools
        self.interactive = interactive
        self.seen: set[str] = set()
        self.printed: set[str] = set()
        self.calls: dict = {}
        self.states: dict = {}
        self.tasks: dict = {}
        self.done = False
        self.stop_reason = ""

    async def send(self, event: dict) -> None:
        while True:
            try:
                await self.sessions.events.send(self.session_id, events=[event])
                return
            except APIError as error:
                status = getattr(error, "status_code", None) or 500
                if status in (401, 403):
                    raise
                if status < 500 and status not in (408, 409, 429):
                    print(f"  ! send refused, dropping it: {error}")
                    return
                print(f"  ! send failed, retrying in 10 s: {error}")
                await asyncio.sleep(10)

    async def approved(self, call) -> bool:
        if not self.interactive:
            return False  # nobody watching: deny anything the server wasn't sure about
        answer = await asyncio.to_thread(
            input, f"\n  ? Allow sandbox tool '{call.name}' with {json.dumps(call.input)[:300]}? [y/N] ")
        return answer.strip().lower() == "y"

    async def confirm(self, call) -> None:
        ok = await self.approved(call)
        await self.send({"type": "user.tool_confirmation", "tool_use_id": call.id, "result": "allow" if ok else "deny"})

    async def run_tool(self, call) -> None:
        is_error = False
        try:
            text = await asyncio.to_thread(self.tools.call, call.name, dict(call.input or {}))
        except Exception as error:  # report the failure to the agent so it can fix its input
            text, is_error = f"Tool failed: {error}", True
        print(f"  <- {call.name}: {'ERROR ' if is_error else ''}{text[:160]}")
        await self.send({"type": "user.custom_tool_result", "custom_tool_use_id": call.id,
                         "content": [{"type": "text", "text": text or "(no output)"}], "is_error": is_error})

    def show(self, event) -> None:
        if event.id in self.printed:
            return
        self.printed.add(event.id)
        kind = event.type
        if kind == "agent.message":
            for block in getattr(event, "content", None) or []:
                if getattr(block, "type", "") == "text" and block.text.strip():
                    print(f"\n[agent] {block.text.strip()}\n")
        elif kind == "agent.custom_tool_use":
            print(f"  -> {event.name} ({event.evaluated_permission})")
        elif kind == "agent.tool_use":
            print(f"  [sandbox] {event.name} ({event.evaluated_permission})")
        elif kind == "span.outcome_evaluation_end":
            print(f"\n[grader] round {event.iteration + 1}: {event.result}. {(event.explanation or '')[:400]}\n")
        elif kind == "session.status_idle":
            print(f"  [idle: {event.stop_reason.type}]")
        elif kind in ("session.error", "session.status_terminated"):
            print(f"  [{kind}] {getattr(event, 'error', '')}")

    def track(self, event) -> None:
        if event.id in self.seen:
            return
        if event.processed_at:
            self.seen.add(event.id)
        elif event.type == "user.tool_confirmation":
            return  # only queued; the server can still drop it
        self.show(event)
        match event.type:
            case "agent.custom_tool_use" | "agent.tool_use" | "agent.mcp_tool_use":
                self.calls[event.id] = event
            case "user.tool_confirmation":
                self.states.setdefault(event.tool_use_id, event.result)
            case "user.custom_tool_result":
                self.states[event.custom_tool_use_id] = "closed"
            case "agent.tool_result":
                self.states[event.tool_use_id] = "closed"
            case "agent.mcp_tool_result":
                self.states[event.mcp_tool_use_id] = "closed"
            case "session.thread_status_idle":
                if event.stop_reason.type != "requires_action":
                    self.drop_thread(event.session_thread_id)
            case "session.thread_status_terminated":
                self.drop_thread(event.session_thread_id)
            case "session.status_idle":
                self.stop_reason = event.stop_reason.type
                self.done = event.stop_reason.type != "requires_action"
                if self.done:
                    self.calls.clear()
            case "session.status_running" | "user.message" | "user.define_outcome":
                self.done = False
            case "session.status_terminated" | "session.deleted":
                self.calls.clear()
                self.done = True

    def drop_thread(self, thread_id: str) -> None:
        for call in list(self.calls.values()):
            if getattr(call, "session_thread_id", None) == thread_id:
                del self.calls[call.id]

    def next_step(self, call):
        state = self.states.get(call.id, call.evaluated_permission)
        if state == "ask":
            return self.confirm
        if call.type != "agent.custom_tool_use" or state in ("deny", "closed"):
            return None
        if state == "allow":
            return self.run_tool
        raise RuntimeError(f"Not running {call.id}: its permission is {state}")

    def update_tasks(self, group: asyncio.TaskGroup) -> None:
        steps = {(self.next_step(c), c.id): c for c in self.calls.values()}
        for key in self.tasks.keys() - steps.keys():
            self.tasks.pop(key).cancel()
        for (step, call_id), call in steps.items():
            if step and (step, call_id) not in self.tasks:
                self.tasks[step, call_id] = group.create_task(step(call))

    async def run(self) -> None:
        async with asyncio.TaskGroup() as group:
            while True:
                try:
                    async with await self.sessions.events.stream(self.session_id) as stream:
                        if (await self.sessions.retrieve(self.session_id)).status == "terminated":
                            break
                        self.seen.clear(); self.calls.clear(); self.states.clear(); self.done = False
                        async for event in self.sessions.events.list(self.session_id):
                            self.track(event)
                        self.update_tasks(group)
                        if self.done:
                            break
                        async for event in stream:
                            self.track(event)
                            self.update_tasks(group)
                            if self.done:
                                break
                    if self.done:
                        break
                except APIError as error:
                    status = getattr(error, "status_code", None) or 500
                    if 400 <= status < 500 and status not in (408, 409, 429):
                        raise
                    print(f"  ! stream dropped, reconnecting: {error}")
                await asyncio.sleep(1)
            for task in self.tasks.values():
                task.cancel()


# ---------- one stage ----------

def download_outputs(client: anthropic.Anthropic, session_id: str, out_dir: pathlib.Path) -> list[str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    saved: list[str] = []
    for attempt in range(4):  # outputs appear 1-3 s after the session goes idle
        files = client.beta.files.list(scope_id=session_id, betas=["managed-agents-2026-04-01"])
        for f in files.data:
            if not f.downloadable:
                continue
            name = re.sub(r"[^A-Za-z0-9._-]", "_", pathlib.PurePosixPath(f.filename or f.id).name)[:80] or f.id
            client.beta.files.download(f.id).write_to_file(out_dir / name)
            saved.append(name)
        if saved:
            break
        time.sleep(2)
    return saved


def run_stage(stage: str, lead_id: str, budget_cents: str, interactive: bool, notes: str = "") -> None:
    lock = json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.exists() else None
    if not lock:
        sys.exit("No agents.lock.json. Run setup_agents.py first.")
    agent_key = STAGE_AGENT[stage]
    agent = lock["agents"][agent_key]
    lead_dir = CRM / lead_id
    rubric = (ROOT / "rubrics" / f"{agent_key}.md").read_text(encoding="utf-8")
    outcome = {"type": "user.define_outcome", "description": task_description(stage, lead_dir, notes),
               "rubric": {"type": "text", "content": rubric}, "max_iterations": OUTCOME_MAX_ITERATIONS}

    client = anthropic.Anthropic()
    params = dict(
        agent={"type": "agent", "id": agent["id"], "version": agent["version"]},
        environment_id=lock["environment_id"],
        title=f"{stage}: {lead_id}",
        metadata={"lead_id": lead_id[:500], "stage": stage},
        budget={"type": "limit", "max_list_cost": {"amount": budget_cents, "currency": "USD"}},
        initial_events=[outcome],
    )
    try:
        session = client.beta.sessions.create(async_tools={"type": "enabled"}, **params)
    except anthropic.BadRequestError as error:
        if "async_tools_unsupported" not in str(error):
            raise
        print("  (async tools not offered for this setup; continuing without them)")
        session = client.beta.sessions.create(**params)

    print(f"\n=== {stage.upper()} · {lead_id} · session {session.id}")
    print(f"    Trace: https://platform.claude.com/workspaces/default/agents/sessions/{session.id}\n")
    started = time.monotonic()
    runner = SessionRunner(AsyncAnthropic(max_retries=10), session.id, HostTools(lead_dir), interactive)
    asyncio.run(runner.run())
    wall = time.monotonic() - started

    final = client.beta.sessions.retrieve(session.id)
    usage = getattr(final, "usage", None)
    cost = getattr(getattr(usage, "list_cost", None), "amount", None)
    active = getattr(usage, "active_seconds", None)
    saved = download_outputs(client, session.id, lead_dir / stage)
    record = {"stage": stage, "session_id": session.id, "agent": f"{agent['id']} v{agent['version']}",
              "stop_reason": runner.stop_reason, "wall_seconds": round(wall, 1), "active_seconds": active,
              "list_cost_usd": (int(cost) / 100 if cost is not None else None), "outputs": saved,
              "finished_at": dt.datetime.now().isoformat(timespec="seconds")}
    runs_file = lead_dir / "runs.json"
    runs = json.loads(runs_file.read_text(encoding="utf-8")) if runs_file.exists() else []
    runs_file.write_text(json.dumps(runs + [record], indent=2), encoding="utf-8")

    print(f"\n=== done: {runner.stop_reason} · {wall:.0f} s · list cost "
          f"{'$%.2f' % record['list_cost_usd'] if record['list_cost_usd'] is not None else 'n/a'}")
    print(f"    Files: {', '.join(saved) or 'none'} → {lead_dir / stage}")
    if runner.stop_reason == "budget_reached":
        print("    ! Hit the session budget. Re-run with a higher --budget-cents if the work was unfinished.")


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    load_env()
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("stage", choices=["intake", "outreach", "onboard", "run"])
    parser.add_argument("target", help="lead JSON file (intake/run) or lead_id (outreach/onboard)")
    parser.add_argument("--notes", help="call notes file for the onboard stage")
    parser.add_argument("--budget-cents", default=DEFAULT_BUDGET_CENTS, help="hard cap per session, in US cents (default 100)")
    parser.add_argument("--unattended", action="store_true", help="deny any sandbox call the server pauses on, instead of asking")
    args = parser.parse_args()
    interactive = not args.unattended

    try:
        if args.stage in ("intake", "run"):
            lead_id = new_lead(pathlib.Path(args.target))
            run_stage("intake", lead_id, args.budget_cents, interactive)
            if args.stage == "run":
                run_stage("outreach", lead_id, args.budget_cents, interactive)
            print(f"\nLead id: {lead_id}")
        else:
            notes = read(pathlib.Path(args.notes)) if args.notes else ""
            run_stage(args.stage, args.target, args.budget_cents, interactive, notes)
    except anthropic.AuthenticationError:
        sys.exit("No working Anthropic credentials. Run `ant auth login`, or put ANTHROPIC_API_KEY in .env (see README.md).")


if __name__ == "__main__":
    main()
