#!/usr/bin/env python3
"""Reproduce issue #24: a W1 event with no recipients stays pending in the worker's consumer group.

Start the isolated notification services first, from the repository root:
  docker compose -p leaveflow-sqe-repro -f tests/team/browser/notifications.compose.yml up --build --detach --wait
"""

import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from urllib.request import Request, urlopen

from browser_harness import ROOT, fixture, init
from run_performance import wait_for_backend
from run_performance_submit import free_port

STREAM = "leaveflow:events"
GROUP = "leaveflow-notifications"


def post(url, body, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Token {token}"
    with urlopen(Request(url, json.dumps(body).encode(), headers, method="POST"), timeout=10) as response:
        return response.status, json.load(response)


def position(entry_id):
    return tuple(map(int, entry_id.split("-")))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--evidence-dir", type=Path, required=True)
    args = parser.parse_args()
    output = args.evidence_dir.resolve()
    output.mkdir(parents=True, exist_ok=False)
    os.environ["SQE_ENABLE_NOTIFICATIONS"] = "1"
    os.environ["SQE_BROWSER_RUN_DIR"] = init()["run_dir"]
    port = free_port()
    url = f"http://127.0.0.1:{port}"
    with (output / "backend.log").open("w", encoding="utf-8") as backend_log:
        backend = subprocess.Popen(
            [sys.executable, str(ROOT / "scripts/sqe/browser_harness.py"), "serve", "--port", str(port)],
            cwd=ROOT, stdout=backend_log, stderr=subprocess.STDOUT,
        )
        try:
            wait_for_backend(url, backend)
            # A team with no manager and no administrator anywhere: leave.requested has no recipients.
            data = fixture("scenario", {
                "teams": ["Solo"],
                "users": [{"key": "loner", "role": "employee", "team": "Solo", "allowance": 5}],
                "requests": [],
            })
            user = data["users"]["loner"]
            _, login = post(f"{url}/api/auth/login/", {"username": user["username"], "password": user["password"]})
            status, created = post(f"{url}/api/requests/", {
                "leave_type": "vacation", "start_date": "2027-06-07", "end_date": "2027-06-07", "note": "#24 zero recipients",
            }, login["token"])
        finally:
            backend.terminate()
            backend.wait(timeout=10)

    from django.conf import settings
    from redis import Redis

    with Redis.from_url(settings.REDIS_URL, decode_responses=True) as client:
        deadline = time.monotonic() + 20
        while True:
            mine = [
                (entry_id, json.loads(fields["payload"]))
                for entry_id, fields in client.xrange(STREAM)
                if json.loads(fields["payload"])["request"]["id"] == created["id"]
            ]
            group = next((g for g in client.xinfo_groups(STREAM) if g["name"] == GROUP), None)
            delivered = bool(mine) and group is not None and all(
                position(entry_id) <= position(group["last-delivered-id"]) for entry_id, _ in mine
            )
            if delivered or time.monotonic() >= deadline:
                break
            time.sleep(0.5)
        pending = [
            entry_id for entry_id, _ in mine
            if client.xpending_range(STREAM, GROUP, entry_id, entry_id, 1)
        ] if group else []

    result = {
        "submit_status": status,
        "events_for_request": [{"type": event["type"], "recipients": event["recipients"]} for _, event in mine],
        "delivered_to_worker": delivered,
        "pending_unacknowledged": len(pending),
    }
    result["reproduced"] = (
        status == 201 and len(mine) == 1 and mine[0][1]["recipients"] == [] and delivered and len(pending) == 1
    )
    (output / "result.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))
    return 0 if result["reproduced"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
