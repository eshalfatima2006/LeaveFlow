# TC-UC08-E1 specification correction

TC-UC08-E1 was not an application defect. The specification previously used
`Questo campo è obbligatorio.` for an empty entitlement value, but Django 6.0.7
renders the compiled Italian catalogue message `Campo obbligatorio.` at
runtime. The specification and browser assertion were corrected on 29 November
2026, and the message was verified with Django's active Italian translation.

No GitHub defect issue is required. The corrected flow is included in the clean
browser rerun evidence.
