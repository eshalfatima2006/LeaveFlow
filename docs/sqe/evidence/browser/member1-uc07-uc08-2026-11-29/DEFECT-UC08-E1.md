# DEFECT-UC08-E1 — Empty entitlement message differs from the specification

Status: Open — application decision required

## Reproduction

1. Start the disposable `sqe-browser-v1` browser environment.
2. Sign in to Django Admin as the synthetic administrator.
3. Open the synthetic employee's existing Leave balance.
4. Clear the `Allowance` field.
5. Submit the form.

## Expected result

The validation message is exactly:

`Questo campo è obbligatorio.`

This is the message specified for TC-UC08-E1 in `docs/sqe/requirements/USE-CASE-SPECIFICATIONS.md`.

## Actual result

The browser renders:

`Campo obbligatorio.`

The balance is not written, so the persistence behavior is correct; only the exact user-facing contract differs.

## Evidence

- Full-suite result: `full/results.json`
- Failure screenshot: `full/artifacts/uc08-maintain-entitlement--a3dd3-ted-and-errors-do-not-write-chromium/test-failed-1.png`
- Flow report: `full/flow-coverage.md`
- Executed status: 30/30 mandatory flows executed, 29/30 passed.

## Resolution decision

The team must choose one documented outcome:

1. Update the application/admin localization to render the specified message, then rerun TC-UC08-E1; or
2. Approve `Campo obbligatorio.` as the contract and update the specification and test oracle.

Until that decision is made, TC-UC08-E1 remains a genuine failing flow and must not be marked as passed.
