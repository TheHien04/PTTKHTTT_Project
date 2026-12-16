"""SQLite relational repository used by the local academic service.

Registration creation and batch-payment recording write their affected records
directly. Other browser workflows retain a snapshot compatibility API. Core
references/uniqueness rules live in SQLite; rich screen attributes remain in
per-record JSON columns. This is a local demo repository, not the PostgreSQL
target described by schema.sql.
"""

from __future__ import annotations

import json
import sqlite3


COLLECTIONS = (
    "exams", "batches", "payments", "tickets", "extensions", "results",
    "certificates", "deliveries", "audit",
)
REPOSITORY_SCHEMA_VERSION = 1


def _json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _schema(db):
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS repository_migrations (
            version INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            applied_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS workspace_metadata (
            singleton_id INTEGER PRIMARY KEY CHECK(singleton_id = 1),
            schema_version INTEGER NOT NULL,
            revision INTEGER NOT NULL CHECK(revision >= 1),
            counters_json TEXT NOT NULL,
            policy_json TEXT NOT NULL,
            updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS exam_sessions (
            exam_id TEXT PRIMARY KEY,
            certificate_type TEXT NOT NULL,
            starts_at TEXT NOT NULL,
            ends_at TEXT NOT NULL,
            room_label TEXT NOT NULL,
            capacity INTEGER NOT NULL CHECK(capacity > 0),
            fee INTEGER NOT NULL CHECK(fee >= 0),
            pass_mark REAL NOT NULL CHECK(pass_mark BETWEEN 0 AND 100),
            status TEXT NOT NULL,
            record_json TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS exam_invigilators (
            exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id) ON DELETE CASCADE,
            ordinal INTEGER NOT NULL CHECK(ordinal >= 0),
            staff_label TEXT NOT NULL,
            PRIMARY KEY(exam_id, ordinal)
        );
        CREATE TABLE IF NOT EXISTS registration_batches (
            batch_id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            payment_deadline TEXT NOT NULL,
            status TEXT NOT NULL,
            gross_amount INTEGER NOT NULL CHECK(gross_amount >= 0),
            discount_rate REAL NOT NULL CHECK(discount_rate BETWEEN 0 AND 1),
            discount_amount INTEGER NOT NULL CHECK(discount_amount >= 0),
            amount_due INTEGER NOT NULL CHECK(amount_due >= 0),
            customer_type TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            address_snapshot TEXT NOT NULL,
            record_json TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS registration_entries (
            entry_id TEXT PRIMARY KEY,
            batch_id TEXT NOT NULL REFERENCES registration_batches(batch_id) ON DELETE CASCADE,
            exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id),
            candidate_name TEXT NOT NULL,
            status TEXT NOT NULL,
            fee INTEGER NOT NULL CHECK(fee >= 0),
            record_json TEXT NOT NULL,
            UNIQUE(entry_id, batch_id)
        );
        CREATE INDEX IF NOT EXISTS ix_entries_exam_status ON registration_entries(exam_id, status);
        CREATE TABLE IF NOT EXISTS admission_tickets (
            ticket_id TEXT PRIMARY KEY,
            entry_id TEXT NOT NULL REFERENCES registration_entries(entry_id),
            exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id),
            previous_ticket_id TEXT REFERENCES admission_tickets(ticket_id) DEFERRABLE INITIALLY DEFERRED,
            issued_at TEXT NOT NULL,
            status TEXT NOT NULL,
            record_json TEXT NOT NULL,
            UNIQUE(ticket_id, entry_id)
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_ticket_effective_entry
            ON admission_tickets(entry_id) WHERE status = 'HIEU_LUC';
        CREATE TABLE IF NOT EXISTS exam_extensions (
            extension_id TEXT PRIMARY KEY,
            entry_id TEXT NOT NULL REFERENCES registration_entries(entry_id),
            ticket_id TEXT NOT NULL REFERENCES admission_tickets(ticket_id),
            old_exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id),
            new_exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id),
            status TEXT NOT NULL,
            fee INTEGER NOT NULL CHECK(fee >= 0),
            record_json TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_extensions_entry_status ON exam_extensions(entry_id, status);
        CREATE TABLE IF NOT EXISTS payments (
            payment_id TEXT PRIMARY KEY,
            batch_id TEXT REFERENCES registration_batches(batch_id),
            extension_id TEXT REFERENCES exam_extensions(extension_id),
            amount INTEGER NOT NULL CHECK(amount > 0),
            method TEXT NOT NULL,
            status TEXT NOT NULL,
            reference TEXT NOT NULL,
            record_json TEXT NOT NULL,
            CHECK(batch_id IS NOT NULL OR extension_id IS NOT NULL)
        );
        CREATE UNIQUE INDEX IF NOT EXISTS ux_payment_reference_nonempty
            ON payments(reference) WHERE reference <> '';
        CREATE INDEX IF NOT EXISTS ix_payments_batch_status ON payments(batch_id, status);
        CREATE TABLE IF NOT EXISTS exam_results (
            result_id TEXT PRIMARY KEY,
            ticket_id TEXT NOT NULL,
            entry_id TEXT NOT NULL,
            exam_id TEXT NOT NULL REFERENCES exam_sessions(exam_id),
            score REAL NOT NULL CHECK(score BETWEEN 0 AND 100),
            passed INTEGER NOT NULL CHECK(passed IN (0, 1)),
            pass_mark REAL NOT NULL CHECK(pass_mark BETWEEN 0 AND 100),
            record_json TEXT NOT NULL,
            UNIQUE(entry_id),
            UNIQUE(result_id, entry_id),
            FOREIGN KEY(ticket_id, entry_id)
                REFERENCES admission_tickets(ticket_id, entry_id)
        );
        CREATE TABLE IF NOT EXISTS certificates (
            certificate_id TEXT PRIMARY KEY,
            certificate_number TEXT NOT NULL UNIQUE,
            entry_id TEXT NOT NULL UNIQUE,
            result_id TEXT NOT NULL UNIQUE,
            status TEXT NOT NULL,
            record_json TEXT NOT NULL,
            FOREIGN KEY(result_id, entry_id)
                REFERENCES exam_results(result_id, entry_id)
        );
        CREATE TABLE IF NOT EXISTS certificate_deliveries (
            delivery_id TEXT PRIMARY KEY,
            certificate_id TEXT NOT NULL REFERENCES certificates(certificate_id),
            status TEXT NOT NULL,
            record_json TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_deliveries_certificate ON certificate_deliveries(certificate_id);
        CREATE TABLE IF NOT EXISTS registration_command_requests (
            request_id TEXT PRIMARY KEY,
            staff_id TEXT NOT NULL REFERENCES staff_accounts(staff_id),
            request_hash TEXT NOT NULL,
            batch_id TEXT NOT NULL UNIQUE REFERENCES registration_batches(batch_id),
            created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_registration_command_requests_time
            ON registration_command_requests(created_at);
        CREATE TABLE IF NOT EXISTS payment_command_requests (
            request_id TEXT PRIMARY KEY,
            staff_id TEXT NOT NULL REFERENCES staff_accounts(staff_id),
            request_hash TEXT NOT NULL,
            payment_id TEXT NOT NULL UNIQUE REFERENCES payments(payment_id),
            created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_payment_command_requests_time
            ON payment_command_requests(created_at);
        CREATE TABLE IF NOT EXISTS workspace_audit (
            event_id TEXT PRIMARY KEY,
            occurred_at TEXT NOT NULL,
            action TEXT NOT NULL,
            entity TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            actor_id TEXT,
            record_json TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ix_workspace_audit_time ON workspace_audit(occurred_at);
        """
    )


def initialize_workspace(db, seed, now):
    """Migrate the old single-JSON snapshot once, retaining it as an archive."""
    _schema(db)
    metadata = db.execute("SELECT 1 FROM workspace_metadata WHERE singleton_id = 1").fetchone()
    if metadata:
        db.execute(
            "INSERT OR IGNORE INTO repository_migrations(version, name, applied_at) VALUES(?, ?, ?)",
            (REPOSITORY_SCHEMA_VERSION, "initial_relational_workspace", now),
        )
        return
    db.execute("BEGIN IMMEDIATE")
    try:
        legacy_table = db.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'application_state'"
        ).fetchone()
        legacy = db.execute(
            "SELECT revision, payload FROM application_state WHERE singleton_id = 1"
        ).fetchone() if legacy_table else None
        if legacy:
            state = json.loads(legacy["payload"])
            revision = int(legacy["revision"])
            db.execute("ALTER TABLE application_state RENAME TO legacy_application_state")
        else:
            state = seed
            revision = 1
        replace_workspace(db, state, revision, now)
        db.execute(
            "INSERT OR IGNORE INTO repository_migrations(version, name, applied_at) VALUES(?, ?, ?)",
            (REPOSITORY_SCHEMA_VERSION, "initial_relational_workspace", now),
        )
        db.commit()
    except Exception:
        db.rollback()
        raise


def load_workspace(db):
    meta = db.execute(
        "SELECT schema_version, revision, counters_json, policy_json FROM workspace_metadata WHERE singleton_id = 1"
    ).fetchone()
    if not meta:
        return None, None
    state = {
        "schemaVersion": meta["schema_version"],
        "counters": json.loads(meta["counters_json"]),
        "policy": json.loads(meta["policy_json"]),
    }
    state["exams"] = []
    invigilators = {}
    for row in db.execute("SELECT exam_id, staff_label FROM exam_invigilators ORDER BY exam_id, ordinal"):
        invigilators.setdefault(row["exam_id"], []).append(row["staff_label"])
    for row in db.execute("SELECT record_json FROM exam_sessions ORDER BY rowid"):
        exam = json.loads(row["record_json"])
        exam["invigilators"] = invigilators.get(exam["id"], [])
        state["exams"].append(exam)

    entries_by_batch = {}
    for row in db.execute("SELECT record_json, batch_id FROM registration_entries ORDER BY rowid"):
        entries_by_batch.setdefault(row["batch_id"], []).append(json.loads(row["record_json"]))
    state["batches"] = []
    for row in db.execute("SELECT * FROM registration_batches ORDER BY rowid"):
        batch = json.loads(row["record_json"])
        batch["customer"] = {
            "type": row["customer_type"], "name": row["customer_name"],
            "email": row["customer_email"], "phone": row["customer_phone"],
            "addressSnapshot": row["address_snapshot"],
        }
        batch["entries"] = entries_by_batch.get(row["batch_id"], [])
        state["batches"].append(batch)

    mapping = {
        "payments": ("payments", "record_json"),
        "tickets": ("admission_tickets", "record_json"),
        "extensions": ("exam_extensions", "record_json"),
        "results": ("exam_results", "record_json"),
        "certificates": ("certificates", "record_json"),
        "deliveries": ("certificate_deliveries", "record_json"),
        "audit": ("workspace_audit", "record_json"),
    }
    for collection, (table, column) in mapping.items():
        state[collection] = [json.loads(row[column]) for row in db.execute(f"SELECT {column} FROM {table} ORDER BY rowid")]
    return state, meta["revision"]


def replace_workspace(db, state, revision, now):
    """Replace the API snapshot atomically while relational constraints are active."""
    db.execute("PRAGMA defer_foreign_keys = ON")
    for table in (
        "certificate_deliveries", "certificates", "exam_results", "payments",
        "exam_extensions", "admission_tickets", "registration_entries",
        "registration_batches", "exam_invigilators", "exam_sessions", "workspace_audit",
    ):
        db.execute(f"DELETE FROM {table}")

    db.execute(
        """INSERT INTO workspace_metadata(singleton_id, schema_version, revision, counters_json, policy_json, updated_at)
           VALUES(1, ?, ?, ?, ?, ?)
           ON CONFLICT(singleton_id) DO UPDATE SET schema_version=excluded.schema_version,
             revision=excluded.revision, counters_json=excluded.counters_json,
             policy_json=excluded.policy_json, updated_at=excluded.updated_at""",
        (state.get("schemaVersion", 2), revision, _json(state.get("counters", {})), _json(state.get("policy", {})), now),
    )
    for item in state.get("exams", []):
        db.execute(
            """INSERT INTO exam_sessions VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (item["id"], item.get("certificateType", ""), item.get("startsAt", ""), item.get("endsAt", ""),
             item.get("room", ""), int(item.get("capacity", 1)), int(item.get("fee", 0)),
             float(item.get("passMark", 0)), item.get("status", ""), _json(item)),
        )
        for ordinal, label in enumerate(item.get("invigilators", [])):
            db.execute("INSERT INTO exam_invigilators VALUES(?, ?, ?)", (item["id"], ordinal, str(label)))
    for item in state.get("batches", []):
        customer = item.get("customer") or {}
        db.execute(
            """INSERT INTO registration_batches VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (item["id"], item.get("createdAt", ""), item.get("paymentDeadline", ""), item.get("status", ""),
             int(item.get("grossAmount", 0)), float(item.get("discountRate", 0)), int(item.get("discountAmount", 0)),
             int(item.get("amountDue", 0)), str(customer.get("type", "")), str(customer.get("name", "")),
             str(customer.get("email", "")), str(customer.get("phone", "")), str(customer.get("addressSnapshot", "")),
             _json({key: value for key, value in item.items() if key not in {"customer", "entries"}})),
        )
        for entry in item.get("entries", []):
            db.execute(
                "INSERT INTO registration_entries VALUES(?, ?, ?, ?, ?, ?, ?)",
                (entry["id"], item["id"], entry.get("examId", ""), entry.get("candidateName", ""),
                 entry.get("status", ""), int(entry.get("fee", 0)), _json(entry)),
            )
    for item in state.get("tickets", []):
        db.execute(
            "INSERT INTO admission_tickets VALUES(?, ?, ?, ?, ?, ?, ?)",
            (item["id"], item["entryId"], item["examId"], item.get("previousTicketId"),
             item.get("issuedAt", ""), item.get("status", ""), _json(item)),
        )
    for item in state.get("extensions", []):
        db.execute(
            "INSERT INTO exam_extensions VALUES(?, ?, ?, ?, ?, ?, ?, ?)",
            (item["id"], item["entryId"], item["ticketId"], item["oldExamId"], item["newExamId"],
             item.get("status", ""), int(item.get("fee", 0)), _json(item)),
        )
    for item in state.get("payments", []):
        db.execute(
            "INSERT INTO payments VALUES(?, ?, ?, ?, ?, ?, ?, ?)",
            (item["id"], item.get("batchId"), item.get("extensionId"), int(item.get("amount", 0)),
             item.get("method", ""), item.get("status", ""), item.get("reference", ""), _json(item)),
        )
    for item in state.get("results", []):
        db.execute(
            "INSERT INTO exam_results VALUES(?, ?, ?, ?, ?, ?, ?, ?)",
            (item["id"], item["ticketId"], item["entryId"], item["examId"], float(item["score"]),
             int(bool(item["passed"])), float(item["passMark"]), _json(item)),
        )
    for item in state.get("certificates", []):
        db.execute(
            "INSERT INTO certificates VALUES(?, ?, ?, ?, ?, ?)",
            (item["id"], item["number"], item["entryId"], item["resultId"], item.get("status", ""), _json(item)),
        )
    for item in state.get("deliveries", []):
        db.execute(
            "INSERT INTO certificate_deliveries VALUES(?, ?, ?, ?)",
            (item["id"], item["certificateId"], item.get("status", ""), _json(item)),
        )
    for item in state.get("audit", []):
        db.execute(
            "INSERT INTO workspace_audit VALUES(?, ?, ?, ?, ?, ?, ?)",
            (item["id"], item.get("at", ""), item.get("action", ""), item.get("entity", ""),
             item.get("entityId", ""), item.get("actorId"), _json(item)),
        )


def insert_registration_batch(db, batch, audit_event, counters, revision, now, request_id, staff_id, request_hash):
    """Persist one registration aggregate without rewriting unrelated workspace data."""
    customer = batch["customer"]
    db.execute(
        """INSERT INTO registration_batches
           (batch_id, created_at, payment_deadline, status, gross_amount, discount_rate,
            discount_amount, amount_due, customer_type, customer_name, customer_email,
            customer_phone, address_snapshot, record_json)
           VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (batch["id"], batch["createdAt"], batch["paymentDeadline"], batch["status"],
         batch["grossAmount"], batch["discountRate"], batch["discountAmount"], batch["amountDue"],
         customer["type"], customer["name"], customer["email"], customer["phone"],
         customer["addressSnapshot"], _json({key: value for key, value in batch.items() if key not in {"customer", "entries"}})),
    )
    for entry in batch["entries"]:
        db.execute(
            """INSERT INTO registration_entries
               (entry_id, batch_id, exam_id, candidate_name, status, fee, record_json)
               VALUES(?, ?, ?, ?, ?, ?, ?)""",
            (entry["id"], batch["id"], entry["examId"], entry["candidateName"],
             entry["status"], entry["fee"], _json(entry)),
        )
    db.execute(
        """INSERT INTO workspace_audit
           (event_id, occurred_at, action, entity, entity_id, actor_id, record_json)
           VALUES(?, ?, ?, ?, ?, ?, ?)""",
        (audit_event["id"], audit_event["at"], audit_event["action"], audit_event["entity"],
         audit_event["entityId"], audit_event["actorId"], _json(audit_event)),
    )
    db.execute(
        """INSERT INTO registration_command_requests
           (request_id, staff_id, request_hash, batch_id, created_at)
           VALUES(?, ?, ?, ?, ?)""",
        (request_id, staff_id, request_hash, batch["id"], now),
    )
    updated = db.execute(
        """UPDATE workspace_metadata SET revision = ?, counters_json = ?, updated_at = ?
           WHERE singleton_id = 1""",
        (revision, _json(counters), now),
    )
    if updated.rowcount != 1:
        raise sqlite3.IntegrityError("Workspace metadata is not initialized.")


def insert_batch_payment(db, payment, batch, audit_event, counters, revision, now,
                         request_id, staff_id, request_hash):
    """Record a collection and derived batch/entry states in one SQLite transaction."""
    db.execute(
        """INSERT INTO payments
           (payment_id, batch_id, extension_id, amount, method, status, reference, record_json)
           VALUES(?, ?, NULL, ?, ?, ?, ?, ?)""",
        (payment["id"], payment["batchId"], payment["amount"], payment["method"],
         payment["status"], payment["reference"], _json(payment)),
    )
    batch_record = {key: value for key, value in batch.items() if key not in {"customer", "entries"}}
    updated = db.execute(
        """UPDATE registration_batches SET status = ?, record_json = ? WHERE batch_id = ?""",
        (batch["status"], _json(batch_record), batch["id"]),
    )
    if updated.rowcount != 1:
        raise sqlite3.IntegrityError("Registration batch was not found.")
    for entry in batch["entries"]:
        updated_entry = db.execute(
            "UPDATE registration_entries SET status = ?, record_json = ? WHERE entry_id = ? AND batch_id = ?",
            (entry["status"], _json(entry), entry["id"], batch["id"]),
        )
        if updated_entry.rowcount != 1:
            raise sqlite3.IntegrityError("Registration entry was not found.")
    db.execute(
        """INSERT INTO workspace_audit
           (event_id, occurred_at, action, entity, entity_id, actor_id, record_json)
           VALUES(?, ?, ?, ?, ?, ?, ?)""",
        (audit_event["id"], audit_event["at"], audit_event["action"], audit_event["entity"],
         audit_event["entityId"], audit_event["actorId"], _json(audit_event)),
    )
    db.execute(
        """INSERT INTO payment_command_requests
           (request_id, staff_id, request_hash, payment_id, created_at)
           VALUES(?, ?, ?, ?, ?)""",
        (request_id, staff_id, request_hash, payment["id"], now),
    )
    updated_meta = db.execute(
        """UPDATE workspace_metadata SET revision = ?, counters_json = ?, updated_at = ?
           WHERE singleton_id = 1""",
        (revision, _json(counters), now),
    )
    if updated_meta.rowcount != 1:
        raise sqlite3.IntegrityError("Workspace metadata is not initialized.")
