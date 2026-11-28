# Blocked pull-request evidence

PR [#27](https://github.com/eshalfatima2006/LeaveFlow/pull/27) targets `dev`
from `evidence/blocked-quality-gate`. Keep it open and unmerged as the
deliberately failing CI example.

## Hosted blocked-PR evidence

- Pull request: [PR #27](https://github.com/eshalfatima2006/LeaveFlow/pull/27)
- Base branch: `dev`
- Head branch: `evidence/blocked-quality-gate`
- Failing commit: `b9fdcac260137974841e803d021a045d0f6c9201`
- Workflow run: [CI run 46077587405](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46077587405)
- Failed check: `Area1 quality gate`
- Merge-box evidence: [merge-box.png](merge-box.png)

The branch contains a deliberate inclusive-overlap regression: `start_date__lte`
becomes `start_date__lt` in `LeaveRequest.clean`. A request touching an
existing request's first day is wrongly accepted. The existing API test
`OverlapTests.test_inclusive_boundaries_against_pending_request` detects the
regression because the API returns 201 instead of the expected 400. No test is
weakened.

The hosted run confirms that the required `Area1 quality gate` fails while the
other repository checks pass. The branch remains open and must not be merged
into `dev` or `main`; the regression must never enter either branch.
