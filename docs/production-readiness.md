# Production readiness baseline

**Assessment date:** 16 December 2026
**Current release:** local academic demonstration; no production claim or certification.

## What “international standard” means for this project

Silicon Valley, Singapore, China, Hong Kong and the United Kingdom do not share one national software stack or a single product-quality certificate. The project uses external, testable baselines instead:

- **Application security:** OWASP ASVS 5.0.0 Level 1 is the target for a first self-assessment. This project has not completed the checklist or received an independent security review.
- **Accessibility:** WCAG 2.2 AA is the interface target. Existing keyboard focus, skip navigation, reduced-motion behavior and responsive breakpoints are implementation evidence only; no conformance claim is made before manual and assistive-technology checks.
- **Market integrations:** Singapore payment rails, mainland China mini-programs and Hong Kong banking APIs remain provider adapters. The assignment does not authorize these integrations or cross-border personal-data transfer.

## Implemented hardening in the local service

- Browser sessions are opaque random values; only token digests are stored in SQLite.
- On POSIX systems, the local data directory is mode `0700`, SQLite/WAL/SHM files are mode `0600`, and the service umask is `0077`. The HTTP handler limits Host values to loopback names on the service/Vite development ports; writes require an explicit matching Origin and the application request marker.
- New/reset passwords use PBKDF2-HMAC-SHA256 with 600,000 iterations and a per-account random salt. Existing 310,000-iteration records are rehashed after successful login. Unknown hash profiles fail closed. This portable standard-library profile is for the local demo; production target is Argon2id as specified in the PostgreSQL identity design.
- Login errors use the same message for invalid, disabled and locked accounts; five failures temporarily lock the account.
- Registration creation and batch-payment recording are command endpoints; the server derives identifiers and monetary/state values, checks current capacity or balance inside a write transaction, inserts only affected records, and deduplicates retries by actor/request ID/payload hash. Discount decisions, transfer reconciliation and other business changes still use a revision-checked full-workspace snapshot endpoint.
- `backend/domain_rules.py` applies server-side checks for registration eligibility, discount approval, capacity, schedule conflicts, payment/reconciliation transitions, extension deadlines/counts/fees and ticket timing/replacement. Result, certificate and delivery checks are also enforced at the API boundary.
- Business entities use separate SQLite tables with foreign keys, checks and unique indexes. The prior JSON snapshot migrated without data or revision changes; SQLite `foreign_key_check` reported no violations and `integrity_check` returned `ok`. Snapshot writes are atomic but remain workspace-wide.
- Server responses add CSP, frame denial, MIME sniffing protection, restrictive permissions policy, same-origin resource policy and `no-store` caching.
- The server binds to loopback by default. `ACCI_ENV=production` intentionally refuses to start because production PostgreSQL/domain persistence, TLS ingress and deployment controls are not implemented.
- Walkthrough accounts and seeded exam records are fictional, local-only demo fixtures. They must never be reused as real staff credentials or exposed as production identities.

## Release blockers before real candidate data

| Area | Current state | Required evidence to close |
|---|---|---|
| Persistence and transactions | The local SQLite demo stores core business entities in separate tables with foreign keys, checks and unique indexes. A legacy JSON snapshot is migrated transactionally and retained as a local archive. Registration creation and payment recording are command endpoints that write only affected records atomically and deduplicate retries; discount decisions, reconciliation and remaining workflow writes still use full snapshots. PostgreSQL DDL remains a separate target design. | Versioned SQLite/PostgreSQL migrations; PostgreSQL-backed repositories; command-level transactions for discount decisions, reconciliation, scheduling, extension, tickets, results and certificate delivery; concurrency acceptance and rollback evidence. |
| Identity and transport | Demo accounts; the local HTTP cookie is HttpOnly/SameSite but has no `Secure` attribute; no MFA, external identity provider or TLS termination. | Approved identity lifecycle, MFA for privileged roles, HTTPS-only deployment, Secure-cookie profile, recovery process and threat review. |
| Abuse controls | Per-account temporary lockout; no shared edge rate limit or alerting. | Gateway rate limits, abuse monitoring, alert thresholds and recovery exercise. |
| Audit and privacy | Local event data; no immutable production audit, retention schedule or cross-border assessment. | Approved retention/access policy, protected append-only audit, data minimization and market-specific transfer/legal review. |
| Delivery and operations | Vite build and Compose configuration validate; the container image was not run in the review environment. No CI/CD, backup drill, observability or rollback evidence. | CI gates, image build/run in a supported environment, signed/reproducible release, backup restore, monitoring and rollback exercise. |
| Product acceptance | Server-side guards cover principal workflow invariants. Registration/payment commands have not been replayed end-to-end or under competing capacity/balance requests; other new flow guards have not been replayed for every role. Policy choices remain unapproved. | Signed policy decisions, registration/payment and concurrency acceptance cases, remaining role walkthroughs, accessibility audit and owner sign-off. |

## Regional adapters

- **Singapore:** integrate PayNow/SGQR only through an eligible participating bank or payment provider, with provider callback verification and idempotent reconciliation.
- **Mainland China:** evaluate Taro/WeChat/Alipay only if ACCI approves a customer-facing mini-program, platform accounts, domain registration, privacy design and a local data architecture.
- **Hong Kong:** select a participating bank or authorized provider for FPS/open-banking functions. HKMA's published Open API datasets do not themselves process merchant payments.
- **United Kingdom:** select UK payment, identity and hosting providers only after defining the customer market, data controller, payment scope and applicable obligations. Do not assume the current Vietnam-only prototype complies with UK law.

These are decisions for a real operator and provider, not packages to install for appearance. No regional account, transaction or personal data is configured here.

## References

- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- OWASP Password Storage Cheat Sheet: <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
- OWASP Session Management Cheat Sheet: <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
- W3C WCAG 2.2: <https://www.w3.org/TR/WCAG22/>
- Singapore PayNow / SGQR: <https://www.abs.org.sg/e-payments/pay-now>
- Taro cross-platform documentation: <https://docs.taro.zone/en/docs/>
- HKMA Open API: <https://apidocs.hkma.gov.hk/abouthkmasapi/>
