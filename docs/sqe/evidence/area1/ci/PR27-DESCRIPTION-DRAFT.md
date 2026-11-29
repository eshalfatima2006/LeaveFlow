## Description

This PR demonstrates a failed quality check for the inclusive overlap rule.
The evidence branch deliberately changes the start-date comparison from
inclusive to exclusive. An existing boundary test catches the regression:
the API accepts a leave request touching an existing request's first day
instead of rejecting it.

This PR must stay open and unmerged. Hosted run [46202753050](https://github.com/eshalfatima2006/LeaveFlow/actions/runs/46202753050)
failed the required `Area1 quality gate` while the other repository checks
passed. The merge-box evidence is recorded in
[`blocked-pr.md`](blocked-pr.md). The original business rule remains on the
passing branch.
