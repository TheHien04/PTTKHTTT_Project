# ACCI decision and acceptance evidence register

Use this register to close requirements that depend on the assignment wording or approval by the actual business owner/instructor. The project team must fill it with real evidence. No approval, observed result, or individual contribution is inferred by the report authors. A rule accepted only to make a classroom walkthrough possible must be labelled a **demo assumption**, not an approved operating policy.

## Evidence status and minimum submission pack

Use these statuses consistently:

- **Pending** — no decision or observation has been recorded.
- **Approved** — the named authority, source, date and rationale are recorded.
- **Passed / Failed / Blocked** — an acceptance case was actually executed and the observed result is recorded; attach the evidence reference.
- **Proposed** — a plan or allocation exists but has not been confirmed by the person responsible.

For each accepted requirement, retain a concise evidence set: requirement/acceptance-criterion ID, build or commit identifier, role used, fictional input, observed outcome, evidence file, executor and date. Remove authentication secrets and unnecessary candidate data from screenshots. Do not mark an expected result as observed.

## Business policy decisions

| ID | Decision required | Proposed handling in the model | Source and stated rule | Decision and rationale | Status / date |
|---|---|---|---|---|---|
| DEC-01 | Does “within 3 days from registration” mean 72 elapsed hours or the end of the third calendar day? Which center timezone applies? | Keep the duration configurable and store an explicit deadline timestamp. | `DOAN_PTTKHTTT.pdf`, p. 1: payment is allowed within 3 days from registration; unpaid registration slips are cancelled after that period. | — | Source rule known; interpretation open |
| DEC-02 | The assignment says 10% support for an organization with more than 20 candidates and a maximum discount of 15%. Does 15% require approval, and is the count by people or exam entries? What fee base applies? | Count distinct candidates in one batch; apply 10% by default; require a recorded decision for any increase up to 15%. | `DOAN_PTTKHTTT.pdf`, p. 1: “trợ giá 10%” when candidate count is over 20 and “giảm tối đa là 15%” for that group. | — | Source rule known; interpretation open |
| DEC-03 | What is the ordinary extension fee? What documents qualify as evidence for illness, accident, bereavement or another exceptional case? Does a rejected request consume the two-extension limit? | Keep evidence metadata, decision, fee obligation and completed replacement-ticket event distinct; count only a completed extension in the working model. | `DOAN_PTTKHTTT.pdf`, p. 2: exceptional cases require supporting documents; non-exceptional extensions incur a fee set by centre policy; at most two extensions per admission ticket. | — | Source rule known; policy details open |
| DEC-04 | How should the cutoff treat the exact 24-hour boundary, timestamp precision and local timezone? | Compare the request timestamp to the scheduled exam start; store timestamps in UTC and evaluate the centre-local time consistently. | `DOAN_PTTKHTTT.pdf`, p. 2: a request must be made at least 24 hours before the exam. | — | Source rule known; boundary convention open |
| DEC-05 | What pass mark or certificate eligibility rule applies? What certificate data and result-release timing are required? | Record the result and the certificate returned by the grading unit as separate linked facts; keep eligibility and required fields configurable until approved. | `DOAN_PTTKHTTT.pdf`, p. 2: the grading unit returns results and certificates; data-entry staff record both for intake lookup. The brief does not state a pass mark or certificate checklist. | — | Source rule known; policy details open |
| DEC-06 | What are the candidate minimum, room capacity, number of rooms, invigilator ratio and final scheduling authority? | Make constraints explicit in scheduling data and confirm capacity using assigned rooms/staff before the schedule is approved. | `DOAN_PTTKHTTT.pdf`, p. 1: organizational exams require sufficient candidate count, available invigilators and free exam rooms under centre rules; numeric thresholds are not provided. | — | Source rule known; configuration open |
| DEC-07 | If a registration has a partial payment at the deadline, is it cancelled, held or escalated? Can a cancelled slip be reinstated? | Preserve collected-payment history; require an authorized, reasoned transition for cancellation or reinstatement. | `DOAN_PTTKHTTT.pdf`, p. 1: unpaid registration slips are cancelled after 3 days; partial-payment and reinstatement handling are not stated. | — | Source rule known; exception path open |

**Decision record rule:** retain the source wording and page, record the deciding role/name and date, attach a meeting note or instructor response when an interpretation is confirmed, then update linked BR/FR/AC, diagrams, policy configuration and acceptance cases together. Until then, keep the interpretation open and do not represent the proposed handling as an approved ACCI policy.

## Acceptance evidence log

Run the cases on the agreed build and fictional data. Record observed output, not the expected output. Attach redacted screenshots, request/response identifiers, database integrity output or screen recordings as appropriate. Do not put passwords, payment secrets or real candidate identity documents into evidence.

| Case | Requirement / role | Preconditions and input | Observed result | Pass / fail / blocked | Evidence reference | Executor / date | Defect and follow-up |
|---|---|---|---|---|---|---|---|
| ACC-01 | FR-01 / SUC-01 registration; Intake | Use fictional individual and organization data; create a multi-candidate batch with confirmed sessions; retry once with the same request ID. |  |  |  |  |  |
| ACC-02 | FR-03 / SUC-02/03 payment and overdue handling; Accounting | Record a cash collection and a transfer; try a duplicate reference and an amount above the remaining balance; inspect the deadline/overdue path. |  |  |  |  |  |
| ACC-03 | FR-02/04 / SUC-04/05 schedule and ticket; Scheduling | Try an overlapping room/invigilator assignment, then issue within and outside the T−14 window. |  |  |  |  |  |
| ACC-04 | FR-05 / SUC-06 extension; Intake and Accounting | Try a late request, a full target session, missing special-case evidence and a valid replacement-ticket path. |  |  |  |  |  |
| ACC-05 | FR-06 / SUC-07 result; Results | Try a pre-exam result, invalid ticket, duplicate result, fail/pass score and incomplete/complete documents. |  |  |  |  |  |
| ACC-06 | FR-06/07 / SUC-07/08 certificate and delivery; Results and Intake | Locate the seeded certificate `ACCI-CC-2026-00001`; record counter handover for an individual and postal tracking for an organization. |  |  |  |  |  |
| ACC-07 | NFR-01 role access; all roles | Sign in as each role; attempt one in-scope and one out-of-scope read/write; verify only Accounting receives `payments`, Intake receives batch status without transaction details, and Administration cannot read candidate/result/finance collections. |  |  |  |  |  |
| ACC-08 | NFR-02 consistency; authorized roles | Submit two updates using the same stale revision; induce a validation/constraint failure and inspect the persisted state. |  |  |  |  |  |
| ACC-09 | NFR-03 usability/accessibility; all screens | Capture 1440×1000, 768×1024 and 390×844; complete one keyboard-only path and inspect focus, labels, errors and table overflow. |  |  |  |  |  |
| ACC-10 | NFR-01 local confidentiality and request origin; operations | Inspect POSIX modes for the data directory and SQLite/WAL/SHM files; send a write request with an untrusted Host, missing Origin, and mismatched Origin. | Other local accounts cannot read the database; untrusted hosts receive 421; invalid write origins are rejected. |  |  |  |  |
| ACC-11 | NFR-01 authentication lockout recovery; operations | Trigger five failed logins, retry during the five-minute lock, then try a wrong and correct password after expiry. | Requests during lock are rejected; after expiry the failure counter starts a new window and a valid credential can sign in. |  |  |  |  |
