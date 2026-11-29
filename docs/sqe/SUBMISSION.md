# Submission package

The final steps and checks for handing in the project, following the completion handoff in the [execution roadmap](planning/EXECUTION-ROADMAP.md#completion-and-submission-handoff). The results themselves are in the [completion report](COMPLETION-REPORT.md).

## 1. Before packaging

1. **Release `dev` to `main`.** Open a pull request from `dev` to `main`, let the six required checks pass, get one approval and merge it with a merge commit. The package is built from `main`.
2. **Close the finished work-item issues**, each owner by hand with a link to the PR that completed it: #5, #7 and #9 (Member 2, PR #10); #11 to #16 (Member 1, PR #17); #18 (Member 3, PR #20); #35 and #36 (Member 1, PR #37). Leave the open defects (#21, #23 to #26, #31, #38 to #40) open: they are the reasons for the Hold decision.
3. **Fill in the actual effort** in [section 8 of the completion report](COMPLETION-REPORT.md#8-effort) and the roll numbers in section 1.

## 2. ZIP

Name: `Project_<roll1>_<roll2>_<roll3>_<section>.zip`, using the real roll numbers and section.

Build it from a **fresh clone**, so the `.git` history is included and local files are not:

```bash
git clone https://github.com/eshalfatima2006/LeaveFlow.git LeaveFlow
cd LeaveFlow && git switch main && git log --oneline -1 && cd ..
zip -r Project_<roll1>_<roll2>_<roll3>_<section>.zip LeaveFlow
```

A fresh clone contains the source, `.git`, the CI workflow, tests, scripts, evidence and documentation. It leaves out what must not be submitted: `node_modules/`, virtual environments, `backend/db.sqlite3`, local evidence runs and any untracked files such as `prompt.md`. Check the archive afterwards:

```bash
unzip -l Project_*.zip | grep -E "\.git/HEAD|ci.yml|COMPLETION-REPORT" | head
unzip -l Project_*.zip | grep -E "node_modules|db.sqlite3|\.venv|prompt.md" || echo "no excluded files"
```

## 3. PDF

Name: `Project_<roll1>_<roll2>_<roll3>_<section>.pdf`. The roadmap requires these sections; each maps to a document in the repository.

| PDF section | Source |
|---|---|
| Cover: project, members, roll numbers, section, date, repository link | [Completion report §1](COMPLETION-REPORT.md#1-team-and-areas) |
| Scope and deviations | [§2](COMPLETION-REPORT.md#2-scope-and-deviations), [SCOPE](requirements/SCOPE.md) |
| Risks | [Risk register](planning/RISK-REGISTER.md), [§6 residual](COMPLETION-REPORT.md#6-residual-risk) |
| Management and traceability | [Test plan](planning/TEST-PLAN.md), [RTM](planning/REQUIREMENTS-TRACEABILITY-MATRIX.md), [exit criteria](planning/ENTRY-EXIT-CRITERIA.md) |
| Area ownership | [Team ownership](planning/TEAM-OWNERSHIP.md) |
| Findings per area, with root cause, severity, risk and fix | [§5 defects](COMPLETION-REPORT.md#5-defects), [defect records](defects/DEFECT-RECORDS.md), [RCA 1](defects/RCA-MAJOR-01-BALANCE-OVERDRAW.md), [RCA 2](defects/RCA-MAJOR-02-CONCURRENT-SUBMISSIONS.md), [Area 3 results](testing/AREA3-RESULTS.md), [Area 1 evidence](evidence/area1/) |
| Evidence links | [§4](COMPLETION-REPORT.md#4-what-was-tested-and-how) and the links throughout |
| Actual effort | [§8](COMPLETION-REPORT.md#8-effort) |
| AI-use record | [AI-USE-RECORD](AI-USE-RECORD.md) |
| Release decision | Completion report, first paragraph and [§3](COMPLETION-REPORT.md#3-exit-criteria-actual-against-target) |

## 4. Viva preparation (each member)

- Rerun your own use cases and area checks from a fresh clone; commands are in [AREA3-VERIFICATION](testing/AREA3-VERIFICATION.md), [BROWSER-USE-CASE-TESTING](testing/BROWSER-USE-CASE-TESTING.md) and the Area 1 evidence READMEs.
- Rehearse the live task: given a changed business rule or specification, predict the affected tests and gates, rerun them and explain the result.
- Be able to explain your area's evidence and the shared risk, defect and release work.
