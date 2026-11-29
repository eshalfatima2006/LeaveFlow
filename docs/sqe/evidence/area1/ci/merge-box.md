# PR #27 merge-box evidence

The PR branch was updated with the latest `dev` branch before this evidence was
captured. The current hosted state is therefore not blocked by a merge
conflict.

- Pull request: [#27](https://github.com/eshalfatima2006/LeaveFlow/pull/27)
- Head commit: `fe120b0dc9bec84f42b0dcaf26c8324ac1a54224`
- Required check: `Area1 quality gate` — failed
- Other checks: passed
- Merge box: `Checks 10/12`, `2 required checks failing`, and `0/1` required
  approval still pending
- Hosted run: [46202753050](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46202753050)

The screenshot below records the merge-box state after PR #27 was marked ready
for review and approval was present. It shows the PR open and conflict-free,
with the required `Area1 quality gate` failing. The two displayed failures are
the pull-request and push workflow variants of that same required gate.

![PR #27 blocked merge box](merge-box.png)

The PR remains open, labeled `do-not-merge`, and must not be merged because the
branch intentionally contains the documented overlap-rule regression.
