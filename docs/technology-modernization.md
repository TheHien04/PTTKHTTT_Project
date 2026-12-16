# ACCI technology baseline and regional integration plan

**Reviewed:** 16 December 2026

## What is running in this project today

The current application uses HTML/CSS and plain JavaScript, a dependency-free Python HTTP service, and a relational SQLite repository for local persistence. SQLite stores core business records in separate tables with foreign keys and constraints; `backend/repository.py` maps API snapshots to those tables. The PostgreSQL schema is a target design and is not connected to the application. This is a low-dependency academic prototype, not a production stack.

The project now has a Vite development/build entry point and a non-root, loopback-published container image on Python 3.15.3. The existing Python/SQLite application remains the service implementation. The container does not silently switch the data store to PostgreSQL.

## Recommended core platform

| Layer | Adopted foundation | Next production step | Why it fits this system |
|---|---|---|---|
| Browser delivery | Vite 8.4; keep the current accessible HTML/CSS/JavaScript screen behavior while migrating modules in small slices. | TypeScript 7 for API/domain contracts; adopt React 19.3 only as the workflow UI is componentized. | Vite is a current stable build tool. A framework migration should preserve the existing workflows and accessibility rather than rewrite them all at once. |
| Runtime | Node 24 is accepted by the local toolchain; container image uses Python 3.15.3. | Pin supported LTS/runtime patch versions in CI and refresh dependencies on a schedule. | Keep UI build and API runtime versions explicit and reproducible. |
| API | Current Python service provides authentication, role checks, state transitions and local persistence. | Migrate endpoints to FastAPI 0.163.x with Pydantic schemas and generated OpenAPI; preserve the tested authorization rules. | Gives typed request validation, explicit endpoint contracts and a clean basis for browser/mobile clients. |
| Data | SQLite is the local relational demo store; `database/schema.sql` is the separate PostgreSQL target. Snapshot writes are atomic, but business actions still arrive as broad workspace snapshots. | Move to the supported PostgreSQL release selected at deployment time after versioned migrations, command-level transactions, constraints and backup/restore are in place. | Registration capacity, payment reconciliation, ticket issuance and extension counts need narrow atomic transactions and concurrency control. |
| Delivery | Local server and a non-root Docker container are available. | Add CI build/type checks, staged environments, secret management, monitoring and tested rollback before deployment. | Deployment quality depends on repeatability, access control, recovery and observability, not visual novelty. |

React 19.3, Vite 8.4, TypeScript 7, Python 3.15.3 and PostgreSQL 19 are current versions found in their official release documentation on the review date. FastAPI 0.163.x is the current documented line. Versions change; update the pinned toolchain from upstream support/security notes before a real deployment.

## Regional capabilities: optional adapters, not core dependencies

The current assignment describes a Vietnamese examination centre and does not require foreign payment rails, mobile mini-programs or cross-border data transfers. Keep those behind explicit provider interfaces and enable them only for an approved market and a registered provider.

| Market / capability | Appropriate extension point | Scope rule |
|---|---|---|
| Singapore | Payment adapter for PayNow QR / SGQR through a participating bank or major payment institution; support Singapore-dollar invoices only for a Singapore deployment. | Do not treat PayNow as a generic API or apply SGD behavior to the current VND workflow. Reconcile provider callbacks idempotently. |
| Mainland China | A customer-facing mobile channel could use Taro 4 to target WeChat Pay/Alipay mini-program shells and H5 where registration and platform approval permit. | The staff operations workspace remains a web application. Do not collect WeChat/Alipay credentials or ship a mini-program without the operator's accounts, privacy review, domain setup and platform approval. |
| Hong Kong | A banking/FPS adapter could connect through a participating bank or authorized third-party service provider; HKMA's Open API site can provide published HKMA information datasets. | HKMA's public data API is not itself a merchant payment processor. Bank account data or payment initiation requires the relevant provider, permissions and customer consent. |
| Greater China / cross-border | Locale, currency, notification and payment-provider interfaces; data residency and retention configuration. | Do not move exam scores or identity records across borders without a confirmed purpose, legal basis, transfer assessment and customer notice. |

Singapore's PayNow QR is tied to participating Singapore institutions and SGQR. Taro documents compilation targets including WeChat and Alipay mini-programs. HKMA documents its own Open API datasets and the broader banking-sector Open API framework. These are market-specific integrations, not frameworks that should be installed in every application.

## Security and delivery baseline

- Keep authorization on the server; the browser may hide actions but cannot grant permission.
- Use one identity per staff member, least-privilege roles, revocable sessions and auditable administrative changes.
- Use OWASP ASVS 5.0.0 Level 1 as a self-assessment target and WCAG 2.2 AA as the interface target; do not claim conformance until evidence is recorded.
- The local demo uses salted PBKDF2-HMAC-SHA256 at 600,000 iterations for portability. The production identity design targets Argon2id; the current implementation is not a production identity service.
- Keep exam results and candidate identity out of browser offline caches and third-party analytics.
- Use current accessibility guidance (WCAG 2.2), responsive layouts, visible focus and reduced-motion support.
- Make payments, notifications, result imports and courier updates idempotent and traceable.
- Choose hosting regions from the approved data-residency and recovery requirements; do not infer legal compliance from a cloud region alone.
- `ACCI_ENV=production` is intentionally blocked until PostgreSQL domain persistence, TLS ingress, managed secrets and operations controls replace the local demonstration stack. The open gate list is in [`production-readiness.md`](production-readiness.md).

## Migration sequence

1. Keep current screens and role behavior; use Vite for the dev/build lifecycle and the Python 3.15 container for a repeatable local run.
2. Define TypeScript API/domain contracts and move screen modules to typed components without changing business rules.
3. Expose the existing operations through FastAPI/Pydantic with OpenAPI, then keep API authorization and state-transition checks in the service layer.
4. Migrate SQLite data to PostgreSQL with versioned migrations, transactional workflows, rollback and concurrency review.
5. Add provider interfaces for Vietnam first; add Singapore/Hong Kong/China adapters only after the deployment market and account approvals are known.
6. Add CI, staging, backups, restore rehearsal, security review, monitoring and business acceptance evidence before calling the system production-ready.

## Official version and regional references

- React versions: <https://react.dev/versions>
- Vite releases: <https://vite.dev/releases>
- TypeScript download: <https://www.typescriptlang.org/download/>
- Python releases for macOS: <https://www.python.org/downloads/macos/>
- FastAPI release notes: <https://fastapi.tiangolo.com/release-notes/>
- PostgreSQL release notes: <https://www.postgresql.org/docs/current/release.html>
- Taro cross-platform documentation: <https://docs.taro.zone/en/docs/>
- PayNow / SGQR overview: <https://www.abs.org.sg/e-payments/pay-now>
- Hong Kong Monetary Authority Open API: <https://apidocs.hkma.gov.hk/abouthkmasapi/>
- WCAG guidance: <https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG>
- OWASP ASVS: <https://asvs.owasp.org/>
- OWASP password storage: <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
