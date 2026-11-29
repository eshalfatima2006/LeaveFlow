# EC-09 W1 submission workload, 28 November 2026

Produced by `scripts/sqe/run_performance_submit.py` with `tests/team/performance/submit-requests.js` at commit `e60249d` (clean working tree), k6 v2.3.0 on WSL Ubuntu with Python 3.12.7. Each run started a fresh disposable SQLite database through the browser harness: one team, one manager and five employees with allowance 10, no requests. Each VU signs in as its own employee and submits a one-day vacation request on a new working day every iteration (from 3 January 2028), 70 seconds at constant load with a 200 ms pause.

| File | Contents |
|---|---|
| [`environment.json`](environment.json) | Commit, platform, tool versions, operation, initial data and limits |
| [`results.json`](results.json) | Per-run p95, throughput, unexpected failures, successful submissions and persisted rows |
| `<run>.json` | Native k6 summary; the setup authorization tokens are masked |
| `<run>.log` | k6 console output |

The backend request logs were not copied; they stay in the local evidence directory.
