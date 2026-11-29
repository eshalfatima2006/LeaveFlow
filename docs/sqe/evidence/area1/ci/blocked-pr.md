# Blocked pull-request evidence

PR [#27](https://github.com/eshalfatima2006/LeaveFlow/pull/27) targets `dev`
from `evidence/blocked-quality-gate`: the deliberately failing CI example. It
was closed **without merging** on 29 November 2026 after the merge-box capture.

## Hosted blocked-PR evidence

- Pull request: [PR #27](https://github.com/eshalfatima2006/LeaveFlow/pull/27)
- Base branch: `dev`
- Head branch: `evidence/blocked-quality-gate`
- Failing commits: `fe120b0` ([run 46202753050](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46202753050)) and the final head `fde8472` ([46203158715](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46203158715), [46203156042](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46203156042))
- Failed check: `Area1 quality gate`
- Merge-box evidence: [merge-box.md](merge-box.md)

The branch contains a deliberate inclusive-overlap regression: `start_date__lte`
becomes `start_date__lt` in `LeaveRequest.clean`. A request touching an
existing request's first day is wrongly accepted. The existing API test
`OverlapTests.test_inclusive_boundaries_against_pending_request` detects the
regression because the API returns 201 instead of the expected 400. No test is
weakened.

The hosted run confirms that the required `Area1 quality gate` fails while the
other repository checks pass. The PR was closed unmerged; the regression
must never enter `dev` or `main`.
