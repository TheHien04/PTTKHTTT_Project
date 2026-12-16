# ACCI database transaction contract

This file separates the **implemented local SQLite behavior** from the **target PostgreSQL transaction contract**. `backend/repository.py` stores the current demo entities in separate relational tables and applies foreign keys, checks and unique indexes. Registration creation (`POST /api/registration-batches`) and batch-payment recording (`POST /api/payments`) now use command transactions under `BEGIN IMMEDIATE`. The server reloads current records, derives IDs, fees, discounts, payment state and deadlines, validates policy/balance/capacity, writes only the affected aggregate(s), audit event and idempotency record, then advances the workspace revision. A retry with the same authenticated staff member, request ID and payload returns the existing batch/payment; reuse with a different payload is rejected. Other business updates still use `PUT /api/state`, which checks the expected workspace revision and role scope, validates supported transitions, replaces the relational snapshot and commits once. A stale snapshot revision returns `409`; a relational constraint violation returns `422`; a failure rolls back the transaction. Legacy JSON is migrated once and retained as `legacy_application_state`.

Other than registration and batch-payment creation, writes still accept a broad workspace snapshot. Those two commands serialize capacity/balance allocation against other SQLite writers and do not rewrite unrelated aggregates, but they have not yet been replayed through end-to-end or competing-request acceptance cases. SQLite's single-writer behavior and the remaining snapshot revision check are not production concurrency evidence. The PostgreSQL DDL and rules below remain the target and have not been applied to the application.

## Transaction and lock order

Use one database transaction for each state-changing business action. Acquire locks in this order to reduce deadlocks:

1. `KyThi` rows, ordered by `MaKy` when more than one session is involved.
2. `ChiTietDangKy` rows, ordered by `MaCTDK`.
3. `DotDangKy` rows, ordered by `MaDot`.
4. `ThanhToan`, `PheDuyetGiamGia`, and other child records.

Use `SELECT ... FOR UPDATE` on the parent rows that protect an aggregate. Re-read the state and recompute the aggregate after obtaining the lock. Commit only after all related rows and audit events have been written. A failed operation rolls back as one unit. Use idempotency keys for retried API requests and external callbacks.

## Capacity and schedule confirmation

`KyThi.SoLuongToiDa` is the administrative ceiling for a session. `PhanCongPhong.SoChoBoTri` records the seats actually configured in each assigned room and may not exceed `PhongThi.SucChua`. The usable capacity is:

```text
min(KyThi.SoLuongToiDa, SUM(PhanCongPhong.SoChoBoTri))
```

Before creating or reactivating a `ChiTietDangKy`, lock its `KyThi` row and count active entries. Reject the operation if the new count would exceed `SoLuongToiDa`; once the session is `DA_XAC_NHAN`, also reject it if the count would exceed the assigned seats. Before changing room assignments or confirming a session, lock the same `KyThi` row and verify that the assigned seats cover all active entries. The room and invigilator exclusion constraints in `schema.sql` reject overlapping time ranges; the service must also verify that each invigilator's assigned range is contained in the corresponding room assignment and that the approved invigilator ratio is met.

For a schedule change that touches two sessions, lock both `KyThi` rows in ascending `MaKy` order, then validate both the released and requested capacity before committing.

## Payment, discount and receipt

Lock the `DotDangKy` before applying a payment. Validate its state, deadline, remaining balance and payment reference. Insert each attempt as a separate `ThanhToan` row. Pending transfers remain pending; only successful receipts contribute to the settled amount. Mark the batch `DA_THANH_TOAN` only when successful amounts equal the approved payable amount. Create one `BienNhanThu` for each successful collection, in the same transaction. `BienNhanThu` is an internal collection receipt; statutory invoices and tax reporting are outside the current assignment scope until confirmed.

For an organizational discount, count distinct `NguoiThi` within the batch and load the effective approved policy. Do not infer an approved discount from the request. If a rate above the provisional 10% default is requested, require a `PheDuyetGiamGia` decision in `DA_DUYET` with an authorized approver, timestamp and reason. In one transaction, snapshot the approved rate, discount amount and payable total to `DotDangKy`; reject a rate above the policy ceiling. The exact threshold, rate and eligible fee base remain configuration decisions for the business owner.

## Extension recording and ticket replacement

Intake validates the ticket, 24-hour cutoff, remaining extension count, supporting documents and selected confirmed session before forwarding the request. Scheduling maintains the session/resource catalogue; it does not approve each extension. At accounting handoff, lock the `ChiTietDangKy` and the current/new `KyThi` rows in the prescribed order. Re-read the effective ticket and count recorded extensions under lock. Confirm matching certificate type, capacity and evidence before proceeding.

Accounting records the extension. For an ordinary case, record the applicable fee as a separate payment obligation; if payment is pending or unsuccessful, retain `CHO_THANH_TOAN` and keep the existing ticket effective. The assignment describes a separate evidenced exceptional path and requires a fee only for non-exceptional cases, so the model applies no ordinary extension fee to an evidenced exceptional case. Confirm the evidence criteria; do not invent an additional fee or approval step. Do not issue a replacement ticket or consume the two-extension limit until the accounting record and any required payment are complete.

Within the same completion transaction, write the accounting staff/time, fee settlement, extension sequence, replacement ticket and old-ticket invalidation. A failed validation or required payment leaves the old ticket effective. Email delivery occurs after commit through an outbox/retry mechanism; email failure must not roll back a recorded extension or create a duplicate ticket.

## Ticket issuance, results and certificates

Issue an admission ticket only for a paid, active entry and at the configured T−14 window, except through a separately authorized, reasoned exception. The partial unique index permits only one effective ticket for an entry. Re-sending an email updates delivery state and does not issue another ticket.

When importing results, lock the registration detail and match the candidate, exam type, session, and effective ticket. The composite foreign key ensures the result's ticket belongs to the same `MaCTDK`; the unique key permits one official result per entry. Validate the score domain and the configured eligibility rule. The assignment states that the grading unit returns both results and certificates; record the certificate number and issue date supplied by that unit and link them to the matching result/entry. Do not generate an external certificate number from a score. Keep the result even when certificate documents are incomplete or the certificate has not yet arrived, and leave delivery pending until the received certificate and recipient/address checks are complete. The current prototype's pass/document gate remains a configurable assumption because the assignment does not define a pass threshold or issuance policy.

## Policy changes and audit

Policy versions for the same `TenThamSo` cannot have overlapping effective periods. Insert a new version instead of overwriting a value already used by a transaction. Every approval, reconciliation, cancellation, exam reschedule, result correction, certificate issue/revocation and delivery correction must write an audit record with actor, timestamp, before/after values and reason. Do not store credentials, payment secrets or unnecessary identity documents in `NhatKyHeThong`.

## Local SQLite enforcement

The current repository enforces referential integrity for batch entries and sessions; tickets and their entries/sessions/replacement chain; extensions and their source/target sessions and ticket; results and the matching ticket-entry pair; certificates and their result-entry pair; payments and their batch or extension; and certificate delivery and its certificate. It also enforces positive payment amounts, score/pass-mark ranges, unique payment references when present, one result/certificate per entry, unique certificate numbers and at most one effective ticket per entry. These core constraints are in `backend/repository.py`.

The local `backend/domain_rules.py` checks key aggregate rules at the API boundary while `BEGIN IMMEDIATE` is held: confirmed-session eligibility, duplicate candidate/session entries, seat capacity, room/invigilator overlap, discount threshold/cap and independent approval, payment reference/balance/status transitions, extension evidence/deadline/count/fee, T−14 ticket issue and replacement linkage, and batch/entry state consistency. `backend/server.py` separately validates result-to-ticket/session matching, certificate eligibility and delivery-channel/status linkage. These remain application-level checks. Registration and batch-payment creation are command-style endpoints that insert only the affected records and deduplicate retries. Discount decisions, payment reconciliation and other workflows still use serialized full-workspace snapshots. The two command paths have not been accepted through end-to-end or competing-request evidence. The PostgreSQL DDL and rules below remain the production design target and have not been applied. Follow-up commands should cover `ApproveDiscount`, `ReconcilePayment`, `ConfirmExamSession`, `CompleteExtension`, `IssueTickets`, `RecordResults` and certificate delivery.

## Scope and verification status

The data-preserving migration from the previous local snapshot was checked by comparing the hydrated relational state to the original snapshot; the records matched, SQLite `foreign_key_check` returned no violations and `integrity_check` returned `ok`. A rollback exercise retained both data and revision. These are repository-level checks, not end-to-end API or concurrency tests. Python syntax compilation now passes for the domain guards, repository and server including the registration command; no end-to-end registration or competing-capacity run is claimed here. The overlap exclusions, settlement and extension constraints are application-checked in the local SQLite snapshot flow; they are not claimed as production-ready until exercised with acceptance and concurrency evidence against PostgreSQL. The local application uses SQLite and is not connected to `schema.sql`.
