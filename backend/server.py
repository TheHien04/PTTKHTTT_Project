#!/usr/bin/env python3
"""Local ACCI demonstration server; production mode is deliberately blocked."""

from __future__ import annotations

import copy
import hashlib
import hmac
import json
import math
import os
import re
import secrets
import sqlite3
import sys
import time
import unicodedata
from contextlib import contextmanager
from datetime import datetime, timedelta
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

try:  # Support both `python backend/server.py` and package-based imports.
    from .domain_rules import derive_batch_status, validate_business_mutations
    from .repository import initialize_workspace, insert_batch_payment, insert_registration_batch, load_workspace, replace_workspace
except ImportError:  # pragma: no cover - used by the documented script entry point.
    from domain_rules import derive_batch_status, validate_business_mutations
    from repository import initialize_workspace, insert_batch_payment, insert_registration_batch, load_workspace, replace_workspace


ROOT = Path(__file__).resolve().parents[1]
WEB_ROOT = Path(os.environ.get("ACCI_WEB_ROOT", str(ROOT / "prototype"))).resolve()
DATA_DIR = ROOT / "backend" / "data"
DB_PATH = DATA_DIR / "acci.sqlite3"
SEED_PATH = ROOT / "backend" / "seed_state.json"
HOST = os.environ.get("ACCI_HOST", "127.0.0.1")
PORT = int(os.environ.get("ACCI_PORT", "8000"))
APP_ENV = os.environ.get("ACCI_ENV", "demo").strip().lower()
LOCAL_HOSTNAMES = {"localhost", "127.0.0.1", "::1"}
LOCAL_WEB_PORTS = {PORT, 5173}
SESSION_COOKIE = "acci_session"
SESSION_SECONDS = 8 * 60 * 60
PBKDF2_CURRENT_ROUNDS = 600_000
PBKDF2_LEGACY_ROUNDS = 310_000
PASSWORD_HASH_CURRENT = "pbkdf2-sha256-600000-v1"
MAX_BODY_BYTES = 4 * 1024 * 1024

# These accounts exist only for the fictional, loopback demo. A fresh local
# database receives random one-time passwords at startup; no password is stored
# in source control or used as a production bootstrap mechanism.
DEMO_STAFF = [
    {"id": "ACCI-NV-001", "username": "intake.demo", "initials": "DI", "name": "Demo Intake Operator", "title": "Chuyên viên tiếp nhận", "role": "TIEP_NHAN", "code": "TN"},
    {"id": "ACCI-NV-002", "username": "accounting.demo", "initials": "DA", "name": "Demo Accounting Operator", "title": "Chuyên viên kế toán", "role": "KE_TOAN", "code": "KT"},
    {"id": "ACCI-NV-003", "username": "scheduling.demo", "initials": "DS", "name": "Demo Scheduling Operator", "title": "Điều phối khảo thí", "role": "DIEU_PHOI", "code": "DP"},
    {"id": "ACCI-NV-004", "username": "results.demo", "initials": "DR", "name": "Demo Results Operator", "title": "Chuyên viên nhập liệu", "role": "NHAP_LIEU", "code": "NL"},
    {"id": "ACCI-NV-005", "username": "admin.demo", "initials": "DA", "name": "Demo Administrator", "title": "Quản trị hệ thống", "role": "QUAN_TRI", "code": "QT"},
]
ROLES = {person["role"] for person in DEMO_STAFF}
ROLE_CODES = {person["role"]: person["code"] for person in DEMO_STAFF}

COLLECTIONS = (
    "exams", "batches", "payments", "tickets", "extensions", "results",
    "certificates", "deliveries", "audit",
)
MUTABLE_BY_ROLE = {
    "TIEP_NHAN": {"batches", "extensions", "certificates", "deliveries"},
    # Accounting completes an approved extension, which replaces the old
    # admission ticket and may create a new ticket inside the T−14 window.
    "KE_TOAN": {"batches", "payments", "tickets", "extensions"},
    "DIEU_PHOI": {"exams", "tickets", "batches", "extensions"},
    "NHAP_LIEU": {"results", "certificates", "batches"},
    # System administration is kept outside business approvals and record writes.
    # Account provisioning is intentionally a separate server API, not a state edit.
    "QUAN_TRI": set(),
}
READABLE_BY_ROLE = {
    # Intake can see batch-level payment state, but only Accounting can read
    # transaction amounts, references, methods and reconciliation notes.
    "TIEP_NHAN": {"exams", "batches", "tickets", "extensions", "certificates", "deliveries", "audit"},
    "KE_TOAN": {"exams", "batches", "payments", "tickets", "extensions", "audit"},
    "DIEU_PHOI": {"exams", "batches", "tickets", "extensions", "audit"},
    "NHAP_LIEU": {"exams", "batches", "tickets", "results", "certificates", "deliveries", "audit"},
    # System administration is separate from candidate, result and finance data.
    "QUAN_TRI": {"exams"},
}
COUNTERS_BY_ROLE = {
    "TIEP_NHAN": {"batch", "entry", "extension", "certificate", "delivery"},
    "KE_TOAN": {"payment", "ticket", "extension"},
    "DIEU_PHOI": {"exam", "ticket"},
    "NHAP_LIEU": {"result", "certificate"},
    "QUAN_TRI": set(),
}
MAX_AUDIT_EVENTS = 500
MAX_SESSIONS_PER_STAFF = 5


def connect():
    DATA_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
    if DATA_DIR.is_symlink():
        raise RuntimeError("The local data directory must not be a symbolic link.")
    if os.name == "posix":
        os.chmod(DATA_DIR, 0o700)
    sidecars = (Path(f"{DB_PATH}-wal"), Path(f"{DB_PATH}-shm"))
    if DB_PATH.is_symlink() or any(path.is_symlink() for path in sidecars):
        raise RuntimeError("SQLite database and sidecar files must not be symbolic links.")
    connection = sqlite3.connect(DB_PATH, timeout=10, isolation_level=None)
    try:
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("PRAGMA journal_mode = WAL")
        if os.name == "posix":
            for path in (DB_PATH, Path(f"{DB_PATH}-wal"), Path(f"{DB_PATH}-shm")):
                if path.is_symlink():
                    raise RuntimeError("SQLite database sidecar files must not be symbolic links.")
                if path.exists():
                    os.chmod(path, 0o600)
    except Exception:
        connection.close()
        raise
    return connection


@contextmanager
def database():
    connection = connect()
    try:
        yield connection
    finally:
        connection.close()


def password_digest(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_CURRENT_ROUNDS)


def legacy_password_digest(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_LEGACY_ROUNDS)


def verify_password(password, row):
    algorithm = row["password_algorithm"]
    if algorithm == PASSWORD_HASH_CURRENT:
        return hmac.compare_digest(password_digest(password, row["password_salt"]), row["password_hash"]), False
    if algorithm == "pbkdf2-sha256-310000":
        return hmac.compare_digest(legacy_password_digest(password, row["password_salt"]), row["password_hash"]), True
    # Unknown hash profiles fail closed; never silently reinterpret stored bytes.
    return False, False


def initialize_database():
    if os.name == "posix":
        # New database, WAL and SHM files must be private from their creation.
        os.umask(0o077)
    if APP_ENV != "demo":
        raise RuntimeError(
            f"ACCI_ENV={APP_ENV!r} is not an available runtime profile. Production startup is intentionally blocked "
            "until PostgreSQL domain persistence, TLS ingress, managed secrets and deployment controls are implemented."
        )
    if HOST not in {"127.0.0.1", "localhost", "::1"} and os.environ.get("ACCI_ALLOW_NONLOCAL_BIND") != "1":
        raise RuntimeError(
            "The demo server must bind to loopback. Set ACCI_ALLOW_NONLOCAL_BIND=1 only inside a container "
            "whose host port is explicitly bound to 127.0.0.1."
        )
    with database() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS staff_accounts (
                staff_id TEXT PRIMARY KEY,
                username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                name TEXT NOT NULL,
                initials TEXT NOT NULL,
                title TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('TIEP_NHAN','KE_TOAN','DIEU_PHOI','NHAP_LIEU','QUAN_TRI')),
                code TEXT NOT NULL,
                password_salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                password_algorithm TEXT NOT NULL DEFAULT 'pbkdf2-sha256-600000-v1',
                failed_attempts INTEGER NOT NULL DEFAULT 0,
                locked_until INTEGER,
                active INTEGER NOT NULL DEFAULT 1
            );
            CREATE TABLE IF NOT EXISTS auth_sessions (
                token_hash TEXT PRIMARY KEY,
                staff_id TEXT NOT NULL REFERENCES staff_accounts(staff_id) ON DELETE CASCADE,
                created_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS ix_auth_sessions_expiry ON auth_sessions(expires_at);
            CREATE TABLE IF NOT EXISTS staff_account_events (
                event_id TEXT PRIMARY KEY,
                actor_staff_id TEXT NOT NULL REFERENCES staff_accounts(staff_id),
                target_staff_id TEXT NOT NULL,
                action TEXT NOT NULL,
                occurred_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS ix_staff_account_events_time ON staff_account_events(occurred_at);
            """
        )
        account_columns = {row["name"] for row in db.execute("PRAGMA table_info(staff_accounts)").fetchall()}
        if "password_algorithm" not in account_columns:
            # Existing local workspaces use the previous PBKDF2 profile. Keep
            # those logins valid once, then rehash on successful authentication.
            db.execute("ALTER TABLE staff_accounts ADD COLUMN password_algorithm TEXT NOT NULL DEFAULT 'pbkdf2-sha256-310000'")

        count = db.execute("SELECT COUNT(*) FROM staff_accounts").fetchone()[0]
        bootstrap_credentials = []
        if count == 0:
            for person in DEMO_STAFF:
                password = secrets.token_urlsafe(18)
                salt = secrets.token_bytes(16)
                db.execute(
                    """INSERT INTO staff_accounts
                       (staff_id, username, name, initials, title, role, code, password_salt, password_hash, password_algorithm)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (person["id"], person["username"], person["name"], person["initials"],
                     person["title"], person["role"], person["code"], salt,
                     password_digest(password, salt), PASSWORD_HASH_CURRENT),
                )
                bootstrap_credentials.append((person["username"], password))
        initial_state = json.loads(SEED_PATH.read_text(encoding="utf-8"))
        initialize_workspace(db, initial_state, int(time.time()))
    if bootstrap_credentials:
        print("[ACCI] One-time local demo passwords for this new database:", file=sys.stderr)
        for username, password in bootstrap_credentials:
            print(f"  {username}: {password}", file=sys.stderr)
        print("[ACCI] Save these locally. They are not recoverable from source control.", file=sys.stderr)


def public_staff(row):
    return {"id": row["staff_id"], "username": row["username"], "initials": row["initials"], "name": row["name"],
            "title": row["title"], "role": row["role"], "code": row["code"], "active": bool(row["active"])}


def visible_state(role, staff_id, state):
    visible = dict(state)
    readable = READABLE_BY_ROLE.get(role, set())
    for collection in COLLECTIONS:
        if collection == "audit":
            visible[collection] = [event for event in state.get(collection, []) if event.get("actorId") == staff_id]
        elif collection not in readable:
            visible[collection] = []
    return visible


def _index_records(records, label):
    indexed = {}
    for record in records:
        if not isinstance(record, dict) or not isinstance(record.get("id"), str) or not record["id"]:
            raise ValueError(f"Bản ghi {label} thiếu mã hợp lệ.")
        if record["id"] in indexed:
            raise ValueError(f"Mã {label} bị trùng.")
        indexed[record["id"]] = record
    return indexed


def _timestamp(value):
    if not isinstance(value, str):
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError, OverflowError):
        return None


def _find_entry(state, entry_id):
    for batch in state.get("batches", []):
        for entry in batch.get("entries", []):
            if entry.get("id") == entry_id:
                return batch, entry
    return None, None


def validate_results_certificates_and_delivery(previous, candidate, role, changed):
    """Enforce result eligibility and certificate/delivery ownership at the API boundary."""
    if "results" in changed:
        if role != "NHAP_LIEU":
            return "Chỉ vai trò nhập liệu được ghi nhận kết quả thi."
        try:
            old_results = _index_records(previous.get("results", []), "kết quả")
            new_results = _index_records(candidate.get("results", []), "kết quả")
        except ValueError as error:
            return str(error)
        if old_results.keys() - new_results.keys():
            return "Không thể xóa kết quả đã ghi nhận."
        old_by_entry = {item.get("entryId"): item for item in old_results.values()}
        tickets = {item.get("id"): item for item in previous.get("tickets", []) if isinstance(item, dict)}
        exams = {item.get("id"): item for item in previous.get("exams", []) if isinstance(item, dict)}
        now = time.time()
        for result_id, result in new_results.items():
            old = old_results.get(result_id)
            if old:
                if result == old:
                    continue
                allowed_completion = dict(old)
                allowed_completion["documentsComplete"] = True
                if old.get("documentsComplete") or result != allowed_completion:
                    return "Kết quả đã ghi nhận không thể sửa, ngoại trừ xác nhận hồ sơ đã được đối chiếu."
                continue
            ticket = tickets.get(result.get("ticketId"))
            exam = exams.get(result.get("examId"))
            entry_id = result.get("entryId")
            _, entry = _find_entry(previous, entry_id)
            ends_at = _timestamp(exam.get("endsAt")) if exam else None
            entered_at = _timestamp(result.get("enteredAt"))
            score = result.get("score")
            pass_mark = exam.get("passMark") if exam else None
            if not ticket or ticket.get("status") != "HIEU_LUC" or ticket.get("entryId") != entry_id:
                return "Kết quả phải gắn với phiếu dự thi còn hiệu lực của đúng thí sinh."
            if not exam or exam.get("id") != ticket.get("examId") or result.get("examId") != ticket.get("examId"):
                return "Kết quả phải gắn với kỳ thi trên phiếu dự thi."
            if (not entry or ends_at is None or ends_at > now or entered_at is None
                    or entered_at < ends_at or entered_at > now + 120):
                return "Chỉ được nhập kết quả sau khi kỳ thi kết thúc."
            if entry_id in old_by_entry:
                return "Lượt thi này đã có kết quả."
            if isinstance(score, bool) or not isinstance(score, (int, float)) or not math.isfinite(score) or not 0 <= score <= 100:
                return "Điểm kết quả phải nằm trong khoảng 0–100."
            if isinstance(pass_mark, bool) or not isinstance(pass_mark, (int, float)) or result.get("passMark") != pass_mark:
                return "Ngưỡng đạt phải khớp với cấu hình của kỳ thi."
            if result.get("passed") is not (score >= pass_mark):
                return "Trạng thái đạt/trượt không khớp với điểm và ngưỡng đạt."
            if not isinstance(result.get("source"), str) or not result["source"].strip() or len(result["source"]) > 200:
                return "Cần mã nguồn kết quả hợp lệ, tối đa 200 ký tự."
            if not isinstance(result.get("documentsComplete"), bool):
                return "Trạng thái hồ sơ chứng chỉ không hợp lệ."

    if "certificates" in changed:
        try:
            old_certificates = _index_records(previous.get("certificates", []), "chứng chỉ")
            new_certificates = _index_records(candidate.get("certificates", []), "chứng chỉ")
        except ValueError as error:
            return str(error)
        if old_certificates.keys() - new_certificates.keys():
            return "Không thể xóa chứng chỉ đã phát hành."
        if role == "NHAP_LIEU":
            if any(new_certificates[key] != value for key, value in old_certificates.items()):
                return "Chứng chỉ đã phát hành chỉ được cập nhật qua quy trình giao nhận."
            result_index = {item.get("id"): item for item in candidate.get("results", []) if isinstance(item, dict)}
            old_entries = {item.get("entryId") for item in old_certificates.values()}
            numbers = {item.get("number") for item in old_certificates.values()}
            for certificate_id, certificate in new_certificates.items():
                if certificate_id in old_certificates:
                    continue
                result = result_index.get(certificate.get("resultId"))
                if (not result or not result.get("passed") or not result.get("documentsComplete")
                        or result.get("entryId") != certificate.get("entryId")
                        or certificate.get("documentsComplete") is not True
                        or certificate.get("status") != "CHO_GIAO"):
                    return "Chỉ ghi nhận chứng chỉ do đơn vị chấm gửi cho kết quả đạt, đủ hồ sơ và đúng lượt thi."
                if certificate.get("entryId") in old_entries or certificate.get("number") in numbers:
                    return "Mỗi lượt thi chỉ được cấp một chứng chỉ với mã duy nhất."
                issued_at = _timestamp(certificate.get("issuedAt"))
                if (not isinstance(certificate.get("number"), str) or not certificate["number"].strip()
                        or len(certificate["number"]) > 120
                        or issued_at is None or issued_at > time.time() + 120):
                    return "Chứng chỉ cần mã nhận từ đơn vị chấm và ngày cấp hợp lệ."
                old_entries.add(certificate.get("entryId"))
                numbers.add(certificate.get("number"))
        elif role == "TIEP_NHAN":
            if old_certificates.keys() != new_certificates.keys():
                return "Tiếp nhận chỉ được cập nhật trạng thái giao nhận của chứng chỉ hiện có."
            deliveries = {
                item.get("id"): item for item in candidate.get("deliveries", []) if isinstance(item, dict)
            }
            latest_delivery = {}
            for delivery in deliveries.values():
                certificate_id = delivery.get("certificateId")
                current = latest_delivery.get(certificate_id)
                if current is None or (_timestamp(delivery.get("createdAt")) or 0) > (_timestamp(current.get("createdAt")) or 0):
                    latest_delivery[certificate_id] = delivery
            for certificate_id, old in old_certificates.items():
                updated = new_certificates[certificate_id]
                expected = dict(old)
                expected["status"] = updated.get("status")
                if updated != expected:
                    return "Thông tin cấp chứng chỉ là bất biến; chỉ cập nhật trạng thái giao nhận."
                if updated != old:
                    latest = latest_delivery.get(certificate_id)
                    if ("deliveries" not in changed or not latest
                            or latest.get("status") != updated.get("status")):
                        return "Trạng thái chứng chỉ chỉ được đổi cùng với bản ghi giao nhận tương ứng."
        else:
            return "Vai trò hiện tại không được thay đổi chứng chỉ."

    if "deliveries" in changed:
        if role != "TIEP_NHAN":
            return "Chỉ vai trò tiếp nhận được ghi nhận giao nhận chứng chỉ."
        try:
            old_deliveries = _index_records(previous.get("deliveries", []), "giao nhận")
            new_deliveries = _index_records(candidate.get("deliveries", []), "giao nhận")
        except ValueError as error:
            return str(error)
        if old_deliveries.keys() - new_deliveries.keys():
            return "Không thể xóa lịch sử giao nhận."
        certs = {item.get("id"): item for item in candidate.get("certificates", []) if isinstance(item, dict)}
        for delivery_id, delivery in new_deliveries.items():
            old = old_deliveries.get(delivery_id)
            if old:
                if delivery == old:
                    continue
                allowed = dict(old)
                event_field = "deliveredAt" if delivery.get("status") == "DA_GIAO" else "returnedAt"
                allowed["status"] = delivery.get("status")
                if event_field in delivery:
                    allowed[event_field] = delivery[event_field]
                if delivery != allowed or old.get("status") not in ("CHO_GIAO", "DANG_GIAO") or delivery.get("status") not in ("DA_GIAO", "HOAN_TRA"):
                    return "Lịch sử giao nhận chỉ cho phép chuyển từ đang chờ sang đã giao hoặc hoàn trả."
                event_time = _timestamp(delivery.get("deliveredAt" if delivery.get("status") == "DA_GIAO" else "returnedAt"))
                if event_time is None or event_time > time.time() + 120:
                    return "Cần ghi thời điểm giao hoặc hoàn trả hợp lệ."
                continue
            certificate = certs.get(delivery.get("certificateId"))
            batch, _ = _find_entry(previous, certificate.get("entryId") if certificate else None)
            customer = batch.get("customer", {}) if batch else {}
            individual = customer.get("type") == "Cá nhân"
            method = delivery.get("method")
            if not certificate or not certificate.get("documentsComplete") or not batch:
                return "Giao nhận phải tham chiếu chứng chỉ đã sẵn sàng."
            if method != ("NHAN_TAI_QUAY" if individual else "BUU_CHINH"):
                return "Phương thức giao nhận không khớp loại khách hàng."
            if individual:
                if delivery.get("status") != "DA_GIAO" or delivery.get("addressSnapshot") != "Nhận tại quầy":
                    return "Nhận tại quầy phải được ghi nhận là đã giao."
            elif (delivery.get("status") != "DANG_GIAO"
                  or delivery.get("addressSnapshot") != customer.get("addressSnapshot")
                  or not isinstance(delivery.get("carrier"), str) or not delivery["carrier"].strip()
                  or len(delivery["carrier"]) > 100
                  or not isinstance(delivery.get("tracking"), str) or not delivery["tracking"].strip()
                  or len(delivery["tracking"]) > 120):
                return "Gửi đơn vị cần địa chỉ đã lưu, hãng vận chuyển và mã theo dõi."
            prior = [item for item in old_deliveries.values() if item.get("certificateId") == certificate.get("id")]
            if any(item.get("status") not in ("HOAN_TRA", "THAT_LAC") for item in prior):
                return "Chứng chỉ đã có lần giao nhận chưa kết thúc."
            created_at = _timestamp(delivery.get("createdAt"))
            if (not isinstance(delivery.get("recipient"), str) or not delivery["recipient"].strip()
                    or created_at is None or created_at > time.time() + 120):
                return "Bản ghi giao nhận thiếu người nhận hoặc thời điểm tạo."
            if delivery.get("status") == "DA_GIAO":
                delivered_at = _timestamp(delivery.get("deliveredAt"))
                if delivered_at is None or delivered_at > time.time() + 120:
                    return "Bàn giao tại quầy cần thời điểm hợp lệ."

        latest_by_certificate = {}
        for delivery in new_deliveries.values():
            cert_id = delivery.get("certificateId")
            current = latest_by_certificate.get(cert_id)
            if current is None or (_timestamp(delivery.get("createdAt")) or 0) > (_timestamp(current.get("createdAt")) or 0):
                latest_by_certificate[cert_id] = delivery
        for certificate in certs.values():
            latest = latest_by_certificate.get(certificate.get("id"))
            if latest and certificate.get("status") != latest.get("status"):
                return "Trạng thái chứng chỉ phải khớp với lần giao nhận mới nhất."
    return None


class Handler(SimpleHTTPRequestHandler):
    server_version = "ACCIWorkspace"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_ROOT), **kwargs)

    def is_allowed_host_header(self):
        raw_host = self.headers.get("Host", "")
        try:
            parsed = urlsplit(f"//{raw_host}")
            hostname = parsed.hostname
            port = parsed.port
        except ValueError:
            return False
        return (
            hostname in LOCAL_HOSTNAMES
            and port in LOCAL_WEB_PORTS
            and not parsed.username
            and not parsed.password
            and not parsed.path
            and not parsed.query
            and not parsed.fragment
        )

    def parse_request(self):
        if not super().parse_request():
            return False
        if not self.is_allowed_host_header():
            self.send_error(421, "Host header is not allowed")
            return False
        return True

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("X-Permitted-Cross-Domain-Policies", "none")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Content-Security-Policy", "default-src 'self'; object-src 'none'; frame-src 'none'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; style-src-attr 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format_string, *args):
        message = (format_string % args).encode("unicode_escape").decode("ascii")
        print("[ACCI] " + message)

    def list_directory(self, path):
        self.send_error(404, "Directory listing is disabled")
        return None

    def do_GET(self):
        route = urlsplit(self.path).path
        if route == "/api/health":
            try:
                with database() as db:
                    row = db.execute("SELECT revision FROM workspace_metadata WHERE singleton_id = 1").fetchone()
                    if row is None:
                        return self.send_json(503, {"ok": False, "service": "ACCI workspace"})
            except sqlite3.Error:
                return self.send_json(503, {"ok": False, "service": "ACCI workspace"})
            return self.send_json(200, {"ok": True, "service": "ACCI workspace"})
        if route == "/api/auth/me":
            user = self.current_user()
            if not user:
                return self.send_json(401, {"message": "Vui lòng đăng nhập để tiếp tục."})
            return self.send_json(200, {"staff": public_staff(user)})
        if route == "/api/staff":
            return self.list_staff()
        if route == "/api/state":
            user = self.current_user()
            if not user:
                return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
            with database() as db:
                full_state, revision = load_workspace(db)
            return self.send_json(200, {"revision": revision, "state": visible_state(user["role"], user["staff_id"], full_state)})
        if route.startswith("/api/"):
            return self.send_json(404, {"message": "Không tìm thấy API."})
        return super().do_GET()

    def do_POST(self):
        route = urlsplit(self.path).path
        if not self.check_same_origin():
            return self.send_json(403, {"message": "Yêu cầu không cùng nguồn."})
        if route == "/api/auth/login":
            return self.login()
        if route == "/api/auth/logout":
            return self.logout()
        if route == "/api/staff":
            return self.create_staff()
        if route == "/api/registration-batches":
            return self.create_registration_batch()
        if route == "/api/payments":
            return self.create_batch_payment()
        return self.send_json(404, {"message": "Không tìm thấy API."})

    def do_PUT(self):
        if not self.check_same_origin():
            return self.send_json(403, {"message": "Yêu cầu không cùng nguồn."})
        if urlsplit(self.path).path != "/api/state":
            return self.send_json(404, {"message": "Không tìm thấy API."})
        return self.update_state()

    def do_PATCH(self):
        if not self.check_same_origin():
            return self.send_json(403, {"message": "Yêu cầu không cùng nguồn."})
        match = re.fullmatch(r"/api/staff/(ACCI-NV-[0-9]{3,})", urlsplit(self.path).path)
        if not match:
            return self.send_json(404, {"message": "Không tìm thấy API."})
        return self.update_staff(match.group(1))

    def check_same_origin(self):
        if self.headers.get("X-Requested-With") != "ACCI-workspace":
            return False
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        return bool(origin and self.is_allowed_host_header() and origin == f"http://{host}")

    def read_json(self):
        content_type = self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            raise ValueError("Content-Type must be application/json.")
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_BODY_BYTES:
            raise ValueError("Kích thước yêu cầu không hợp lệ.")
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def send_json(self, status, payload, headers=()):
        data = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        for key, value in headers:
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(data)

    def cookie_token(self):
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
            return cookie[SESSION_COOKIE].value if SESSION_COOKIE in cookie else ""
        except Exception:
            return ""

    def current_user(self):
        token = self.cookie_token()
        if not token:
            return None
        digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
        now = int(time.time())
        with database() as db:
            db.execute("DELETE FROM auth_sessions WHERE expires_at <= ?", (now,))
            return db.execute(
                """SELECT staff_accounts.* FROM auth_sessions
                   JOIN staff_accounts USING(staff_id)
                   WHERE auth_sessions.token_hash = ? AND auth_sessions.expires_at > ? AND staff_accounts.active = 1""",
                (digest, now),
            ).fetchone()

    def login(self):
        try:
            request = self.read_json()
            if (not isinstance(request, dict)
                    or not isinstance(request.get("username"), str)
                    or not isinstance(request.get("password"), str)):
                raise ValueError("Expected a JSON object.")
            username = request["username"].strip().casefold()
            password = request["password"]
            if len(username) > 32 or len(password) > 128:
                raise ValueError("Thông tin đăng nhập không hợp lệ.")
        except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"message": "Thông tin đăng nhập không hợp lệ."})
        try:
            with database() as db:
                row = db.execute("SELECT * FROM staff_accounts WHERE username = ? COLLATE NOCASE", (username,)).fetchone()
                if row is None:
                    password_digest(password, bytes(16))
                    return self.send_json(401, {"message": "Tên đăng nhập hoặc mật khẩu chưa đúng."})

                now = int(time.time())
                if row["locked_until"] and row["locked_until"] > now:
                    password_digest(password, bytes(16))
                    return self.send_json(401, {"message": "Tên đăng nhập hoặc mật khẩu chưa đúng."})

                valid_password, needs_rehash = verify_password(password, row)
                db.execute("BEGIN IMMEDIATE")
                current = db.execute("SELECT * FROM staff_accounts WHERE staff_id = ?", (row["staff_id"],)).fetchone()
                now = int(time.time())
                if current is None or (current["locked_until"] and current["locked_until"] > now):
                    db.rollback()
                    return self.send_json(401, {"message": "Tên đăng nhập hoặc mật khẩu chưa đúng."})

                credentials_changed = (
                    current["password_salt"] != row["password_salt"]
                    or current["password_hash"] != row["password_hash"]
                    or current["password_algorithm"] != row["password_algorithm"]
                )
                if credentials_changed:
                    valid_password, needs_rehash = verify_password(password, current)

                if not current["active"] or not valid_password:
                    prior_failures = (
                        0 if current["locked_until"] and current["locked_until"] <= now
                        else current["failed_attempts"]
                    )
                    failures = prior_failures + 1
                    locked_until = now + 300 if failures >= 5 else None
                    db.execute(
                        "UPDATE staff_accounts SET failed_attempts = ?, locked_until = ? WHERE staff_id = ?",
                        (failures, locked_until, current["staff_id"]),
                    )
                    db.commit()
                    return self.send_json(401, {"message": "Tên đăng nhập hoặc mật khẩu chưa đúng."})

                if needs_rehash:
                    upgraded_salt = secrets.token_bytes(16)
                    db.execute(
                        """UPDATE staff_accounts SET password_salt = ?, password_hash = ?, password_algorithm = ?,
                           failed_attempts = 0, locked_until = NULL WHERE staff_id = ?""",
                        (upgraded_salt, password_digest(password, upgraded_salt), PASSWORD_HASH_CURRENT, current["staff_id"]),
                    )
                else:
                    db.execute(
                        "UPDATE staff_accounts SET failed_attempts = 0, locked_until = NULL WHERE staff_id = ?",
                        (current["staff_id"],),
                    )

                token = secrets.token_urlsafe(32)
                digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
                expires = now + SESSION_SECONDS
                db.execute(
                    "INSERT INTO auth_sessions(token_hash, staff_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                    (digest, current["staff_id"], now, expires),
                )
                stale_sessions = db.execute(
                    "SELECT token_hash FROM auth_sessions WHERE staff_id = ? ORDER BY rowid DESC LIMIT -1 OFFSET ?",
                    (current["staff_id"], MAX_SESSIONS_PER_STAFF),
                ).fetchall()
                if stale_sessions:
                    db.executemany(
                        "DELETE FROM auth_sessions WHERE token_hash = ?",
                        [(item["token_hash"],) for item in stale_sessions],
                    )
                db.commit()
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể xác thực tài khoản lúc này."})
        cookie = f"{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={SESSION_SECONDS}"
        return self.send_json(200, {"staff": public_staff(current)}, [("Set-Cookie", cookie)])

    def logout(self):
        token = self.cookie_token()
        if token:
            digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
            with database() as db:
                db.execute("DELETE FROM auth_sessions WHERE token_hash = ?", (digest,))
        cookie = f"{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"
        return self.send_json(200, {"ok": True}, [("Set-Cookie", cookie)])

    def list_staff(self):
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        if user["role"] != "QUAN_TRI":
            return self.send_json(403, {"message": "Chỉ quản trị được xem danh mục tài khoản."})
        with database() as db:
            rows = db.execute("SELECT * FROM staff_accounts ORDER BY staff_id").fetchall()
        return self.send_json(200, {"staff": [public_staff(row) for row in rows]})

    def create_staff(self):
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        if user["role"] != "QUAN_TRI":
            return self.send_json(403, {"message": "Chỉ quản trị được tạo tài khoản nhân viên."})
        try:
            request = self.read_json()
            if not isinstance(request, dict):
                raise ValueError("Expected a JSON object.")
            if any(not isinstance(request.get(field), str) for field in ("username", "name", "title")):
                raise ValueError("Tên đăng nhập, họ tên và chức danh phải là chuỗi văn bản.")
            username = request["username"].strip()
            name = request["name"].strip()
            title = request["title"].strip()
            password = request.get("password", "")
            role = request.get("role")
            if not re.fullmatch(r"[A-Za-z0-9._-]{3,32}", username):
                raise ValueError("Tên đăng nhập cần 3–32 ký tự chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.")
            if not name or len(name) > 100 or not title or len(title) > 80:
                raise ValueError("Họ tên hoặc chức danh không hợp lệ.")
            if not isinstance(password, str) or len(password) < 12 or len(password) > 128:
                raise ValueError("Mật khẩu khởi tạo cần từ 12 đến 128 ký tự.")
            if role not in ROLES:
                raise ValueError("Vai trò không hợp lệ.")
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError) as error:
            return self.send_json(400, {"message": str(error) or "Thông tin tài khoản không hợp lệ."})

        initials = "".join(part[0] for part in name.split()[-2:]).upper()[:2] or "NV"
        role_code = ROLE_CODES.get(role, "NV")
        salt = secrets.token_bytes(16)
        now = int(time.time())
        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                existing_ids = [row[0] for row in db.execute("SELECT staff_id FROM staff_accounts").fetchall()]
                sequence = max((int(match.group(1)) for staff_id in existing_ids
                                if (match := re.fullmatch(r"ACCI-NV-([0-9]+)", staff_id))), default=0) + 1
                staff_id = f"ACCI-NV-{sequence:03d}"
                db.execute(
                    """INSERT INTO staff_accounts
                       (staff_id, username, name, initials, title, role, code, password_salt, password_hash, password_algorithm)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (staff_id, username, name, initials, title, role, role_code, salt, password_digest(password, salt), PASSWORD_HASH_CURRENT),
                )
                db.execute(
                    "INSERT INTO staff_account_events(event_id, actor_staff_id, target_staff_id, action, occurred_at) VALUES (?, ?, ?, ?, ?)",
                    (secrets.token_urlsafe(18), user["staff_id"], staff_id, "ACCOUNT_CREATED", now),
                )
                row = db.execute("SELECT * FROM staff_accounts WHERE staff_id = ?", (staff_id,)).fetchone()
                db.commit()
        except sqlite3.IntegrityError:
            return self.send_json(409, {"message": "Tên đăng nhập đã được sử dụng."})
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể tạo tài khoản nhân viên."})
        return self.send_json(201, {"staff": public_staff(row)})

    def update_staff(self, staff_id):
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        if user["role"] != "QUAN_TRI":
            return self.send_json(403, {"message": "Chỉ quản trị được cập nhật tài khoản nhân viên."})
        try:
            request = self.read_json()
            if not isinstance(request, dict) or request.get("role") not in ROLES or not isinstance(request.get("active"), bool):
                raise ValueError("Cần chọn vai trò và trạng thái tài khoản hợp lệ.")
            password = request.get("password", "")
            if not isinstance(password, str) or (password and (len(password) < 12 or len(password) > 128)):
                raise ValueError("Mật khẩu mới cần từ 12 đến 128 ký tự.")
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError) as error:
            return self.send_json(400, {"message": str(error) or "Thông tin tài khoản không hợp lệ."})

        role = request["role"]
        active = request["active"]
        password = request.get("password", "")
        now = int(time.time())
        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                target = db.execute("SELECT * FROM staff_accounts WHERE staff_id = ?", (staff_id,)).fetchone()
                if not target:
                    db.rollback()
                    return self.send_json(404, {"message": "Không tìm thấy tài khoản."})
                if staff_id == user["staff_id"] and (role != target["role"] or not active or password):
                    db.rollback()
                    return self.send_json(409, {"message": "Không thể tự đổi vai trò, mật khẩu hoặc vô hiệu hóa tài khoản đang đăng nhập."})
                if target["active"] and target["role"] == "QUAN_TRI" and (not active or role != "QUAN_TRI"):
                    other_admins = db.execute(
                        "SELECT COUNT(*) FROM staff_accounts WHERE active = 1 AND role = 'QUAN_TRI' AND staff_id <> ?",
                        (staff_id,),
                    ).fetchone()[0]
                    if other_admins < 1:
                        db.rollback()
                        return self.send_json(409, {"message": "Cần giữ ít nhất một tài khoản quản trị đang hoạt động."})
                access_changed = role != target["role"] or active != bool(target["active"])
                password_changed = bool(password)
                changed = access_changed or password_changed
                if password_changed:
                    salt = secrets.token_bytes(16)
                    db.execute(
                        """UPDATE staff_accounts SET role = ?, code = ?, active = ?, password_salt = ?, password_hash = ?,
                           password_algorithm = ?, failed_attempts = 0, locked_until = NULL WHERE staff_id = ?""",
                        (role, ROLE_CODES.get(role, "NV"), int(active), salt, password_digest(password, salt), PASSWORD_HASH_CURRENT, staff_id),
                    )
                else:
                    db.execute(
                        "UPDATE staff_accounts SET role = ?, code = ?, active = ?, failed_attempts = 0, locked_until = NULL WHERE staff_id = ?",
                        (role, ROLE_CODES.get(role, "NV"), int(active), staff_id),
                    )
                if changed:
                    db.execute("DELETE FROM auth_sessions WHERE staff_id = ?", (staff_id,))
                    if access_changed:
                        action = "ACCOUNT_ACTIVATED" if active and not target["active"] else "ACCOUNT_DEACTIVATED" if not active else "ACCOUNT_ROLE_CHANGED"
                        db.execute(
                            "INSERT INTO staff_account_events(event_id, actor_staff_id, target_staff_id, action, occurred_at) VALUES (?, ?, ?, ?, ?)",
                            (secrets.token_urlsafe(18), user["staff_id"], staff_id, action, now),
                        )
                    if password_changed:
                        db.execute(
                            "INSERT INTO staff_account_events(event_id, actor_staff_id, target_staff_id, action, occurred_at) VALUES (?, ?, ?, ?, ?)",
                            (secrets.token_urlsafe(18), user["staff_id"], staff_id, "ACCOUNT_PASSWORD_RESET", now),
                        )
                row = db.execute("SELECT * FROM staff_accounts WHERE staff_id = ?", (staff_id,)).fetchone()
                db.commit()
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể cập nhật tài khoản nhân viên."})
        return self.send_json(200, {"staff": public_staff(row), "sessionsRevoked": changed})

    def update_state(self):
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        try:
            request = self.read_json()
            if not isinstance(request, dict):
                raise ValueError("Expected a JSON object.")
            candidate = request.get("state")
            expected_revision = int(request.get("revision", -1))
            if not isinstance(candidate, dict) or candidate.get("schemaVersion") != 2:
                raise ValueError("Cấu trúc dữ liệu không hợp lệ.")
            if any(not isinstance(candidate.get(key), list) for key in COLLECTIONS):
                raise ValueError("Thiếu danh sách dữ liệu bắt buộc.")
            if not isinstance(candidate.get("policy"), dict) or not isinstance(candidate.get("counters"), dict):
                raise ValueError("Thiếu chính sách hoặc bộ đếm dữ liệu.")
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"message": "Dữ liệu gửi lên không hợp lệ."})

        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                previous, current_revision = load_workspace(db)
                if current_revision != expected_revision:
                    db.rollback()
                    return self.send_json(409, {"message": "Dữ liệu đã thay đổi ở phiên khác."})
                allowed = MUTABLE_BY_ROLE.get(user["role"], set())
                readable = READABLE_BY_ROLE.get(user["role"], set())
                hidden_data = {key for key in COLLECTIONS if key not in readable and key != "audit" and candidate[key]}
                if hidden_data:
                    db.rollback()
                    return self.send_json(403, {"message": f"Vai trò hiện tại không được xem dữ liệu: {', '.join(sorted(hidden_data))}."})
                changed = {key for key in readable if key != "audit" and candidate[key] != previous[key]}
                if candidate.get("policy") != previous.get("policy"):
                    changed.add("policy")
                previous_counters = previous.get("counters", {})
                candidate_counters = candidate.get("counters", {})
                changed_counters = {
                    key for key in set(previous_counters) | set(candidate_counters)
                    if candidate_counters.get(key) != previous_counters.get(key)
                }
                denied = changed - allowed
                denied_counters = changed_counters - COUNTERS_BY_ROLE.get(user["role"], set())
                if denied_counters:
                    denied.add("counters: " + ", ".join(sorted(denied_counters)))
                if denied:
                    db.rollback()
                    return self.send_json(403, {"message": f"Vai trò hiện tại không được sửa dữ liệu: {', '.join(sorted(denied))}."})

                # The browser submits a role-filtered snapshot. Build the effective
                # candidate from the authoritative database state so hidden/empty
                # collections cannot erase records or bypass cross-collection rules.
                domain_candidate = dict(previous)
                for key in changed:
                    if key in COLLECTIONS and key != "audit":
                        domain_candidate[key] = candidate[key]
                if "policy" in changed:
                    domain_candidate["policy"] = candidate["policy"]

                transition_error = validate_business_mutations(
                    previous, domain_candidate, user["role"], user["staff_id"], user["name"], changed, time.time()
                )
                if transition_error:
                    db.rollback()
                    return self.send_json(422, {"message": transition_error})

                transition_error = validate_results_certificates_and_delivery(
                    previous, domain_candidate, user["role"], changed
                )
                if transition_error:
                    db.rollback()
                    return self.send_json(422, {"message": transition_error})

                for key in changed_counters:
                    before = previous_counters.get(key, 0)
                    after = candidate_counters.get(key, 0)
                    if not isinstance(before, int) or not isinstance(after, int) or after < before or after - before > 10000:
                        db.rollback()
                        return self.send_json(400, {"message": "Bộ đếm mã hồ sơ không hợp lệ."})

                # Audit history is server-owned: ignore edits/deletions to prior events and
                # stamp new events with the authenticated actor before persisting them.
                known_audit = {item.get("id") for item in previous.get("audit", [])}
                added_events = []
                for event in candidate["audit"]:
                    if not isinstance(event, dict) or not event.get("id") or event.get("id") in known_audit:
                        continue
                    clean_event = dict(event)
                    clean_event["actorId"] = user["staff_id"]
                    clean_event["actorName"] = user["name"]
                    added_events.append(clean_event)
                    known_audit.add(clean_event["id"])
                committed = dict(previous)
                for key in changed:
                    if key in allowed:
                        committed[key] = candidate[key]
                committed_counters = dict(previous_counters)
                for key in changed_counters:
                    committed_counters[key] = candidate_counters[key]
                committed["counters"] = committed_counters
                if "policy" in allowed:
                    committed["policy"] = candidate["policy"]
                committed["audit"] = (added_events + previous.get("audit", []))[:MAX_AUDIT_EVENTS]
                revision = current_revision + 1
                replace_workspace(db, committed, revision, int(time.time()))
                db.commit()
        except sqlite3.IntegrityError:
            return self.send_json(422, {"message": "Dữ liệu vi phạm khóa hoặc ràng buộc nghiệp vụ trong cơ sở dữ liệu."})
        except (ValueError, TypeError, KeyError, OverflowError):
            return self.send_json(422, {"message": "Dữ liệu nghiệp vụ không hợp lệ hoặc thiếu trường bắt buộc."})
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể ghi dữ liệu vào cơ sở dữ liệu."})
        return self.send_json(200, {"revision": revision})

    def create_registration_batch(self):
        """Create a registration aggregate from intent; all totals and IDs are server-owned."""
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        if user["role"] != "TIEP_NHAN":
            return self.send_json(403, {"message": "Chỉ chuyên viên tiếp nhận được tạo đợt đăng ký."})
        try:
            request = self.read_json()
            customer_input = request.get("customer") if isinstance(request, dict) else None
            raw_entries = request.get("entries") if isinstance(request, dict) else None
            request_id = request.get("requestId") if isinstance(request, dict) else None
            requested_rate = request.get("requestedDiscountRate", 0)
            reason = request.get("discountReason", "")
            if not isinstance(customer_input, dict) or not isinstance(raw_entries, list):
                raise ValueError("Cần thông tin khách hàng và danh sách lượt thi.")
            if not isinstance(request_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{16,80}", request_id):
                raise ValueError("Mã yêu cầu chưa hợp lệ.")
            if (isinstance(requested_rate, bool) or not isinstance(requested_rate, (int, float))
                    or not math.isfinite(requested_rate)):
                raise ValueError("Tỷ lệ giảm giá không hợp lệ.")
            if not isinstance(reason, str):
                raise ValueError("Lý do đề nghị giảm giá không hợp lệ.")
            if not 1 <= len(raw_entries) <= 250:
                raise ValueError("Mỗi đợt cần từ 1 đến 250 lượt thi.")
            customer_fields = ("type", "name", "email", "phone", "addressSnapshot")
            if any(not isinstance(customer_input.get(field, ""), str) for field in customer_fields):
                raise ValueError("Các trường khách hàng phải là văn bản.")
            customer = {
                field: customer_input.get(field, "").strip() for field in customer_fields
            }
            cleaned_entries = []
            for item in raw_entries:
                if not isinstance(item, dict):
                    raise ValueError("Mỗi lượt thi phải là một đối tượng dữ liệu.")
                if not isinstance(item.get("candidateName"), str) or not isinstance(item.get("examId"), str):
                    raise ValueError("Họ tên và mã kỳ thi phải là văn bản.")
                name = " ".join(unicodedata.normalize("NFC", item["candidateName"]).split())
                exam_id = item["examId"].strip()
                if not name or len(name) > 120 or not exam_id:
                    raise ValueError("Mỗi lượt cần họ tên và mã kỳ thi hợp lệ.")
                cleaned_entries.append({"candidateName": name, "examId": exam_id})
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError, AttributeError):
            return self.send_json(400, {"message": "Dữ liệu tạo đợt đăng ký không hợp lệ."})

        request_hash = hashlib.sha256(json.dumps(
            {"customer": customer, "entries": cleaned_entries,
             "requestedDiscountRate": requested_rate, "discountReason": reason.strip()},
            ensure_ascii=False, sort_keys=True, separators=(",", ":"),
        ).encode("utf-8")).hexdigest()
        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                previous, current_revision = load_workspace(db)
                if not previous:
                    db.rollback()
                    return self.send_json(503, {"message": "Kho dữ liệu chưa sẵn sàng."})
                prior_request = db.execute(
                    "SELECT staff_id, request_hash, batch_id FROM registration_command_requests WHERE request_id = ?",
                    (request_id,),
                ).fetchone()
                if prior_request:
                    if prior_request["staff_id"] != user["staff_id"] or prior_request["request_hash"] != request_hash:
                        db.rollback()
                        return self.send_json(409, {"message": "Mã yêu cầu đã được dùng cho thao tác khác."})
                    replay_batch = next((item for item in previous["batches"]
                                         if item["id"] == prior_request["batch_id"]), None)
                    replay_audit = next((item for item in previous["audit"]
                                         if item.get("entityId") == prior_request["batch_id"]
                                         and item.get("actorId") == user["staff_id"]), None)
                    db.rollback()
                    if not replay_batch:
                        return self.send_json(409, {"message": "Không thể khôi phục kết quả của yêu cầu đã ghi nhận."})
                    return self.send_json(200, {"revision": current_revision, "baseRevision": current_revision,
                                               "batch": replay_batch, "counters": previous["counters"],
                                               "audit": replay_audit, "replayed": True})
                now_epoch = time.time()
                now_dt = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))
                now_iso = now_dt.isoformat(timespec="seconds")
                policy = previous["policy"]
                if (customer["type"] not in {"Cá nhân", "Đơn vị"}
                        or len(customer["name"]) > 120 or len(customer["email"]) > 254
                        or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", customer["email"])
                        or len(customer["phone"]) > 30 or len(customer["addressSnapshot"]) > 500
                        or len(reason.strip()) > 500
                        or not 0 <= requested_rate <= policy.get("discountCap", 0)):
                    db.rollback()
                    return self.send_json(422, {"message": "Thông tin khách hàng hoặc đề nghị giảm giá không hợp lệ."})

                counters = dict(previous.get("counters", {}))
                year = now_dt.year
                existing_batch_ids = {item["id"] for item in previous.get("batches", [])}
                existing_entry_ids = {entry["id"] for batch in previous.get("batches", []) for entry in batch.get("entries", [])}
                batch_number = int(counters.get("batch", 0))
                while True:
                    batch_number += 1
                    batch_id = f"DOT-{year}-{batch_number:04d}"
                    if batch_id not in existing_batch_ids:
                        break
                entry_numbers = []
                entry_number = int(counters.get("entry", 0))
                for _ in cleaned_entries:
                    while True:
                        entry_number += 1
                        entry_id = f"CT-{year}-{entry_number:05d}"
                        if entry_id not in existing_entry_ids and entry_id not in entry_numbers:
                            break
                    entry_numbers.append(entry_id)
                counters["batch"] = batch_number
                counters["entry"] = entry_number

                exams = {exam["id"]: exam for exam in previous.get("exams", [])}
                entries = []
                gross_amount = 0
                for item, entry_id in zip(cleaned_entries, entry_numbers):
                    exam = exams.get(item["examId"])
                    if not exam:
                        db.rollback()
                        return self.send_json(422, {"message": "Một kỳ thi trong danh sách không còn tồn tại."})
                    fee = exam.get("fee")
                    if isinstance(fee, bool) or not isinstance(fee, int) or fee < 0:
                        db.rollback()
                        return self.send_json(422, {"message": "Lệ phí kỳ thi chưa được cấu hình hợp lệ."})
                    entries.append({"id": entry_id, "candidateName": item["candidateName"],
                                    "examId": exam["id"], "fee": fee, "status": "CHO_THANH_TOAN"})
                    gross_amount += fee

                rate = float(requested_rate)
                approval_required = rate > policy.get("discountDefault", 0)
                applied_rate = 0.0 if approval_required else rate
                discount_amount = math.floor(gross_amount * applied_rate + 0.5)
                deadline = (now_dt + timedelta(hours=int(policy["paymentWindowHours"]))).isoformat(timespec="seconds")
                batch = {
                    "id": batch_id,
                    "customer": customer,
                    "createdAt": now_iso,
                    "paymentDeadline": deadline,
                    "entries": entries,
                    "grossAmount": gross_amount,
                    "discountRate": applied_rate,
                    "discountAmount": discount_amount,
                    "amountDue": gross_amount - discount_amount,
                    "discountApproval": ({"requestedRate": rate, "requesterId": user["staff_id"],
                                          "requesterName": user["name"], "reason": reason.strip(),
                                          "status": "CHO_DUYET", "requestedAt": now_iso}
                                         if approval_required else None),
                    "status": "CHO_DUYET_GIAM_GIA" if approval_required else "CHO_THANH_TOAN",
                }
                candidate = dict(previous)
                candidate["batches"] = [batch, *previous.get("batches", [])]
                error = validate_business_mutations(
                    previous, candidate, user["role"], user["staff_id"], user["name"], {"batches"}, now_epoch
                )
                if error:
                    db.rollback()
                    return self.send_json(422, {"message": error})
                audit_action = "Gửi đề nghị giảm giá" if approval_required else "Tạo đợt đăng ký"
                audit_detail = (f"{round(rate * 100)}% · chờ kế toán quyết định" if approval_required
                                else f"{len(entries)} lượt · phải thu {batch['amountDue']} VND")
                audit_event = {"id": f"AUD-{secrets.token_hex(12)}", "at": now_iso,
                               "actorId": user["staff_id"], "actorName": user["name"],
                               "action": audit_action, "entity": "DotDangKy",
                               "entityId": batch_id, "detail": audit_detail}
                revision = current_revision + 1
                insert_registration_batch(db, batch, audit_event, counters, revision, int(now_epoch),
                                          request_id, user["staff_id"], request_hash)
                db.commit()
        except sqlite3.IntegrityError:
            return self.send_json(422, {"message": "Đợt hoặc lượt đăng ký bị trùng mã hoặc vi phạm ràng buộc dữ liệu."})
        except (ValueError, TypeError, KeyError, OverflowError):
            return self.send_json(422, {"message": "Không thể tạo đợt đăng ký do dữ liệu nghiệp vụ không hợp lệ."})
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể ghi đợt đăng ký vào cơ sở dữ liệu."})
        return self.send_json(201, {"revision": revision, "baseRevision": current_revision,
                                   "batch": batch, "counters": counters, "audit": audit_event,
                                   "replayed": False})

    def create_batch_payment(self):
        """Record a cash receipt or pending transfer against one registration batch."""
        user = self.current_user()
        if not user:
            return self.send_json(401, {"message": "Phiên đăng nhập đã hết hạn."})
        if user["role"] != "KE_TOAN":
            return self.send_json(403, {"message": "Chỉ kế toán được ghi nhận khoản thu."})
        try:
            request = self.read_json()
            if not isinstance(request, dict):
                raise ValueError("Expected a JSON object.")
            request_id = request.get("requestId")
            batch_id = request.get("batchId")
            amount = request.get("amount")
            method = request.get("method")
            reference = request.get("reference", "")
            note = request.get("note", "")
            if not isinstance(request_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{16,80}", request_id):
                raise ValueError("Mã yêu cầu chưa hợp lệ.")
            if not isinstance(batch_id, str) or not batch_id.strip():
                raise ValueError("Cần chọn đợt đăng ký.")
            if isinstance(amount, bool) or not isinstance(amount, int) or amount <= 0:
                raise ValueError("Số tiền phải là số nguyên dương theo VND.")
            if method not in {"TIEN_MAT", "CHUYEN_KHOAN"}:
                raise ValueError("Phương thức thanh toán không hợp lệ.")
            if not isinstance(reference, str) or not isinstance(note, str):
                raise ValueError("Tham chiếu và ghi chú phải là văn bản.")
            reference = reference.strip()
            note = note.strip()
            if len(reference) > 120 or len(note) > 500:
                raise ValueError("Mã tham chiếu hoặc ghi chú vượt giới hạn.")
            if method == "CHUYEN_KHOAN" and not reference:
                raise ValueError("Chuyển khoản cần mã tham chiếu.")
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"message": "Dữ liệu ghi nhận khoản thu không hợp lệ."})

        request_hash = hashlib.sha256(json.dumps(
            {"batchId": batch_id.strip(), "amount": amount, "method": method,
             "reference": reference, "note": note},
            ensure_ascii=False, sort_keys=True, separators=(",", ":"),
        ).encode("utf-8")).hexdigest()
        try:
            with database() as db:
                db.execute("BEGIN IMMEDIATE")
                previous, current_revision = load_workspace(db)
                if not previous:
                    db.rollback()
                    return self.send_json(503, {"message": "Kho dữ liệu chưa sẵn sàng."})
                prior_request = db.execute(
                    "SELECT staff_id, request_hash, payment_id FROM payment_command_requests WHERE request_id = ?",
                    (request_id,),
                ).fetchone()
                if prior_request:
                    if prior_request["staff_id"] != user["staff_id"] or prior_request["request_hash"] != request_hash:
                        db.rollback()
                        return self.send_json(409, {"message": "Mã yêu cầu đã được dùng cho thao tác khác."})
                    payment = next((item for item in previous["payments"]
                                    if item["id"] == prior_request["payment_id"]), None)
                    batch = None
                    if payment:
                        batch = next((item for item in previous["batches"] if item["id"] == payment.get("batchId")), None)
                    audit_event = next((item for item in previous["audit"]
                                        if item.get("entityId") == prior_request["payment_id"]
                                        and item.get("actorId") == user["staff_id"]), None)
                    db.rollback()
                    if not payment or not batch:
                        return self.send_json(409, {"message": "Không thể khôi phục kết quả của yêu cầu đã ghi nhận."})
                    return self.send_json(200, {"revision": current_revision, "baseRevision": current_revision,
                                               "payment": payment, "batch": batch, "counters": previous["counters"],
                                               "audit": audit_event, "replayed": True})

                now_epoch = time.time()
                now_dt = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))
                now_iso = now_dt.isoformat(timespec="seconds")
                batch = next((copy.deepcopy(item) for item in previous["batches"]
                              if item.get("id") == batch_id.strip()), None)
                if not batch:
                    db.rollback()
                    return self.send_json(404, {"message": "Không tìm thấy đợt đăng ký."})
                deadline = _timestamp(batch.get("paymentDeadline"))
                if (deadline is None or now_epoch > deadline
                        or batch.get("status") in {"DA_HUY", "DA_THANH_TOAN", "QUA_HAN_XU_LY", "CHO_DUYET_GIAM_GIA"}
                        or (batch.get("discountApproval") or {}).get("status") == "CHO_DUYET"):
                    db.rollback()
                    return self.send_json(422, {"message": "Đợt đã đóng, quá hạn hoặc đang chờ duyệt giảm giá."})
                if method == "CHUYEN_KHOAN" and any(
                    item.get("reference", "").strip().casefold() == reference.casefold()
                    for item in previous["payments"] if item.get("reference")
                ):
                    db.rollback()
                    return self.send_json(422, {"message": "Mã tham chiếu thanh toán đã được dùng."})

                batch_payments = [item for item in previous["payments"] if item.get("batchId") == batch["id"]]
                reserved = sum(item["amount"] for item in batch_payments
                               if item.get("status") in {"THANH_CONG", "CHO_DOI_SOAT"})
                due = batch.get("amountDue")
                if isinstance(due, bool) or not isinstance(due, int) or amount > due - reserved:
                    db.rollback()
                    return self.send_json(422, {"message": "Số tiền vượt số dư còn phải thu."})

                counters = dict(previous["counters"])
                existing_payment_ids = {item["id"] for item in previous["payments"]}
                payment_number = int(counters.get("payment", 0))
                while True:
                    payment_number += 1
                    payment_id = f"TT-{now_dt.year}-{payment_number:05d}"
                    if payment_id not in existing_payment_ids:
                        break
                counters["payment"] = payment_number
                status = "THANH_CONG" if method == "TIEN_MAT" else "CHO_DOI_SOAT"
                payment = {"id": payment_id, "batchId": batch["id"], "extensionId": None,
                           "amount": amount, "method": method, "reference": reference,
                           "status": status, "createdAt": now_iso,
                           "reconciledAt": now_iso if method == "TIEN_MAT" else None, "note": note}
                candidate_payments = [payment, *previous["payments"]]
                batch_payments = [payment, *batch_payments]
                batch["status"] = derive_batch_status(batch, batch_payments, now_epoch)
                if batch["status"] == "DA_THANH_TOAN":
                    for entry in batch["entries"]:
                        if entry.get("status") not in {"DA_HUY", "DA_THI"}:
                            entry["status"] = "DA_XAC_NHAN"
                candidate = dict(previous)
                candidate["payments"] = candidate_payments
                candidate["batches"] = [batch if item["id"] == batch["id"] else item
                                         for item in previous["batches"]]
                error = validate_business_mutations(
                    previous, candidate, user["role"], user["staff_id"], user["name"],
                    {"payments", "batches"}, now_epoch,
                )
                if error:
                    db.rollback()
                    return self.send_json(422, {"message": error})
                audit_event = {"id": f"AUD-{secrets.token_hex(12)}", "at": now_iso,
                               "actorId": user["staff_id"], "actorName": user["name"],
                               "action": "Ghi nhận giao dịch", "entity": "ThanhToan",
                               "entityId": payment["id"],
                               "detail": f"{batch['id']} · {amount} VND · {payment['status']}"}
                revision = current_revision + 1
                insert_batch_payment(db, payment, batch, audit_event, counters, revision, int(now_epoch),
                                     request_id, user["staff_id"], request_hash)
                db.commit()
        except sqlite3.IntegrityError:
            return self.send_json(422, {"message": "Giao dịch bị trùng mã hoặc vi phạm ràng buộc dữ liệu."})
        except (ValueError, TypeError, KeyError, OverflowError):
            return self.send_json(422, {"message": "Không thể ghi khoản thu do dữ liệu nghiệp vụ không hợp lệ."})
        except sqlite3.Error:
            return self.send_json(500, {"message": "Không thể ghi khoản thu vào cơ sở dữ liệu."})
        return self.send_json(201, {"revision": revision, "baseRevision": current_revision,
                                   "payment": payment, "batch": batch, "counters": counters,
                                   "audit": audit_event, "replayed": False})


def main():
    try:
        initialize_database()
    except RuntimeError as error:
        print(f"Startup blocked: {error}", file=sys.stderr)
        raise SystemExit(2)
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    print(f"ACCI workspace: http://{HOST}:{PORT}")
    print("SQLite persistence: backend/data/acci.sqlite3")
    print("Local-only demonstration mode. Fresh databases generate one-time passwords in this terminal; use fictional data only.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping ACCI workspace server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
