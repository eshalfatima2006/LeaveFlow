# TC-UC08-E1 specification correction

This was a specification error, not an application defect. Django 6.0.7's
compiled Italian runtime catalogue renders `Campo obbligatorio.` for an empty
required field. The previous source-derived wording, `Questo campo è
obbligatorio.`, was not the runtime result.

The specification and browser oracle were corrected on 29 November 2026 after
verification with Django's active Italian translation. No application code or
GitHub issue was changed.
