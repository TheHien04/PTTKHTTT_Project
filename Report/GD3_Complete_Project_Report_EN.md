# Phase 3 — System Implementation and Complete Project Report

_Final TH2012 report — Information Systems Analysis and Design — Team 05 — Semester 2, Academic Year 2024–2025_

## Executive summary

This report consolidates the three required phases: (1) planning, business analysis and system analysis; (2) data, architecture, class, interface and interaction design; and (3) interface implementation and project close-out. The complete Phase 1 and Phase 2 baselines are included below so this final report can be read independently.

The implemented artefact is a browser application served together with a local Python service. Vite 8.4 provides the development server and static build; the multi-stage container definition uses Node 26.14 for the web build and Python 3.15.3 for the service. Five separate sample accounts cover Intake, Accounting, Scheduling, Results and Administration. The service verifies passwords, owns the login session, limits data reads and writes by role, and persists business entities in separate SQLite tables with foreign keys and core checks/unique indexes. Legacy JSON state was migrated transactionally and retained as a local archive. Registration-batch creation and payment recording use dedicated, idempotent command transactions that derive business values on the server and write only affected records. Discount decisions, transfer reconciliation and the remaining workflow mutations still use a revision-checked, atomic full-workspace snapshot endpoint. Administrators can create accounts, change roles, reset passwords, activate and disable accounts; access changes revoke existing sessions and are recorded in an account-event table. `backend/domain_rules.py` enforces server-side ownership, transitions and aggregate rules for registration, discounts, capacity, schedule conflicts, payment/reconciliation, extensions and ticket issue; the API also checks results, certificates and delivery. One passing result with a certificate awaiting handover is included in the first-run fixture. PostgreSQL DDL is not connected, the new business flows have not been replayed end-to-end for every role, and external services remain unintegrated; this is a local academic implementation, not a production deployment.

| SDLC phase | Outputs | Current status |
|---|---|---|
| Planning and analysis | Scope, stakeholders, requirements, business use cases, activities, object view, system use cases, specifications and traceability. | Baseline in Part I; unconfirmed policies remain in the decision log. |
| Design | Data model/ERDs, dictionary, constraints, three-tier architecture, class model, interfaces and sequences. | Baseline in Part II; PostgreSQL DDL is proposed and not connected. |
| Implementation and handoff | Prototype, requirement-to-screen mapping, run instructions, status assessment and acceptance plan. | Local Python/SQLite service, seeded certificate, sign-in, server-side RBAC, account administration and server-side domain guards are implemented. Registration and payment have dedicated command transactions; the remaining workflows use the snapshot endpoint. End-to-end workflow replay, external integrations, PostgreSQL, business acceptance and production deployment remain outstanding. |

## Team and report scope

| Team | Student ID | Name | Role |
|---|---:|---|---|
| Team 05 | 22127107 | Nguyễn Thế Hiển | Team leader |
| Team 05 | 22127217 | Trần Xuân Kiên | Member |
| Team 05 | 22127355 | Nguyễn Trần Đại Quốc | Member |
| Team 05 | 22127356 | Trần Nguyễn Lộc Quý | Member |
| Team 05 | 20127293 | Quí Nguyễn Phước Định Quân | Member |

Names come from submitted reports. The Phase 2 interface-owner table is a proposed allocation based on the team roster; actual authorship has not been verified. Before submission, the team should confirm or replace that proposal with the work actually completed and attach individual evidence for every member (screen or artefact, commit, or personal walkthrough) to support the requirement that each student implement one interface.


## Part I — Phase 1: Business and system analysis

### 1. Planning and scope definition

#### Objective and product boundary

The proposed internal system supports registration, exam scheduling, fee collection, admission-ticket issuance, rescheduling, result intake, certificate creation and certificate delivery. One registration batch can represent an individual customer or an organizational customer and may contain multiple candidates and exam entries. The system must preserve the relationship between each candidate, exam session, payment obligation and resulting certificate.

| In scope for the target system | Outside the current prototype |
|---|---|
| Individual and organizational customers; batches, candidates and exam entries. | Customer self-service portal and customer accounts. |
| Scheduling requests, exam rooms, capacity and invigilator assignments. | Live banking, payment-gateway, examination-board and courier integrations. |
| Payment deadlines, approved discounts, overdue cancellation and ticket issuance. | Digital certificate signing and external HR/accounting functions. |
| Extensions, result entry, certificate creation and delivery tracking. | Production hosting, identity-provider integration and operational support. |

#### Stakeholders and responsibilities

| Stakeholder | Main need or responsibility | Decision to confirm |
|---|---|---|
| Individual customer | Submit candidate details, select an available session, pay and collect a certificate. | Identity checks for an authorized collector. |
| Organizational customer | Submit a candidate list, request a group session, pay by batch and receive certificates by post. | Group-size threshold and discount calculation basis. |
| Intake officer | Validate details, create batches, receive extension requests and hand over certificates. | Which fields may be edited after confirmation. |
| Scheduling officer | Confirm sessions, rooms, capacity and invigilators. | Minimum group size, invigilator ratio and seat-hold period. |
| Accountant | Reconcile payments, approve discounts within authority and collect extension fees. | Partial payments, late transfers and discount approval limits. |
| Data-entry officer / examination board | Exchange, verify and record results and certificate information. | Result-file format, scoring scale and required documents. |

#### Feasibility, constraints and risks

The workflow is suitable for an information system because registration, payment, scheduling and credential delivery have identifiable records, status changes and responsible roles. A browser prototype is appropriate for demonstrating the workflow; it is not a production implementation. The proposed relational database and transactional services require implementation and operational review before real data is used.

### Delivery plan and quality gates

The project follows a phase-gated SDLC with controlled iteration: a new approved decision may send affected requirements and models back for revision. Durations below follow the assignment brief. This is an output-based plan; it does not invent calendar dates or individual owners that the team has not confirmed.

| Work package | Duration in brief | Work and deliverables | Exit gate |
|---|---:|---|---|
| Planning and business analysis | 3 weeks | Establish scope; identify stakeholders and rules; model business use cases; write business specifications; prepare activity/object diagrams and a decision/risk log. | Main processes have triggers, actors, conditions, alternatives and postconditions; unresolved rules are in the decision log. |
| System analysis | 2 weeks | Define system boundary and actors; prepare the system use-case diagram and specifications; document functional/non-functional requirements, acceptance criteria and traceability. | Each material BR/FR maps to a BUC, SUC and AC; registration is distinct from ticket issuance. |
| System design | 2 weeks | Prepare relational ERDs, data dictionary and constraints; analysis classes; architecture; interface specifications; sequence diagrams. | Each state-changing action has mapped data, authorization, validation, transaction behavior and exception paths; design is consistent with Phase 1. |
| Implementation, walkthrough and handoff | From design completion through oral defense | Implement one interface per student as required; connect demonstrable workflow paths; prepare run instructions, walkthrough evidence and the consolidated report. | Each student can demonstrate the interface they actually implemented; individual evidence is retained and unimplemented integrations are stated clearly. |

Change control: record a decision ID, before/after values, rationale, approver and effective date; assess impact on BR/FR/AC, diagrams, schema, screens and run instructions. Update the baseline only after affected artefacts are synchronized. The project acceptance gate checks report consistency and walkthrough readiness; it does not constitute production approval.

| Risk | Impact | Proposed control |
|---|---|---|
| Discount wording is ambiguous. | Incorrect charges and disputes. | Version policies as configuration, record approvals and confirm the calculation basis. |
| Payment and overdue-cancellation jobs race. | A paid batch may be cancelled. | Lock and recheck the batch in one transaction; make scheduled jobs safe to rerun. |
| Seats, rooms or invigilators are double-booked. | Over-capacity sessions or invalid tickets. | Recheck capacity and time conflicts while locking the relevant schedule records. |
| Extension overwrites the original ticket. | The two-extension limit cannot be audited. | Keep each ticket and extension as an immutable history record. |
| Results or certificates are linked to the wrong candidate. | Incorrect results or disclosure of personal data. | Match candidate, ticket and session; restrict access and log corrections. |
| Operational policies are not confirmed early. | Rework across requirements, data and screens. | Maintain a decision log and update linked artefacts whenever an approved rule changes. |

#### Requirements analysis approach

The current analysis is a document-based study of the assignment, submitted Phase 1 and Phase 2 materials, and course requirements. Each process is decomposed into trigger, actors, inputs, preconditions, main flow, alternatives, exceptions and postconditions. Business use cases describe organisational work; system use cases describe interactions with the proposed internal application. Activity diagrams describe workflow and decisions, while the object and class views describe business information.

No interview record or formal approval from ACCI staff was supplied. The report therefore distinguishes assignment facts from proposed interpretations. Before this becomes an operational specification, representatives from intake, scheduling, accounting and data entry should walk through the flows and approve the decision log.

### 2. Business requirements and rules

| ID | Requirement or rule | Analysis and proposed handling |
|---|---|---|
| BR-01 | The centre serves individual and organizational customers. | Store customer type explicitly; do not use a customer name as a key. |
| BR-02 | One customer may register multiple candidates and exam entries. | Group entries into a batch; keep each candidate and entry distinct. |
| BR-03 | An organizational session must satisfy capacity, room and invigilator constraints. | Scheduling staff confirm the session and resource assignments before it is final. |
| BR-04 | Fees are paid against a registration slip; organizations may pay by bank transfer. | Record each payment attempt and reconciliation separately; issue an internal collection receipt for each successful collection. A statutory invoice is outside the confirmed scope. |
| BR-05 | Payment is due within three days; an overdue unpaid slip is cancelled. | Store an explicit deadline and cancel only after rechecking successful receipts. The provisional interpretation is 72 hours from confirmation. |
| BR-06 | Organizations with more than 20 candidates receive a discount described as “10%, up to 15%.” | Provisional model: count unique candidates in the batch, apply 10% by default, and require approval for a rate above 10% and at or below 15%. |
| BR-07 | Admission tickets are issued two weeks before the exam. | A scheduled process runs at T−14 days for paid, active entries without a valid ticket. |
| BR-08 | The assignment limits an exam ticket to two extensions; a request must arrive at least 24 hours before the exam. | Provisionally count across the full exam-entry/replacement-ticket chain to prevent a reset; check the actual start time. The meaning of “per ticket” remains open in the assumptions table. |
| BR-09 | Exceptional extensions require evidence; non-exceptional extensions incur a fee. | Intake validates evidence and the selected confirmed session; accounting records the request. The model waives the ordinary fee for an evidenced exceptional case, following the assignment's two-branch wording; the ordinary fee amount is unspecified. |
| BR-10 | The centre receives and records results and certificates returned by the grading unit for intake lookup. | Link the result and the externally assigned certificate number/date to the same exam entry. A pass gate is a configurable prototype assumption because the brief does not state the threshold or eligibility rule. |
| BR-11 | Individuals collect certificates at the centre; organizations receive them by post to the original registered address. | Store a delivery event and an address snapshot from the batch. |
| BR-12 | Staff need to monitor email, delivery and exception states. | Record status, operator, timestamp, recipient and shipment reference where applicable. |

#### Assumptions that require approval

| Topic | Working assumption | Confirmation required |
|---|---|---|
| Three-day deadline | 72 continuous hours from batch confirmation. | Calendar days or 72 hours; start event, time zone and holidays. |
| Discount threshold | More than 20 unique candidates in one batch. | Count people or exam entries; treatment of exactly 20. |
| “10%, up to 15%” | 10% default; 15% is a ceiling; above 10% requires approval. | Whether 15% is a ceiling or fixed rate, eligible fee base and approver. |
| Late ticket issuance | Payment after T−14 enters an exception queue. | Issue immediately or move the candidate to another session. |
| Extension limit | Provisionally count at most two recorded extensions across one exam entry and its replacement-ticket chain; a request rejected before accounting records it does not count. | Does “twice per admission ticket” mean two for the entire exam-entry/ticket chain or two for each replacement ticket? Per-ticket counting could produce a total above two. |
| Exceptional extension | The evidenced exceptional path has no ordinary extension fee, inferred from the assignment charging only non-exceptional extensions. | Confirm acceptable evidence and the criteria intake uses to classify an exceptional case. |
| Group scheduling | Minimum group size, room capacity and invigilator ratio are configurable. | Confirm the actual thresholds and scheduling rules. |
| Results and certificates | Passing threshold is configurable by certificate type. | Scoring scale, pass threshold, required documents and publication date. |

### 3. Business process analysis

#### Business workers and entities

| Type | Business participant or entity | Responsibility or information |
|---|---|---|
| Business worker | Intake officer | Validate details, create a batch, receive extension requests and hand over certificates. |
| Business worker | Scheduling officer | Confirm sessions, rooms, capacity and invigilators; manage group schedules and exceptions. |
| Business worker | Accountant | Reconcile payments, apply or approve discounts and collect extension fees. |
| Business worker | Data-entry officer | Verify and enter examination results; confirm certificate-issuance eligibility. |
| External business actor | Examination board | Return examination results and certificate materials from outside ACCI. |
| External business actor | Individual/organizational customer | Submit a list, choose a session, pay, request an extension and receive results/certificates from outside ACCI. |
| Business entity | Customer and candidate | Customer contact details and identity of each exam candidate. |
| Business entity | Batch, registration and exam entry | Group charges and connect each candidate to each requested exam. |
| Business entity | Exam session, room and invigilator assignment | Time, location, capacity and staffing for an examination. |
| Business entity | Payment, internal receipt, admission ticket and extension | Payment ledger and internal collection receipt, candidate's exam ticket and schedule-change history; a receipt is not treated as a statutory invoice. |
| Business entity | Result, certificate and delivery event | Score, pass decision, certificate number, recipient and shipment. |

#### Business use-case overview

![Figure 1. Business use cases for ACCI](diagrams/en/GD1-01.svg)

#### BUC-01 — Create an examination registration batch

**Goal:** Record one request containing one or more candidates and exam entries, and establish the requested session and estimated amount.

| Attribute | Specification |
|---|---|
| Primary actors | Customer and intake officer |
| Supporting actor | Scheduling officer for an organizational session |
| Trigger | An individual visits the centre or an organization submits a list by email. |
| Preconditions | Contact details, candidate list and exam type are available for validation. |
| Successful postcondition | A batch, candidate registrations and exam entries are recorded with the selected session, delivery-address snapshot, fee and payment deadline. |

**Main flow:** (1) The customer provides contact, candidate, exam-type and schedule information. (2) The intake officer validates required fields and candidate identity. (3) For an individual, available sessions are presented. (4) For an organization, scheduling checks group eligibility, rooms, capacity and invigilators. (5) The customer confirms the list and schedule. (6) The officer creates one batch, one registration per candidate and one exam entry per requested sitting. (7) The system rechecks capacity, prevents duplicate candidate/session entries and calculates the estimated fee. (8) It stores the address snapshot, confirmation time, payment deadline and `PENDING_PAYMENT` state. (9) The officer sends the registration slip and payment instructions.

**Alternatives and exceptions:** Missing or invalid data returns to the customer for correction without starting the payment deadline. A full individual session offers alternatives. An organization that does not qualify for a dedicated sitting remains a draft or receives a combined-session proposal. Duplicate candidate/session pairs are rejected with the relevant row identified. Capacity is rechecked under a lock at confirmation so concurrent staff cannot overbook the final seat.

#### BUC-02 — Collect payment for a batch

**Goal:** Collect the correct amount, apply an approved discount and preserve reconciliation history.

| Attribute | Specification |
|---|---|
| Primary actor | Accountant |
| Supporting actor | Customer |
| Trigger | Customer pays or the accountant reconciles a bank transfer. |
| Preconditions | The batch is awaiting payment, is within its deadline and has an outstanding balance. |
| Successful postcondition | Each transaction is recorded; the batch is paid only when successful receipts cover the amount due. |

**Main flow:** The accountant reviews the batch, unique candidate count, exam entries, gross fee, discount and balance. The system calculates the eligible rate and requires an authorized approver and reason above 10%. The customer pays in cash or, for an organization, by transfer. The accountant verifies the amount and reference. The system records each attempt with method, amount, time and operator. It creates one internal receipt for each successful collection and marks the batch paid only when successful collections cover the approved amount. A statutory invoice is outside the confirmed scope.

**Alternatives and exceptions:** An expired or cancelled batch cannot receive a new payment; a late transfer follows an accounting exception process. An incorrect transfer reference remains pending reconciliation. A partial payment updates the balance without marking the batch paid. A rate above the 15% ceiling is rejected. At the deadline, an unpaid batch and its active entries are cancelled and seats released; transaction history is retained.

#### BUC-03 — Schedule exams and issue admission tickets

**Goal:** Confirm sufficient rooms and invigilators, then provide accurate exam information to every eligible candidate.

| Attribute | Specification |
|---|---|
| Primary actor | Scheduling officer |
| Supporting actor | Customer |
| Trigger | An organizational schedule is approved or the T−14 issue point is reached. |
| Preconditions | The session has a date, time and exam type; room and staffing assignments are available and conflict-free. |
| Successful postcondition | Each eligible exam entry has an admission ticket with a unique candidate number and recorded email status. |

**Main flow:** The officer reviews enrolment, rooms, capacity and invigilators; the system reports conflicts and shortages. The officer confirms the schedule with the customer. At T−14, the system selects paid, active entries without a valid ticket, validates candidate and room information, assigns a unique candidate number, creates the ticket and sends it by email. Email recipient, time and delivery state are retained. Staff review any exception queue.

**Alternatives and exceptions:** Unpaid or cancelled entries are excluded. Entries without an approved room or invigilator remain in the exception queue. An email failure does not create a duplicate ticket; sending can be retried. Missing email details require staff follow-up. A payment received after T−14 requires a scheduling decision under the approved late-issuance policy.

#### BUC-04 — Extend or reschedule an exam entry

**Goal:** Change an eligible candidate's session while recording evidence, fee, decision and ticket history.

| Attribute | Specification |
|---|---|
| Primary actors | Customer and intake officer |
| Supporting actor | Accountant |
| Trigger | The customer submits a ticket number, reason and preferred new session. |
| Preconditions | The ticket is active; the request is at least 24 hours before the exam; fewer than two extensions have been approved. |
| Successful postcondition | Intake and accounting actions, the decision and ticket history are retained. Only after accounting records the extension and any required fee is settled is the old ticket superseded, the entry moved and a replacement queued. |

**Main flow:** Intake verifies the ticket and candidate. The system checks ticket state, the 24-hour rule, approved-extension count and capacity of the selected confirmed session. The customer gives a reason and selects a new session; exceptional cases include supporting evidence. Intake validates the request and forwards it to accounting. Accounting records the extension and applicable fee. The system stores old/new sessions, reason, evidence, fee, recording staff and state. Once accounting has recorded it and any required fee is settled, the old ticket is superseded and a replacement is queued.

**Alternatives and exceptions:** Requests inside the 24-hour window, inactive tickets and requests beyond the limit are rejected with a reason. Missing evidence is returned for completion. If no new session is available, the current ticket remains unchanged. An unpaid fee leaves the request pending and the existing ticket valid. A rejected request is retained but does not increment the approved-extension count.

#### BUC-05 — Receive results and certificates

**Goal:** Match the results and certificate details returned by the examination board to the correct candidate and exam entry so intake staff can look them up and deliver them.

| Attribute | Specification |
|---|---|
| Primary actors | Examination board and data-entry officer |
| Supporting actor | Intake officer |
| Trigger | The centre receives a result file and certificate materials. |
| Preconditions | The session and candidate list exist, and the result source is identifiable. |
| Successful postcondition | The result is linked to the correct entry; the certificate number and issue date returned by the grading unit are stored and linked for delivery when the configured eligibility/document checks pass. |

**Main flow:** The board returns results and supporting materials. Staff match candidate number, candidate, session and exam type. The system checks duplicates, score range and entry linkage. Staff confirm the score, grade, receipt date and pass decision using the approved threshold. The result is saved. Under the current configurable pass/document assumption, staff record the unique number and issue date printed on the certificate received from the grading unit; the system does not invent an external certificate number. A notification is sent and its state is recorded.

**Alternatives and exceptions:** Mismatched candidate numbers enter a reconciliation queue without overwriting data. Duplicate files require an audited update or skip decision. Out-of-range scores are rejected pending correction. Results are retained independently of certificate receipt. A certificate record is added only when the grading unit's certificate is actually received and matched; any pass/document gate remains a configurable assumption pending policy confirmation.

#### BUC-06 — Deliver certificates

**Goal:** Deliver each certificate to a verified recipient and retain evidence of handover or shipment.

| Attribute | Specification |
|---|---|
| Primary actors | Intake officer and customer |
| Supporting actor | Courier |
| Trigger | A certificate becomes ready for delivery. |
| Preconditions | The certificate exists, has not been delivered and the recipient or address is verified. |
| Successful postcondition | Channel, recipient, time, shipment reference and delivery state are stored. |

**Main flow:** Staff locate the certificate and verify it is ready. An individual collects it at the centre after identity or authorization checks and signs for receipt. For an organization, staff use the original batch address snapshot, create a shipment and record courier and tracking reference. The system stores each delivery event and notifies the customer. Delivery confirmation updates the final state.

**Alternatives and exceptions:** A certificate that is not ready cannot be handed over. An invalid recipient or missing authorization is refused. Missing address or tracking details prevent a shipment from being marked sent. A lost or returned parcel creates a new exception event; previous history remains intact.

#### Business activity diagrams

![Figure 2. Registration-batch activity](diagrams/en/GD1-02.svg)

![Figure 3. Payment and expiry activity](diagrams/en/GD1-03.svg)

![Figure 4. Admission-ticket issuance activity](diagrams/en/GD1-04.svg)

![Figure 5. Exam-extension activity](diagrams/en/GD1-05.svg)

![Figure 6. Result intake and recording certificates received from the grading unit](diagrams/en/GD1-06.svg)

![Figure 7. Certificate delivery activity](diagrams/en/GD1-07.svg)

#### Business object snapshot and analysis classes

The example snapshot shows one organizational customer and one paid batch containing a candidate and exam entry, linked to an exam session, payment and active admission ticket. It clarifies that payment belongs to the batch while ticket eligibility belongs to each exam entry.

![Figure 8. Paid-batch business object snapshot](diagrams/en/GD1-08.svg)

The analysis-class view identifies the core business concepts and their associations: customer, batch, candidate, registration, exam entry, session, payment, ticket, extension, result, certificate and delivery event. It is a conceptual analysis model; persistent field names and constraints are refined in Phase 2.

![Figure 9. ACCI business analysis classes](diagrams/en/GD1-09.svg)

### 4. System analysis

#### System boundary and actors

ACCI is modelled as an internal system. Customers are business actors but are not direct application users in the current proposal: the assignment describes information being supplied in person or by email and does not specify a customer portal. Direct users are intake, accounting, scheduling and data-entry staff. A scheduled job and email service are external supporting actors.

![Figure 10. ACCI system use cases](diagrams/en/GD1-10.svg)

`SUC-01 Create Registration Batch` creates the batch, candidate registrations and exam entries and sets the payment deadline. `SUC-05 Issue Admission Tickets` runs at T−14 for eligible paid entries. These are distinct use cases with different triggers, outcomes and timing.

#### System use-case specifications

| ID and name | Actor; precondition | Main responsibility and outcome |
|---|---|---|
| SUC-01 Create Registration Batch | Intake officer; authorized and customer/candidate data available. | Validate customer and candidates, check capacity and duplicates, save batch/registrations/entries atomically, calculate estimated fees and deadline; keep a draft if scheduling approval is pending. |
| SUC-02 Record Payment | Accountant; batch is active and has a balance. | Show amounts, unique candidate count and deadline; apply approved discount; record each attempt; issue one internal receipt per successful collection; mark paid only when successful collections cover the total. Email failure does not erase receipts. |
| SUC-03 Cancel Overdue Batch | Scheduled job; a pending batch has passed its deadline. | Lock and recheck payment state; cancel only if still unpaid, release active seats, preserve all transactions and log the event. The job must be idempotent. |
| SUC-04 Schedule Session, Rooms and Invigilators | Scheduling officer; exam demand and preferred time exist. | Check capacity and room/staff time conflicts, save approved assignments and notify staff/customer; leave the schedule pending if resources are insufficient. |
| SUC-05 Issue Admission Ticket | Scheduled job or authorized scheduling officer; session is confirmed. | At T−14, select paid, active entries without a valid ticket; assign unique candidate numbers, create tickets and record email delivery. Retries must not duplicate tickets. |
| SUC-06 Process Extension | Intake officer and accountant; active ticket and eligible request. | Intake checks eligibility, evidence and selects an available confirmed session; accounting records the extension and applicable fee; the old ticket is superseded after any required fee is settled. |
| SUC-07 Enter Results and Record Received Certificate | Data-entry officer; session and source result file exist. | Validate rows, match candidate number and entry, check score range and duplicates, save results; record the unique certificate number/date received from the grading unit under the configured eligibility rule. |
| SUC-08 Deliver Certificate | Intake officer; certificate is ready. | Verify recipient or original address snapshot, record counter handover or shipment, preserve each delivery event and notify the customer. |

#### Detailed system use-case specifications

##### SUC-01 — Create Registration Batch

**Trigger:** An intake officer selects the batch-registration function. **Preconditions:** The officer is authenticated and authorized; customer and candidate data are available. **Postcondition:** The batch, registrations, exam entries and payment deadline are saved together, or the request remains a draft.

1. Find or create the customer and validate contact fields.
2. Enter candidates, exam types and requested sessions.
3. For an individual, display available sessions; for an organization, route the request for scheduling confirmation.
4. Recheck capacity and prevent duplicate candidate/session entries in the batch.
5. Save the batch, candidate registrations and exam entries atomically; calculate the estimated fee and deadline.
6. Display the registration slip for review and delivery.

**Exceptions:** Missing data returns field-level feedback. A full session is not reserved. A group schedule awaiting approval remains a draft without a payment deadline. A duplicate entry is rejected with its row identified. A persistence failure rolls back the entire batch.

##### SUC-02 — Record Payment

**Trigger:** An accountant opens an active batch with an outstanding balance. **Preconditions:** The batch is not cancelled or expired and has a positive balance. **Postcondition:** The payment attempt is retained; the batch is marked paid only when successful receipts cover the approved amount.

1. Display batch state, candidate count, deadline, gross fee, approved discount, receipts and balance.
2. Count distinct candidates and calculate the eligible discount; request an approver and reason above 10%, and reject rates above the 15% provisional ceiling.
3. Select cash or verify the organization's transfer reference.
4. Recheck amount, deadline, batch state and remaining balance.
5. Append the payment attempt with method, reference, amount, time and operator.
6. Issue one internal receipt for each successful collection; mark the batch paid only when the approved amount is fully settled, then request email notification.

**Exceptions:** A partial receipt leaves a balance due. A wrong reference stays pending reconciliation. A cancelled or expired batch cannot receive a new transaction. An email failure leaves the receipt intact and allows a send retry.

##### SUC-03 — Cancel Overdue Batch

**Trigger:** A scheduled job finds a pending batch whose deadline has passed. **Precondition:** The batch is still awaiting payment. **Postcondition:** An unpaid batch and its active entries are cancelled, seats are released and the event is logged.

The job locks each candidate batch, rechecks its state and successful receipts, then cancels the batch and active entries in one transaction. It records an audit event and sends a cancellation notice. If payment completed first, the job skips the batch. Partial receipts are retained and routed to accounting policy; they are never silently deleted. A retry must be idempotent.

##### SUC-04 — Schedule Session, Rooms and Invigilators

**Trigger:** Scheduling receives a group request or must revise a session. **Precondition:** Exam demand, preferred time and candidate count are known. **Postcondition:** The session and assignments are confirmed without capacity or time conflicts.

The officer selects the exam and time, reviews enrolment, assigns one or more rooms and invigilators, and submits the proposal. The service checks total capacity and overlapping room/staff assignments before persisting the session and assignments. A valid plan is confirmed and shared with the customer.

**Exceptions:** Missing rooms, insufficient capacity or staff conflicts keep the plan pending. Concurrent proposals recheck resource availability at commit. A group below the approved threshold is offered another session or a combined sitting.

##### SUC-05 — Issue Admission Tickets

**Trigger:** The scheduled T−14 process runs, or an authorized officer retries an exception. **Preconditions:** The session is confirmed and has a specific time and room assignment. **Postcondition:** Each eligible entry has one active ticket and an independent email-delivery state.

The job selects paid, active entries without a valid ticket; verifies candidate and session details; assigns a unique candidate number; creates the ticket; sends email; and stores recipient, timestamp and delivery result. It processes exceptions separately from successful entries.

**Exceptions:** Unpaid or cancelled entries are skipped. Missing schedule details enter the exception queue. Email retry reuses the existing ticket. Late payment after T−14 requires an explicit scheduling decision before issuance.

##### SUC-06 — Process Extension

**Trigger:** An intake officer submits a request tied to an admission-ticket number. **Preconditions:** The ticket is active, the request arrives at least 24 hours before the exam and fewer than two extensions have been approved. **Postcondition:** The decision is audited; an approved request moves the entry and queues a replacement ticket.

Intake verifies the candidate and ticket, records the reason and evidence, checks capacity for the selected confirmed session and forwards the request to accounting. Accounting records the extension and applicable fee. After accounting records it and any required fee is settled, the service supersedes the old ticket and queues the replacement.

**Exceptions:** Requests outside the time/count limits are rejected with a reason. Missing evidence is returned for completion. No available session leaves the existing ticket unchanged. An unpaid fee leaves the request pending. A rejected request does not increase the approved count.

##### SUC-07 — Enter Results and Record Certificates

**Trigger:** A data-entry officer records results and certificate details received from an identified examination-board source. **Preconditions:** The session and candidate entries exist. **Postcondition:** Results and received certificate numbers/dates are linked to the correct entries under the configured eligibility and document checks.

Validate file structure and required fields; match candidate number, session and exam entry; check duplicates and score domain; submit the rows for staff confirmation; persist accepted results; apply the configured pass/document gate; record the unique number/date printed on any certificate received from the grading unit; and record the notification outcome. The system does not generate an external certificate number.

**Exceptions:** Mismatched identities are routed to reconciliation without overwriting records. Duplicate imports require an audited update or skip. Invalid scores are rejected. A result that fails the configured prototype gate is retained without a deliverable certificate. Missing documents or a certificate not yet received leave the record pending; staff must not invent an external number.

##### SUC-08 — Deliver Certificate

**Trigger:** Staff select a certificate in the ready state. **Preconditions:** The certificate exists, has not been delivered and the recipient or address is verified. **Postcondition:** Each counter handover or shipment is stored as a delivery event.

Verify the certificate state and customer type. For an individual, validate identity or authorization, hand over at the counter and record acknowledgement. For an organization, load the original batch address snapshot, record courier and tracking details, and mark the shipment sent. Notify the customer and append subsequent delivery confirmation.

**Exceptions:** A certificate that is not ready cannot be delivered. Invalid authorization is refused and recorded. Missing address or tracking data prevents shipment confirmation. Loss or return creates a follow-up event without replacing prior history.

#### Analysis acceptance criteria

| ID | Verifiable acceptance criterion |
|---|---|
| AC-01 | A batch can contain multiple candidates and exam entries; a candidate/session pair cannot be duplicated within the same batch. |
| AC-02 | Every batch has an explicit state, deadline and balance; overdue cancellation rechecks receipts before releasing seats. |
| AC-03 | SUC-01 creates registration records only; ticket issuance is handled separately by SUC-05 at T−14. |
| AC-04 | An extension is blocked inside 24 hours or after two approvals; the old ticket remains valid until approval and required fee completion. |
| AC-05 | A result and any certificate returned by the grading unit are linked to the correct exam entry/ticket; the recorded certificate number/date match the source document and duplicate numbers are rejected. Eligibility/document gates remain configurable until the grading policy is confirmed. |
| AC-06 | Counter collection and postal delivery capture a verified recipient/evidence and preserve event history. |

#### Open decisions and change control

| Topic | Working model | Required decision before production |
|---|---|---|
| Payment deadline | 72 hours after batch confirmation. | Calendar or continuous hours; start event and holiday treatment. |
| Discount | More than 20 candidates: 10% default; above 10% through 15% requires approval. | Exact fee base, threshold basis and approver authority. |
| Late payment after T−14 | Place in an exception queue. | Issue immediately or transfer to another exam session. |
| Extension | Two approved extensions per exam entry; ordinary cases incur a fee. | Special-case exemption, fee amount and treatment of withdrawn requests. |
| Pass decision | Configurable by certificate type. | Score scale, threshold, documents and result-release date. |
| Organizational session | Capacity and invigilator ratio are configuration values. | Actual thresholds and session-combination rules. |

Every approved decision should record its ID, selected option, rationale, proposer, approver and effective date. A policy change triggers review of business activities, use cases, data model, screens, tests and user guidance, not just one diagram.

### Appendix A — Diagrams preserved from the original Phase 1 submission

> The figures below are retained as submitted in the original Phase 1 report for traceability. They are historical reference material; where they differ, the updated diagrams and current specifications in the main report are authoritative.

#### A.1 Original business use-case diagram

![Business use-case diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-business-use-cases.png)

#### A.2 Original activity diagrams

![Four activity diagrams preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-activity-diagrams.png)

#### A.3 Original object diagram

![Object diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-object-diagram.png)

#### A.4 Original system use-case diagram

![System use-case diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-system-use-case.png)

## Part II — Phase 2: System design

## Design inputs and constraints

The design inherits six business use cases, eight system use cases, BR-01–BR-12 and acceptance criteria from Phase 1. Phase 2 covers the relational database, interfaces, class model, architecture and sequences. The prototype is local; the PostgreSQL DDL is proposed and is not connected.

### 1. Design rationale and principles

Design is derived from requirements and workflow. Each business rule should map to data, a user interaction, service validation and an acceptance test. Records that constitute evidence—payments, tickets, extension decisions, results and delivery events—must retain their history. Changeable policies should be versioned configuration rather than hard-coded assumptions.

| Design decision | Rationale | Invariant to protect |
|---|---|---|
| Separate customer, candidate, registration batch and exam entry. | One organization can submit many candidates; one candidate can request multiple exams; fees are collected by batch. | Count distinct candidates for discounts and prevent duplicate candidate/session entries. |
| Separate exam session, room assignment and invigilator assignment. | A session may span multiple rooms; rooms and staff can overlap in time. | Capacity is sufficient and no resource is double-booked. |
| Separate batch payment from extension-fee payment. | These are different obligations and may have multiple reconciliation attempts. | Each transaction targets exactly one obligation; failed and pending attempts remain auditable. |
| Issue tickets per exam entry and preserve superseded tickets. | Candidate number and schedule are specific to an entry; retries must not create duplicate tickets. | At most one active ticket per entry; approved extension count is derived from history. |
| Separate result, certificate and delivery. | The result, certificate supplied by the grading unit and delivery events have different lifecycles. | Link the received certificate to the result/entry; store its supplied number instead of generating one; retain each delivery event. |
| Version policy parameters with effective dates. | Fees, discounts, deadlines and pass thresholds may change. | Store effective interval, approver and reason; avoid embedding unapproved values. |

### 2. Relational data design

The data model is normalized by business responsibility: customer contact, candidate identity, exam session, payment, result and shipping data are stored in their own entities; many-to-many relationships use linking records. The model below is a logical design. Before deployment, review functional dependencies and confirm normalization against the approved attribute set, then test constraints and transaction behavior in PostgreSQL.

Entity and attribute identifiers in the ERDs retain their canonical Vietnamese names so they match `database/schema.sql`; figure captions and workflow descriptions are translated for this English edition.

#### Registration and scheduling entities

![Figure 1. Registration and exam-scheduling ERD](diagrams/en/GD2-01.svg)

#### Payment, admission tickets and extensions

![Figure 2. Payment, ticket and extension ERD](diagrams/en/GD2-02.svg)

#### Results, certificates and policy configuration

![Figure 3. Results, certificates and policy ERD](diagrams/en/GD2-03.svg)

#### Data dictionary and integrity rules

| Entity/table | Key attributes | Purpose and key constraints |
|---|---|---|
| `KhachHang` (Customer) | `MaKH` PK, `LoaiKH`, email, phone, address | Distinguishes individual and organization; contact data is validated and role-restricted. |
| `DotDangKy` (Registration batch) | `MaDot` PK, `MaKH` FK, deadline, address snapshot, gross amount, applied rate/amount, payable total, state | Groups candidates for payment; the applied rate must match an approved discount decision. |
| `PheDuyetGiamGia` (Discount approval) | `MaPDGG` PK, batch, request number/rate, approved rate, requester/approver, reasons, state and timestamps | Preserves each request and decision; at most one pending request per batch; approval above the provisional default requires an authorized decision. |
| `NguoiThi` (Candidate) | `MaNT` PK, name, date of birth, email | Candidate identity; disclose only to roles that need it. |
| `DangKyThi` (Candidate registration) | `MaDK` PK, `MaDot`, `MaNT` FKs | Enforce one registration per candidate per batch. |
| `KyThi` (Exam session) | `MaKy` PK, certificate type, start/end time, administrative capacity ceiling | A specific exam sitting; end time must follow start time. Usable seats are `MIN(maximum capacity, SUM(assigned seats))`. |
| `ChiTietDangKy` (Exam entry) | `MaCTDK` PK, `MaDK`, `MaKy` FKs, fee, state | One candidate in one session; unique `(MaDK, MaKy)`. |
| `PhongThi` (Exam room) | `MaPhong` PK, capacity, location | Capacity must be positive; room schedule must not overlap. |
| `PhanCongPhong` (Room assignment) | Composite key `(MaKy, MaPhong)`, time interval, assigned seats | Assigned seats cannot exceed room capacity; room periods cannot overlap; total seats must cover candidates before session confirmation. |
| `NhanVien` (Staff) | `MaNV` PK, primary role, active state | Assigns one primary operational role. Administration is an additional design role. |
| `TaiKhoanDangNhap` (Login account) | `MaTaiKhoan` PK, unique staff FK, username, password hash, lock state | At most one account per staff member; multiple staff may share a role. Store an Argon2id hash, never a raw password. No credentials are seeded. |
| `PhienDangNhap` (Login session) | `MaPhien` PK, account FK, token hash, expiry and revocation times | Store only a token hash; enforce expiry/revocation and authorize each API request server-side. |
| `PhanCongGiamThi` (Invigilator assignment) | Composite key `(MaKy, MaPhong, MaNV)`, time interval | PostgreSQL exclusion constraint prevents overlapping shifts for one staff member; service checks containment within room hours and staffing ratio. |
| `ThanhToan` (Payment) | `MaTT` PK, `MaDot` or `MaGH`, amount, method, transaction reference, state | A CHECK constraint requires exactly one target obligation; amount is non-negative; attempts are separate rows. |
| `BienNhanThu` (Collection receipt) | `MaBNT` PK, unique `MaTT` FK, unique receipt number, amount/date/state | Internal receipt for a successful collection; cancellation needs a reason. It is not a tax invoice/e-invoice. |
| `PhieuDuThi` (Admission ticket) | `MaPDT` PK, `MaCTDK` FK, unique candidate number, issue count, active/email state | At most one active ticket per entry; preserve replaced tickets. |
| `GiaHanThi` (Extension) | `MaGH` PK, `MaCTDK` FK, old/new tickets constrained to the same entry, new session, sequence, reason/evidence/fee, intake recorder, accounting recorder and state | Sequence 1–2 is assigned when accounting records the extension and retained in history; lock the entry when counting and recording. |
| `KetQuaThi` (Exam result) | `MaKQ` PK, `MaCTDK`, `MaPDT` composite FK, score, grade, pass flag | Composite FK requires the ticket to belong to the same entry; at most one official result per entry. |
| `ChungChi` (Certificate) | `MaCC` PK, unique `MaKQ` FK, unique certificate number, issue date, state | Records the unique number and issue date supplied by the grading unit; the current pass/document gate is a configurable demo assumption. |
| `GiaoNhanChungChi` (Certificate delivery) | `MaGN` PK, `MaCC` FK, channel, address snapshot, courier, tracking number, state | Append each attempt, including failure/return; counter pickup and organization post are distinct channels. |
| `ThamSoChinhSach` (Policy parameter) | `MaCS` PK, name/value, effective interval, approver, reason | Versions fees, thresholds, rates and deadlines; exclusion constraint prevents overlapping effective intervals for the same parameter. |

#### Transaction and constraint design

Cross-row and concurrency rules cannot be guaranteed by a basic column CHECK alone. The application service must run each operation in a database transaction and use suitable row locks or serializable checks where seats, payment status or scheduling resources can be contested. A lock order and concrete transaction obligations are documented in [`database/transaction_contract.md`](../database/transaction_contract.md).

| Operation | Required transaction behavior |
|---|---|
| Confirm registration batch | Lock/recheck session capacity; validate duplicates; insert batch, candidate registrations and exam entries together; rollback all on failure. |
| Record payment | Lock batch; recheck deadline/state and outstanding balance; append payment; update batch state only when successful receipts cover the approved amount. |
| Cancel overdue batch | Select due pending batches; lock and recheck payments; cancel entries and release seats atomically; make retries idempotent. |
| Confirm schedule | Check room capacity and overlapping room/staff assignments under lock; save session and assignments together. |
| Issue admission tickets | Select eligible entries idempotently; enforce unique candidate number and one active ticket per entry; persist email state separately. |
| Record extension | Lock entry/ticket history and selected session; check cutoff, count, evidence and capacity; accounting records the extension and applicable fee; replace the old ticket only after required payment is settled. |
| Import results | Validate the whole batch or record row-level outcomes; prevent accidental duplicate imports; audit any correction. |

The proposed DDL already encodes stable invariants: unique candidate/certificate/receipt numbers, one effective ticket, the same-entry result/ticket composite foreign key, non-overlapping room/staff intervals and non-overlapping policy versions. Aggregate capacity, discount authorization, payment settlement, extension cutoff/count and certificate eligibility still require the specified transactional service. The SQL is a design artefact and has not been applied to a live PostgreSQL database.

### 3. Architecture and class design

#### Three-tier architecture

The presentation layer handles forms, validation feedback and role-specific actions. Controllers receive requests and authorize them. Application/domain services implement business rules and transactions. Repositories isolate persistence. Email and scheduled processing are adapters so external failures do not corrupt core state.

![Figure 4. Proposed three-tier ACCI architecture](diagrams/en/GD2-04.svg)

#### Design class model

Boundary classes represent views, control classes coordinate use cases, domain services enforce business rules, and repositories persist data. The separation keeps scheduling, payment and extension rules out of interface code and makes the service layer testable independently.

![Figure 5. Three-tier design classes](diagrams/en/GD2-05.svg)

### 4. Interaction design and sequence diagrams

#### Registration batch creation

![Figure 6. Registration batch sequence](diagrams/en/GD2-06.svg)

The view submits a batch request to the controller. The registration service validates candidates and eligibility, then starts a transaction and reserves capacity through the repository. It persists the batch and each related entry as one unit. A failure rolls back all writes; the response returns the batch identifier, estimated fee and deadline.

#### Session, room and invigilator scheduling

![Figure 7. Scheduling and room assignment sequence](diagrams/en/GD2-07.svg)

The scheduling service asks the repository to check capacity and time conflicts for rooms and staff. It returns actionable conflicts to the scheduling officer. Only a conflict-free request is committed with the session, room assignments and invigilator assignments.

#### Payment and admission-ticket issuance

![Figure 8. Payment and admission-ticket sequence](diagrams/en/GD2-08.svg)

Accounting records a payment against a batch; the service checks deadline, state and remaining amount before appending the transaction. A separate scheduled ticket process at T−14 selects entries that are paid, active and not already ticketed. Unique constraints and idempotent selection prevent duplicate tickets when the job is retried. Email delivery state is stored independently from ticket creation.

#### Extension request

![Figure 9. Exam-extension sequence](diagrams/en/GD2-09.svg)

The extension service checks ticket validity, the 24-hour cutoff, approved-extension count and availability of the selected confirmed session. Intake validates the request and supporting documents, then forwards it to accounting. Accounting records the extension and applicable fee; the old ticket is superseded only after any required fee is settled. The replacement ticket is queued for issuance.

#### Result intake and certificate delivery

![Figure 10. Result, certificate and delivery sequence](diagrams/en/GD2-10.svg)

The result service validates imported rows against candidate number and exam entry. Under the prototype's configurable pass/document gate, data-entry staff record the unique certificate number and issue date printed on the certificate received from the grading unit; the application never invents that external number. Delivery branches to counter collection for an individual or postal shipment for an organization using the batch address snapshot. Each delivery event is appended so a failed or returned shipment does not erase prior evidence.

### 5. Interface, roles and quality controls

| UI | Function | Proposed owner | Main use cases and records |
|---|---|---|---|
| UI-01 | Create a batch, add candidates and select exam entries. | Nguyễn Thế Hiển | SUC-01; batch, candidate registration and exam-entry records. |
| UI-02 | Record payments, reconcile transfers and apply discounts. | Trần Xuân Kiên | SUC-02; payments and discount approvals. |
| UI-03 | Schedule sessions/rooms/invigilators and issue tickets. | Nguyễn Trần Đại Quốc | SUC-04/05; session, room assignment and ticket. |
| UI-04 | Intake validates an extension request and selected session; accounting records the extension and applicable fee. | Trần Nguyễn Lộc Quý | SUC-06; extension, evidence and fee. |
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
| Scheduling | Manage confirmed sessions, rooms, capacity and invigilators that intake can offer to customers. | Cannot read the transaction ledger or edit payment records/results; does not approve individual extension requests. |
| Data entry | Enter results, reconcile exam records and complete certificate issuance criteria. | Cannot see or edit the collection ledger, approve discounts or manage schedules. Intake owns delivery handover. |
| Administrator | Manage accounts, role assignments and status; view exam metadata. | Cannot read candidate, result, payment or certificate-delivery records; stays separate from business approvals. |


The assignment brief does not prescribe login, an account count or RBAC. Intake, accounting, scheduling and data entry follow the stated business responsibilities; administrator is an additional design proposal. The local service provisions five walkthrough accounts and checks route/data permissions on the server. Administrators can create staff accounts, change roles, reset passwords, activate or disable accounts; access changes revoke old sessions and account events record the actor, target, action and time. This is a project-level access-control implementation, not a production security review or hardened deployment; MFA and self-service credential rotation remain out of scope.
### 6. Design review and handoff criteria

| Review item | Evidence required |
|---|---|
| Each business/system requirement maps to data and a use case. | Traceability matrix, use-case specification and data dictionary. |
| Every table has keys, domains and appropriate referential rules. | ERDs, `database/schema.sql` and integrity checks. |
| Payment and expiry cannot race into inconsistent states. | Transaction design, locks and concurrent scenarios. |
| Room capacity and invigilator assignments do not conflict. | Cross-record constraints and competing-schedule test cases. |
| Extension retains old/new ticket, evidence, fee and approver. | Sequence, class model and data dictionary. |
| Results, certificates and delivery history are protected. | Role matrix, state rules, audit log and test cases. |
| Forms expose clear labels, errors, state and keyboard access. | Screen specifications, prototype and accessibility review. |

#### Boundary between design and implementation

| Component | Current project state | Work required for an operational system |
|---|---|---|
| Interface | Six-area browser application served with a local API; browser storage retains only the language preference. | Extend usability/accessibility review and deploy through a supported environment. |
| Database | Local service persists accounts/sessions and business entities in separate SQLite tables; `database/schema.sql` remains the proposed PostgreSQL target. | Connect the local repository to PostgreSQL through versioned migrations; add command-level transactions, backup/restore and load/concurrency checks. |
| Email, payment, examination and courier | Modelled as actors or manual workflows. | Integrate adapters, authenticate callbacks and make retries safe. |
| Security | Salted PBKDF2-HMAC-SHA256 hashes at 600,000 iterations; server-side sessions; RBAC; loopback Host allowlist; explicit same-origin Origin for writes; POSIX data directory `0700`, SQLite/WAL/SHM `0600`, umask `0077`; security headers. The HttpOnly/SameSite cookie has no `Secure` attribute in the HTTP-only local demo. | Production startup is deliberately blocked. Complete PostgreSQL transactions, TLS/secrets, a Secure-cookie profile, edge login rate limits, MFA, privacy/retention controls and independent security review before real data. |

#### Handoff package for construction

- Approved requirements baseline with BR/FR/BUC/SUC identifiers and the open-decision log.
- Data dictionary, ERDs, DDL, migration plan and transactional invariants.
- Screen specifications, roles, errors and data states.
- Class and sequence diagrams, including idempotent retry behavior.
- Traceable test cases with a template for actual execution evidence.
- Unapproved policy values clearly identified and excluded from production configuration.

#### SDLC continuation and verification status

Earlier checks covered account administration and lockout, authorization responses, key invalid result/certificate/delivery transitions, relational migration and rollback, health/login and the initialized seed. In this hardening pass, Python syntax compilation completed for `server.py`, `repository.py` and `domain_rules.py`; full API workflow replay was not performed, so the new guards remain unaccepted by end-to-end evidence. The service had previously returned HTTP 200 from health and authenticated Intake reads after migration. Browser access was unavailable in that review, so no post-migration screenshot is claimed. Production mode refuses startup; Compose configuration validated; Vite emits compatibility warnings for classic scripts handled by the copy plugin; Docker was not run because the daemon was unavailable. Earlier responsive captures covered 1440×1000, 768×1024 and 390×844. These are targeted checks, not full acceptance or production certification. Acceptance and concurrency cases remain for duplicate registrations, seat allocation, late payments, T−14 issuance, extension limits, result matching and certificate delivery.

### Appendix A — Diagrams preserved from the original Phase 2 submission

> The figures below are retained as submitted in the original Phase 2 report for traceability. They are historical reference material; the updated models in the main report are the current design baseline.

#### A.1 Original relational schema diagram

![Relational database diagram preserved from the original Phase 2 report](diagrams/original/gd2/GD2-original-relational-schema.png)

#### A.2 Original analysis class diagram

![Analysis class diagram preserved from the original Phase 2 report](diagrams/original/gd2/GD2-original-analysis-class-diagram.png)

## Part III — Phase 3: System implementation

## SDLC, implementation and handoff

The project uses traceable output gates: planning → requirements baseline → business/system models → design → prototype → verification/acceptance → handoff/operations. Phase 2 inherits BR/FR/BUC/SUC/AC identifiers from Phase 1; Phase 3 maps demonstrable requirements to screens and source behavior. Policy changes must update requirements, models, data, interfaces and acceptance criteria. Items without centre/instructor confirmation remain assumptions.

### P3-DEV — Environment and run instructions

| Component | Implementation | How to run / limitation |
|---|---|---|
| UI and build | HTML5, responsive CSS, plain JavaScript and Vite 8.4; six navigation areas, a three-layer CSS token system, quick navigation, accent-insensitive table search, filtered CSV export and consistent form/table states. | Run `npm ci`, start the API with `python3 backend/server.py`, then `npm run dev` and open `http://127.0.0.1:5173`; Vite proxies `/api` to port 8000. `npm run build` creates a static release. |
| Container | Multi-stage Docker build uses Node 26.14/Vite 8.4 for the web assets and Python 3.15.3 for the service; the service runs non-root with a persistent data volume and loopback-only published port. | `Dockerfile` and `compose.yaml` are present and `docker compose config` is valid. The image was not built or run because the review environment's Docker daemon is unavailable. |
| Role profiles | Five public walkthrough accounts for fictional data, role-specific routes, data visibility and write permissions; an administration screen creates accounts, changes roles, resets passwords and activates/disables users. | New/reset passwords use salted PBKDF2-HMAC-SHA256 at 600,000 iterations; existing 310,000-iteration accounts upgrade on successful login. Sessions are server-side and access changes revoke target sessions. `ACCI_ENV=production` refuses startup because PostgreSQL/TLS and production operations controls are not ready. Walkthrough credentials are in `backend/README.md`; never reuse them as staff identities. |
| Application state | Registration batches, exam entries, payment ledger, tickets, extensions, results, certificates, deliveries and audit events. | Stored server-side in SQLite at `backend/data/acci.sqlite3`; browser storage is used only for language preference. Revision checks reject stale updates. |
| Initial records | Includes illustrative sessions, one completed exam, a passing result (86/100) and certificate `ACCI-CC-2026-00001` awaiting handover. | Fictional first-run data; the service retains local changes on later starts and is not an ACCI business record. |
| Database | Local service uses SQLite for accounts/sessions and separate relational tables for exam sessions, batches/entries, payments, tickets, extensions, results, certificates, deliveries and audit. Registration creation and batch-payment recording have dedicated transactions that write only affected records and deduplicate retries; other domain guards still run within atomic snapshot updates. `database/schema.sql` remains the proposed PostgreSQL design. | PostgreSQL has not been connected. Narrow commands for remaining workflows and concurrency verification remain outstanding. |
| External services | Reconciliation, email, approvals, certificate issue and postal delivery are simulated through UI actions. | No bank, email, examination board, digital signature or courier integration exists. |

### P3-IMPL — Implemented behavior and gaps

| Screen / ID | Demonstrable behavior | Limitations and assumptions requiring confirmation |
|---|---|---|
| Overview | Metrics, schedule, queues and activity history are scoped to the authenticated staff role; navigation, quick search and work areas follow that role. The intake view does not receive score rows. Tables support accent-insensitive search and filtered CSV export. | Local access controls have not undergone production security review. Apart from registration-batch creation and payment recording, remaining workflow writes still use a full-workspace snapshot. Server event preservation is implemented, but this is not a hardened, append-only audit service. |
| Registration — SUC-01 | Creates a batch with multiple exam entries, one chosen session per candidate; staff can paste up to 250 names, assign a default exam and review each row. `POST /api/registration-batches` accepts customer data, candidate names, session IDs, requested rate and a request ID. The server derives identifiers, fees, timestamps, deadline and applied discount, validates the actor and latest capacity inside one transaction, then inserts only the batch, entries and audit event. Retries with the same actor, request ID and payload return the existing batch. | Fees, threshold and payment window are assumptions requiring business confirmation. Names are not reliable unique identifiers. The “10%, up to 15%” rule and fee base require owner confirmation. The new command has not been replayed end-to-end or under simultaneous seat-allocation requests. |
| Payments — SUC-02/03 | `POST /api/payments` is restricted to Accounting; it checks the current balance, deadline, pending discount and unique reference inside a write transaction. Cash is recorded as collected; bank transfers reserve the amount while awaiting manual reconciliation. Retries with the same request ID/payload return the existing payment. Final transfer reconciliation still uses the snapshot API. | No bank connection or tax invoice; the payment command has not been replayed end-to-end or under competing requests. Late-transfer handling needs an approved policy. |
| Schedule/tickets — SUC-04/05 | Creates a proposed session with time, room, allocated capacity, fee, illustrative pass mark and invigilators; blocks room-capacity overflow and overlapping room/invigilator assignments; only confirmed sessions accept registrations. Issues tickets from T−14 until before the exam for fully paid entries. The completion time is derived from successful/reconciled payments; a batch fully paid after T−14 requires a reason. Each entry has at most one active ticket and a printable preview copy. Email resend only changes demo status. | Each demo session has one room; multi-room assignment is not checked transactionally. Printed tickets are illustrative, have no verification code and are not valid for exam entry. Sessions, staff and pass marks remain illustrative; no email is sent. |
| Extensions — SUC-06 | Server checks the active ticket and current session, full payment, 24-hour cutoff, approved extension limit, same certificate type, confirmed target, capacity, special-case evidence and configured fee. Accounting identity and fee payment are required before moving the entry and replacing the ticket within T−14. | VND 100,000 is only an illustrative ordinary fee; fee-free handling for an evidenced exceptional case follows the assignment's two-branch wording. Only file metadata is retained; the snapshot API is not a concurrent command transaction. |
| Results/certificates — SUC-07/08 | The API accepts a result only after the exam, links it to the active ticket and correct entry/session, checks score/pass mark/state and prevents duplicates or unauthorized edits. For the prototype, staff record the unique certificate number/date received from the grading unit only after the configured pass and document checks. Delivery channel follows customer type; the saved address is used for organizations. | The pass gate is a configurable demo assumption because the brief does not define one. Certificate number, recipient, carrier and tracking are fictional; no identity check, parcel shipment or real certificate exists. The new snapshot domain guards have not been replayed end-to-end for all roles. |

Relevant files are `prototype/index.html`, `prototype/src/js/`, `prototype/src/css/`, `backend/server.py`, `backend/domain_rules.py` and `backend/repository.py`. The interface uses a spacious operational workspace with role-specific work queues and responsive layouts. Its audience-led content hierarchy and prominent centre/registration actions take visual-structure cues from Cambridge English; Certiport, ACCA and British Council informed the review of audience paths and information grouping. The palette, certificate illustration and ACCI branding are original. Reference pages were viewed without accepting cookies. The local service provides password authentication, role-scoped API access, basic account administration and relational SQLite persistence with core foreign keys/checks/unique indexes. Registration and batch-payment creation are command endpoints that insert only affected records after server-side derivation and validation; discount approval, reconciliation and other domain writes remain on the snapshot transaction. PostgreSQL business commands for the remaining workflows, concurrency evidence and production audit controls remain outstanding. `database/schema.sql` remains a target design. The prototype does not prove the assignment’s “one interface per student” requirement; the team must attach its real work allocation and individual evidence.

### P3-TRACE — Requirement-to-screen traceability

| Requirement IDs | Phase 1/2 artefact | Demo component | Prototype coverage |
|---|---|---|---|
| BR-01/02, FR-01, SUC-01 | BUC-01, customer/batch/registration ERD, activity and creation sequence. | `#registration`, `bindRegistration()`. | Multi-person batch, per-person session, email, duplicate name/session, capacity, 72-hour deadline and illustrative discount. |
| BR-04/05/06, FR-03, SUC-02/03 | BUC-02, payment/approval/receipt ERD and transaction/deadline rules. | `#payments`, `bindPayments()`. | Payment ledger, approved discount, internal receipt model, partial/full collection, transfer reconciliation, duplicate reference, expiry and overdue review. |
| BR-03/07, FR-02/04, SUC-04/05 | Room/invigilator design and T−14 issuance sequence. | `#schedule`, `bindSchedule()`. | Proposed session creation, room capacity and demo overlap checks, confirmation, T−14 window, payment gate, one active ticket, reasoned exception and simulated email. |
| BR-08/09, FR-05, SUC-06 | Extension ERD, 24-hour/two-extension rules and sequence. | `#extensions`, `completeExtension()`. | Intake validation/session selection, accounting recording and fee step, special-case evidence metadata, linked replacement ticket. |
| BR-10/11/12, FR-06/07, SUC-07/08 | Results/certificate/delivery ERD and sequence. | `#results`, `recordReceivedCertificate()`. | Valid ticket, duplicate prevention, illustrative pass/fail, documents, issue number and simulated counter/postal delivery. |
| NFR-01/02 | Authorization, transactions, audit and retry in design. | Password login, role-scoped API reads/writes, SQLite persistence, revision check, server-stamped activity records and idempotent registration/payment commands. | Basic local controls were manually checked; relational integrity checks passed. Both commands need end-to-end acceptance; remaining workflows still use snapshots, and concurrent workflow verification, production security and independent audit requirements remain incomplete. |

### P3-VERIFY — Demonstration walkthrough

**Earlier implementation checks:** the service started and returned API responses; Intake and Results accounts signed in; certificate `ACCI-CC-2026-00001` appeared in Results & certificates; an out-of-scope collection update received HTTP 403; and the layout was captured and reviewed at desktop 1440×1000, tablet 768×1024 and mobile 390×844. In this hardening pass, the new domain module and API wiring passed Python syntax compilation; workflow replay and a fresh Vite build were not performed. These are basic checks, not full acceptance of every business rule.

This is a **proposed walkthrough, not a record of executed tests**. Before submission, the team should perform the steps in a browser, record inputs and observed outcomes, and retain evidence. Do not report this plan as completed verification.

| Step | Demonstration action | Expected observation |
|---|---|---|
| 1 | Paste a list of candidates into Registration, review or change each exam assignment, and create the batch. | Each pasted name becomes an editable row; duplicate name/session pairs and capacity overflow are blocked; the deadline is stored. |
| 2 | Create an organizational batch above 20 names; apply the default rate, then request 15%; sign in as a different accounting account and record an approval or rejection rationale. | The 10% default is applied; the higher request remains at the gross fee and is excluded from collection until accounting decides it; the decision and rationale persist through the API. |
| 3 | Record a transfer awaiting reconciliation; try another amount that would exceed the balance; confirm or reject reconciliation. | Pending amount is reserved; duplicate reference and over-collection approval are blocked; batch status follows its ledger. |
| 4 | Create a proposed session; try room and invigilator overlaps; create a valid session and confirm it. | Overlapping assignments are blocked; a proposed session cannot be selected for registration; a confirmed session can. |
| 5 | Open schedule before T−14 and within the window; inspect a batch fully paid after T−14 and preview/print its ticket. | No early issue; one ticket per entry in the window; late payment completion requires a reason; the printed preview is clearly marked as demo. Email only changes demo state. |
| 6 | Request an extension inside/outside the 24-hour window; choose wrong/right certificate type, full session, two already recorded extensions and a special case with evidence metadata. | Invalid cases are blocked; intake validates/selects a confirmed session and hands it to accounting; accounting records the extension and applicable fee; only metadata is retained; replacement ticket links to the old ticket. |
| 7 | Enter a result before exam end/for invalid ticket, duplicate a result, try fail/pass scores and incomplete/complete documents; then enter the external certificate number and issue date. | Invalid/duplicate entries are blocked; the prototype does not generate an external number; it records the number received from the grading unit when the configured pass/document gates are met. |
| 8 | Create counter/postal delivery, mark delivered/returned, search a table and export the visible rows to CSV. | Individual counter handover is recorded; organization delivery status is updated; CSV follows the active filter. |
| 9 | Sign out and sign in with each Intake, Accounting, Scheduling, Results and Administration account; try an out-of-scope page/action, then complete an in-scope workflow. | The server returns role-scoped data and rejects unauthorized writes. Intake cannot see scores, Accounting cannot edit results, Results cannot see the payment ledger, and Scheduling manages sessions/resources. |

### P3-GAP — Work before operational handoff

The business decision register, acceptance log and per-student contribution evidence template are in [`../docs/decision-and-acceptance-evidence.md`](../docs/decision-and-acceptance-evidence.md). Blank or `Pending` rows represent work that is not yet confirmed or performed.

| Priority | Work | Handoff criterion |
|---|---|---|
| P0 | Resolve assumptions: three-day deadline calculation, 10%/15% discount, ordinary extension fee, evidence criteria, treatment of denied requests, pass mark and certificate documents. | Business owner/instructor confirms; BR/FR/AC, models, data and UI are updated together. |
| P0 | Confirm the “one interface per student” allocation and retain evidence from each member. | Student/interface/commit or artefact/individual walkthrough matrix. |
| P0 | Connect the relational repository to PostgreSQL using versioned migrations and implement command-level transactions; verify workflows against the target schema. | Main workflows pass in a test environment with database constraints, rollback, idempotency and concurrent-update evidence. |
| P0 | Add MFA/self-service password rotation; strengthen candidate identity, personal-data handling and production audit controls. | Identity and role policies are approved; retention/deletion, backup/restore and audit integrity are reviewed and demonstrated. |
| P1 | Integrate payment/email services, official result intake, certificate issue and courier under real agreements. | Idempotency, reconciliation, retry, authentication/signatures and delivery evidence. |
| P1 | Run unit/integration/UAT, accessibility, concurrency and regression checks in a suitable environment. | Actual outcomes trace to AC and include executor/date, defects and remediation evidence; plans do not count as results. |

### P3-RUBRIC — Assignment assessment crosswalk

| Assignment criterion | Weight | Existing project evidence | Evidence to retain for submission/viva |
|---|---:|---|---|
| Business analysis: business use cases, specifications, activity diagrams and object diagram | 35% | Phase 1: BUC-01–06, specifications, activity diagrams, business-object snapshot and analysis classes. | Point to each Phase 1 artefact; explain actors, conditions, exceptions and assumptions not settled by the assignment. |
| System analysis: system use-case diagram and specifications | 20% | Phase 1: system boundary, actors, SUC diagram and SUC-01–08 specifications. | Explain BUC vs SUC; in particular, SUC-01 creates a registration batch while SUC-05 issues admission tickets. |
| Design: relational database, screens, analysis-level classes and sequences | 30% | Phase 2: ERDs/data dictionary/DDL, UI-01–05, class and sequence diagrams. | Open each diagram and the prototype; explain keys, constraints, alternate flows and UI–SUC–data traceability. |
| Implementation: each student implements one interface | 15% | The prototype contains five primary interface areas corresponding to UI-01–05. The owner names in the Phase 2 table are proposed allocations, not proof of authorship. | Confirm who actually built each UI and retain a per-student screenshot/live walkthrough and commit or artefact. One shared screenshot does not establish individual contribution. |

This crosswalk locates the required deliverables; it does not self-certify a grade, acceptance result or individual contribution. The 15% implementation criterion can be evidenced only after the team supplies its actual member-to-interface record.

### P3-ACCEPT — Final status

All three phases are documented in bilingual reports, with diagrams and a local browser application backed by Python/SQLite, seeded certificate data, sign-in, server-side RBAC, basic account administration and domain guards for key workflow transitions. Registration creation and batch-payment recording now use narrow command APIs, write only affected records inside transactions and deduplicate retries by request ID/payload; other business updates still accept full-workspace snapshots. Vite 8.4 is used for the UI development/build workflow; a non-root Docker/Compose definition is prepared but could not be run in the review environment. Password storage uses salted PBKDF2-HMAC-SHA256 at 600,000 iterations with an upgrade path for legacy 310,000-iteration records, and the server adds restrictive response headers. The two commands and domain rules have not been replayed end-to-end. Production startup is intentionally blocked until PostgreSQL, TLS and operational controls are implemented. React, TypeScript, FastAPI and PostgreSQL are not part of the running implementation; they are staged modernization work, not claimed deliverables. External services, formal concurrency verification, complete business acceptance and individual-contribution evidence remain outstanding. The final grade depends on the course rubric and evidence of work performed.

### P3-HANDOVER — Project handover pack

| Artefact | Location and use | Handover status |
|---|---|---|
| Reports and diagrams | Six bilingual DOCX files and Markdown sources in `Report/`; editable SVG and Word-ready PNG files in `Report/diagrams/vi/` and `en/`. | Phase 3 integrates the Phase 1/2 baselines; updated and archived original figures are distinguished. |
| Application and data design | Run `python3 backend/server.py`; open `http://127.0.0.1:8000`. DDL and transaction rules are in `database/schema.sql` and `database/transaction_contract.md`. | SQLite stores fictitious local records; PostgreSQL remains the target design. Account credentials and reset guidance are in `backend/README.md`. |
| Operational handoff gate | Close P0/P1 items in P3-GAP: confirm policies, migrate to the target database, complete privacy/access controls, integrations and verification. | Requires business approval and evidence from a suitable deployment environment; the local academic service is not a production release. |
