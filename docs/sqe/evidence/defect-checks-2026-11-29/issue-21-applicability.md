# Issue #21: do the audit advisories apply to code LeaveFlow runs?

The source is the 25 November audit in [`raw-reports.zip`](../area3-2026-11-25/raw-reports.zip) (`dependency-audit/`). An advisory **applies** only if the affected feature is used by code that runs in the application. The "Check" column gives the command or file that settles each row.

## Backend (runtime)

| Package | Advisory | Affected feature | Used by LeaveFlow? | Check | Applies |
|---|---|---|---|---|---|
| Django 6.0.7 | PYSEC-2026-3717, PYSEC-2026-4035 | GeoDjango (`django.contrib.gis`) | No: not in `INSTALLED_APPS` | `backend/config/settings.py` INSTALLED_APPS | |
| DRF 3.17.1 | PYSEC-2026-3827 | `request.data` parsing bypasses Django's upload size limit | Yes: every POST view reads `request.data`, including unauthenticated login | `grep -n "request.data" backend/leave/views.py` | |
| DRF 3.17.1 | CVE-2026-114136 | Unauthenticated memory exhaustion past `DATA_UPLOAD_MAX_MEMORY_SIZE` | Yes: `POST /api/auth/login/` accepts unauthenticated bodies | same as above | |
| DRF 3.17.1 | CVE-2026-114138 | Accept-header negotiation cost, unbounded | Yes: every DRF endpoint negotiates content | default DRF renderers in `settings.py` | |
| DRF 3.17.1 | PYSEC-2026-3828 | `AdminRenderer` discloses data on a 400 | No: `REST_FRAMEWORK` sets no renderer, so only the JSON and browsable renderers are active | `settings.py` `REST_FRAMEWORK` | |
| DRF 3.17.1 | CVE-2026-114137 | Deleting a token through `TokenProxy` silently deletes nothing | Yes: `rest_framework.authtoken` is installed and registers `TokenProxy` in Django Admin, so a staff user revoking a token leaves it valid | `INSTALLED_APPS`; `rest_framework/authtoken/admin.py:55` | |

Fixed versions: Django 6.0.8 and DRF 3.18.2.

## Notification gateway (runtime)

| Package | Advisory | Used by LeaveFlow? | Check | Applies |
|---|---|---|---|---|
| body-parser (via express 5) | DoS via trailing bytes after a compressed body | Yes: `app.use(express.json())` | `notifications/src/app.ts:53` | |
| proxy-addr | IP spoofing through a trusted subnet | No: the app never sets `trust proxy` | `grep -n "trust proxy" notifications/src/*.ts` | |
| qs | array-limit bypass, DoS | Probably not: express 5 uses the simple query parser by default, and the app does not change it | `grep -n "query parser" notifications/src/*.ts` | |
| zod | memory exhaustion validating oversized collections | Low: the gateway validates its own Redis records and one numeric `limit` query value, no user-supplied collections | `notifications/src/app.ts:70`, `domain.ts` | |
| vitest, @vitest/mocker, tinypool | path traversal, RCE gadgets | No: test runner only, not shipped | `notifications/package.json` devDependencies | |
| vite, postcss, source-map-js, nanoid | dev server and build tools | No: not part of the running gateway | devDependencies or transitive build-only | |

## Frontend and browser tests

| Package | Advisory | Used by LeaveFlow? | Check | Applies |
|---|---|---|---|---|
| vue (via @vue/server-renderer) | XSS in server-side rendering | No: the app is a client-side SPA and never calls the server renderer | `grep -rn "createSSRApp\|renderToString" frontend/src` | |
| vite, postcss, source-map-js, nanoid | dev server and build tools | No: only the built static files are served | `frontend/package.json` devDependencies | |
| playwright, @playwright/test | browser download not verified | No: test tooling only | `tests/team/browser/package.json` | |

## Result

Fill in after checking each row.

- Advisories that apply:
- Proposed severity:
- Fix: upgrade Django to 6.0.8 and DRF to 3.18.2, then rerun `scripts/sqe/run_dependency_audit.py` and the test suites.
