# LeaveFlow SQE completion report

Final review of the SE3002 LeaveFlow testing project, 29 November 2026 (Asia/Karachi), at `dev` commit `8ec84ee`. The report compares each exit criterion with its target and lists what was and was not tested, the scope decisions, every defect, the residual risk and the release decision. Each claim links to its evidence; nothing here replaces the evidence itself.

**Release decision: HOLD.** Three S2 defects are open: [#25](https://github.com/eshalfatima2006/LeaveFlow/issues/25) (approval overdraws the allowance), [#26](https://github.com/eshalfatima2006/LeaveFlow/issues/26) (concurrent submissions bypass the overlap rule) and [#21](https://github.com/eshalfatima2006/LeaveFlow/issues/21) (dependency advisories, including a token-revocation failure). EC-01 and EC-03 are therefore not met, and EC-08's zero-unresolved target is not met. Everything else needed to evaluate the release has been measured. Fixing application defects was outside the testing scope; each S2 has a proposed fix and a regression path.

## 1. Team and areas

| Member | GitHub | Area | Use cases (final allocation) |
|---|---|---|---|
| Member 1: Muhammad Bilal (24i-3168) | `Bilalmughal-07` | A1: static analysis, white-box, MCC/MC/DC, mutation, SonarQube, CI gates | UC-07 Receive notifications, UC-08 Maintain entitlement |
| Member 2: Eshal Fatima (24i-3152) | `eshalfatima2006` | A2: API, functional, integration, generated tests, RTM | UC-01 Submit leave, UC-02 Decide request |
| Member 3: Rana Hanan Shafique (24i-3169) | `ranahananshafique` | A3: browser harness, usability/accessibility, passive security, performance, recovery | UC-04 Review own record, UC-09 Change approving team |

Course SE3002, section BSE-5A. Package name: `Project_24i-3152_24i-3168_24i-3169_BSE-5A`.

Allocation history: [TEAM-OWNERSHIP](planning/TEAM-OWNERSHIP.md). The early commits were made under one identity, so on 29 November the team moved UC-01 to Member 2 and UC-07 to Member 1; each member's two use cases are now the ones committed under their own identity. No history was rewritten.

Commits on `dev` by identity (authorship, not effort): Member 2, 82; Member 1, 48 (`Muhammad Bilal`, `Bilalmughal-07`, `Bilal Mughal`); Member 3, 18 (`ranahananshafique`, `Rana Hanan Shafique`); upstream author `cmdr-chara`/`Chara`, 15. Some Member 3 work was committed from Member 2's computer under Member 3's identity, as recorded in the [AI-use record](AI-USE-RECORD.md).

## 2. Scope and deviations

- **System under test:** the LeaveFlow MIS ([upstream](https://github.com/cmdr-chara/LeaveFlow), [baseline verification](BASELINE-VERIFICATION.md)). Workflows W1 (employee submits leave) and W2 (manager or admin decides the same persisted request), with six business rules BR-01 to BR-06 ([business rules](requirements/BUSINESS-RULES.md)).
- **Scope decisions, made by the team:** D-1 (Django Admin screens) and D-2 (notification services) in scope on 28 November, so UC-07, UC-08 and UC-09 are required ([decision](requirements/USE-CASE-SPECIFICATIONS.md#status-and-approval)). The critical module for white-box testing is the W1 validation chain in [DR-001](planning/DR-001-CRITICAL-MODULE.md), adopted by the team. The API coverage target is TCL7. No instructor approval is claimed for these decisions.
- **Not in scope:** Django Admin request editing and team CRUD; white-box testing of the notification worker and gateway (exercised black-box only); production deployment. See [SCOPE](requirements/SCOPE.md) and [COVERAGE-BOUNDARY](requirements/COVERAGE-BOUNDARY.md).
- **Deviations:** fixing application defects was not part of the work. The only application changes are the request-dialog accessibility repair (`frontend/src/App.vue`) and the notification-worker image fix (`notification_worker/Dockerfile`, #19), both found and verified by tests.

## 3. Exit criteria: actual against target

| ID | Target (short) | Actual | Verdict |
|---|---|---|---|
| EC-01 | No unresolved major balance-integrity defect; overbalance regression passes | Regression DT-001 W2 R3 exists and fails on the baseline (200 instead of 400); #25 open S2 | **Not met** (release-blocking) |
| EC-02 | Access cases pass with no unauthorized writes; ≥4 browser access decisions; no unresolved major access defect | API access tests pass; 4 browser decisions (2 allowed, 2 denied) pass with unchanged rows; #21 (token revocation in Django Admin) open S2 | **Partly met** |
| EC-03 | Transitions, concurrency and recovery keep the invariants | State table and REC-001/REC-002 pass; concurrent submissions break BR-02 (#26, S2); after-insert W1 failure (#31, S3) | **Not met** |
| EC-04 | 100% statement and branch coverage of approved business logic; MCC/MC/DC; CFG vs Sonar | Critical modules 100% statement and branch (models, serializers, views and events, rechecked at `8ec84ee`); MCC and MC/DC tables ([evidence](evidence/area1/mcc-mcdc/README.md)); hand CFG/radon 5 vs Sonar 4, convention explained ([CFG](evidence/area1/cfg/critical-module.md)) | **Met** for the team-adopted critical module |
| EC-05 | All FRs with API tests; EP/BVA/DT/ST; accurate spec; generator with two constraint changes; agreed API coverage | OpenAPI verified against responses; 127 generated tests; three constraint changes regenerated; TCL7 with all ten criteria at 100% ([API coverage](testing/API-COVERAGE.md)) | **Met** (target TCL7) |
| EC-06 | Six UCs, 30 flows passed; task tests; Lighthouse/axe; one before/after improvement; no unresolved serious axe violation | 30/30 flows passed (27/30 without three characterisations); task, correction and keyboard tests pass; six screens audited; request form 96→100, axe 3→0; serious findings remain on other screens | **Partly met** |
| EC-07 | Required tests/Sonar/mutation on every PR; mutation ≥85%; ≥2 custom operators; ≥15 survivor analyses; blocked and fixed PR | Required `Area1 quality gate` on `dev`; mutation 296/299 = 99.00%; 2 custom operators; 30 historical survivors analysed; Sonar 0 bugs, 0 vulnerabilities, 0% duplication, A ratings; blocked PR #27 and fixed PR #17 recorded; SonarQube gate "Area1 quality gate" (Sonar way conditions, incl. all new hotspots reviewed) passed on the final CI analysis (PR #42, run [46265453635](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46265453635)); no hotspots, 0 security issues | **Met** |
| EC-08 | Passive scan during both workflows; ≥2 controls reviewed; audit triaged; no unresolved applicable critical/high | ZAP passive during both tasks; access and session-cookie controls reviewed; audit triaged: 5 advisories apply (#21 S2) | **Not met** (#21 open) |
| EC-09 | Valid POST workload 1 VU×2 and 5 VUs×2, p95 ≤ 500 ms, < 1% failures | All four runs p95 15.23–34.26 ms, 0% failures; list workload also within budget on an idle host (#22 closed) | **Met** (budgets provisional) |
| EC-10 | Management records, 2 verified major-defect RCAs, completion review, package, AI record, viva reruns | Two RCAs with 5 Whys, fishbone, Pareto; triage complete; this report; metrics snapshot below; AI record kept; weekly reports were not kept; package and viva reruns at submission | **Partly met** |

Full criterion texts: [ENTRY-EXIT-CRITERIA](planning/ENTRY-EXIT-CRITERIA.md).

## 4. What was tested and how

| Level / technique | Result | Evidence |
|---|---|---|
| Unit and white-box (critical module) | Statement, branch, MCC and MC/DC; 100% on the critical modules | [Area 1](evidence/area1/), `tests/team/unit/` |
| API functional (EP, BVA, DT, ST) and contract | All endpoints; decision tables DT-001…005; state transitions | `tests/team/api/`, `tests/team/structural/` |
| Generated tests | 127 tests from the OpenAPI spec; three constraint changes | [openapi](openapi/README.md), `tests/team/generated/` |
| Integration and concurrency | W1→W2 on the same record; PostgreSQL concurrency | `tests/team/integration/`, `tests/team/concurrency/` |
| Full Python suite on this commit | pytest 387 passed with 184 subtests; Django team runner 387/387; upstream 9/9; development database unchanged (rerun at `8ec84ee`) | CI `Area1 quality gate` |
| Mutation | 296/299 killed (99.00%), threshold 85% | [mutation](evidence/area1/mutation/README.md) |
| Browser use cases | 30/30 mandatory flows | [member 1 clean rerun](evidence/browser/member1-uc07-uc08-2026-11-29/README.md), [member 2 rerun](evidence/browser/member2-review-2026-11-29/README.md), [Area 3](testing/AREA3-RESULTS.md) |
| Usability and accessibility | Task tests, Lighthouse, axe; one repair | [AREA3-RESULTS](testing/AREA3-RESULTS.md#accessibility-findings-and-repair) |
| Security (defensive) | Access matrix, passive ZAP, dependency audit | [AREA3-RESULTS](testing/AREA3-RESULTS.md#defensive-security), [#21 applicability](evidence/defect-checks-2026-11-29/issue-21-applicability.md) |
| Performance | k6 POST and list workloads | [AREA3-RESULTS](testing/AREA3-RESULTS.md#performance-and-recovery) |
| Recovery | REC-001 (W1), REC-002 (W2) | `tests/team/integration/test_*_recovery.py` |

**Not tested:** production deployment and HTTPS settings; PostgreSQL row-lock behaviour beyond the concurrency suite; notification worker and gateway internals (white-box); load beyond 5 virtual users; assistive-technology sessions with real users.

## 5. Defects

Triage on 29 November: [TRIAGE-SHEET](defects/TRIAGE-SHEET.md). Records: [DEFECT-RECORDS](defects/DEFECT-RECORDS.md).

| Issue | Defect | Severity / priority | Root cause (short) | Fix status | State |
|---|---|---|---|---|---|
| #25 | Approval overdraws the allowance | S2 / P1 | No balance check at approval; pending reserves nothing ([RCA 1](defects/RCA-MAJOR-01-BALANCE-OVERDRAW.md)) | Proposed: locked balance check in the decision transaction | Open |
| #26 | Concurrent submissions bypass the overlap rule | S2 / P1 | Check-then-insert without a lock or constraint ([RCA 2](defects/RCA-MAJOR-02-CONCURRENT-SUBMISSIONS.md)) | Proposed: employee-row lock plus exclusion constraint | Open |
| #21 | Dependency advisories, incl. token revocation | S2 / P1 | Django 6.0.7 and DRF 3.17.1 pinned | Proposed: Django 6.0.8, DRF 3.18.2 | Open |
| #31 | W1 failure after the insert keeps the request | S3 / P2 | Submission not atomic | Proposed: atomic submission, publish on commit | Open |
| #24 | Zero-recipient events stay pending | S3 / P2 | Producer publishes empty recipient lists | Proposed: producer skips them | Open |
| #38 | 500 for a non-object JSON body (login, W2) | S3 / P2 | `request.data.get` on a non-object | Proposed: serializer validation | Open |
| #23 | Read failure shows the empty state | S3 / P3 | Aggregated refresh clears the session | Proposed: retryable error | Open |
| #39 | 500 for `end_date` 9999-12-31 | S3 / P3 | Day loop passes `date.max` | Proposed: bound the interval | Open |
| #40 | Teamless manager notified of an invisible request | S3 / P3 | Recipient query matches `team_id IS NULL` | Proposed: require a team | Open |
| #19 | Worker image exits before consuming events | S3 / P1 | Runtime image needed Hex at start | Fixed in #20; retest passed | Closed |
| #22 | List latency miss (649.88 ms) | — | Concurrent load on the measuring machine | Not reproducible on an idle host | Closed (rejected) |

## 6. Residual risk

Initial scores from the [risk register](planning/RISK-REGISTER.md) (likelihood × impact); residual reassessed on 29 November against the executed evidence.

| Risk | Initial | Residual | Basis |
|---|---:|---:|---|
| PR-01 entitlement integrity | 25 | 25 | #25 open; regression ready |
| PR-02 confidentiality and permission | 20 | 15 | Access tests pass; #21 token revocation open |
| PR-03 concurrent integrity | 15 | 15 | #26 open |
| PR-04 interval correctness | 12 | 4 | BR-01/BR-02 tests, all 24 overlap combinations, mutation 99% |
| PR-05 state and repetition | 12 | 4 | State table, 409 on repeats, locked concurrent decisions |
| PR-06 API contract completeness | 12 | 6 | TCL7; #38, #39 open |
| PR-07 input acceptance | 12 | 8 | EP/BVA and 127 generated tests; #39 open |
| PR-08 usability and UI consistency | 12 | 9 | Request form repaired; #23 and screen findings open |
| PR-09 vulnerable dependencies | 12 | 12 | #21 open |
| PR-10 recovery and write consistency | 15 | 10 | REC-001/002 pass; #31 open |
| PR-11 policy and accounting ambiguity | 9 | 6 | Approval contract agreed; characterisations pinned |
| PR-12 notification side effects | 9 | 6 | #19 fixed; UC-07 passes; #24, #40 open |
| JR-01 data isolation and testware validity | 16 | 4 | Disposable profiles; development database unchanged in every run |
| JR-02 tooling and CI readiness | 16 | 9 | Gate enforced; SonarQube host availability caused reruns |
| JR-03 scope feasibility | 20 | 10 | 30/30 flows; scope decided by the team, not the instructor |
| JR-04 ownership, review, evidence | 12 | 8 | Reallocation; PR reviews; AI record |
| JR-05 release and CI side effects | 9 | 9 | Occurred: on the merge to `main` (29 Nov), the upstream Auto Patch Release workflow published release v1.0.0 on `e06349c`; the `do-not-merge` evidence PR #27 was closed unmerged |
| **Total** | **238** | **160** | Reduction index 32.8% |

## 7. Metrics snapshot ([quality metrics plan](planning/QUALITY-METRICS-PLAN.md))

One end-of-project snapshot; weekly reports were not kept during the project, so no trend is claimed.

- **Use-case flow coverage:** 30/30 (100%); 27/30 without characterisations.
- **API coverage:** TCL7; paths, operations, media types, parameters, status codes, body properties and flows all 100%.
- **Code coverage:** critical modules 100% statement and branch; whole measured backend 85.75% statements.
- **Mutation score:** 296/299 = 99.00%.
- **Static analysis:** SonarQube 0 bugs, 0 vulnerabilities, 0 code smells, 0 security issues, no security hotspots, 0% duplication, A ratings; quality gate "Area1 quality gate" passed ([SonarQube](evidence/area1/sonarqube/README.md)).
- **Defects:** 11 issues filed; 10 confirmed (3 S2, 7 S3) and 1 rejected; 1 fixed and closed; reopen rate 0%.
- **Defect density:** 6 confirmed server-side defects (#25, #26, #31, #38, #39, #40) in 279 non-blank lines of server business logic = 21.5 per KLOC.
- **Performance:** W1 POST p95 15–34 ms at 1 and 5 users; 0% failures.
- **Risk reduction index:** 32.8% (238 → 160).

## 8. Effort

Estimates are in [EFFORT-ESTIMATION](planning/EFFORT-ESTIMATION.md) (PERT, total expected 210.67 h). Actual effort, reported by each member:

| Member | Work | Estimate share (h) | Actual (h, approx.) | Variance (h) |
|---|---|---:|---:|---:|
| Member 1: Muhammad Bilal | A1 work packages, UC-07 and UC-08 | 75.7 | ~45 | −30.7 |
| Member 2: Eshal Fatima | A2 work packages, UC-01 and UC-02, management records | 77.5 | ~44 | −33.5 |
| Member 3: Rana Hanan Shafique | A3 work packages, UC-04 and UC-09 | 57.5 | ~40 | −17.5 |
| **Total** | | **210.7** | **~129** | **−81.7 (−38.8%)** |

Estimate share = the member's area work packages (A1 51.0 h, A2 52.8 h, A3 32.8 h) plus one third of WP-15 (21.0 h) and of the shared packages (53.0 h). Actual hours were reported by each member at the end of the project as approximate totals; per-package actuals were not logged, so the variance cannot be attributed to individual work packages. The estimates assumed manual work; the recorded AI assistance and the shared browser harness are the likely main reasons actual effort was lower.

## 9. AI use

AI assistants were used throughout and every use is recorded in [AI-USE-RECORD](AI-USE-RECORD.md): Claude Code (Members 2 and 3) and Codex (Members 1 and 3). The records state what the AI produced, what was checked, and what remains for student review.

## 10. Submission package

See [SUBMISSION](SUBMISSION.md) for the PDF contents, the ZIP build from a fresh clone of `main`, and the final checks.
