# ACCI local application service

## Start

From the project root, run:

```sh
python3 backend/server.py
```

Then open <http://127.0.0.1:8000>. Python 3.9 or later is required; the service uses only the standard library. The service binds to `127.0.0.1` by default and stores records in `backend/data/acci.sqlite3`.

The app starts in `ACCI_ENV=demo` by default. On first start in a fresh local database it creates five fictional walkthrough accounts and synthetic workflow records. A unique high-entropy password is generated for each account and printed once to the server terminal; passwords are not stored in source files. Save them locally before closing the first-start output. Existing local accounts keep their current password hashes on later starts. The sample candidate record is labelled as synthetic in the seed data and has a completed B1 exam, a passing score, verified certificate documents and a certificate awaiting handover. On later starts, the server keeps the existing SQLite data. Business records are stored in domain tables by `repository.py`; core relations use database foreign keys and unique/check constraints. Existing installations are migrated from the previous `application_state` snapshot in one transaction and the original table is retained as `legacy_application_state`. Delete `backend/data/acci.sqlite3` only if you intentionally want to reset all local project data to the initial fixture.

## Staff accounts

| Username | Role |
|---|---|
| `intake.demo` | Intake: registration, extensions and certificate handover |
| `accounting.demo` | Accounting: payment reconciliation and extension fees |
| `scheduling.demo` | Scheduling: sessions, rooms, invigilators and admission tickets |
| `results.demo` | Results: exam-result entry and certificate eligibility |
| `admin.demo` | Administration: staff accounts and access management |

On the first start with a new database, generated passwords appear in the local server terminal once. They are deliberately not included in Git. Do not reuse them or expose the demo service to the internet. Production startup is blocked in code until the local demo is replaced by a PostgreSQL domain service and TLS, secret provisioning, deployment controls and security review are complete.

New and reset passwords use PBKDF2-HMAC-SHA256 with 600,000 iterations and a per-account random salt. Existing local accounts using the previous 310,000-iteration profile are upgraded after a successful login; unknown hash formats fail closed. This is a portable standard-library profile for the local demo; the target PostgreSQL design specifies Argon2id for the production identity service. Session IDs are random opaque values and only SHA-256 digests are stored in SQLite. The browser receives an `HttpOnly`, `SameSite=Strict` cookie; this HTTP-only local demo does not set `Secure`, so it must not be exposed beyond loopback. On POSIX, the data directory is restricted to mode `0700`, the database and SQLite sidecars to `0600`, and the service applies umask `0077`. Five failed logins temporarily lock an account. The Administrator screen and `/api/staff` endpoints can create accounts, change roles, reset another user's password, and activate/disable an account. Access changes revoke the target's sessions; the service prevents self-demotion/deactivation and disabling the last active administrator. Account changes record actor, target, action and time in `staff_account_events`.

State reads expose only the collections assigned to the role. The transaction ledger is readable only by Accounting; Intake sees batch-level payable/status data but not payment amount, reference, method or reconciliation notes; Scheduling and Results cannot read payment records; Administration sees exam metadata and its separate account directory, not candidate, result or finance collections. Workspace audit events are limited to the signed-in actor. Registration creation uses `POST /api/registration-batches`: the request contains a random request ID plus customer details, candidate names, selected session IDs and the requested discount only. The server authenticates Intake, derives IDs, fees, timestamps, deadline and payable amount, checks policy and capacity against the latest database state under `BEGIN IMMEDIATE`, writes the batch/entries/audit event/idempotency record and advances the revision in the same transaction. Retrying the same request ID and payload returns the existing batch; reusing that ID with another payload returns `409`. It inserts only that registration aggregate; unrelated workspace rows are not rewritten.

Batch collection recording uses `POST /api/payments`. The request identifies a batch and submits the amount, method, transfer reference, note and request ID. The server authenticates Accounting, checks the open balance, deadline, pending discount decision and reference uniqueness against the latest ledger under `BEGIN IMMEDIATE`, derives the transaction state/time/ID and batch state, then writes only the payment, affected batch/entry statuses, audit event, retry record and revision. A cash receipt is recorded as collected; a transfer remains reserved pending manual reconciliation. Repeating the same actor/request ID/payload returns the existing payment. The client applies the response when its base revision is current, otherwise reloads the role-scoped state.

Discount decisions, transfer reconciliation, scheduling, extensions, ticket issuance, result entry and certificate delivery still use the compatibility `PUT /api/state` endpoint. Such writes require a valid session, an explicit same-origin `Origin`, the application request marker, JSON content type, matching revision and role permission for each changed collection. The service validates the changes and persists the relational workspace in one transaction. HTTP Host values are limited to loopback names on the service or Vite development port. A stale revision returns 409 and a database key/check violation returns 422. `backend/domain_rules.py` validates server-side ownership, immutable fields, transitions and aggregates for discounts, capacity, exam conflicts, payment/reconciliation, extension cutoff/count/fee, T−14 ticket issuance, and result/certificate/delivery linkage. Existing results also enforce eligibility and immutability. Responses set restrictive browser security headers and are not cached. These remaining snapshot flows still serialize at workspace level; command-specific transactions for the other workflows, IP/edge login throttling, secure-cookie HTTPS configuration, broader concurrency acceptance, and independent security review remain outstanding. This is an improved local control set, not a security certification or production authorization.

Accounting can update an admission ticket only as part of completing an approved extension; this is needed to retire the previous ticket and create its replacement when the new exam falls inside the T−14 issue window. Accounting still cannot enter exam results, change an issued certificate, or edit the confirmed exam schedule.

## Scope

This is a local academic application service, not a deployed internet service. It does not yet have a production PostgreSQL persistence layer, TLS termination, MFA, self-service password rotation/expiry, edge rate limiting, automated security checks, payment gateway, exam-board feed, email or courier integration. `ACCI_ENV=production` intentionally fails before accessing the database, rather than presenting the SQLite demo as production-ready. Do not put real candidate data into this local project server.
