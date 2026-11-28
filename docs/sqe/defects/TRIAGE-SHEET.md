# Defect triage, 29 November 2026

Triage of every filed defect and of the unfiled Area 2 weaknesses. The decisions below were adopted by the team on 29 November 2026; no meeting was held. The scale and lifecycle are the [defect management plan](../planning/DEFECT-MANAGEMENT-PLAN.md):
- **S1** critical; **S2** major (wrong entitlement, unauthorized decision, invalid irreversible state, recovery corruption); **S3** moderate (recoverable, with a workaround); **S4** minor.
- **P1** next work; **P2** this milestone; **P3** later, with accepted residual risk; **P4** deferred.

The plan asks for independent reproduction before a severity is final. Severities of defects not yet independently reproduced are marked *provisional* and become final when the named reproducer confirms them.

## Filed defects

| Issue | Defect | Decision: S / P | Rationale | Owner | Independent reproduction | Next state |
|---|---|---|---|---|---|---|
| [#25](https://github.com/eshalfatima2006/LeaveFlow/issues/25) DEF-A2-01 | Approval overdraws the allowance | **S2 / P1** | Material wrong entitlement in W2; release-blocking under EC-01 | Member 2 | Confirmed (Member 1, 27 Nov) | Assigned. Fix: balance check inside the decision transaction with the `LeaveBalance` row locked. Retest: DT-001 W2 R3 |
| [#26](https://github.com/eshalfatima2006/LeaveFlow/issues/26) DEF-A2-02 | Concurrent submissions bypass the overlap rule | **S2 / P1** | Invalid overlapping state in W1 (BR-02) | Member 2 | Confirmed (Member 1, 27 Nov, PostgreSQL) | Assigned. Write the API-INT-002 regression first, then the fix (employee-row lock plus exclusion constraint, RCA 2) |
| [#19](https://github.com/eshalfatima2006/LeaveFlow/issues/19) DEF-A3-01 | Notification worker image exits before consuming events | **S3 / P1** | Notifications are a secondary actor; W1 and W2 keep working, so S3, not S2. P1 because UC-07 cannot run without it | Member 3 (fixed) | Pending: Member 1 | Fixed (PR #20) → Retest. Member 1 builds the image and checks that the consumer group is created, as part of the UC-07 setup |
| [#21](https://github.com/eshalfatima2006/LeaveFlow/issues/21) DEF-A3-02 | Dependencies flagged by pip-audit and npm audit | **S3 / P2** *(provisional)* | No advisory has been shown to apply to code paths the app uses; rises to S2 if one does | Member 3 | n/a (tool output) | Triaged. Split runtime (Django, DRF, gateway) from test-only tools; check applicability; update the pinned versions and rerun the audit |
| [#22](https://github.com/eshalfatima2006/LeaveFlow/issues/22) DEF-A3-03 | Five-user list p95 missed 500 ms once (649.88 ms) | **S3 / P3** *(provisional)* | One miss in four runs on a busy machine; the POST workload met the budget | Member 3 | Pending: rerun on an idle host | Triaged. Rerun the list workload on an idle host; if it does not reproduce, Rejected (not reproducible) with that evidence |
| [#23](https://github.com/eshalfatima2006/LeaveFlow/issues/23) DEF-A3-04 | A failed list read shows "No requests found" and ends the session | **S3 / P3** *(provisional)* | Wrong feedback with a workaround (sign in again); no data is lost | Member 3 | Pending: Member 2 | Triaged; fix planned for a later milestone, residual risk accepted on PR-08 meanwhile |
| [#24](https://github.com/eshalfatima2006/LeaveFlow/issues/24) DEF-A3-05 | Zero-recipient events stay pending in the consumer group | **S3 / P2** *(provisional)* | Stream backlog, no user-visible loss. Contract decided: the producer does not publish an event with no recipients; the worker's validation stays | Member 1 | Pending: Member 1 (during UC-07) | Triaged. Fix in `events.py`; UC-07 tests assert only their own stream entries |
| [#31](https://github.com/eshalfatima2006/LeaveFlow/issues/31) DEF-A3-06 | A W1 failure after the insert returns 500 but keeps the request; the retry is refused | **S3 / P2** *(provisional)* | The stored row is valid and visible, so not corruption; the error is wrong feedback plus a blocked retry. Expected result decided: **atomic submission**, as W2 already is | Member 3 | Pending: Member 2 | Triaged. Fix: the insert in `transaction.atomic()` with the event published on commit; regression next to REC-001 |

## Unfiled Area 2 weaknesses

| ID | Weakness | Decision | Rationale |
|---|---|---|---|
| DEF-A2-03 and DEF-A2-04 | Login and W2 return 500 for a non-object JSON body | **S3 / P2**, file as **one** issue | Same root cause (`request.data.get` on a non-object) in two views |
| DEF-A2-05 | W1 returns 500 for `end_date` 9999-12-31 | **S3 / P3**, file | Recoverable error with nothing written; low exposure |
| DEF-A2-06 | A teamless manager is notified of a request they cannot see | **S3 / P3**, file | Wrong recipient set for an edge configuration (GAP-08) |

The issues are filed manually by the team.

## Effect on release

Two S2 defects, #25 and #26, are open, so the release decision stays **Hold** (EC-01 and EC-03).
