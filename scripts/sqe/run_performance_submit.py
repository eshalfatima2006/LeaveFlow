#!/usr/bin/env python3
"""Run the EC-09 W1 submission workload (POST /api/requests/) four times, each on a fresh disposable dataset."""

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import platform
import socket
import subprocess
import sys

from browser_harness import ROOT, fixture, init
from run_performance import redact_setup_authorization, wait_for_backend

EMPLOYEES = [f"load-employee-{n}" for n in range(1, 6)]
SCRIPT = ROOT / "tests/team/performance/submit-requests.js"


def free_port():
    with socket.socket() as guard:
        guard.bind(("127.0.0.1", 0))
        return guard.getsockname()[1]


def run_once(k6, output, label, vus):
    """Start a fresh disposable backend and dataset, run k6 once, and check the persisted rows."""
    os.environ["SQE_BROWSER_RUN_DIR"] = init()["run_dir"]
    port = free_port()
    url = f"http://127.0.0.1:{port}"
    with (output / f"{label}-backend.log").open("w", encoding="utf-8") as backend_log:
        backend = subprocess.Popen(
            [sys.executable, str(ROOT / "scripts/sqe/browser_harness.py"), "serve", "--port", str(port)],
            cwd=ROOT, stdout=backend_log, stderr=subprocess.STDOUT,
        )
        try:
            wait_for_backend(url, backend)
            dataset = fixture("scenario", {
                "teams": ["Orchid"],
                "users": [{"key": "load-manager", "role": "manager", "team": "Orchid"}] + [
                    {"key": key, "role": "employee", "team": "Orchid", "allowance": 10} for key in EMPLOYEES
                ],
                "requests": [],
            })
            starting_rows = len(fixture("requests", {}))
            users = [{"username": dataset["users"][key]["username"], "password": dataset["users"][key]["password"]}
                     for key in EMPLOYEES]
            # Not the /tmp run directory: a snap-confined k6 has a private /tmp, so the summary would be lost.
            raw_summary = output / f"{label}.raw.json"
            env = {**os.environ, "SQE_K6_URL": url, "SQE_K6_VUS": str(vus), "SQE_K6_USERS": json.dumps(users)}
            print(f"Running {label} for 70 seconds", flush=True)
            with (output / f"{label}.log").open("w", encoding="utf-8") as log:
                result = subprocess.run([k6, "run", "--summary-export", str(raw_summary), str(SCRIPT)],
                                        cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT, check=False)
            metrics = {}
            if raw_summary.exists():
                safe = redact_setup_authorization(raw_summary.read_text(encoding="utf-8"))
                raw_summary.unlink()
                (output / f"{label}.json").write_text(safe, encoding="utf-8")
                metrics = json.loads(safe).get("metrics", {})
            rows = fixture("requests", {})
            created = metrics.get("submit_created", {}).get("count")
            failure_rate = metrics.get("submit_unexpected", {}).get("value")
            return {
                "run": label, "vus": vus, "exit_code": result.returncode, "starting_rows": starting_rows,
                "p95_ms": metrics.get("submit_latency", {}).get("p(95)"),
                "requests_per_second": metrics.get("iterations", {}).get("rate"),
                "unexpected_failure_percent": failure_rate * 100 if failure_rate is not None else None,
                "successful_submissions": created,
                "persisted_new_rows": len(rows) - starting_rows,
                "rows_match_successes": created is not None and len(rows) - starting_rows == created,
                "all_new_rows_pending": all(row["status"] == "pending" for row in rows),
            }
        finally:
            backend.terminate()
            try:
                backend.wait(timeout=10)
            except subprocess.TimeoutExpired:
                backend.kill()
                backend.wait()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--k6", default="k6", help="Path to the k6 OSS executable")
    parser.add_argument("--evidence-dir", type=Path, required=True)
    parser.add_argument("--single", nargs=2, metavar=("LABEL", "VUS"), help=argparse.SUPPRESS)
    args = parser.parse_args()
    output = args.evidence_dir.resolve()
    # absolute(), not resolve(): /snap/bin/k6 is a symlink to the snap launcher and must keep its own name.
    k6 = str(Path(args.k6).absolute()) if Path(args.k6).exists() else args.k6
    if args.single:
        # One run per process: Django keeps the first disposable database's settings for the life of a process.
        label, vus = args.single
        result = run_once(k6, output, label, int(vus))
        (output / f"{label}-result.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
        return 0
    output.mkdir(parents=True, exist_ok=False)
    os.environ.pop("SQE_ENABLE_NOTIFICATIONS", None)
    environment = {
        "started_at_utc": datetime.now(timezone.utc).isoformat(),
        "commit": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
        "working_tree_clean": not subprocess.check_output(["git", "status", "--porcelain", "--untracked-files=no"],
                                                          cwd=ROOT, text=True).strip(),
        "platform": platform.platform(), "cpu_count": os.cpu_count(), "python": platform.python_version(),
        "k6": subprocess.check_output([k6, "version"], text=True).strip(),
        "operation": "POST /api/requests/ (valid one-day W1 submission), one synthetic employee per VU",
        "initial_data": "fresh disposable database per run: one team, one manager, five employees with allowance 10, no requests",
        "steady_seconds": 70, "p95_limit_ms": 500, "unexpected_failure_rate_limit": 0.01,
    }
    (output / "environment.json").write_text(json.dumps(environment, indent=2), encoding="utf-8")
    runs = []
    for vus in (1, 5):
        for repeat in (1, 2):
            label = f"{vus}vu-run-{repeat}"
            subprocess.run([sys.executable, __file__, "--k6", k6, "--evidence-dir", str(output),
                            "--single", label, str(vus)], cwd=ROOT, check=True)
            runs.append(json.loads((output / f"{label}-result.json").read_text(encoding="utf-8")))
            (output / "results.json").write_text(json.dumps(runs, indent=2), encoding="utf-8")
    return int(any(
        run["exit_code"] or not run["rows_match_successes"] or not run["all_new_rows_pending"]
        or any(run[key] is None for key in ("p95_ms", "requests_per_second", "unexpected_failure_percent"))
        for run in runs
    ))


if __name__ == "__main__":
    raise SystemExit(main())
