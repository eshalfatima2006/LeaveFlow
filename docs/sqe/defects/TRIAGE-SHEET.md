# Defect triage sheet

Prepared on 29 November 2026 as input to the shared triage meeting. It lists every filed defect and the unfiled Area 2 weaknesses, so the meeting only has to confirm or change values. The scale and lifecycle are the [defect management plan](../planning/DEFECT-MANAGEMENT-PLAN.md):
- **S1** critical; **S2** major (wrong entitlement, unauthorized decision, invalid irreversible state, recovery corruption); **S3** moderate (recoverable, with a workaround); **S4** minor.
- **P1** next work; **P2** this milestone; **P3** later, with accepted residual risk; **P4** deferred.

The plan asks for independent reproduction before a severity is final.

The "Starting point" column is a suggestion for discussion, not a decision. The "Decision" columns are filled in at the meeting.

## Filed defects

| Issue | Defect | Proposed (by finder) | Independent reproduction | Starting point and question for the meeting | Decision: S / P | Owner | Next state |
|---|---|---|---|---|---|---|---|
| [#25](https://github.com/eshalfatima2006/LeaveFlow/issues/25) DEF-A2-01 | Approval overdraws the allowance | S2 / P1, PR-01 | Confirmed (Member 1, 27 Nov) | Confirm S2 / P1. Release-blocking under EC-01. Who fixes, and by when? The DT-001 W2 R3 regression exists | | | |
| [#26](https://github.com/eshalfatima2006/LeaveFlow/issues/26) DEF-A2-02 | Concurrent submissions bypass the overlap rule | S2 / P1, PR-03 | Confirmed (Member 1, 27 Nov, PostgreSQL) | Confirm S2 / P1. The API-INT-002 regression is not written yet. Fix now, or accept with residual risk? | | | |
| [#19](https://github.com/eshalfatima2006/LeaveFlow/issues/19) DEF-A3-01 | Notification worker image exits before consuming events | High / P1, PR-12 | Not yet | Fix merged in PR #20, so this is ready for **Fixed → Retest**. Who does the independent retest (build image, consumer group created)? | | | |
| [#21](https://github.com/eshalfatima2006/LeaveFlow/issues/21) DEF-A3-02 | Dependencies flagged by pip-audit and npm audit | None proposed, PR-09 | n/a (tool output) | S3 until an advisory is shown to apply to code we run; S2 if one does. Split runtime (Django, DRF, gateway) from test-only tools? | | | |
| [#22](https://github.com/eshalfatima2006/LeaveFlow/issues/22) DEF-A3-03 | Five-user list p95 missed 500 ms once (649.88 ms) | None proposed, JR-01 / PR-03 | Not yet | One miss out of four, on a busy machine; the POST workload met the budget. Rerun on an idle host first: keep as S3 / P3, or reject if it doesn't reproduce? | | | |
| [#23](https://github.com/eshalfatima2006/LeaveFlow/issues/23) DEF-A3-04 | A failed list read shows "No requests found" and ends the session | Medium, PR-08 | Not yet | S3 (wrong feedback, recovers on sign-in). P2 or P3? | | | |
| [#24](https://github.com/eshalfatima2006/LeaveFlow/issues/24) DEF-A3-05 | Zero-recipient events stay pending in the consumer group | Medium / P2, PR-12 | Not yet | S3. First agree the contract: should a zero-recipient event be skipped by the producer or acknowledged by the worker? | | | |
| [#31](https://github.com/eshalfatima2006/LeaveFlow/issues/31) DEF-A3-06 | A W1 failure after the insert returns 500 but keeps the request; the retry is refused | S3 / P2, PR-10 | Not yet (one probe) | S3 or S2? S2 covers "recovery corruption in a selected workflow"; the row is valid but the user is told it failed. Also agree the expected result: atomic submission or an idempotent retry | | | |

## Unfiled Area 2 weaknesses

These are in [DEFECT-RECORDS](DEFECT-RECORDS.md) with tests that pin them, but have no GitHub issue.

| ID | Weakness | Proposed | Question for the meeting | Decision |
|---|---|---|---|---|
| DEF-A2-03 | Login returns 500 for a non-object JSON body | S3 / P2, PR-06 | File as an issue, or record as accepted? | |
| DEF-A2-04 | W2 returns 500 for a non-object JSON body | S3 / P2, PR-06 | Same root cause as 03: one issue or two? | |
| DEF-A2-05 | W1 returns 500 for `end_date` 9999-12-31 | S3 / P3, PR-06 | File, or accept? | |
| DEF-A2-06 | A teamless manager is notified of a request they cannot see | S3 / P3, PR-12 | File, or accept? | |

## After the meeting

- Record the date, who attended, and each decision in [DEFECT-RECORDS](DEFECT-RECORDS.md), replacing "Triage: PENDING".
- Move each issue to its agreed state (Triaged, Assigned, Fixed → Retest, Deferred or Rejected), with the reason.
- Update the residual risk per risk in the [risk register](../planning/RISK-REGISTER.md).
- Revisit the release decision in [AREA3-RESULTS](../testing/AREA3-RESULTS.md#release-decision): S1 and S2 defects that are still open block release.
