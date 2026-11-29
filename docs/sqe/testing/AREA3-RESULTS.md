# Area 3 verification results

Member 3 tested UC-04 and UC-09, the two use cases allocated in v0.2. UC-07 (then Member 2) and UC-08 (Member 1) were drafted on this branch and withdrawn on 28 November 2026 for their owners to automate (both Member 1 since 29 November 2026); their earlier results are kept only in the raw evidence and are not counted here. The tests use synthetic employees, disposable databases, loopback services, and the public application actions appropriate to each role. The evidence supports the Area 3 rubric and the local LeaveFlow demonstration. [Tracking issue #18](https://github.com/eshalfatima2006/LeaveFlow/issues/18) · [Area 3 PR #20](https://github.com/eshalfatima2006/LeaveFlow/pull/20)

## Browser flows and usability

The two use cases exercise filtered leave history and session recovery, and transfer of decision authority. Each mandatory flow has a stable ID and asserts its relevant persisted postcondition. The W1 usability task uses the keyboard to reach the leave type, dates, note, and submit button in order. It first verifies an explained date-order rejection and zero writes, then corrects the dates and confirms one pending row. The W2 usability task verifies that a manager sees the approval and that the same request and employee balance reflect the decision.

| Browser cases | Passed |
|---|---:|
| UC-04 | 5 / 5 |
| UC-09 | 5 / 5 |
| Member 3 assignment total | **10 / 10** (TC-UC04-E2 and TC-UC09-A2 are baseline characterisations) |
| Original UC-01 and UC-02 flows | 10 / 10 |

The combined browser run on 25 November passed all UC-04 and UC-09 cases and the original UC-01 and UC-02 flows. Its UC-07 failures and the separate UC-07 retest belong to the withdrawn drafts and are not counted. The Django team regression passed 53 of 53 and the production frontend build passed. [Evidence index](../evidence/area3-2026-11-25/README.md)

### Notification image defect

The defect was found while running the draft UC-07 flows in Member 3's isolated notification environment. The live, new-request, and offline notification flows failed. Redis held 52 events and had no worker consumer group. The built worker image exited at startup when Mix tried to load dependencies through Hex, which was present only in the build stage.

The Dockerfile now assembles a self-contained OTP release. The rebuilt image started and created the consumer group with one consumer and zero pending entries. Add the isolated build-and-start smoke check to changes touching the notification packaging. Severity high, priority P1, risk PR-12. [Defect #19](https://github.com/eshalfatima2006/LeaveFlow/issues/19). *29 Nov 2026: retest passed with the rebuilt image (triaged S3 / P1) and #19 is closed ([checks](../evidence/defect-checks-2026-11-29/README.md)).*

The combined run also found five unrelated submission events pending with `invalid_recipients`. Django can produce an empty recipient list and the worker requires at least one recipient. UC-07 tests should verify only the stream entries they create, or run on a clean Redis instance. Decide the zero-recipient contract before changing the producer or consumer. Severity medium, priority P2, risk PR-12. [Defect #24](https://github.com/eshalfatima2006/LeaveFlow/issues/24)

### Observed workflow limitations

- **UC-04 loading feedback, medium severity, PR-08.** A failed requests read produces the same empty state as a successful response containing zero requests. The aggregated refresh rejects when one read fails, and the bootstrap handler clears authentication. The test records the misleading state, verifies unchanged rows, and proves the list recovers after sign-in. Preserve an authenticated session across a transient load failure and show a localized retryable error. [Defect #23](https://github.com/eshalfatima2006/LeaveFlow/issues/23)
- **Handover to the UC-08 owner (Member 1), policy review under PR-01.** While drafting UC-08, Member 3 observed that the admin form accepts a new allowance of two days for an employee who has already used three, leaving an available balance of −1. This is not counted as Area 3 evidence; the UC-08 owner should verify it.

## Accessibility findings and repair

Authenticated AxeBuilder scans and Lighthouse snapshots cover the request form, decision queue, employee records, notifications, and both admin forms. The screen labels below name the use case each screen belongs to; screen audits are Area 3 usability work regardless of the use-case owner. The report treats a rule surfaced by both tools on the same screen as one finding. The underlying raw reports retain the tool-specific nodes and results. [Lighthouse user-flow documentation](https://github.com/GoogleChrome/lighthouse/blob/main/docs/user-flows.md)

Severity and risk are proposals under the [defect management plan](../planning/DEFECT-MANAGEMENT-PLAN.md) scale until shared triage.

| Finding | Affected element and user impact | Proposed severity / risk | Disposition |
|---|---|---|---|
| Text contrast | The request form’s helper copy and optional-field label were too light on the card. Other screens include muted sidebar, status, and table text. Users with low vision can miss context or status. | S3 Moderate (open on other screens; fixed on the request form) / PR-08 | Darkened the request form’s two text classes and rescanned the same authenticated state. Review the selectors listed in the evidence for contrast on other pages. |
| Visible and accessible names differ | The LeaveFlow brand button displayed the product name while its accessible name conveyed only the destination. Voice-control users could have trouble invoking the visible label. | S4 Minor (fixed) / PR-08 | Preserved the visible label as the button’s name and the localized destination as its tooltip. |
| Notification count label | `.notification-trigger` presents a visible count that its accessible name omits on the review queue and notification panel. Voice-control users may have difficulty addressing the visible label, and screen-reader users may miss the count. | S3 Moderate (open) / PR-08, PR-12 | Include the localized count in the trigger name and verify plural forms. |
| Landmarks and keyboard focus | The dashboard content lacked a main landmark and the request modal lacked a named dialog and focus management. Keyboard and screen-reader users could continue into background controls. | S3 Moderate (fixed; blocked keyboard completion of W1, EC-06) / PR-08 | Added the main landmark, a named modal dialog, initial focus, focus containment, Escape, focus return, and an announced validation error. |
| ARIA attributes on admin help icons | Django Admin’s group and permission filter labels contain decorative help tooltip icons with unsupported ARIA attributes. Assistive technology may announce inconsistent help. | S4 Minor (open; third-party Django Admin markup) / PR-08, PR-09 | Review the Django markup after the planned dependency update. If the issue persists, use a semantic description attached to each labelled control. |
| Robots document | The development SPA serves its HTML fallback for `/robots.txt`. Lighthouse flags the result as invalid. | S4 Minor (open) / none: SEO configuration, no workflow risk | Add an explicit deployment robots policy for private workflow screens. This is an SEO configuration item. |
| Admin page descriptions | The two authenticated Django Admin forms have no meta description. Lighthouse flags the documents for missing search summaries. | S4 Minor (open) / none: private admin pages | Document the intended indexing policy for private admin pages before adding page metadata. |

The before-and-after request-form scan used the same viewport, synthetic fixture, locale, and Chrome major version. Lighthouse accessibility improved from **96 to 100** and axe violation rules dropped from **3 to 0**. Best practices stayed at **100** and SEO at **80**. The follow-up Playwright run passed the five original W1 flows, the keyboard task, and the final screen audit. The fix preserved the approval and submission contracts, English/Italian strings, and existing reduced-motion behavior.

| Authenticated screen | Lighthouse accessibility | Best practices | SEO | axe violation rules |
|---|---:|---:|---:|---:|
| UC-01 request form after repair | 100 | 100 | 80 | 0 |
| UC-02 review queue | 95 | 100 | 80 | 2 |
| UC-04 own records | 95 | 100 | 80 | 1 |
| UC-07 notification panel | 95 | 100 | 80 | 2 |
| UC-08 entitlement form | 100 | 100 | 80 | 0 |
| UC-09 user form | 97 | 100 | 80 | 1 |

## Defensive security

### Access matrix

| Role | Ordinary application action | Expected | Observed | Persisted check |
|---|---|---:|---:|---|
| Employee | Submit a corrected request | 201 | 201 | One owned pending row |
| Employee | Attempt to decide the employee's own request | 403 | 403 | Row snapshot unchanged |
| Team manager | Approve a visible teammate’s pending request | 200 | 200 | Same row, actor recorded, balance charged once |
| Team manager | Attempt to decide a request from another team | 404 | 404 | No visible action and unchanged rows |

Django’s protected decision view checks the role, then scopes the object lookup by team. The browser cases observe both denied outcomes and persisted state. The Django Admin check also distinguishes staff from a nonstaff employee, then verifies that the local authenticated admin session cookie is HttpOnly, SameSite=Lax, and available over the local HTTP profile. The deployed Django secure-cookie settings are configured separately. ZAP observed a missing HttpOnly flag on the CSRF cookie, which is a different cookie from the admin session cookie. [Authorization source](../../../backend/leave/views.py) · [Cookie configuration](../../../backend/config/settings.py)

### ZAP passive observations

ZAP 2.17.0 proxied the five Playwright checks, including both workflow tasks, and captured both application origins. The passive queue drained before reporting. Findings with equivalent causes are grouped below. The report records local observations and uses the application and proxy configuration to inform triage.

| Observation | Severity and risk | Impact and correction |
|---|---|---|
| CSP and frame protection headers | Medium, PR-02 and JR-01 | Local preview responses lack some browser-side defensive headers. Configure CSP and a frame policy at the deployed serving boundary and verify the final response headers. |
| Version disclosure and missing content-type protection | Low, PR-02 and JR-01 | Local development servers expose runtime metadata and some responses lack an explicit MIME-sniffing directive. Verify server header minimization and `X-Content-Type-Options: nosniff` in the target environment. |
| CSRF cookie scan alert | Low scanner observation | ZAP’s flag applies to `csrftoken`. The browser separately verified HttpOnly on `sessionid`. Keep correct token handling in the admin form and verify deployment cookie settings with HTTPS. |
| Authentication detection and reflected form attributes | Informational | ZAP identified normal login/session traffic and reported potentially controllable HTML attributes. These passive observations establish neither a bypass nor script execution. Retain the source and browser role evidence. |

### Dependency audit

pip-audit checked 11 installed backend distributions. Django 6.0.7 and Django REST Framework 3.17.1 had advisories. The audit reported fixes in the respective newer compatible release lines. npm audit reported six high-severity frontend package entries, 11 gateway entries (three critical, five high, three moderate), and two high-severity browser-tool entries. Gateway runtime dependencies such as `proxy-addr` and `zod` need exposure triage. Vitest and tinypool need separate test-tool triage. These counts describe the report entries by ecosystem. Risk PR-09 remains open. Adjust the pinned requirements and locks in the dependency update, then rerun the audit and affected tests. [Dependency issue #21](https://github.com/eshalfatima2006/LeaveFlow/issues/21)

## Performance and recovery

The measured operation was `GET /api/requests/` using a team manager and 20 persisted synthetic requests. All runs used the same disposable backend and unchanged dataset, with 70 seconds per constant-VU workload. The limits were set in advance at p95 ≤ 500 ms and unexpected failures < 1%. Authentication in k6 setup was excluded from the operation metrics. [Protocol](AREA3-PERFORMANCE-PROTOCOL.md)

| Workload | Repeat | p95 (ms) | Requests/s | Unexpected failures | Result |
|---|---:|---:|---:|---:|---|
| 1 VU | 1 | 42.63 | 4.39 | 0.00% | Both limits met |
| 1 VU | 2 | 155.95 | 3.91 | 0.00% | Both limits met |
| 5 VUs | 1 | 649.88 | 10.22 | 0.00% | Latency limit missed |
| 5 VUs | 2 | 261.00 | 16.38 | 0.00% | Both limits met |

The first five-user run failed the p95 threshold with k6 exit code 99. Browser and audit work ran on the same development machine during the measurement window, so the source of the run-to-run latency variation remains undetermined. Repeat on an idle host and trace Django list serialization and per-row calculations before selecting an optimization. This list workload does not match EC-09, which specifies valid POST requests. [Performance issue #22](https://github.com/eshalfatima2006/LeaveFlow/issues/22). *29 Nov 2026: rerun on an idle host, all four runs within budget (p95 50.36–286.94 ms), so the miss did not reproduce and #22 is closed as not reproducible ([checks](../evidence/defect-checks-2026-11-29/README.md)).*

### EC-09 W1 submission workload (28 November 2026)

The measured operation was a valid one-day W1 submission, `POST /api/requests/`. Each VU signed in as its own synthetic employee and requested a new working day on every iteration, so no submission overlapped another. Every run started from a fresh disposable database with the same initial data, ran 70 seconds at constant load, and used the same p95 ≤ 500 ms and < 1% budgets. No other test workload was started during the measurement. [Evidence](../evidence/area3-performance-submit-2026-11-28/README.md)

| Workload | Repeat | p95 (ms) | Requests/s | Unexpected failures | Rows stored / successful submissions | Result |
|---|---:|---:|---:|---:|---:|---|
| 1 VU | 1 | 16.53 | 4.68 | 0.00% | 328 / 328 | Both limits met |
| 1 VU | 2 | 15.23 | 4.69 | 0.00% | 329 / 329 | Both limits met |
| 5 VUs | 1 | 34.26 | 22.51 | 0.00% | 1583 / 1583 | Both limits met |
| 5 VUs | 2 | 33.64 | 22.53 | 0.00% | 1586 / 1586 | Both limits met |

Every stored row was pending and the count matched the accepted submissions in each run. Limits of this evidence: one WSL machine, the single-process development server and SQLite; distinct employees per VU, so same-employee contention is not exercised (that is API-INT-002, #26). The list workload's 649.88 ms miss (#22) is a separate read measurement; it did not reproduce on an idle host on 29 November and #22 is closed.

The controlled W2 recovery test passed. It raises a dependency error after the decision write and before commit, verifies HTTP 500 and the original pending row and allowance, removes the fault, then approves the same record. A duplicate attempt returns 409 and preserves the first approval’s audit fields and one balance charge. This evidence applies to the disposable SQLite test profile.

The controlled W1 recovery test (REC-001, `tests/team/integration/test_submission_recovery.py`, added 28 November 2026) passed. It raises a database error before the insert and verifies HTTP 500, no new row, no published event and an unchanged balance. The same payload is then retried once: 201, exactly one pending request owned by the employee, one event and an unchanged balance. A third identical submission is refused with 400 and writes nothing.

**Observed recovery gap (W1 after the insert), proposed S3 Moderate / PR-10.** A probe that let the insert succeed and then raised the same error returned HTTP 500, but the request row remained stored, because submission does not run in a transaction. Retrying the same payload was refused with 400 `Esiste già una richiesta sovrapposta.` The employee is told the submission failed while it exists, and cannot resubmit. The W2 decision path is atomic and does not show this. The probe ran once on the disposable SQLite profile and was not kept as a test; the expected result (atomic submission, or an idempotent retry) is still to be agreed. [Defect #31](https://github.com/eshalfatima2006/LeaveFlow/issues/31).

## Release decision

**Hold release.** *Triage, 29 Nov 2026 ([sheet](../defects/TRIAGE-SHEET.md)): S2 defects #25, #26 and #21 are open, so Hold stands; #23, #24 and #31 are S3, #19 is closed and the list-latency miss #22 did not reproduce on an idle host ([checks](../evidence/defect-checks-2026-11-29/README.md)).* EC-06 has browser flow evidence for all 30 mandatory flows: 30/30 executed and passed, or 27/30 without the three characterisations TC-UC04-E2, TC-UC09-A2 and TC-UC08-A2 ([Member 1 clean rerun](../evidence/browser/member1-uc07-uc08-2026-11-29/clean-rerun/flow-coverage.md)). A verified request-form improvement is also recorded, with serious accessibility findings still open on other screens. EC-08 has the required observed access checks, passive evidence, and dependency inventories, with the applicable runtime advisories open as S2 #21. EC-09 has four W1 submission repeats within both budgets, a list workload that met the budget on an idle host, and successful W1 and W2 recovery tests; the W1 after-insert recovery gap (#31, S3) remains open. See the [Area 3 verification guide](AREA3-VERIFICATION.md) for reproducible commands.
