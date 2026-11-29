# Defect triage, 29 November 2026

Triage of every filed defect and of the unfiled Area 2 weaknesses. The decisions below were adopted by the team on 29 November 2026; no meeting was held. The scale and lifecycle are the [defect management plan](../planning/DEFECT-MANAGEMENT-PLAN.md):
- **S1** critical; **S2** major (wrong entitlement, unauthorized decision, invalid irreversible state, recovery corruption); **S3** moderate (recoverable, with a workaround); **S4** minor.
- **P1** next work; **P2** this milestone; **P3** later, with accepted residual risk; **P4** deferred.

The plan asks for independent reproduction before a severity is final. Severities of defects not yet independently reproduced were marked *provisional*; Member 2 confirmed all of them on 29 November 2026 ([checks](../evidence/defect-checks-2026-11-29/README.md)).

## Filed defects

| Issue | Defect | Decision: S / P | Rationale | Owner | Independent reproduction | Next state |
|---|---|---|---|---|---|---|
| [#25](https://github.com/eshalfatima2006/LeaveFlow/issues/25) DEF-A2-01 | Approval overdraws the allowance | **S2 / P1** | Material wrong entitlement in W2; release-blocking under EC-01 | Member 2 | Confirmed (Member 1, 27 Nov) | Assigned. Fix: balance check inside the decision transaction with the `LeaveBalance` row locked. Retest: DT-001 W2 R3 |
| [#26](https://github.com/eshalfatima2006/LeaveFlow/issues/26) DEF-A2-02 | Concurrent submissions bypass the overlap rule | **S2 / P1** | Invalid overlapping state in W1 (BR-02) | Member 2 | Confirmed (Member 1, 27 Nov, PostgreSQL) | Assigned. Write the API-INT-002 regression first, then the fix (employee-row lock plus exclusion constraint, RCA 2) |
| [#19](https://github.com/eshalfatima2006/LeaveFlow/issues/19) DEF-A3-01 | Notification worker image exits before consuming events | **S3 / P1** | Notifications are a secondary actor; W1 and W2 keep working, so S3, not S2. P1 because UC-07 cannot run without it | Member 3 (fixed) | Retest passed (Member 2, 29 Nov): image built, worker healthy, event read ([evidence](../evidence/defect-checks-2026-11-29/issue-24/)) | **Closed** |
| [#21](https://github.com/eshalfatima2006/LeaveFlow/issues/21) DEF-A3-02 | Dependencies flagged by pip-audit and npm audit | **S2 / P1** | 5 advisories apply to running code; one (DRF CVE-2026-114137) leaves a token valid after staff revoke it in Django Admin, an access-control failure ([applicability](../evidence/defect-checks-2026-11-29/issue-21-applicability.md)) | Member 3 | Applicability checked (Member 2, 29 Nov) | Assigned. Upgrade Django to 6.0.8 and DRF to 3.18.2, update the gateway lock, rerun the audit and suites |
| [#22](https://github.com/eshalfatima2006/LeaveFlow/issues/22) DEF-A3-03 | Five-user list p95 missed 500 ms once (649.88 ms) | — | Not reproduced on an idle host: p95 51.34 / 50.36 / 278.86 / 286.94 ms, 0% failures ([evidence](../evidence/defect-checks-2026-11-29/issue-22/results.json)); the original miss coincided with concurrent browser and audit work | Member 3 | Rerun (Member 2, 29 Nov): not reproduced | **Rejected (not reproducible)** |
| [#23](https://github.com/eshalfatima2006/LeaveFlow/issues/23) DEF-A3-04 | A failed list read shows "No requests found" and ends the session | **S3 / P3** | Wrong feedback with a workaround (sign in again); no data is lost | Member 3 | Confirmed (Member 2, 29 Nov, [evidence](../evidence/defect-checks-2026-11-29/issue-23/)) | Triaged; fix planned for a later milestone, residual risk accepted on PR-08 meanwhile |
| [#24](https://github.com/eshalfatima2006/LeaveFlow/issues/24) DEF-A3-05 | Zero-recipient events stay pending in the consumer group | **S3 / P2** | Stream backlog, no user-visible loss. Contract decided: the producer does not publish an event with no recipients; the worker's validation stays | Member 1 | Confirmed (Member 2, 29 Nov, [evidence](../evidence/defect-checks-2026-11-29/issue-24/result.json)) | Triaged. Fix in `events.py`; UC-07 tests assert only their own stream entries |
| [#31](https://github.com/eshalfatima2006/LeaveFlow/issues/31) DEF-A3-06 | A W1 failure after the insert returns 500 but keeps the request; the retry is refused | **S3 / P2** | The stored row is valid and visible, so not corruption; the error is wrong feedback plus a blocked retry. Expected result decided: **atomic submission**, as W2 already is | Member 3 | Confirmed (Member 2, 29 Nov, [evidence](../evidence/defect-checks-2026-11-29/issue-31/); pinned by the #31 characterisation test) | Triaged. Fix: the insert in `transaction.atomic()` with the event published on commit; regression next to REC-001 |

## Unfiled Area 2 weaknesses

| ID | Weakness | Decision | Rationale |
|---|---|---|---|
| DEF-A2-03 and DEF-A2-04 | Login and W2 return 500 for a non-object JSON body | **S3 / P2**, filed as **one** issue: [#38](https://github.com/eshalfatima2006/LeaveFlow/issues/38) | Same root cause (`request.data.get` on a non-object) in two views |
| DEF-A2-05 | W1 returns 500 for `end_date` 9999-12-31 | **S3 / P3**, filed: [#39](https://github.com/eshalfatima2006/LeaveFlow/issues/39) | Recoverable error with nothing written; low exposure |
| DEF-A2-06 | A teamless manager is notified of a request they cannot see | **S3 / P3**, filed: [#40](https://github.com/eshalfatima2006/LeaveFlow/issues/40) | Wrong recipient set for an edge configuration (GAP-08) |

Filed manually by the team on 29 November 2026.

## Effect on release

Three S2 defects are open, #25, #26 and #21, so the release decision stays **Hold** (EC-01, EC-03 and EC-08). #21 has the cheapest fix, a version upgrade.
