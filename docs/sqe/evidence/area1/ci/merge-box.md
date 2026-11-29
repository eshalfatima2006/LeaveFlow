# PR #27 merge-box evidence

The PR branch was updated with the latest `dev` branch before this evidence was
captured. The current hosted state is therefore not blocked by a merge
conflict.

- Pull request: [#27](https://github.com/eshalfatima2006/LeaveFlow/pull/27)
- Head commit at capture: `fde8472` (the regression was introduced in `b9fdcac`; `fe120b0` and `fde8472` only updated the branch and its evidence)
- Required check: `Area1 quality gate` — failed
- Other checks: passed
- Merge box at capture: `2 required checks failing` (the push and pull_request runs of `Area1 quality gate`), 10 successful checks, **Approvals satisfied** (Member 2 and Member 3 approved `fde8472` on 29 Nov 2026 at 09:06 and 09:09 UTC), merge button disabled
- Hosted runs on `fde8472`: [46203156042](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46203156042) (push) and [46203158715](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46203158715) (pull_request), both failing at "Run all tests with statement and branch coverage"; the earlier run on `fe120b0` was [46202753050](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46202753050)

The screenshot below records the merge-box state after PR #27 was marked ready
for review and approval was present. It shows the PR open and conflict-free,
with the required `Area1 quality gate` failing. The two displayed failures are
the pull-request and push workflow variants of that same required gate.

![PR #27 blocked merge box](merge-box.png)

With the draft status removed and the approval satisfied, the failing required
check was the only remaining blocker. After the capture, PR #27 was **closed
without merging** on 29 November 2026 (09:28 UTC); `dev` keeps the inclusive
`start_date__lte` comparison. The branch must never be merged.
