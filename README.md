# ACCI — Exam Operations Workspace

**Hệ thống điều hành trung tâm khảo thí | Examination Centre Information System**

> Academic software project for *Information Systems Analysis & Design (TH2012)*. This repository contains a local, synthetic-data prototype and its technical design artefacts. It is not a production examination platform.

[Tiếng Việt](#tổng-quan) · [English](#overview) · [Architecture](#architecture) · [Run locally](#run-locally) · [Security](#security-and-data-handling) · [Project structure](#project-structure)

![ACCI examination-centre operations dashboard on desktop, Vietnamese interface](prototype/screenshots/acci-overview-desktop.png)

*Desktop capture in Vietnamese. Screenshots use isolated synthetic demonstration records.*

## Tổng quan

ACCI mô hình hóa quy trình vận hành tại một trung tâm khảo thí: tiếp nhận đợt đăng ký, thu và đối soát phí, xếp lịch/phòng thi, phát hành phiếu dự thi, xử lý gia hạn, nhập kết quả, cấp chứng chỉ và ghi nhận bàn giao. Giao diện hỗ trợ tiếng Việt và tiếng Anh; quyền được kiểm tra tại backend theo tài khoản nhân viên.

Đây là prototype học thuật chạy trên máy cá nhân. Dữ liệu khởi tạo là dữ liệu giả lập; ứng dụng không kết nối ngân hàng, đơn vị khảo thí, email hay đơn vị chuyển phát. PostgreSQL trong thư mục `database/` là thiết kế đích, chưa phải database đang chạy. Chế độ `production` bị chặn có chủ đích cho đến khi các hạng mục tại [production-readiness.md](docs/production-readiness.md) được hoàn tất và đánh giá.

### Phạm vi nghiệp vụ

| Khu vực | Nghiệp vụ chính | Vai trò phụ trách |
|---|---|---|
| Đăng ký | Tạo đợt đăng ký cá nhân/đơn vị, chọn kỳ thi, kiểm tra sức chứa và phí | Tiếp nhận |
| Thanh toán | Ghi nhận tiền mặt/chuyển khoản, đối soát tham chiếu, theo dõi công nợ | Kế toán |
| Lịch thi & phiếu dự thi | Quản lý kỳ thi, phòng, thời gian, giám thị, sức chứa và phiếu dự thi | Điều phối khảo thí |
| Gia hạn | Gửi yêu cầu, kiểm tra điều kiện và xử lý phí/gia hạn | Tiếp nhận, Kế toán |
| Kết quả & chứng chỉ | Nhập kết quả cho lượt thi hợp lệ, kiểm tra hồ sơ, cấp số chứng chỉ | Nhập liệu kết quả |
| Bàn giao | Ghi nhận nhận tại quầy hoặc gửi chứng chỉ cho đơn vị | Tiếp nhận |
| Quản trị nhân viên | Tạo tài khoản, đổi vai trò, đặt lại mật khẩu, vô hiệu hóa và thu hồi phiên | Quản trị hệ thống |

Các ngưỡng nghiệp vụ còn chờ chủ đồ án xác nhận được ghi trong [decision-and-acceptance-evidence.md](docs/decision-and-acceptance-evidence.md); không xem các giả định đang mở là chính sách đã được trung tâm duyệt.

### Phân quyền

| Vai trò | Quyền nghiệp vụ chính |
|---|---|
| Tiếp nhận | Đăng ký, gia hạn, tra cứu chứng chỉ và bàn giao; chỉ thấy trạng thái thanh toán ở cấp đợt |
| Kế toán | Ghi/đối soát giao dịch, xử lý phí gia hạn và các thay đổi liên quan đến thanh toán |
| Điều phối khảo thí | Quản lý kỳ thi, xếp lịch/phòng/giám thị và phát hành phiếu dự thi |
| Nhập liệu kết quả | Nhập kết quả và xử lý điều kiện cấp chứng chỉ |
| Quản trị hệ thống | Quản lý tài khoản và vai trò; tách biệt khỏi dữ liệu thí sinh, kết quả và tài chính |

> Ẩn một mục trên giao diện không được xem là biện pháp phân quyền. API kiểm tra phiên đăng nhập và quyền của từng vai trò tại máy chủ; chi tiết quyền đọc/ghi được mô tả trong [backend/README.md](backend/README.md).

## Overview

ACCI models an examination centre’s operational workflow: registration batches, payment and reconciliation, exam scheduling and room allocation, admission tickets, extensions, results, certificates, and delivery handover. The interface supports Vietnamese and English. Server-side role checks control access to operational data and mutations.

This is a local academic prototype that uses fictional demonstration data. It does not connect to banks, exam boards, email, or courier services. The PostgreSQL schema is a target design; the running local application uses SQLite. Production startup is deliberately blocked. See the [readiness record](docs/production-readiness.md) for implemented controls and remaining work.

## Architecture

```mermaid
flowchart LR
    Staff[Staff member] --> UI[Browser workspace<br/>Vanilla JavaScript + CSS]
    UI -->|same-origin HTTP on loopback| API[Python standard-library service]
    API --> Auth[Session and role checks]
    API --> Rules[Server-side domain validation]
    API --> DB[(SQLite local demo)]
    Schema[PostgreSQL target schema] -. design only .-> DB
```

### Technology

| Layer | Implementation | Status |
|---|---|---|
| User interface | Browser-native JavaScript modules, CSS design tokens, bilingual copy, Vite build | Implemented |
| Local service | Python standard library HTTP server | Implemented for loopback demo |
| Local persistence | Relational SQLite repository with constraints and migration logic | Implemented for demo data |
| Target data design | PostgreSQL DDL, relational constraints and transaction contract | Designed; not deployed |
| External integrations | Payment, identity federation, exam board, email, postal delivery | Not implemented |

The browser bundle is generated from `prototype/src/` into `prototype/dist/app.bundle.js`. Registration and batch payment use server commands that derive key values and persist the affected records transactionally. Other workflows still use a revision-checked compatibility state endpoint; see [backend/README.md](backend/README.md) for the current boundary.

### End-to-end workflow

```mermaid
flowchart LR
    A[Registration batch] --> B[Payment and reconciliation]
    B --> C[Schedule, room and invigilator]
    C --> D[Admission ticket]
    D --> E[Exam completed]
    E --> F[Result entry]
    F --> G{Pass and documents complete?}
    G -->|No| H[No certificate issued or verification pending]
    G -->|Yes| I[Issue certificate]
    I --> J{Candidate type}
    J -->|Individual| K[Record counter collection]
    J -->|Organisation| L[Record postal delivery]
```

Business policies such as payment deadlines, discounts, ticket issue timing, extension limits, pass thresholds, and certificate-document checks must follow the approved assignment requirements. Unresolved interpretations are listed as decisions rather than silently treated as settled policy.

## Run locally

### Requirements

- Python 3.9 or later for the local service.
- Node.js 22.12 or later and npm for Vite development/build commands.
- Docker Compose only if you want the containerized local demo.

### Option A — run the service and UI together

From the repository root:

```sh
python3 backend/server.py
```

Open <http://127.0.0.1:8000>. The service binds to loopback by default and creates `backend/data/acci.sqlite3` on first start. A fresh database generates one-time local passwords and prints them to the server terminal; usernames and roles are listed in [backend/README.md](backend/README.md). Keep that output local and do not reuse those passwords.

### Option B — Vite development server

Terminal 1, start the local API:

```sh
python3 backend/server.py
```

Terminal 2, install locked dependencies and start Vite:

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. The Vite configuration proxies `/api` to the loopback Python service.

Create a static frontend build with:

```sh
npm run build
```

The build is written to `dist/web/`. It does not make the application production-ready; the backend remains a local SQLite demo.

### Option C — Docker Compose

```sh
docker compose up --build
```

Open <http://127.0.0.1:8000>. Compose publishes the service only on host loopback and stores local data in a named volume. Stop it with `Ctrl+C`; remove the demo container with `docker compose down`. The named data volume is retained unless explicitly removed.

`ACCI_ENV=production` intentionally fails at startup. Do not set `ACCI_ALLOW_NONLOCAL_BIND` for a publicly reachable deployment.

## Screenshots

The repository includes full-width desktop captures of the overview and results-and-certificates workflows. Both PNGs are 1440 × 913 and were taken from the running local application using an isolated database with fictional records:

| Screen | Screenshot |
|---|---|
| Overview | [Open PNG](prototype/screenshots/acci-overview-desktop.png) |
| Results & certificates | [Open PNG](prototype/screenshots/acci-results-desktop.png) |

The images show two representative screens, not every role or state. To reproduce the application at other viewports, follow [Run locally](#run-locally).

![ACCI results and certificate-delivery workspace on desktop](prototype/screenshots/acci-results-desktop.png)

## Security and data handling

### Controls in the local prototype

- The default service address is `127.0.0.1`; host headers and same-origin write requests are checked.
- Authentication uses salted PBKDF2-HMAC-SHA256 password hashes in the local service. Opaque session tokens are sent in an `HttpOnly`, `SameSite=Strict` cookie; only token digests are stored.
- API reads and mutations are scoped by the server-side role. Account changes revoke the affected staff sessions and are recorded in an account audit table.
- Registration and batch-payment commands validate current state and write the affected aggregate within a database transaction. Compatibility snapshot writes require a matching revision and domain validation.
- On POSIX systems, the local database directory and files are restricted; SQLite files, environment files, caches, and build outputs are excluded by `.gitignore`.
- Production startup is blocked rather than silently running the SQLite demo as a production service.

### Known production blockers

This project is **not production-ready** and must not store real candidate data or be exposed to the public internet. The current local HTTP service does not set the `Secure` cookie attribute; it has no MFA, production secret provisioning, TLS ingress, edge/IP-based rate limiting, independent security assessment, or PostgreSQL-backed domain persistence. Several workflows still use a compatibility snapshot write path. Review [docs/production-readiness.md](docs/production-readiness.md) before any deployment discussion.

### Repository hygiene

- Never commit `.env` files, passwords, access tokens, local SQLite databases, real candidate information, or local backups.
- The public repository should contain source code, technical design, and synthetic assets only. Course hand-in files with student/team details and course-provided templates are kept out of this source repository.
- Demo passwords are generated for each fresh local database and are not versioned. Do not commit startup logs or reuse the passwords.
- For a suspected vulnerability, use GitHub’s private vulnerability reporting for this repository when available. Do not publish exploit details or real personal data in a public issue.

## Project structure

```text
backend/
  server.py                 Local HTTP service, authentication and role checks
  domain_rules.py           Server-side business invariants and transitions
  repository.py             SQLite schema, migration and transactional commands
  seed_state.json           Fictional first-run workflow data
  data/                     Runtime SQLite database; ignored by Git
database/
  schema.sql                PostgreSQL target schema; design artefact only
  transaction_contract.md   Target transaction and locking rules
design-system/
  acci-exam-operations/     UI tokens, interaction and accessibility guidance
docs/
  decision-and-acceptance-evidence.md
  production-readiness.md
  technology-modernization.md
prototype/
  index.html                Application entry page
  src/js/                   Shared state, localization and workflow views
  src/css/                  Tokens, shell, forms, responsive and finish layers
  assets/                   Brand, mascot and examination-centre illustration
  dist/app.bundle.js        Generated browser bundle
  screenshots/              Desktop overview and results captures (synthetic data)
scripts/
  prototype/                Dependency-free source bundler
  diagrams/                 UML and ERD renderers
  reports/                  Academic report generation utilities (local)
```

## Technical documentation

- [Prototype setup and source map](prototype/README.md)
- [Backend behavior, demo accounts and role boundaries](backend/README.md)
- [PostgreSQL target schema](database/schema.sql)
- [Transaction contract](database/transaction_contract.md)
- [Production readiness and security gaps](docs/production-readiness.md)
- [Open decisions and acceptance evidence](docs/decision-and-acceptance-evidence.md)
- [Technology choices](docs/technology-modernization.md)
- [Design system](design-system/acci-exam-operations/MASTER.md)

## Development notes

Edit source files under `prototype/src/`; do not hand-edit the generated `prototype/dist/app.bundle.js`. Rebuild it with `npm run prototype:bundle` (also run automatically by `npm run dev` and `npm run build`). Keep changes focused, preserve the Vietnamese/English copy in `prototype/src/js/i18n/`, and update the technical documentation when a business rule or permission boundary changes.

There is not yet an automated test suite or CI workflow in this academic repository. Build success and a manual local walkthrough do not constitute a security certification or production acceptance.
