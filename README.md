# ACCI — Examination Centre Operations

**Information system for examination-centre registration, scheduling, payments, results, and certificates**

> Academic project for *Information Systems Analysis & Design (TH2012)*. This repository contains a local application prototype, synthetic demonstration data, and technical design artefacts. It is not a production examination platform.

[Project overview](#project-overview) · [Course deliverables](#course-deliverables) · [Interface gallery](#interface-gallery) · [Architecture](#architecture) · [Run locally](#run-locally) · [Security](#security-and-data-handling) · [Project structure](#project-structure)

## Project overview

ACCI models the day-to-day workflow of an examination centre: receiving individual and organisation registration batches, recording and reconciling payments, scheduling exams and rooms, issuing admission tickets, handling extensions, recording results, issuing certificates, and tracking certificate handover or postal delivery.

The browser interface supports Vietnamese and English. Staff permissions are checked by the local service on each protected API request. The included records are fictional. The application does not connect to banks, exam boards, email providers, or courier services.

The current application runs locally on SQLite. `database/schema.sql` and the transaction contract describe a PostgreSQL target design; they are not the database used by the running prototype. Startup in `ACCI_ENV=production` is intentionally blocked. Review [production readiness](docs/production-readiness.md) for implemented controls and remaining work.

### Business scope

| Area | Main capabilities | Primary role |
|---|---|---|
| Registration | Create individual or organisation batches, select exam sessions, validate capacity and fees | Intake |
| Payments | Record cash or bank-transfer payments, reconcile transfers, monitor balances | Accounting |
| Scheduling and tickets | Manage sessions, rooms, capacity, invigilators, and admission tickets | Scheduling |
| Extensions | Submit and assess extension requests, check eligibility and fees | Intake and Accounting |
| Results and certificates | Record results for valid exam attempts, check documents, issue certificate numbers | Results |
| Handover and delivery | Record counter collection or postal delivery to an organisation | Intake |
| Staff administration | Create staff accounts, assign roles, reset passwords, disable accounts, revoke sessions | Administrator |

Unresolved assignment interpretations are recorded in [decision and acceptance evidence](docs/decision-and-acceptance-evidence.md). Open assumptions are not presented as approved centre policy.

### Role access

| Role | Main access |
|---|---|
| Intake | Registration, extensions, certificate lookup, and handover. Payment information is limited to batch-level status. |
| Accounting | Payment recording and reconciliation, extension fees, and approved payment-related changes. |
| Scheduling | Exam sessions, room and invigilator allocation, capacity, and admission tickets. |
| Results | Exam-result entry and certificate eligibility workflows. |
| Administrator | Staff accounts and role management, separated from candidate, result, and finance records. |

Hiding a navigation item is not treated as authorization. The service checks the authenticated session and role on protected reads and writes. See [backend behavior and role boundaries](backend/README.md).

## Course deliverables

The repository includes the Vietnamese and English report editions for all three project phases. Each phase has a formatted Word document and a Markdown source that can be reviewed directly on GitHub. These reports contain the project team's names and student ID numbers.

| Phase | Vietnamese edition | English edition |
|---|---|---|
| Phase 1 — Business and system analysis | [DOCX](Report/GD1_Phan_tich_nghiep_vu_va_he_thong.docx) · [Markdown](Report/GD1_Phan_tich_nghiep_vu_va_he_thong.md) | [DOCX](Report/GD1_System_Analysis_EN.docx) · [Markdown](Report/GD1_System_Analysis_EN.md) |
| Phase 2 — System design | [DOCX](Report/GD2_Thiet_ke_he_thong.docx) · [Markdown](Report/GD2_Thiet_ke_he_thong.md) | [DOCX](Report/GD2_System_Design_EN.docx) · [Markdown](Report/GD2_System_Design_EN.md) |
| Phase 3 — Implementation and complete report | [DOCX](Report/GD3_Bao_cao_tong_hop_va_cai_dat.docx) · [Markdown](Report/GD3_Bao_cao_tong_hop_va_cai_dat.md) | [DOCX](Report/GD3_Complete_Project_Report_EN.docx) · [Markdown](Report/GD3_Complete_Project_Report_EN.md) |

The [TH2012 project brief](DOAN_PTTKHTTT.pdf) is included as the assignment reference. The instructor's blank report template and unrelated course exercise files are not included.

## Interface gallery

The following desktop captures were taken from the running local application with an isolated database containing fictional records. Images are captured at a 1440 × 913 browser viewport. Select an image to open the full-size PNG.

<p align="center">
  <a href="prototype/screenshots/acci-login-desktop.png"><img src="prototype/screenshots/acci-login-desktop.png" width="49%" alt="ACCI staff sign-in screen" /></a>
  <a href="prototype/screenshots/acci-overview-desktop.png"><img src="prototype/screenshots/acci-overview-desktop.png" width="49%" alt="ACCI operations overview dashboard" /></a>
</p>
<p align="center"><em>Staff sign-in and the role-scoped operations overview.</em></p>

<p align="center">
  <a href="prototype/screenshots/acci-registration-desktop.png"><img src="prototype/screenshots/acci-registration-desktop.png" width="49%" alt="Registration batch workflow" /></a>
  <a href="prototype/screenshots/acci-payments-desktop.png"><img src="prototype/screenshots/acci-payments-desktop.png" width="49%" alt="Payments and reconciliation workflow" /></a>
</p>
<p align="center"><em>Registration intake and payment reconciliation.</em></p>

<p align="center">
  <a href="prototype/screenshots/acci-schedule-desktop.png"><img src="prototype/screenshots/acci-schedule-desktop.png" width="49%" alt="Exam scheduling and admission tickets" /></a>
  <a href="prototype/screenshots/acci-extensions-desktop.png"><img src="prototype/screenshots/acci-extensions-desktop.png" width="49%" alt="Exam extension requests" /></a>
</p>
<p align="center"><em>Session scheduling, tickets, and extension requests.</em></p>

<p align="center">
  <a href="prototype/screenshots/acci-results-desktop.png"><img src="prototype/screenshots/acci-results-desktop.png" width="49%" alt="Results and certificate handover" /></a>
  <a href="prototype/screenshots/acci-administration-desktop.png"><img src="prototype/screenshots/acci-administration-desktop.png" width="49%" alt="Staff account and role administration" /></a>
</p>
<p align="center"><em>Certificate eligibility and staff access administration.</em></p>

The screenshots illustrate selected workflows and roles; they are not evidence of production deployment or third-party integrations.

## Architecture

```mermaid
flowchart LR
    Staff[Centre staff] --> UI[Browser workspace<br/>JavaScript and CSS]
    UI -->|same-origin HTTP on loopback| API[Python standard-library service]
    API --> Auth[Session and role checks]
    API --> Rules[Server-side business validation]
    API --> DB[(SQLite local prototype)]
    Schema[PostgreSQL target schema] -. design only .-> DB
```

### Technology and implementation status

| Layer | Implementation | Status |
|---|---|---|
| User interface | Browser-native JavaScript, CSS design tokens, bilingual copy, Vite development/build workflow | Implemented |
| Local service | Python standard-library HTTP server | Implemented for loopback use |
| Local persistence | Relational SQLite repository, constraints, and migration logic | Implemented for fictional demo data |
| Target data design | PostgreSQL DDL, relational constraints, and transaction contract | Designed; not deployed |
| External integrations | Payments, identity federation, exam-board feeds, email, postal delivery | Not implemented |

The browser bundle is generated from `prototype/src/` into `prototype/dist/app.bundle.js`. Registration and batch-payment commands derive key values on the server and persist affected records transactionally. Other workflows still use a revision-checked compatibility state endpoint; see [backend/README.md](backend/README.md) for the current boundary.

### End-to-end workflow

```mermaid
flowchart LR
    A[Registration batch] --> B[Payment and reconciliation]
    B --> C[Session, room, and invigilator]
    C --> D[Admission ticket]
    D --> E[Exam completed]
    E --> F[Result entry]
    F --> G{Passed and documents complete?}
    G -->|No| H[No certificate or verification pending]
    G -->|Yes| I[Issue certificate]
    I --> J{Candidate type}
    J -->|Individual| K[Record counter collection]
    J -->|Organisation| L[Record postal delivery]
```

Business policies such as payment deadlines, discounts, ticket-issue timing, extension limits, pass thresholds, and certificate-document checks must follow the approved assignment requirements. Unresolved interpretations are documented as decisions rather than silently treated as settled policy.

## Run locally

### Requirements

- Python 3.9 or later for the local service.
- Node.js 22.12 or later and npm for Vite development and build commands.
- Docker Compose only if you want to run the containerized local prototype.

### Option A — Run the service and interface together

From the repository root:

```sh
python3 backend/server.py
```

Open <http://127.0.0.1:8000>. By default, the service binds to loopback and creates `backend/data/acci.sqlite3` on first start. A fresh database generates one-time local passwords and prints them to the server terminal. Usernames and roles are listed in [backend/README.md](backend/README.md). Keep the startup output private; do not reuse these passwords.

### Option B — Use the Vite development server

Terminal 1 — start the local API:

```sh
python3 backend/server.py
```

Terminal 2 — install the locked dependencies and start Vite:

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. The Vite configuration proxies `/api` requests to the loopback Python service.

Create a static frontend build with:

```sh
npm run build
```

The build is written to `dist/web/`. This does not make the application production-ready; the service still uses local SQLite.

### Option C — Use Docker Compose

```sh
docker compose up --build
```

Open <http://127.0.0.1:8000>. Compose publishes the service on host loopback and stores local data in a named volume. Stop it with `Ctrl+C`; remove the demo container with `docker compose down`. The named volume is retained unless explicitly removed.

`ACCI_ENV=production` intentionally fails at startup. Do not enable `ACCI_ALLOW_NONLOCAL_BIND` for a publicly reachable deployment.

## Security and data handling

### Controls in the local prototype

- The default service address is `127.0.0.1`; host headers and same-origin write requests are checked.
- Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes. The browser receives an `HttpOnly`, `SameSite=Strict` cookie; only a digest of the opaque session token is stored.
- Protected API reads and mutations are scoped by the server-side role. Staff-account changes revoke affected sessions and are recorded in an account audit table.
- Registration and batch-payment commands validate current state and write affected records inside database transactions. Compatibility snapshot writes require a matching revision and domain validation.
- On POSIX systems, local database directories and files are permission-restricted. SQLite files, environment files, caches, and build outputs are excluded by `.gitignore`.
- Production startup is blocked rather than silently running the SQLite prototype as a production service.

### Production blockers

This project is **not production-ready** and must not store real candidate data or be exposed to the public internet. The current HTTP service does not set the `Secure` cookie attribute and does not provide MFA, production secret provisioning, TLS ingress, edge/IP-based rate limiting, an independent security assessment, or PostgreSQL-backed domain persistence. Several workflows still use a compatibility snapshot write path. Review [production readiness](docs/production-readiness.md) before discussing deployment.

### Repository hygiene

- Never commit `.env` files, passwords, access tokens, local SQLite databases, real candidate information, or local backups.
- The published course reports intentionally include the project team roster. Do not add real candidate records, credentials, local backups, blank instructor templates, or unrelated course files.
- Demo passwords are generated for each fresh local database and are not versioned. Do not commit startup logs or reuse the passwords.
- For a suspected vulnerability, use GitHub's private vulnerability reporting for this repository when available. Do not publish exploit details or real personal data in a public issue.

## Project structure

```text
backend/
  server.py                 Local HTTP service, authentication, and role checks
  domain_rules.py           Server-side business invariants and transitions
  repository.py             SQLite schema, migration, and transactional commands
  seed_state.json           Fictional first-run workflow data
  data/                     Runtime SQLite database; ignored by Git
database/
  schema.sql                PostgreSQL target schema; design artefact only
  transaction_contract.md   Target transaction and locking rules
design-system/
  acci-exam-operations/     UI tokens, interaction, and accessibility guidance
docs/
  decision-and-acceptance-evidence.md
  production-readiness.md
  technology-modernization.md
prototype/
  index.html                Application entry page
  src/js/                   Shared state, localization, and workflow views
  src/css/                  Tokens, shell, forms, responsive, and finish layers
  assets/                   Brand, mascot, and examination-centre illustration
  dist/app.bundle.js        Generated browser bundle
  screenshots/              Desktop workflow captures with synthetic data
scripts/
  prototype/                Dependency-free source bundler
  diagrams/                 UML and ERD renderers
  reports/                  Academic report-generation utilities (local)
```

## Technical documentation

- [Prototype setup and source map](prototype/README.md)
- [Backend behavior, demo accounts, and role boundaries](backend/README.md)
- [PostgreSQL target schema](database/schema.sql)
- [Transaction contract](database/transaction_contract.md)
- [Production readiness and security gaps](docs/production-readiness.md)
- [Open decisions and acceptance evidence](docs/decision-and-acceptance-evidence.md)
- [Technology choices](docs/technology-modernization.md)
- [Design system](design-system/acci-exam-operations/MASTER.md)

## Development notes

Edit source files under `prototype/src/`; do not hand-edit the generated `prototype/dist/app.bundle.js`. Rebuild it with `npm run prototype:bundle` (also run automatically by `npm run dev` and `npm run build`). Keep changes focused, preserve the Vietnamese and English UI copy in `prototype/src/js/i18n/`, and update the technical documentation when a business rule or permission boundary changes.

There is not yet an automated test suite or CI workflow in this academic repository. A successful build and manual local walkthrough do not constitute a security certification or production acceptance.
