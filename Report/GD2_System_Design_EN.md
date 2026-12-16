# Phase 2 Report: System Design

_Information Systems Analysis and Design (TH2012) — Team 05 — Academic Year 2024–2025_

## Purpose, inputs and design status

This report completes the Phase 2 design artefacts: relational data model, user-interface plan, analysis/design classes, three-tier architecture and sequence diagrams. It traces back to the Phase 1 business and system requirements. The payment, discount, extension-fee and pass-threshold values remain configurable assumptions pending approval. The PostgreSQL DDL is a proposed implementation artefact; this report does not claim that a production database or service has been deployed.

### Team

| Student ID | Name | Role |
|---|---|---|
| 22127107 | Nguyễn Thế Hiển | Team leader |
| 22127217 | Trần Xuân Kiên | Member |
| 22127355 | Nguyễn Trần Đại Quốc | Member |
| 22127356 | Trần Nguyễn Lộc Quý | Member |
| 20127293 | Quí Nguyễn Phước Định Quân | Member |

### Design inputs and constraints

- Six business use cases, eight system use cases, rules BR-01–BR-12 and acceptance criteria AC-01–AC-06 from Phase 1.
- The assignment requires one implemented interface per student. The five-interface owner mapping below is a proposal, not evidence of actual authorship.
- The current prototype has no server, authentication, live payment, email or external-service integration.
- The target architecture is a web interface, application/business services, relational database and adapters for email, payment, examination and courier services.

## 1. Design rationale and principles

Design is derived from requirements and workflow. Each business rule should map to data, a user interaction, service validation and an acceptance test. Records that constitute evidence—payments, tickets, extension decisions, results and delivery events—must retain their history. Changeable policies should be versioned configuration rather than hard-coded assumptions.

| Design decision | Rationale | Invariant to protect |
|---|---|---|
| Separate customer, candidate, registration batch and exam entry. | One organization can submit many candidates; one candidate can request multiple exams; fees are collected by batch. | Count distinct candidates for discounts and do not use names as unique identity keys. |
| Separate exam session, room assignment and invigilator assignment. | A session may span multiple rooms; rooms and staff can overlap in time. | Capacity is sufficient and no resource is double-booked. |
| Separate batch payment from extension-fee payment. | These are different obligations and may have multiple reconciliation attempts. | Each transaction targets exactly one obligation; failed and pending attempts remain auditable. |
| Issue tickets per exam entry and preserve superseded tickets. | Candidate number and schedule are specific to an entry; retries must not create duplicate tickets. | At most one active ticket per entry; approved extension count is derived from history. |
| Separate result, certificate and delivery. | The result, certificate supplied by the grading unit and delivery events have different lifecycles. | Link the received certificate to the result/entry; store its supplied number instead of generating one; retain each delivery event. |
| Version policy parameters and retain each discount decision. | Fees, discounts, deadlines and pass thresholds may change; a batch can have successive discount requests. | Keep requested and applied rates separate; record requester/approver, decision, reason and timestamps. |
| Separate payment transactions from internal collection receipts. | A batch may be paid in parts; a receipt is issued only for a successful collection. | At most one internal receipt per successful collection; statutory invoice scope remains unconfirmed. |

## 2. Relational data design

The data model is normalized by business responsibility: customer contact, candidate identity, exam session, payment, result and shipping data are stored in their own entities; many-to-many relationships use linking records. The model below is a logical design. Before deployment, review functional dependencies and confirm normalization against the approved attribute set, then test constraints and transaction behavior in PostgreSQL.

Entity and attribute identifiers in the ERDs retain their canonical Vietnamese names so they match `database/schema.sql`; figure captions and workflow descriptions are translated for this English edition.

### Registration and scheduling entities

![Figure 1. Registration and exam-scheduling ERD](diagrams/en/GD2-01.svg)

`KyThi.SoLuongToiDa` is the administrative ceiling; `PhanCongPhong.SoChoBoTri` is the number of seats actually assigned in each room. Before confirmation, assigned seats must cover active entries and must not exceed each room's capacity.

### Payment, admission tickets and extensions

![Figure 2. Payment, ticket and extension ERD](diagrams/en/GD2-02.svg)

The model adds `PheDuyetGiamGia` to retain each discount request and decision, plus `BienNhanThu` for one internal receipt per successful collection. A statutory invoice/e-invoice is not part of the confirmed project scope.

### Results, certificates and policy configuration

![Figure 3. Results, certificates and policy ERD](diagrams/en/GD2-03.svg)

### Data dictionary and integrity rules

| Entity/table | Key attributes | Purpose and key constraints |
|---|---|---|
| `KhachHang` (Customer) | `MaKH` PK, `LoaiKH`, email, phone, address | Distinguishes individual and organization; contact data is validated and role-restricted. |
| `DotDangKy` (Registration batch) | `MaDot` PK, `MaKH` FK, deadline, address snapshot, gross amount, applied rate/amount, payable total, state | Groups candidates for payment; applied discount must match an approved decision. |
| `PheDuyetGiamGia` (Discount approval) | `MaPDGG` PK, batch, request number/rate, approved rate, requester/approver, reasons, state and timestamps | Retains each request/decision; one pending request per batch; elevated rates require an authorized approval. |
| `NguoiThi` (Candidate) | `MaNT` PK, name, date of birth, email | Candidate identity; disclose only to roles that need it. |
| `DangKyThi` (Candidate registration) | `MaDK` PK, `MaDot`, `MaNT` FKs | Enforce one registration per candidate per batch. |
| `KyThi` (Exam session) | `MaKy` PK, certificate type, start/end time, administrative capacity ceiling | A specific sitting; end follows start. Usable capacity is `MIN(maximum capacity, SUM(assigned seats))`. |
| `ChiTietDangKy` (Exam entry) | `MaCTDK` PK, `MaDK`, `MaKy` FKs, fee, state | One candidate in one session; unique `(MaDK, MaKy)`. |
| `PhongThi` (Exam room) | `MaPhong` PK, capacity, location | Capacity must be positive; room schedule must not overlap. |
| `PhanCongPhong` (Room assignment) | Composite key `(MaKy, MaPhong)`, time interval, assigned seats | Assigned seats cannot exceed the room capacity; room periods cannot overlap; total seats cover candidates before session confirmation. |
| `NhanVien` (Staff) | `MaNV` PK, primary role, active state | Assigns one primary operational role; administration is an additional design role. |
| `TaiKhoanDangNhap` (Login account) | `MaTaiKhoan` PK, unique staff FK, username, password hash, lock state | At most one account per staff member; multiple staff may share a role. Store an Argon2id hash, never a raw password. No credentials are seeded. |
| `PhienDangNhap` (Login session) | `MaPhien` PK, account FK, token hash, expiry and revocation times | Store only a token hash; enforce expiry/revocation and authorize every API request server-side. |
| `PhanCongGiamThi` (Invigilator assignment) | Composite key `(MaKy, MaPhong, MaNV)`, time interval | PostgreSQL exclusion constraint prevents overlapping shifts per staff member; service checks room-hour containment and staffing ratio. |
| `ThanhToan` (Payment) | `MaTT` PK, `MaDot` or `MaGH`, amount, method, transaction reference, state | A CHECK constraint requires exactly one target obligation; amount is non-negative; attempts are separate rows. |
| `BienNhanThu` (Collection receipt) | `MaBNT` PK, unique `MaTT` FK, unique receipt number, amount/date/state | Internal receipt for a successful collection; cancellation needs a reason; not a tax invoice/e-invoice. |
| `PhieuDuThi` (Admission ticket) | `MaPDT` PK, `MaCTDK` FK, unique candidate number, issue count, active/email state | At most one active ticket per entry; preserve replaced tickets. |
| `GiaHanThi` (Extension) | `MaGH` PK, `MaCTDK` FK, old/new tickets constrained to the same entry, new session, sequence, reason/evidence/fee, intake recorder, accounting recorder and state | Sequence 1–2 is assigned when accounting records the extension and retained in history. Lock the entry when counting and recording. |
| `KetQuaThi` (Exam result) | `MaKQ` PK, `MaCTDK`, `MaPDT` composite FK, score, grade, pass flag | Composite FK requires the ticket to belong to the same entry; at most one official result per entry. |
| `ChungChi` (Certificate) | `MaCC` PK, unique `MaKQ` FK, unique certificate number, issue date, state | Records the unique number and issue date supplied by the grading unit; the current pass/document gate is a configurable demo assumption. |
| `GiaoNhanChungChi` (Certificate delivery) | `MaGN` PK, `MaCC` FK, channel, address snapshot, courier, tracking number, state | Append each attempt, including failure/return; counter pickup and organization post are distinct channels. |
| `ThamSoChinhSach` (Policy parameter) | `MaCS` PK, name/value, effective interval, approver, reason | Versions policies; exclusion constraint prevents overlapping intervals for the same parameter. |

### Transaction and constraint design

Cross-row and concurrency rules cannot be guaranteed by a basic column CHECK alone. The application service must run each operation in a database transaction and use suitable row locks or serializable checks where seats, payment status or scheduling resources can be contested. Lock order and detailed transaction obligations are in [`database/transaction_contract.md`](../database/transaction_contract.md).

| Operation | Required transaction behavior |
|---|---|
| Confirm registration batch | Lock/recheck session capacity; validate duplicates; insert batch, candidate registrations and exam entries together; rollback all on failure. |
| Record payment | Lock batch; recheck deadline/state and outstanding balance; append payment; update batch state only when successful receipts cover the approved amount. |
| Cancel overdue batch | Select due pending batches; lock and recheck payments; cancel entries and release seats atomically; make retries idempotent. |
| Confirm schedule | Check room capacity and overlapping room/staff assignments under lock; save session and assignments together. |
| Issue admission tickets | Select eligible entries idempotently; enforce unique candidate number and one active ticket per entry; persist email state separately. |
| Record extension | Lock entry/ticket history and selected session; check time window, count, evidence and capacity; accounting records the extension and applicable fee; replace the old ticket only after any required payment is settled. |
| Import results | Validate the whole batch or record row-level outcomes; prevent accidental duplicate imports; audit any correction. |

The proposed PostgreSQL 15+ DDL requires the `btree_gist` extension and encodes stable invariants: unique candidate/certificate/receipt numbers, one effective ticket, same-entry result/ticket composite FK, non-overlapping room/staff intervals and policy versions. Aggregate capacity, discount authorization, settlement, extension cutoff/count and certificate eligibility still require the specified transactional service. The SQL is a design artefact and has not been applied to a live PostgreSQL database.

## 3. Architecture and class design

### Three-tier architecture

The presentation layer handles forms, validation feedback and role-specific actions. Controllers receive requests and authorize them. Application/domain services implement business rules and transactions. Repositories isolate persistence. Email and scheduled processing are adapters so external failures do not corrupt core state.

![Figure 4. Proposed three-tier ACCI architecture](diagrams/en/GD2-04.svg)

### Design class model

Boundary classes represent views, control classes coordinate use cases, domain services enforce business rules, and repositories persist data. The separation keeps scheduling, payment and extension rules out of interface code and makes the service layer testable independently.

![Figure 5. Three-tier design classes](diagrams/en/GD2-05.svg)

## 4. Interaction design and sequence diagrams

### Registration batch creation

![Figure 6. Registration batch sequence](diagrams/en/GD2-06.svg)

The view submits a batch request to the controller. The registration service validates candidates and eligibility, then starts a transaction and reserves capacity through the repository. It persists the batch and each related entry as one unit. A failure rolls back all writes; the response returns the batch identifier, estimated fee and deadline.

### Session, room and invigilator scheduling

![Figure 7. Scheduling and room assignment sequence](diagrams/en/GD2-07.svg)

The scheduling service asks the repository to check capacity and time conflicts for rooms and staff. It returns actionable conflicts to the scheduling officer. Only a conflict-free request is committed with the session, room assignments and invigilator assignments.

### Payment and admission-ticket issuance

![Figure 8. Payment and admission-ticket sequence](diagrams/en/GD2-08.svg)

Accounting records a payment against a batch; the service checks deadline, state and remaining amount before appending the transaction. A separate scheduled ticket process at T−14 selects entries that are paid, active and not already ticketed. Unique constraints and idempotent selection prevent duplicate tickets when the job is retried. Email delivery state is stored independently from ticket creation.

### Extension request

![Figure 9. Exam-extension sequence](diagrams/en/GD2-09.svg)

The extension service checks ticket validity, the 24-hour cutoff, approved-extension count and availability of the selected confirmed session. Intake validates the evidence and forwards the request to accounting. Accounting records the extension and applicable fee; the old ticket is superseded only after the fee, when required, is settled. The replacement ticket is then queued for issuance.

### Result intake and certificate delivery

![Figure 10. Result, certificate and delivery sequence](diagrams/en/GD2-10.svg)

The result service validates imported rows against candidate number and exam entry. Under the prototype's configurable pass/document gate, data-entry staff record the unique certificate number and issue date printed on the certificate received from the grading unit; the application never invents that external number. The delivery workflow branches to counter collection for an individual or postal shipment for an organization using the batch address snapshot. Each delivery event is appended so a failed or returned shipment does not erase prior evidence.

## 5. Interface, roles and quality controls

| UI | Function | Proposed owner | Main use cases and records |
|---|---|---|---|
| UI-01 | Create a batch, add candidates and select exam entries. | Nguyễn Thế Hiển | SUC-01; batch, candidate registration and exam-entry records. |
| UI-02 | Record payments, reconcile transfers and apply discounts. | Trần Xuân Kiên | SUC-02; payments and discount approvals. |
| UI-03 | Schedule sessions/rooms/invigilators and issue tickets. | Nguyễn Trần Đại Quốc | SUC-04/05; session, room assignment and ticket. |
| UI-04 | Intake validates the request and selected session; accounting records the extension and applicable fee. | Trần Nguyễn Lộc Quý | SUC-06; extension, evidence and fee. |
| UI-05 | Enter results, record certificates received and record delivery. | Quí Nguyễn Phước Định Quân | SUC-07/08; result, certificate and delivery event. |

#### Five operational interface specifications

| UI / user | Layout, data and primary actions | Validation, states and access |
|---|---|---|
| **UI-01 — Registration**<br>Intake | Customer type/contact, candidate list, exam type and session per candidate, and a batch fee summary. Records: `KhachHang`, `DotDangKy`, `DangKyThi`, `ChiTietDangKy`. | Validate required fields, email, duplicate candidate/session pairs, confirmed sessions and capacity. Valid batches enter payment-pending state with a 72-hour deadline; invalid rows must be corrected. Intake creates batches. |
| **UI-02 — Payments**<br>Accounting | Select a batch; review gross fee, approved discount, collected amount and balance; record cash/transfer; review the ledger and reconciliation queue. Records: `ThanhToan`, `BienNhanThu`, `PheDuyetGiamGia`. | Amount must be positive and within the balance; transfers require a unique reference. Distinguish pending reconciliation, partial, settled and overdue-review states. Accounting records/reconciles; discount decisions retain approver and rationale. |
| **UI-03 — Schedule and tickets**<br>Scheduling | Session form for certificate type, times, room, capacity, fee, configured pass threshold and invigilators; proposed/confirmed schedule list; eligible ticket queue and preview. Records: `KyThi`, rooms and assignments, `PhieuDuThi`. | Block invalid times, room/session over-capacity and overlapping room/staff assignments. Proposed sessions are unavailable to registration. Issue only from T−14 for paid active entries without an active ticket; late completion requires an exception reason. Notification retries do not create another ticket. |
| **UI-04 — Extensions**<br>Intake and accounting | Intake finds an active ticket, selects a new session, records the reason and special-case evidence. Accounting receives a work queue to record the applicable obligation and complete the change. Records: `GiaHanThi`, old/new tickets, `ThanhToan`. | Check ticket status, 24-hour cutoff, provisional two-extension chain limit, certificate type and capacity. Special cases require evidence; ordinary cases use the configured fee. Keep the old ticket active until accounting and any required payment are complete. |
| **UI-05 — Results and certificates**<br>Data entry and intake | Data entry matches ticket/session/source and enters score, then records the number/date printed on a certificate received from the grading unit. Intake searches certificates, verifies counter collection or creates/tracks a postal delivery. Records: `KetQuaThi`, `ChungChi`, `GiaoNhanChungChi`. | Accept results only after the exam for a valid ticket; reject duplicates; the prototype records a received certificate only after its configurable pass/document checks and never invents the external number. Individuals collect at the counter; organizations use the address snapshot and append delivery/return events. Data entry cannot view the ledger; intake cannot edit scores. |

Across all five interfaces, labels are associated with fields, errors are stated in text, status is not colour-only, and keyboard focus is visible. Unapproved fees, discount rules, pass thresholds and exception policies remain parameters awaiting confirmation, not approved policy.

The proposed work split must be checked against the team's actual assignment. The interface description and current prototype do not prove which student authored each screen; retain an individual walkthrough and commit/artefact for each member. Sensitive candidate and result data should only be available to roles with a business need.

| Role | Allowed actions | Segregation and audit controls |
|---|---|---|
| Intake | Create batches, search case status, submit extensions, hand over certificates and see payment state at batch level. | Cannot read payment transactions, amounts received, references or reconciliation notes; cannot reconcile payments, approve its own discount request or edit scores. |
| Accounting | Record/reconcile collections, approve discount requests within delegated limits, handle extension fees and review receivables. | Cannot edit results, issue certificates or change confirmed schedules. The approver must differ from the requester. |
| Scheduling | Manage confirmed sessions, rooms, capacity and invigilators used by intake when presenting available extension choices. | Cannot read the transaction ledger or edit payment records/results; does not approve individual extension requests. |
| Data entry | Enter results, reconcile exam records and complete certificate issuance criteria. | Cannot view/edit the collection ledger, approve discounts or manage schedules. Intake owns delivery handover. |
| Administrator | Manage accounts, role assignments and status; view exam metadata. | Cannot read candidate, result, payment or certificate-delivery records; stays separate from business approvals. |


The assignment brief does not prescribe login, an account count or RBAC. Intake, accounting, scheduling and data entry follow business responsibilities; administrator is an additional design proposal. At the time of this Phase 2 design, login-account/session tables were target design. Phase 3 subsequently added a local service with server-side sessions, hashed passwords, a separate account-provisioning API for administrators, role-scoped reads and server-checked write permissions. That implementation uses SQLite and fictional data; it is not a production deployment, does not replace the target PostgreSQL design, and has not had an independent security assessment. Walkthrough accounts and implemented scope are documented in `backend/README.md`.
## 6. Design review and handoff criteria

| Review item | Evidence required |
|---|---|
| Each business/system requirement maps to data and a use case. | Traceability matrix, use-case specification and data dictionary. |
| Every table has keys, domains and appropriate referential rules. | ERDs, `database/schema.sql` and integrity checks. |
| Payment and expiry cannot race into inconsistent states. | Transaction design, locks and concurrent scenarios. |
| Room capacity and invigilator assignments do not conflict. | Cross-record constraints and competing-schedule test cases. |
| Extension retains old/new ticket, evidence, fee and approver. | Sequence, class model and data dictionary. |
| Results, certificates and delivery history are protected. | Role matrix, state rules, audit log and test cases. |
| Forms expose clear labels, errors, state and keyboard access. | Screen specifications, prototype and accessibility review. |

### Boundary between design and implementation

| Component | Current project state | Work required for an operational system |
|---|---|---|
| Interface | Five-area web application connected to a local backend; fictional data is stored in SQLite, while `localStorage` holds only the language preference. | Complete PostgreSQL, secure deployment and usability acceptance before operational use. |
| Database | Proposed PostgreSQL DDL in `database/schema.sql`. | Run migrations; add indexes and constraints; configure backup/restore and load checks. |
| Email, payment, examination and courier | Modelled as actors or manual workflows. | Integrate adapters, authenticate callbacks and make retries safe. |
| Security | The local backend implements login, server-side sessions, role-scoped reads and writes, and actor-attributed audit events. | Complete secret management, TLS, secure file storage, independent security review, retention/deletion policy and production deployment. |

### Handoff package for construction

- Approved requirements baseline with BR/FR/BUC/SUC identifiers and the open-decision log.
- Data dictionary, ERDs, DDL, migration plan and transactional invariants.
- Screen specifications, roles, errors and data states.
- Class and sequence diagrams, including idempotent retry behavior.
- Traceable test cases with a template for actual execution evidence.
- Unapproved policy values clearly identified and excluded from production configuration.

### SDLC continuation and verification status

The current browser prototype demonstrates the presentation layer with local demonstration data; backend construction, database integration and external adapters remain future work. Verification is specified through traceable cases for duplicate registrations, concurrent seat allocation, partial and late payments, T−14 ticket issuance, extension limits, result matching and certificate delivery. These are planned acceptance checks; this report does not claim backend or integration execution. A production transition would require separate development, test and production configuration, role provisioning, backup/restore rehearsal and a rollback procedure. Operations should monitor failed notifications, unreconciled payments, schedule exceptions and undelivered certificates; policy changes must record an approver and trigger updates to affected requirements, data, interfaces and tests.

## Appendix A — Diagrams preserved from the original Phase 2 submission

> The figures below are retained as submitted in the original Phase 2 report for traceability. They are historical reference material; the updated models in the main report are the current design baseline.

### A.1 Original relational schema diagram

![Relational database diagram preserved from the original Phase 2 report](diagrams/original/gd2/GD2-original-relational-schema.png)

### A.2 Original analysis class diagram

![Analysis class diagram preserved from the original Phase 2 report](diagrams/original/gd2/GD2-original-analysis-class-diagram.png)

## References

- Project assignment: [`../DOAN_PTTKHTTT.pdf`](../DOAN_PTTKHTTT.pdf)
- Submitted Phase 1 report: [`GD1.pdf`](GD1.pdf)
- Submitted Phase 2 report: [`GĐ2.pdf`](G%C4%902.pdf)
- Project README and course template: [`../README.md`](../README.md), [`../Mau bao cao do an_UPDATE.docx`](../Mau%20bao%20cao%20do%20an_UPDATE.docx)
