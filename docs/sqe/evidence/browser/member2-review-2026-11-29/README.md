# UC-01 and UC-02 owner rerun and review (Member 2), 29 November 2026

Member 2 reran the B1 browser flows of UC-01 and UC-02 after the 29 November reallocation, which made both their use cases. The run started after midnight Asia/Karachi (19:17 UTC on 28 November).

## Rerun

Both runs were started from the Member 2 checkout at `a6b631b` (`dev`, clean apart from untracked `prompt.md`). The command was `npx playwright test uc01 uc02` with the `sqe-browser-v1` profile, a fresh disposable SQLite database per run, Redis disabled, Playwright 1.49.1 and Chromium.

| Run | Mandatory flows | OBJ-UC02-01 | Duration | Development database | Unexpected / flaky |
|---|---|---|---|---|---|
| [`run-1/`](run-1/) | 10 / 10 passed (UC-01 ×5, UC-02 ×5) | skipped (`fixme`) | 69.6 s | unchanged (same size, mtime and inode) | 0 / 0 |
| [`run-2/`](run-2/) | 10 / 10 passed | skipped (`fixme`) | 66.3 s | unchanged | 0 / 0 |

Each run directory contains the HTML report, `results.json`, `flow-coverage.{json,md}`, `environment.json`, the development-database metadata before and after, and the per-test attachments. The coverage tool reports 10/30 for each run because only UC-01 and UC-02 were selected.

## Review of the tests against the specification

AI-assisted (Claude Code). Each test was checked against its flow in [USE-CASE-SPECIFICATIONS](../../../requirements/USE-CASE-SPECIFICATIONS.md) on five points:
- the preconditions;
- the steps;
- persisted-state assertions, not only the UI;
- no write on error;
- labelling of characterisations and observations.

| Flow | Result of the check |
|---|---|
| TC-UC01-M | Matches steps 1–8: preview "5 working days", 201, Pending row "Vacation · 5 days"; readback of one new pending row with `decided_by`/`decided_at` null; balance 5/0/5 labelled as the GAP-01 characterisation |
| TC-UC01-A1 | The revised end date (03-08, D = 2) is asserted in the stored row, not the first value |
| TC-UC01-A2 | No `POST /api/requests/` and an unchanged row set; OBS-UC01-01 is attached as an observation, not asserted |
| TC-UC01-E1 | 400 with `Esiste già una richiesta sovrapposta.`, no write, then the corrected date 03-22 gives 201 and exactly one new row |
| TC-UC01-E2 | D = A + 1 gives 400 with `Saldo ferie insufficiente.` and no write; shortened to D = A gives 201, balance unchanged |
| TC-UC02-M | k is created through the real W1 API; the same row is approved: content unchanged, `decided_by` mgr, `decided_at` within the action window, row count unchanged, balance 3/3/0, People card "0 / 3 days" |
| TC-UC02-A1 | Rejection leaves the balance at 3/0/3; the "Rejected" filter appears only afterwards; the same dates can be resubmitted as a new request ≠ k (BR-02) |
| TC-UC02-A2 | The administrator approves team B's request; `decided_by` adm, b's balance 10/2/8, and k stays pending |
| TC-UC02-E1 | The stale approval gets 409 with the exact body; the first (admin) decision is preserved exactly and shows after reload; OBS-UC02-01 is attached, not asserted |
| TC-UC02-E2 | The Approve button on the manager's own row is asserted as baseline UI (GAP-04); 403 with the exact body; the row is unchanged |
| OBJ-UC02-01 | Correctly kept as `fixme` outside the 30; the regression for the agreed contract lives in DT-001 W2 R3 (#25) |

**Result:** no defect found in the tests, and no test changed. Three small strengthening points, recorded and not applied:
1. TC-UC01-A1 does not assert the row count rises by exactly one. TC-UC01-M and TC-UC01-E1 do.
2. TC-UC01-E2 does not assert the row count after the successful retry.
3. The UC-01 flows do not assert that the existing pending request P is unchanged.

The two fixed 1-second waits in TC-UC02-E1 and TC-UC02-E2 only bound the UI observation window; they are not part of the assertions.
