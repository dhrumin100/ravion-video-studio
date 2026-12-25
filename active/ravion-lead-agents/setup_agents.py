"""Create the environment and the three agents once, or update them after you edit a prompt.

    .venv\\Scripts\\python setup_agents.py

IDs are stored in agents.lock.json. Re-running updates each agent in place (a new
version) instead of creating duplicates. Nothing here archives or deletes anything.
"""
from __future__ import annotations

import json
import sys

import anthropic

from config import AGENTS, LOCK, MODEL, ROOT, agent_tools, load_env


def main() -> None:
    load_env()
    client = anthropic.Anthropic()
    lock = json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.exists() else {}

    if "environment_id" not in lock:
        environment = client.beta.environments.create(
            name="ravion-lead-pipeline",
            config={
                "type": "cloud",
                # Deny-by-default. The agents need no internet from the sandbox:
                # websites are fetched by our own code through the fetch_website custom tool.
                "networking": {"type": "limited", "allow_package_managers": False, "allow_mcp_servers": False},
            },
        )
        lock["environment_id"] = environment.id
        print(f"Created environment {environment.id}")

    lock.setdefault("agents", {})
    for key, spec in AGENTS.items():
        params = {
            "name": spec["name"],
            "description": spec["description"],
            "model": MODEL,
            "system": (ROOT / "agents" / f"{key}.md").read_text(encoding="utf-8"),
            "tools": agent_tools(key),
            "metadata": {"project": "ravion-lead-pipeline", "stage": key},
        }
        existing = lock["agents"].get(key)
        if existing:
            agent = client.beta.agents.update(existing["id"], **params)
            print(f"Updated {spec['name']}: {agent.id} v{agent.version}")
        else:
            agent = client.beta.agents.create(**params)
            print(f"Created {spec['name']}: {agent.id} v{agent.version}")
        lock["agents"][key] = {"id": agent.id, "version": agent.version}

    lock["model"] = MODEL
    LOCK.write_text(json.dumps(lock, indent=2), encoding="utf-8")
    print(f"Saved IDs to {LOCK}")


if __name__ == "__main__":
    try:
        main()
    except anthropic.AuthenticationError:
        sys.exit("No working Anthropic credentials. Run `ant auth login`, or put ANTHROPIC_API_KEY in .env (see README.md).")
