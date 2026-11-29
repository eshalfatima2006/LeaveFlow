# Proposed ownership and peer review

## Reallocation, 29 November 2026

All three members agreed to move **UC-01 to Member 2** and **UC-07 to Member 1**, so that each member's two use cases are the ones committed under their own identity. UC-01 and UC-02 were both automated in Member 2's commit `433a9e6` (B1, 23 November 2026, AI-assisted), and no history is rewritten. Member 1 now automates and commits UC-07 and UC-08. The resulting allocation: **Member 1** UC-07, UC-08; **Member 2** UC-01, UC-02; **Member 3** UC-04, UC-09. This supersedes the v0.2 allocation where they differ; the earlier notes below are kept as history.

**28 November 2026 (Member 3).** The 25 November note on the Area 3 branch assigned UC-07 and UC-08 to Member 3; no separate record of that decision exists. Member 3 withdrew UC-07 and UC-08 from the Area 3 branch on 28 November 2026. The v0.2 allocation below applies: UC-07 belongs to Member 2 and UC-08 to Member 1, each automated and committed by its owner (29 Nov 2026: UC-07 reallocated to Member 1, see above). Member 3 keeps UC-04 and UC-09 and the Area 3 work (authenticated Lighthouse and axe-core checks, the passive security assessment, k6 and controlled recovery). The isolated notification environment and admin helpers built on the branch remain available to the UC-07 and UC-08 owners. All three members still need to acknowledge the allocation (*29 Nov 2026: acknowledged by all three members with the reallocation above*). *28 Nov 2026: the team decided D-1 and D-2 in scope, so UC-07, UC-08 and UC-09 are required ([scope decision](../requirements/USE-CASE-SPECIFICATIONS.md#status-and-approval)).*

Version0.1, 22 November 2026; **allocation NOT CONFIRMED**. Three members are required. No existing project record inspected confirms the complete membership/roll numbers or their agreed areas; consequently this plan uses Member1/Member2/Member3 and A1/A2/A3, rather than treating the names in prompt.md as confirmed records. Students must fill names/rolls/section and acknowledge allocation before implementation ownership is reported as agreed. *29 Nov 2026: Member 1 Muhammad Bilal (24i-3168), Member 2 Eshal Fatima (24i-3152), Member 3 Rana Hanan Shafique (24i-3169); section BSE-5A; allocation acknowledged.* *v0.2 (24 Nov 2026): use-case allocation updated below; still PROPOSED until all three members acknowledge it.*

| Area / proposed member | Accountable outputs | Cross-review | Agreement |
|---|---|---|---|
| A1 / Member 1, Muhammad Bilal (`Bilalmughal-07`) | SonarQube metrics, manual CFG/complexity comparison, unit/statement/branch coverage, MCC/MC/DC, mutation operators/survivors, strict PR CI gates | A2 reviews rule/coverage assertions; A3 reviews CI evidence | Agreed (29 Nov 2026) |
| A2 / Member 2, Eshal Fatima (`eshalfatima2006`) | Accurate OpenAPI, API EP/BVA/decision/state/integration tests, generator and two-constraint regeneration; returned-ID persistence readback | A1 reviews generator/rule combinations; A3 reviews HTTP/oracle evidence | Agreed (29 Nov 2026) |
| A3 / Member 3, Rana Hanan Shafique (`ranahananshafique`) | Playwright architecture/use cases, task/keyboard/accessibility, local passive security/dependency audit, k6 and recovery | A2 reviews persistence/load datasets; A1 reviews failure/transaction controls | Agreed (29 Nov 2026) |

> **v0.1 allocation — superseded on 24 Nov 2026 (kept as record):** A3 coordinates browser infrastructure, **not all six UCs alone**. Proposed distribution preserving Phase1 candidates: Member1 UC-01/UC-04, Member2 UC-02/UC-05, Member3 UC-03/UC-06. UC-04–06 distinctness is unapproved; even UC-02/03 separation needs review under actor-goal interpretation. Allocation is conditional on six accepted goals and each member writing/automating two with main+≥2 alternatives+≥2 exceptions. Reallocate after scope/skill/capacity discussion without relabelling variations as new goals. Each author must explain their implementation and assertions in the viva; cross-area learning is mandatory.

## Use-case allocation and shared responsibilities (v0.2, PROPOSED)

Catalog and flows: [USE-CASE-SPECIFICATIONS.md](../requirements/USE-CASE-SPECIFICATIONS.md). Each member specifies, automates, explains and **commits** their own two use cases (5 flows each).

| Member (area) | Use cases | Status (updated 29 Nov 2026) | Shared responsibilities |
|---|---|---|---|
| Member 1 (A1: white-box, mutation, Sonar, CI) | UC-07 Receive notifications; UC-08 Maintain entitlement (reallocated 29 Nov) | UC-07 and UC-08 5/5 passed; SUP-UC07-01 passed; OBS-UC08-01 observed | Uses the isolated notification environment for UC-07 (Member 3's `tests/team/browser/notifications.compose.yml`, with Member 3 support); admin fixtures for UC-08/UC-09 with Member 3; INC-02 with Member 3; fork CI and auto-release guard (JR-05) |
| Member 2 (A2: API, functional, integration, generated tests) | UC-01 Submit leave; UC-02 Decide pending request (reallocated 29 Nov) | UC-01 and UC-02 5/5 each automated and passed in B1 (commit `433a9e6`) | RTM upkeep; same-record integration API-INT-001/002 |
| Member 3 (A3: browser infrastructure, usability, security, performance, reliability) | UC-04 Review own record; UC-09 Change approving team | UC-04 and UC-09 5/5 each automated and passed (Area 3, 25 Nov; see [results](../testing/AREA3-RESULTS.md)) | Playwright harness owner (`tests/team/browser/`); INC-01; browser evidence conventions; admin fixtures with Member 1 |

**Attribution rule (assignment p5, "every member commits their own work").** As of 24 Nov 2026 every SQE commit in this repository is authored under a single identity, including the AI-assisted B1 automation of UC-01/UC-02. From now on:

- each owner commits their own subsequent work from their own identity;
- reviews are recorded on pull requests;
- no history is rewritten and no co-author lines are added for attribution;
- the owners of UC-01 (Member 1) and UC-02 (Member 2) must review, rerun and be able to explain the existing B1 tests, and record that review. *29 Nov 2026: both are now Member 2's. Rerun by Member 2 on 29 Nov 2026 (two runs, 10/10 each, development database unchanged) and all ten tests reviewed by Member 2 against the specification; see [the rerun and review record](../evidence/browser/member2-review-2026-11-29/README.md). Member 2's own confirmation is recorded on the pull request.*

## RACI-style collaboration matrix

R=does work, A=answerable owner, C=consulted reviewer, I=informed. For shared management, the lead rotates by report/session; record the actual lead before work so “shared” does not mean unowned. Allocation is proposed; no human agreement implied.

| Deliverable/activity | A1 | A2 | A3 |
|---|---|---|---|
| Static/CFG, white-box, MCC/MC/DC | A/R | C | I |
| Mutation and CI/gate evidence | A/R | C | C |
| OpenAPI/generator/API/decision/state | C | A/R | C |
| Shared-record integration | C | A/R | R (browser readback support) |
| Browser framework and UC review | C; R own two UCs | C; R own two UCs | A/R framework; R own two UCs |
| Accessibility/task/keyboard and before/after fix | C | C | A/R |
| Security/passive audit and access matrix | C | R API controls | A/R |
| k6 datasets and performance | C | R data review | A/R |
| Controlled write failure/recovery | R transaction review | R persisted assertions | A/R orchestration |
| Scope, requirements, strategy, risk/criteria/RTM | R (lead rotates) | R (lead rotates) | R (lead rotates) |
| Defect triage, 5Whys/fishbone/Pareto | R; A for own area defect | R; A for own area defect | R; A for own area defect |
| Weekly GQM/effort/completion/PDF/ZIP | R (lead rotates) | R (lead rotates) | R (lead rotates) |
| Release/hold decision, AI disclosure and viva | A/R shared review | A/R shared review | A/R shared review |

Shared accountability in final decision is intentional: record all three actual approvals or unresolved disagreements. Each artifact still has a named session lead and independent reviewer in its revision history. See [TEST-PLAN](TEST-PLAN.md) for release/hold process and [DEFECT-MANAGEMENT-PLAN](DEFECT-MANAGEMENT-PLAN.md) for individual defect ownership.

## Review and contribution procedure

Before execution, members confirm identities/section, chosen areas, availability, six UC goals, peer reviewers and estimates. Review scope/oracles with source, not only generated prose. One reviewer checks arithmetic/IDs/evidence, another samples technical assertions and gate limitations; record actual changes and review dates only when they occur. Students own PR reviews, protected-main decisions and genuine commits; no credential sharing, artificial author attribution or token contributions. Authorship reflects work actually performed, while AI drafting remains disclosed.

At every week-end reporting session, compare area hours and blockers, redistribute future work with agreement and leave past actual effort unchanged. All three participate in requirements, planning, risk, traceability, defect lifecycle/RCA, metrics, completion, peer reviews, AI record and viva rehearsal. Every member should rerun another area's selected test and explain why it asserts persisted state. Do not infer team approval from an AI-generated ownership table or a commit containing draft documentation.
