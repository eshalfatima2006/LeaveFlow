# Defect confirmation checks, 29 November 2026

Member 2 ran these checks on branch `docs/defect-triage-sheet` (tools at `208e8cd` and `7c5ab3a`) to confirm the provisional severities from the [triage](../../defects/TRIAGE-SHEET.md). All runs used disposable data; the development database was unchanged.

| Issue | Check | Result | Evidence |
|---|---|---|---|
| #23 | `npx playwright test uc04 -g "TC-UC04-E2"` | 1 passed: after the injected read failure the list shows "No requests found." and the session ends | [`issue-23/`](issue-23/) |
| #31 | `run_tests.py team tests.team.integration.test_submission_recovery` | 2 passed: REC-001, and the #31 characterisation (500, row kept, retry 400) | [`issue-31/`](issue-31/) |
| #24 | `scripts/sqe/check_zero_recipient_events.py` with the isolated notification services | Reproduced: the event has `recipients: []`, was delivered to the worker, and stays pending (1 unacknowledged) | [`issue-24/result.json`](issue-24/result.json), [`worker.log`](issue-24/worker.log) |
| #19 | Same run: the worker image was rebuilt from `notification_worker/Dockerfile` | Retest passed: the image built, started healthy and read the event from the group | [`issue-24/`](issue-24/) |
| #22 | `run_performance.py` list workload on an idle host | Not reproduced: p95 51.34, 50.36, 278.86 and 286.94 ms (all ≤ 500), 0% unexpected failures, dataset unchanged | [`issue-22/results.json`](issue-22/results.json) |
| #21 | Applicability of each audited advisory to the code that runs | 5 advisories apply (4 DRF, 1 express body-parser); the token-revocation one is an access-control failure | [`issue-21-applicability.md`](issue-21-applicability.md) |

The first #22 attempt exited 64 on every run because the runner resolved `/snap/bin/k6` to the snap launcher; it was fixed in `7c5ab3a` and that attempt was discarded.
