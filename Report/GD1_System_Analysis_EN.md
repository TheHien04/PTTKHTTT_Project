# Phase 1 Report: Business and System Analysis

_Information Systems Analysis and Design (TH2012) — Team 05 — Academic Year 2024–2025_

## Purpose and status of this report

This report establishes the Phase 1 analysis baseline for the ACCI English and IT certificate examination centre. It covers planning, scope, stakeholders, business rules, business use cases, system boundary, system use cases, acceptance criteria and unresolved policy decisions. It is intended to feed the Phase 2 design report. Policies that the assignment does not define are marked as assumptions or decisions requiring approval; they must not be treated as confirmed ACCI policy.

### Team

| Student ID | Name | Role |
|---|---|---|
| 22127107 | Nguyễn Thế Hiển | Team leader |
| 22127217 | Trần Xuân Kiên | Member |
| 22127355 | Nguyễn Trần Đại Quốc | Member |
| 22127356 | Trần Nguyễn Lộc Quý | Member |
| 20127293 | Quí Nguyễn Phước Định Quân | Member |

## 1. Planning and scope definition

### Objective and product boundary

The proposed internal system supports registration, exam scheduling, fee collection, admission-ticket issuance, rescheduling, result intake, certificate creation and certificate delivery. One registration batch can represent an individual customer or an organizational customer and may contain multiple candidates and exam entries. The system must preserve the relationship between each candidate, exam session, payment obligation and resulting certificate.

| In scope for the target system | Outside the current prototype |
|---|---|
| Individual and organizational customers; batches, candidates and exam entries. | Customer self-service portal and customer accounts. |
| Scheduling requests, exam rooms, capacity and invigilator assignments. | Live banking, payment-gateway, examination-board and courier integrations. |
| Payment deadlines, approved discounts, overdue cancellation and ticket issuance. | Digital certificate signing and external HR/accounting functions. |
| Extensions, result entry, certificate creation and delivery tracking. | Production hosting, identity-provider integration and operational support. |

### Stakeholders and responsibilities

| Stakeholder | Main need or responsibility | Decision to confirm |
|---|---|---|
| Individual customer | Submit candidate details, select an available session, pay and collect a certificate. | Identity checks for an authorized collector. |
| Organizational customer | Submit a candidate list, request a group session, pay by batch and receive certificates by post. | Group-size threshold and discount calculation basis. |
| Intake officer | Validate details, create batches, receive extension requests and hand over certificates. | Which fields may be edited after confirmation. |
| Scheduling officer | Confirm sessions, rooms, capacity and invigilators. | Minimum group size, invigilator ratio and seat-hold period. |
| Accountant | Reconcile payments, approve discounts within authority and collect extension fees. | Partial payments, late transfers and discount approval limits. |
| Data-entry officer / examination board | Exchange, verify and record results and certificate information. | Result-file format, scoring scale and required documents. |

### Feasibility, constraints and risks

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

### Requirements analysis approach

The current analysis is a document-based study of the assignment, submitted Phase 1 and Phase 2 materials, and course requirements. Each process is decomposed into trigger, actors, inputs, preconditions, main flow, alternatives, exceptions and postconditions. Business use cases describe organisational work; system use cases describe interactions with the proposed internal application. Activity diagrams describe workflow and decisions, while the object and class views describe business information.

No interview record or formal approval from ACCI staff was supplied. The report therefore distinguishes assignment facts from proposed interpretations. Before this becomes an operational specification, representatives from intake, scheduling, accounting and data entry should walk through the flows and approve the decision log.

## 2. Business requirements and rules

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

### Assumptions that require approval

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

## 3. Business process analysis

### Business workers and entities

| Type | Business participant or entity | Responsibility or information |
|---|---|---|
| Business worker | Intake officer | Validate details, create a batch, check extension eligibility/select a new session and hand over certificates. |
| Business worker | Scheduling officer | Confirm sessions, rooms, capacity and invigilators; manage group schedules and exceptions. |
| Business worker | Accountant | Reconcile payments, apply or approve discounts, record extensions and collect applicable extension fees. |
| Business worker | Data-entry officer | Verify and enter examination results; confirm certificate-issuance eligibility. |
| External business actor | Examination board | Return examination results and certificate materials from outside ACCI. |
| External business actor | Individual/organizational customer | Submit a list, choose a session, pay, request an extension and receive results/certificates from outside ACCI. |
| Business entity | Customer and candidate | Customer contact details and identity of each exam candidate. |
| Business entity | Batch, registration and exam entry | Group charges and connect each candidate to each requested exam. |
| Business entity | Exam session, room and invigilator assignment | Time, location, capacity and staffing for an examination. |
| Business entity | Payment, internal receipt, admission ticket and extension | Payment ledger and internal collection receipt, candidate's exam ticket and schedule-change history; a receipt is not treated as a statutory invoice. |
| Business entity | Result, certificate and delivery event | Score, pass decision, certificate number, recipient and shipment. |

### Business use-case overview

![Figure 1. Business use cases for ACCI](diagrams/en/GD1-01.svg)

### BUC-01 — Create an examination registration batch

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

### BUC-02 — Collect payment for a batch

**Goal:** Collect the correct amount, apply an approved discount and preserve reconciliation history.

| Attribute | Specification |
|---|---|
| Primary actor | Accountant |
| Supporting actor | Customer |
| Trigger | Customer pays or the accountant reconciles a bank transfer. |
| Preconditions | The batch is awaiting payment, is within its deadline and has an outstanding balance. |
| Successful postcondition | Each transaction is recorded; the batch is paid only when successful receipts cover the amount due. |

**Main flow:** The accountant reviews the batch, unique candidate count, exam entries, gross fee, discount and balance. The system calculates the eligible rate and requires an authorized approver and reason above 10%. The customer pays in cash or, for an organization, by transfer. The accountant verifies the amount and reference. The system records each attempt with method, amount, time and operator. Once successful payments cover the approved amount, it marks the batch paid, creates an internal collection receipt and sends a notification. A statutory invoice is not part of the confirmed scope.

**Alternatives and exceptions:** An expired or cancelled batch cannot receive a new payment; a late transfer follows an accounting exception process. An incorrect transfer reference remains pending reconciliation. A partial payment updates the balance without marking the batch paid. A rate above the 15% ceiling is rejected. At the deadline, an unpaid batch and its active entries are cancelled and seats released; transaction history is retained.

### BUC-03 — Schedule exams and issue admission tickets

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

### BUC-04 — Extend or reschedule an exam entry

**Goal:** Change an eligible candidate's session while recording evidence, fee, decision and ticket history.

| Attribute | Specification |
|---|---|
| Primary actors | Customer and intake officer |
| Supporting actor | Accountant |
| Trigger | The customer submits a ticket number, reason and preferred new session. |
| Preconditions | The ticket is active; the request is at least 24 hours before the exam; fewer than two extensions have been approved. |
| Successful postcondition | Intake and accounting actions, the decision and ticket history are retained. Only after accounting records the extension and any required fee is settled is the old ticket superseded, the entry moved and a replacement queued. |

**Main flow:** Intake staff verify the ticket and candidate. The system checks ticket state, the 24-hour rule, approved-extension count and confirmed-session capacity. Intake presents eligible sessions; the customer selects one. Intake checks supporting evidence for a special case, records the selection and forwards the extension to accounting. Accounting records the extension and collects the applicable fee for an ordinary case. After accounting records the request and any required payment is complete, the system supersedes the old ticket, updates the entry and queues a replacement.

**Alternatives and exceptions:** Requests inside the 24-hour window, inactive tickets and requests beyond the limit are rejected with a reason. Missing evidence is returned for completion. If no new session is available, the current ticket remains unchanged. An unpaid fee leaves the request pending and the existing ticket valid. A rejected request is retained but does not increment the approved-extension count.

### BUC-05 — Receive results and certificates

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

### BUC-06 — Deliver certificates

**Goal:** Deliver each certificate to a verified recipient and retain evidence of handover or shipment.

| Attribute | Specification |
|---|---|
| Primary actors | Intake officer and customer |
| Supporting actor | Courier service |
| Trigger | A certificate becomes ready for delivery. |
| Preconditions | The certificate exists, has not been delivered and the recipient or address is verified. |
| Successful postcondition | Channel, recipient, time, shipment reference and delivery state are stored. |

**Main flow:** Staff locate the certificate and verify it is ready. An individual collects it at the centre after identity or authorization checks and signs for receipt. For an organization, staff use the original batch address snapshot, create a shipment and record courier and tracking reference. The system stores each delivery event and notifies the customer. Delivery confirmation updates the final state.

**Alternatives and exceptions:** A certificate that is not ready cannot be handed over. An invalid recipient or missing authorization is refused. Missing address or tracking details prevent a shipment from being marked sent. A lost or returned parcel creates a new exception event; previous history remains intact.

### Business activity diagrams

![Figure 2. Registration-batch activity](diagrams/en/GD1-02.svg)

![Figure 3. Payment and expiry activity](diagrams/en/GD1-03.svg)

![Figure 4. Admission-ticket issuance activity](diagrams/en/GD1-04.svg)

![Figure 5. Exam-extension activity](diagrams/en/GD1-05.svg)

![Figure 6. Result intake and recording certificates received from the grading unit](diagrams/en/GD1-06.svg)

![Figure 7. Certificate delivery activity](diagrams/en/GD1-07.svg)

### Business object snapshot and analysis classes

The example snapshot shows one organizational customer and one paid batch containing a candidate and exam entry, linked to an exam session, payment and active admission ticket. It clarifies that payment belongs to the batch while ticket eligibility belongs to each exam entry.

![Figure 8. Paid-batch business object snapshot](diagrams/en/GD1-08.svg)

The analysis-class view identifies the core business concepts and their associations: customer, batch, candidate, registration, exam entry, session, payment, ticket, extension, result, certificate and delivery event. It is a conceptual analysis model; persistent field names and constraints are refined in Phase 2.

![Figure 9. ACCI business analysis classes](diagrams/en/GD1-09.svg)

## 4. System analysis

### System boundary and actors

ACCI is modelled as an internal system. Customers are business actors but are not direct application users in the current proposal: the assignment describes information being supplied in person or by email and does not specify a customer portal. Direct users are intake, accounting, scheduling and data-entry staff. A scheduled job and email service are external supporting actors.

![Figure 10. ACCI system use cases](diagrams/en/GD1-10.svg)

`SUC-01 Create Registration Batch` creates the batch, candidate registrations and exam entries and sets the payment deadline. `SUC-05 Issue Admission Tickets` runs at T−14 for eligible paid entries. These are distinct use cases with different triggers, outcomes and timing.

### System use-case specifications

| ID and name | Actor; precondition | Main responsibility and outcome |
|---|---|---|
| SUC-01 Create Registration Batch | Intake officer; authorized and customer/candidate data available. | Validate customer and candidates, check capacity and duplicates, save batch/registrations/entries atomically, calculate estimated fees and deadline; keep a draft if scheduling approval is pending. |
| SUC-02 Record Payment | Accountant; batch is active and has a balance. | Show amounts, unique candidate count and deadline; apply approved discount; record each attempt; issue an internal receipt per successful collection; mark paid only when successful collections cover the total. Email failure does not erase the receipt. |
| SUC-03 Cancel Overdue Batch | Scheduled job; a pending batch has passed its deadline. | Lock and recheck payment state; cancel only if still unpaid, release active seats, preserve all transactions and log the event. The job must be idempotent. |
| SUC-04 Schedule Session, Rooms and Invigilators | Scheduling officer; exam demand and preferred time exist. | Check capacity and room/staff time conflicts, save approved assignments and notify staff/customer; leave the schedule pending if resources are insufficient. |
| SUC-05 Issue Admission Ticket | Scheduled job or authorized scheduling officer; session is confirmed. | At T−14, select paid, active entries without a valid ticket; assign unique candidate numbers, create tickets and record email delivery. Retries must not duplicate tickets. |
| SUC-06 Process Extension | Intake officer and accountant; active ticket and eligible request. | Intake checks eligibility, evidence and selected session; accounting records the extension and applicable fee; then the system supersedes the old ticket and queues a replacement. |
| SUC-07 Enter Results and Record Received Certificate | Data-entry officer; session and source result file exist. | Validate rows, match candidate number and entry, check score range and duplicates, save approved results; record the unique certificate number/date received from the grading unit under the configured eligibility rule. |
| SUC-08 Deliver Certificate | Intake officer; certificate is ready. | Verify recipient or original address snapshot, record counter handover or shipment, preserve each delivery event and notify the customer. |

### Detailed system use-case specifications

#### SUC-01 — Create Registration Batch

**Trigger:** An intake officer selects the batch-registration function. **Preconditions:** The officer is authenticated and authorized; customer and candidate data are available. **Postcondition:** The batch, registrations, exam entries and payment deadline are saved together, or the request remains a draft.

1. Find or create the customer and validate contact fields.
2. Enter candidates, exam types and requested sessions.
3. For an individual, display available sessions; for an organization, route the request for scheduling confirmation.
4. Recheck capacity and prevent duplicate candidate/session entries in the batch.
5. Save the batch, candidate registrations and exam entries atomically; calculate the estimated fee and deadline.
6. Display the registration slip for review and delivery.

**Exceptions:** Missing data returns field-level feedback. A full session is not reserved. A group schedule awaiting approval remains a draft without a payment deadline. A duplicate entry is rejected with its row identified. A persistence failure rolls back the entire batch.

#### SUC-02 — Record Payment

**Trigger:** An accountant opens an active batch with an outstanding balance. **Preconditions:** The batch is not cancelled or expired and has a positive balance. **Postcondition:** The payment attempt is retained; the batch is marked paid only when successful receipts cover the approved amount.

1. Display batch state, candidate count, deadline, gross fee, approved discount, receipts and balance.
2. Count distinct candidates and calculate the eligible discount; request an approver and reason above 10%, and reject rates above the 15% provisional ceiling.
3. Select cash or verify the organization's transfer reference.
4. Recheck amount, deadline, batch state and remaining balance.
5. Append the payment attempt with method, reference, amount, time and operator.
6. For each successful collection, issue one internal receipt; mark the batch paid only when the approved amount is settled, then request email notification. A statutory invoice is outside the confirmed scope.

**Exceptions:** A partial receipt leaves a balance due. A wrong reference stays pending reconciliation. A cancelled or expired batch cannot receive a new transaction. An email failure leaves the receipt intact and allows a send retry.

#### SUC-03 — Cancel Overdue Batch

**Trigger:** A scheduled job finds a pending batch whose deadline has passed. **Precondition:** The batch is still awaiting payment. **Postcondition:** An unpaid batch and its active entries are cancelled, seats are released and the event is logged.

The job locks each candidate batch, rechecks its state and successful receipts, then cancels the batch and active entries in one transaction. It records an audit event and sends a cancellation notice. If payment completed first, the job skips the batch. Partial receipts are retained and routed to accounting policy; they are never silently deleted. A retry must be idempotent.

#### SUC-04 — Schedule Session, Rooms and Invigilators

**Trigger:** Scheduling receives a group request or must revise a session. **Precondition:** Exam demand, preferred time and candidate count are known. **Postcondition:** The session and assignments are confirmed without capacity or time conflicts.

The officer selects the exam and time, reviews enrolment, assigns one or more rooms and invigilators, and submits the proposal. The service checks total capacity and overlapping room/staff assignments before persisting the session and assignments. A valid plan is confirmed and shared with the customer.

**Exceptions:** Missing rooms, insufficient capacity or staff conflicts keep the plan pending. Concurrent proposals recheck resource availability at commit. A group below the approved threshold is offered another session or a combined sitting.

#### SUC-05 — Issue Admission Tickets

**Trigger:** The scheduled T−14 process runs, or an authorized officer retries an exception. **Preconditions:** The session is confirmed and has a specific time and room assignment. **Postcondition:** Each eligible entry has one active ticket and an independent email-delivery state.

The job selects paid, active entries without a valid ticket; verifies candidate and session details; assigns a unique candidate number; creates the ticket; sends email; and stores recipient, timestamp and delivery result. It processes exceptions separately from successful entries.

**Exceptions:** Unpaid or cancelled entries are skipped. Missing schedule details enter the exception queue. Email retry reuses the existing ticket. Late payment after T−14 requires an explicit scheduling decision before issuance.

#### SUC-06 — Process Extension

**Trigger:** An intake officer submits a request tied to an admission-ticket number. **Preconditions:** The ticket is active, the request arrives at least 24 hours before the exam and fewer than two extensions have been approved. **Postcondition:** The decision is audited; an approved request moves the entry and queues a replacement ticket.

Intake verifies the candidate and ticket, records the reason and evidence, checks capacity for a selected confirmed session and forwards the request to accounting. Accounting records the extension and applicable fee. Once recorded and any required fee is settled, the service supersedes the old ticket and queues the replacement.

**Exceptions:** Requests outside the time/count limits are rejected with a reason. Missing evidence is returned for completion. No available session leaves the existing ticket unchanged. An unpaid fee leaves the request pending. A rejected request does not increase the approved count.

#### SUC-07 — Enter Results and Record Certificates

**Trigger:** A data-entry officer records results and certificate details received from an identified examination-board source. **Preconditions:** The session and candidate entries exist. **Postcondition:** Results and received certificate numbers/dates are linked to the correct entries under the configured eligibility and document checks.

Validate file structure and required fields; match candidate number, session and exam entry; check duplicates and score domain; submit the rows for staff confirmation; persist accepted results; apply the configured pass/document gate; record the unique number/date printed on any certificate received from the grading unit; and record the notification outcome. The system does not generate an external certificate number.

**Exceptions:** Mismatched identities are routed to reconciliation without overwriting records. Duplicate imports require an audited update or skip. Invalid scores are rejected. A result that fails the configured prototype gate is retained without a deliverable certificate. Missing documents or a certificate not yet received leave the record pending; staff must not invent an external number.

#### SUC-08 — Deliver Certificate

**Trigger:** Staff select a certificate in the ready state. **Preconditions:** The certificate exists, has not been delivered and the recipient or address is verified. **Postcondition:** Each counter handover or shipment is stored as a delivery event.

Verify the certificate state and customer type. For an individual, validate identity or authorization, hand over at the counter and record acknowledgement. For an organization, load the original batch address snapshot, record courier and tracking details, and mark the shipment sent. Notify the customer and append subsequent delivery confirmation.

**Exceptions:** A certificate that is not ready cannot be delivered. Invalid authorization is refused and recorded. Missing address or tracking data prevents shipment confirmation. Loss or return creates a follow-up event without replacing prior history.

### Analysis acceptance criteria

| ID | Verifiable acceptance criterion |
|---|---|
| AC-01 | A batch can contain multiple candidates and exam entries; a candidate/session pair cannot be duplicated within the same batch. |
| AC-02 | Every batch has an explicit state, deadline and balance; overdue cancellation rechecks receipts before releasing seats. |
| AC-03 | SUC-01 creates registration records only; ticket issuance is handled separately by SUC-05 at T−14. |
| AC-04 | An extension is blocked inside 24 hours or after two approvals; the old ticket remains valid until approval and required fee completion. |
| AC-05 | A result and any certificate returned by the grading unit are linked to the correct exam entry/ticket; the recorded certificate number/date match the source document and duplicate numbers are rejected. Eligibility/document gates remain configurable until the grading policy is confirmed. |
| AC-06 | Counter collection and postal delivery capture a verified recipient/evidence and preserve event history. |

### Open decisions and change control

| Topic | Working model | Required decision before production |
|---|---|---|
| Payment deadline | 72 hours after batch confirmation. | Calendar or continuous hours; start event and holiday treatment. |
| Discount | More than 20 candidates: 10% default; above 10% through 15% requires approval. | Exact fee base, threshold basis and approver authority. |
| Late payment after T−14 | Place in an exception queue. | Issue immediately or transfer to another exam session. |
| Extension | Two approved extensions per exam entry; ordinary cases incur a fee. | Special-case exemption, fee amount and treatment of withdrawn requests. |
| Pass decision | Configurable by certificate type. | Score scale, threshold, documents and result-release date. |
| Organizational session | Capacity and invigilator ratio are configuration values. | Actual thresholds and session-combination rules. |

Every approved decision should record its ID, selected option, rationale, proposer, approver and effective date. A policy change triggers review of business activities, use cases, data model, screens, tests and user guidance, not just one diagram.

## Appendix A — Diagrams preserved from the original Phase 1 submission

> The figures below are retained as submitted in the original Phase 1 report for traceability. They are historical reference material; where they differ, the updated diagrams and current specifications in the main report are authoritative.

### A.1 Original business use-case diagram

![Business use-case diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-business-use-cases.png)

### A.2 Original activity diagrams

![Four activity diagrams preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-activity-diagrams.png)

### A.3 Original object diagram

![Object diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-object-diagram.png)

### A.4 Original system use-case diagram

![System use-case diagram preserved from the original Phase 1 report](diagrams/original/gd1/GD1-original-system-use-case.png)

## References

- Project assignment: [`../DOAN_PTTKHTTT.pdf`](../DOAN_PTTKHTTT.pdf)
- Submitted Phase 1 report: [`GD1.pdf`](GD1.pdf)
- Submitted Phase 2 report: [`GĐ2.pdf`](G%C4%902.pdf)
- Project README and course template: [`../README.md`](../README.md), [`../Mau bao cao do an_UPDATE.docx`](../Mau%20bao%20cao%20do%20an_UPDATE.docx)
