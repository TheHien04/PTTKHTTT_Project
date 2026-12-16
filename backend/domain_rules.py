"""Server-side business invariants for the local workspace API.

The web client still submits a workspace snapshot, but a snapshot cannot grant
extra business permissions. This module checks actor ownership, immutable
fields, state transitions and aggregate limits while the caller holds SQLite's
write transaction.
"""

from __future__ import annotations

import math
import re
import unicodedata
from datetime import datetime


ACTIVE_ENTRY_STATES = {"CHO_THANH_TOAN", "DA_XAC_NHAN", "CHO_HO_SO"}
PENDING_EXTENSION_STATES = {"CHO_KE_TOAN", "CHO_THANH_TOAN"}
ACTIVE_EXTENSION_STATES = {"CHO_KE_TOAN", "CHO_THANH_TOAN", "DA_DUYET"}
ENTRY_STATES = ACTIVE_ENTRY_STATES | {"DA_HUY", "DA_THI"}
EXAM_STATES = {"DU_KIEN", "DA_XAC_NHAN", "DA_HUY"}
BATCH_STATES = {"CHO_DUYET_GIAM_GIA", "CHO_THANH_TOAN", "CHO_DOI_SOAT", "THANH_TOAN_MOT_PHAN", "DA_THANH_TOAN", "QUA_HAN_XU_LY", "DA_HUY"}
PAYMENT_STATES = {"CHO_DOI_SOAT", "THANH_CONG", "THAT_BAI"}


def _index(records, label):
    output = {}
    for item in records:
        if not isinstance(item, dict) or not isinstance(item.get("id"), str) or not item["id"]:
            raise ValueError(f"Bản ghi {label} thiếu mã hợp lệ.")
        if item["id"] in output:
            raise ValueError(f"Mã {label} bị trùng.")
        output[item["id"]] = item
    return output


def _time(value):
    if not isinstance(value, str):
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError, OverflowError):
        return None


def _normalized(value):
    return " ".join(unicodedata.normalize("NFC", str(value or "")).split()).casefold()


def _without(record, fields):
    return {key: value for key, value in record.items() if key not in fields}


def _entries(state):
    result = {}
    by_batch = {}
    for batch in state.get("batches", []):
        if not isinstance(batch, dict) or not isinstance(batch.get("entries"), list):
            raise ValueError("Đợt đăng ký thiếu danh sách lượt thi.")
        rows = {}
        for entry in batch["entries"]:
            if not isinstance(entry, dict) or not isinstance(entry.get("id"), str) or not entry["id"]:
                raise ValueError("Lượt đăng ký thiếu mã hợp lệ.")
            if entry.get("status") not in ENTRY_STATES:
                raise ValueError("Trạng thái lượt đăng ký không hợp lệ.")
            if entry["id"] in result:
                raise ValueError("Mã lượt đăng ký bị trùng.")
            result[entry["id"]] = (batch, entry)
            rows[entry["id"]] = entry
        by_batch[batch["id"]] = rows
    return result, by_batch


def _payments_by_batch(state):
    output = {}
    for payment in state.get("payments", []):
        if payment.get("batchId"):
            output.setdefault(payment["batchId"], []).append(payment)
    return output


def _settled_and_reserved(payments):
    settled = sum(int(p.get("amount", 0)) for p in payments if p.get("status") == "THANH_CONG")
    reserved = sum(int(p.get("amount", 0)) for p in payments if p.get("status") in {"THANH_CONG", "CHO_DOI_SOAT"})
    return settled, reserved


def _batch_status(batch, payments, now):
    due = int(batch.get("amountDue", 0))
    settled, reserved = _settled_and_reserved(payments)
    deadline = _time(batch.get("paymentDeadline"))
    if deadline is None:
        return None
    approval = batch.get("discountApproval") or {}
    if approval.get("status") == "CHO_DUYET" and now <= deadline:
        return "CHO_DUYET_GIAM_GIA"
    if settled >= due:
        return "DA_THANH_TOAN"
    if now > deadline:
        return "QUA_HAN_XU_LY" if reserved > 0 else "DA_HUY"
    if settled > 0:
        return "THANH_TOAN_MOT_PHAN"
    if reserved > 0:
        return "CHO_DOI_SOAT"
    return "CHO_THANH_TOAN"


def derive_batch_status(batch, payments, now):
    """Expose the payment-derived batch state for command-style service handlers."""
    return _batch_status(batch, payments, now)


def _valid_exam(exam):
    start, end = _time(exam.get("startsAt")), _time(exam.get("endsAt"))
    capacity, room_capacity = exam.get("capacity"), exam.get("roomCapacity")
    fee, pass_mark = exam.get("fee"), exam.get("passMark")
    invigilators = exam.get("invigilators")
    return (
        start is not None and end is not None and end > start
        and isinstance(capacity, int) and not isinstance(capacity, bool) and capacity > 0
        and isinstance(room_capacity, int) and not isinstance(room_capacity, bool)
        and room_capacity > 0 and capacity <= room_capacity
        and isinstance(fee, int) and not isinstance(fee, bool) and fee >= 0
        and isinstance(pass_mark, (int, float)) and not isinstance(pass_mark, bool)
        and math.isfinite(pass_mark) and 0 <= pass_mark <= 100
        and isinstance(exam.get("name"), str) and bool(exam["name"].strip())
        and isinstance(exam.get("room"), str) and bool(exam["room"].strip())
        and isinstance(invigilators, list) and len(invigilators) > 0
        and all(isinstance(name, str) and name.strip() for name in invigilators)
    )


def _exam_conflict(exam, others):
    start, end = _time(exam.get("startsAt")), _time(exam.get("endsAt"))
    room = _normalized(exam.get("room"))
    people = {_normalized(name) for name in exam.get("invigilators", [])}
    for other in others:
        if other.get("id") == exam.get("id") or other.get("status") == "DA_HUY":
            continue
        other_start, other_end = _time(other.get("startsAt")), _time(other.get("endsAt"))
        if None in (start, end, other_start, other_end) or not (start < other_end and other_start < end):
            continue
        other_people = {_normalized(name) for name in other.get("invigilators", [])}
        if room == _normalized(other.get("room")) or people.intersection(other_people):
            return other
    return None


def _approval_error(old, new, batch, role, actor_id, actor_name, now, policy):
    old_approval = old.get("discountApproval")
    new_approval = new.get("discountApproval")
    if old_approval == new_approval:
        return None
    if not old_approval or not new_approval or old_approval.get("status") != "CHO_DUYET":
        return "Không thể thay đổi hoặc tạo lại quyết định giảm giá đã xử lý."
    unchanged_request = {k: v for k, v in old_approval.items() if k not in {"status", "approverId", "approverName", "decisionReason", "decidedAt", "expiredAt"}}
    candidate_request = {k: v for k, v in new_approval.items() if k not in {"status", "approverId", "approverName", "decisionReason", "decidedAt", "expiredAt"}}
    if unchanged_request != candidate_request:
        return "Thông tin gốc của đề nghị giảm giá là bất biến."
    deadline = _time(batch.get("paymentDeadline"))
    status = new_approval.get("status")
    if status == "HET_HAN":
        if deadline is None or now <= deadline or role == "QUAN_TRI":
            return "Chỉ được hết hạn đề nghị sau hạn thanh toán."
        if any(k in new_approval for k in ("approverId", "approverName", "decisionReason", "decidedAt")):
            return "Đề nghị hết hạn không được giả lập quyết định của kế toán."
        expiry_time = _time(new_approval.get("expiredAt"))
        if expiry_time is None or expiry_time > now or expiry_time <= deadline:
            return "Thời điểm hết hạn không hợp lệ."
        return None
    if role != "KE_TOAN" or status not in {"DA_DUYET", "TU_CHOI"}:
        return "Chỉ kế toán được quyết định đề nghị giảm giá."
    if deadline is None or now > deadline:
        return "Không được quyết định đề nghị giảm giá đã quá hạn."
    if new_approval.get("requesterId") == actor_id:
        return "Người đề nghị không được tự duyệt đề nghị giảm giá."
    if new_approval.get("approverId") != actor_id or new_approval.get("approverName") != actor_name:
        return "Người duyệt phải khớp tài khoản kế toán đang đăng nhập."
    reason = new_approval.get("decisionReason")
    decision_time = _time(new_approval.get("decidedAt"))
    if (not isinstance(reason, str) or not reason.strip() or decision_time is None
            or decision_time > now + 120):
        return "Quyết định giảm giá cần căn cứ và thời điểm hợp lệ."
    rate = old_approval.get("requestedRate")
    entries = batch.get("entries", [])
    unique_count = len({_normalized(e.get("candidateName")) for e in entries})
    if (status == "DA_DUYET" and (
        batch.get("customer", {}).get("type") != "Đơn vị"
        or unique_count <= policy.get("discountThreshold", 20)
        or not isinstance(rate, (int, float))
        or rate > policy.get("discountCap", 0.15)
        or rate <= policy.get("discountDefault", 0.10)
    )):
        return "Đề nghị không còn đáp ứng điều kiện đơn vị, số lượng hoặc mức giảm đã cấu hình."
    expected_rate = rate if status == "DA_DUYET" else 0
    expected_discount = math.floor(int(batch.get("grossAmount", 0)) * expected_rate + 0.5)
    if (new.get("discountRate") != expected_rate
            or new.get("discountAmount") != expected_discount
            or new.get("amountDue") != int(batch.get("grossAmount", 0)) - expected_discount):
        return "Tổng giảm giá và số phải thu không khớp với quyết định."
    return None


def _validate_new_batch(batch, state, exams, policy, now, actor_id, actor_name):
    customer = batch.get("customer")
    entries = batch.get("entries")
    created, deadline = _time(batch.get("createdAt")), _time(batch.get("paymentDeadline"))
    hours = policy.get("paymentWindowHours")
    if not isinstance(customer, dict) or customer.get("type") not in {"Cá nhân", "Đơn vị"}:
        return "Đợt đăng ký cần loại khách hàng hợp lệ."
    if (not isinstance(customer.get("name"), str) or not customer["name"].strip()
            or len(customer["name"]) > 120
            or not isinstance(customer.get("email"), str) or len(customer["email"]) > 254
            or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", customer["email"])
            or (customer.get("phone") is not None and (not isinstance(customer.get("phone"), str) or len(customer["phone"]) > 30))
            or (customer.get("type") == "Đơn vị" and not str(customer.get("addressSnapshot", "")).strip())
            or not isinstance(entries, list) or not 1 <= len(entries) <= 250):
        return "Đợt đăng ký cần thông tin khách và từ 1 đến 250 lượt thi."
    if created is None or deadline is None or not isinstance(hours, (int, float)) or hours <= 0:
        return "Đợt đăng ký thiếu thời điểm hoặc thời hạn thanh toán hợp lệ."
    if created > now + 120 or now - created > 300:
        return "Thời điểm tạo đợt phải gần với thời điểm lưu trên máy chủ."
    if abs((deadline - created) - hours * 3600) > 2:
        return "Hạn thanh toán không khớp chính sách đang cấu hình."
    gross, keys = 0, set()
    count_by_exam = {}
    for entry in entries:
        exam = exams.get(entry.get("examId"))
        key = (_normalized(entry.get("candidateName")), entry.get("examId"))
        if (not exam or exam.get("status") != "DA_XAC_NHAN" or _time(exam.get("startsAt")) is None
                or _time(exam.get("startsAt")) <= created):
            return "Chỉ đăng ký vào kỳ thi đã xác nhận và chưa bắt đầu."
        if not key[0] or key in keys:
            return "Tên thí sinh trống hoặc bị trùng trong cùng kỳ thi."
        if entry.get("status") != "CHO_THANH_TOAN" or entry.get("fee") != exam.get("fee"):
            return "Lượt mới phải chờ thanh toán và dùng đúng lệ phí của kỳ thi."
        keys.add(key)
        gross += int(entry["fee"])
        count_by_exam[exam["id"]] = count_by_exam.get(exam["id"], 0) + 1
    if batch.get("grossAmount") != gross:
        return "Tổng lệ phí gốc không khớp các lượt đăng ký."
    default = policy.get("discountDefault", 0.10)
    cap = policy.get("discountCap", 0.15)
    rate = batch.get("discountRate")
    unique_candidates = len({_normalized(e.get("candidateName")) for e in entries})
    eligible = customer.get("type") == "Đơn vị" and unique_candidates > policy.get("discountThreshold", 20)
    if not isinstance(rate, (int, float)) or isinstance(rate, bool) or not 0 <= rate <= cap:
        return "Tỷ lệ giảm giá nằm ngoài giới hạn cấu hình."
    approval = batch.get("discountApproval")
    if rate > default:
        if (not eligible or not isinstance(approval, dict) or approval.get("status") != "CHO_DUYET"
                or approval.get("requestedRate") != rate or approval.get("requesterId") != actor_id
                or approval.get("requesterName") != actor_name
                or not isinstance(approval.get("reason"), str) or not approval["reason"].strip()
                or _time(approval.get("requestedAt")) is None):
            return "Mức giảm trên mặc định phải là đề nghị chờ kế toán duyệt."
        applied_rate, status = 0, "CHO_DUYET_GIAM_GIA"
    else:
        if rate > 0 and not eligible:
            return "Chỉ đơn vị đạt ngưỡng mới được áp dụng giảm giá."
        if approval is not None:
            return "Mức giảm mặc định không cần đề nghị phê duyệt."
        applied_rate, status = rate, "CHO_THANH_TOAN"
    discount = math.floor(gross * applied_rate + 0.5)
    if (batch.get("discountAmount") != discount or batch.get("amountDue") != gross - discount
            or batch.get("status") != status):
        return "Số giảm, số phải thu hoặc trạng thái ban đầu của đợt không hợp lệ."
    for exam_id, added in count_by_exam.items():
        current = sum(1 for b in state.get("batches", []) for e in b.get("entries", [])
                      if e.get("examId") == exam_id and e.get("status") in ACTIVE_ENTRY_STATES)
        if current + added > int(exams[exam_id].get("capacity", 0)):
            return "Sức chứa kỳ thi đã hết; không thể tạo thêm lượt đăng ký."
    return None


def _validate_exam_changes(previous, candidate, role, changed, now):
    if "exams" not in changed:
        return None
    if role != "DIEU_PHOI":
        return "Chỉ điều phối được tạo hoặc thay đổi trạng thái kỳ thi."
    try:
        old = _index(previous.get("exams", []), "kỳ thi")
        new = _index(candidate.get("exams", []), "kỳ thi")
    except ValueError as error:
        return str(error)
    if old.keys() - new.keys():
        return "Không thể xóa kỳ thi đã ghi nhận."
    changed_ids = set()
    for exam_id, exam in new.items():
        prior = old.get(exam_id)
        if exam.get("status") not in EXAM_STATES:
            return "Trạng thái kỳ thi không hợp lệ."
        if prior is None:
            if not _valid_exam(exam) or _time(exam.get("startsAt")) <= now or exam.get("status") != "DU_KIEN":
                return "Lịch mới thiếu dữ liệu hợp lệ, đã bắt đầu hoặc không ở trạng thái dự kiến."
            changed_ids.add(exam_id)
        elif exam != prior:
            if _without(exam, {"status"}) != _without(prior, {"status"}):
                return "Thông tin kỳ thi đã tạo là bất biến; chỉ cho phép xác nhận hoặc hủy lịch dự kiến."
            if prior.get("status") != "DU_KIEN" or exam.get("status") not in {"DA_XAC_NHAN", "DA_HUY"}:
                return "Chỉ được xác nhận hoặc hủy lịch đang ở trạng thái dự kiến."
            if exam.get("status") == "DA_XAC_NHAN" and _time(exam.get("startsAt")) <= now:
                return "Không thể xác nhận kỳ thi đã bắt đầu."
            changed_ids.add(exam_id)
    for exam_id in changed_ids:
        exam = new[exam_id]
        if exam.get("status") != "DA_HUY":
            conflict = _exam_conflict(exam, new.values())
            if conflict:
                return f"Phòng hoặc giám thị bị trùng với lịch {conflict.get('id')}."
    return None


def _validate_payments(previous, candidate, role, changed, now, batches, extensions):
    if "payments" not in changed:
        return None
    if role != "KE_TOAN":
        return "Chỉ kế toán được ghi nhận hoặc đối soát thanh toán."
    try:
        old = _index(previous.get("payments", []), "giao dịch")
        new = _index(candidate.get("payments", []), "giao dịch")
        old_batches = _index(previous.get("batches", []), "đợt đăng ký")
    except ValueError as error:
        return str(error)
    if old.keys() - new.keys():
        return "Không thể xóa giao dịch khỏi sổ thanh toán."
    refs = set()
    for item in new.values():
        if item.get("status") not in PAYMENT_STATES:
            return "Trạng thái giao dịch không hợp lệ."
        reference = str(item.get("reference", "")).strip().casefold()
        if reference and reference in refs:
            return "Mã tham chiếu thanh toán đã được dùng."
        if reference:
            refs.add(reference)
    for payment_id, item in new.items():
        prior = old.get(payment_id)
        if prior is None:
            batch_id, extension_id = item.get("batchId"), item.get("extensionId")
            if bool(batch_id) == bool(extension_id):
                return "Giao dịch phải gắn với đúng một đợt đăng ký hoặc một yêu cầu gia hạn."
            amount = item.get("amount")
            created = _time(item.get("createdAt"))
            if (not isinstance(amount, int) or isinstance(amount, bool) or amount <= 0
                    or created is None or created > now + 120 or now - created > 300):
                return "Giao dịch cần số tiền nguyên dương và thời điểm hợp lệ."
            note = item.get("note", "")
            if not isinstance(note, str) or len(note) > 500 or len(reference) > 120:
                return "Ghi chú hoặc mã tham chiếu giao dịch vượt giới hạn."
            if item.get("method") not in {"TIEN_MAT", "CHUYEN_KHOAN"}:
                return "Phương thức thanh toán không hợp lệ."
            if item.get("method") == "CHUYEN_KHOAN" and not reference:
                return "Chuyển khoản cần mã tham chiếu."
            expected = "THANH_CONG" if item.get("method") == "TIEN_MAT" else "CHO_DOI_SOAT"
            if item.get("status") != expected:
                return "Trạng thái ban đầu không khớp phương thức thanh toán."
            if expected == "THANH_CONG":
                reconciled = _time(item.get("reconciledAt"))
                if reconciled is None or reconciled > now + 120:
                    return "Khoản tiền mặt cần thời điểm ghi nhận thu hợp lệ."
            elif item.get("reconciledAt") is not None:
                return "Chuyển khoản đang chờ không được có thời điểm đối soát."
            if batch_id:
                batch = batches.get(batch_id)
                old_batch = old_batches.get(batch_id)
                deadline = _time(batch.get("paymentDeadline")) if batch else None
                approval = batch.get("discountApproval") or {} if batch else {}
                if (not batch or not old_batch or old_batch.get("status") in {"DA_HUY", "DA_THANH_TOAN"}
                        or batch.get("status") in {"DA_HUY", "QUA_HAN_XU_LY", "CHO_DUYET_GIAM_GIA"}
                        or approval.get("status") == "CHO_DUYET"
                        or deadline is None or created > deadline):
                    return "Không thể ghi giao dịch cho đợt đã đóng hoặc quá hạn."
            else:
                extension = extensions.get(extension_id)
                if (not extension or extension.get("status") != "DA_DUYET"
                        or item.get("status") != "THANH_CONG"
                        or amount != extension.get("fee") or item.get("method") != "TIEN_MAT"):
                    return "Phí gia hạn phải được thu đủ bằng giao dịch thành công gắn đúng yêu cầu."
        elif item != prior:
            mutable = {"status", "reconciledAt", "note"}
            if _without(item, mutable) != _without(prior, mutable):
                return "Thông tin gốc của giao dịch là bất biến."
            if (role != "KE_TOAN" or prior.get("status") != "CHO_DOI_SOAT"
                    or item.get("status") not in {"THANH_CONG", "THAT_BAI"}
                    or _time(item.get("reconciledAt")) is None
                    or _time(item.get("reconciledAt")) > now + 120
                    or not isinstance(item.get("note", ""), str) or len(item.get("note", "")) > 500):
                return "Chỉ được đối soát khoản chuyển khoản đang chờ đúng một lần."
    payment_groups = _payments_by_batch(candidate)
    for batch_id, batch in batches.items():
        reserved = _settled_and_reserved(payment_groups.get(batch_id, []))[1]
        if reserved > int(batch.get("amountDue", 0)):
            return "Tổng giao dịch thành công và đang chờ vượt số phải thu."
    return None


def _validate_extensions(previous, candidate, role, changed, now, entries, exams, tickets, policy, actor_name):
    if "extensions" not in changed:
        return None
    try:
        old = _index(previous.get("extensions", []), "gia hạn")
        new = _index(candidate.get("extensions", []), "gia hạn")
        old_tickets = _index(previous.get("tickets", []), "phiếu dự thi")
    except ValueError as error:
        return str(error)
    if old.keys() - new.keys():
        return "Không thể xóa lịch sử yêu cầu gia hạn."
    newly_reserved_tickets = set()
    for extension_id, item in new.items():
        prior = old.get(extension_id)
        if prior is None:
            if role != "TIEP_NHAN":
                return "Chỉ tiếp nhận được tạo yêu cầu gia hạn."
            rel = entries.get(item.get("entryId"))
            ticket = tickets.get(item.get("ticketId"))
            source, target = exams.get(item.get("oldExamId")), exams.get(item.get("newExamId"))
            request_time = _time(item.get("requestedAt"))
            if not rel or not ticket or not source or not target or request_time is None:
                return "Yêu cầu gia hạn thiếu lượt thi, phiếu hoặc kỳ thi hợp lệ."
            if (ticket.get("status") != "HIEU_LUC" or ticket.get("entryId") != item.get("entryId")
                    or ticket.get("examId") != source.get("id") or source.get("id") != rel[1].get("examId")):
                return "Yêu cầu phải dùng phiếu hiệu lực đúng với kỳ thi hiện tại."
            if rel[0].get("status") != "DA_THANH_TOAN" or rel[1].get("status") != "DA_XAC_NHAN":
                return "Chỉ được gia hạn lượt thi đã thanh toán và xác nhận."
            if request_time > now + 120 or now - request_time > 300:
                return "Thời điểm yêu cầu gia hạn phải gần với thời điểm tiếp nhận trên máy chủ."
            cutoff = _time(source.get("startsAt"))
            if cutoff is None or cutoff - request_time < policy.get("extensionNoticeHours", 24) * 3600:
                return "Yêu cầu phải được gửi trước kỳ thi đủ thời hạn đã cấu hình."
            target_start = _time(target.get("startsAt"))
            if target.get("status") != "DA_XAC_NHAN" or target_start is None or target_start <= request_time:
                return "Kỳ thi gia hạn phải đã xác nhận và chưa bắt đầu."
            if target.get("certificateType") != source.get("certificateType"):
                return "Kỳ thi gia hạn phải cùng loại chứng chỉ."
            if (not isinstance(item.get("reason"), str) or not item["reason"].strip()
                    or item.get("status") != "CHO_KE_TOAN"
                    or item.get("intakeReviewedBy") != actor_name
                    or _time(item.get("intakeReviewedAt")) is None
                    or _time(item.get("intakeReviewedAt")) > now + 120):
                return "Yêu cầu gia hạn cần lý do và trạng thái chờ kế toán."
            if not isinstance(item.get("special"), bool):
                return "Phân loại gia hạn đặc biệt không hợp lệ."
            special = item["special"]
            evidence_note = item.get("evidenceNote", "")
            evidence_file = item.get("evidenceFileName", "")
            if not isinstance(evidence_note, str) or not isinstance(evidence_file, str):
                return "Thông tin minh chứng gia hạn không hợp lệ."
            if special and not (evidence_note.strip() or evidence_file.strip()):
                return "Trường hợp đặc biệt cần ghi chú hoặc tệp minh chứng."
            expected_fee = 0 if special else policy.get("extensionFeeDemo")
            if item.get("fee") != expected_fee:
                return "Phí gia hạn không khớp cấu hình hiện tại."
            count = sum(1 for old_item in old.values()
                        if old_item.get("entryId") == item.get("entryId") and old_item.get("status") == "DA_DUYET")
            if count >= policy.get("extensionLimit", 2):
                return "Đã đạt giới hạn số lần gia hạn được duyệt."
            active_for_ticket = any(old_item.get("ticketId") == ticket["id"]
                                    and old_item.get("status") in ACTIVE_EXTENSION_STATES for old_item in old.values())
            if active_for_ticket or ticket["id"] in newly_reserved_tickets:
                return "Phiếu đã có yêu cầu gia hạn đang xử lý hoặc đã ghi nhận."
            newly_reserved_tickets.add(ticket["id"])
        elif item != prior:
            mutable = {"status", "paymentId", "accountingStaff", "accountingRecordedAt", "reviewer", "reviewedAt", "replacementTicketId"}
            if _without(item, mutable) != _without(prior, mutable):
                return "Thông tin yêu cầu gia hạn sau khi tiếp nhận là bất biến."
            if (role != "KE_TOAN" or prior.get("status") not in {"CHO_KE_TOAN", "CHO_THANH_TOAN"}
                    or item.get("status") != "DA_DUYET" or item.get("accountingStaff") != actor_name
                    or _time(item.get("accountingRecordedAt")) is None
                    or _time(item.get("accountingRecordedAt")) > now + 120):
                return "Chỉ kế toán được ghi nhận yêu cầu gia hạn đang chờ."
            if item.get("fee", 0) > 0:
                payment = next((p for p in candidate.get("payments", []) if p.get("id") == item.get("paymentId")), None)
                if (not payment or payment.get("extensionId") != extension_id
                        or payment.get("status") != "THANH_CONG" or payment.get("amount") != item.get("fee")):
                    return "Cần thu đủ phí gia hạn trước khi hoàn tất yêu cầu."
            elif item.get("paymentId"):
                return "Gia hạn miễn phí không được gắn khoản thu."
            old_ticket_before = old_tickets.get(item.get("ticketId"))
            old_ticket_after = tickets.get(item.get("ticketId"))
            if (not old_ticket_before or old_ticket_before.get("status") != "HIEU_LUC"
                    or not old_ticket_after or old_ticket_after.get("status") != "THAY_THE"):
                return "Hoàn tất gia hạn phải vô hiệu hóa phiếu cũ trong cùng giao dịch."
            rel = entries.get(item.get("entryId"))
            if (not rel or rel[1].get("examId") != item.get("newExamId")
                    or rel[1].get("status") != "DA_XAC_NHAN"):
                return "Hoàn tất gia hạn phải chuyển lượt thi sang kỳ mới và xác nhận lại."
            if item.get("replacementTicketId"):
                replacement = tickets.get(item["replacementTicketId"])
                old_ticket = old_ticket_after
                target = exams.get(item.get("newExamId"))
                target_start = _time(target.get("startsAt")) if target else None
                issued = _time(replacement.get("issuedAt")) if replacement else None
                cutoff = target_start - 14 * 24 * 3600 if target_start is not None else None
                if (not replacement or not old_ticket or not target
                        or old_ticket.get("status") != "THAY_THE"
                        or replacement.get("entryId") != item.get("entryId")
                        or replacement.get("examId") != item.get("newExamId")
                        or replacement.get("previousTicketId") != item.get("ticketId")
                        or replacement.get("status") != "HIEU_LUC"
                        or target.get("status") != "DA_XAC_NHAN"
                        or cutoff is None or issued is None or issued < cutoff or issued >= target_start or issued > now):
                    return "Phiếu thay thế phải liên kết đúng lượt thi, phiếu cũ, kỳ thi và thời điểm phát hành."
    return None


def _validate_tickets(previous, candidate, role, changed, now, batches, entries, exams, payments, extensions):
    if "tickets" not in changed:
        return None
    try:
        old = _index(previous.get("tickets", []), "phiếu dự thi")
        new = _index(candidate.get("tickets", []), "phiếu dự thi")
    except ValueError as error:
        return str(error)
    if old.keys() - new.keys():
        return "Không thể xóa phiếu dự thi đã phát hành."
    paid_at = {}
    for batch_id, items in _payments_by_batch(candidate).items():
        due = int(batches.get(batch_id, {}).get("amountDue", 0))
        ordered = sorted((p for p in items if p.get("status") == "THANH_CONG"),
                         key=lambda p: _time(p.get("reconciledAt") or p.get("createdAt")) or 0)
        total = 0
        for payment in ordered:
            total += int(payment.get("amount", 0))
            if total >= due:
                paid_at[batch_id] = _time(payment.get("reconciledAt") or payment.get("createdAt"))
                break
    for ticket_id, item in new.items():
        prior = old.get(ticket_id)
        if prior is not None:
            if item == prior:
                continue
            if role == "DIEU_PHOI" and _without(item, {"notificationStatus", "lastNotificationAt"}) == _without(prior, {"notificationStatus", "lastNotificationAt"}):
                notified_at = _time(item.get("lastNotificationAt"))
                if (item.get("status") != "HIEU_LUC" or item.get("notificationStatus") != "DA_GUI"
                        or notified_at is None or notified_at > now + 120):
                    return "Chỉ ghi nhận gửi lại thông báo cho phiếu còn hiệu lực."
                continue
            if role == "KE_TOAN" and _without(item, {"status"}) == _without(prior, {"status"}):
                linked = any(ext.get("status") == "DA_DUYET" and ext.get("ticketId") == ticket_id
                             for ext in extensions.values())
                if prior.get("status") == "HIEU_LUC" and item.get("status") == "THAY_THE" and linked:
                    continue
            return "Thông tin phiếu đã phát hành là bất biến, trừ gửi lại hoặc thay thế qua đúng quy trình."
        entry_rel = entries.get(item.get("entryId"))
        exam = exams.get(item.get("examId"))
        issued = _time(item.get("issuedAt"))
        if not entry_rel or not exam or issued is None or item.get("status") != "HIEU_LUC":
            return "Phiếu mới thiếu lượt thi, kỳ thi hoặc thời điểm hợp lệ."
        batch, entry = entry_rel
        start = _time(exam.get("startsAt"))
        cutoff = start - 14 * 24 * 3600 if start is not None else None
        extension = next((e for e in extensions.values()
                          if e.get("status") == "DA_DUYET" and e.get("replacementTicketId") == ticket_id), None)
        if extension:
            if (role != "KE_TOAN" or item.get("entryId") != extension.get("entryId")
                    or item.get("examId") != extension.get("newExamId")
                    or item.get("previousTicketId") != extension.get("ticketId")
                    or not isinstance(item.get("exceptionReason"), str) or not item["exceptionReason"].strip()
                    or exam.get("status") != "DA_XAC_NHAN" or start is None or cutoff is None
                    or issued < cutoff or issued >= start or issued > now):
                return "Phiếu thay thế phải khớp đúng yêu cầu gia hạn đã ghi nhận."
            continue
        if role != "DIEU_PHOI":
            return "Chỉ điều phối được phát hành phiếu dự thi thông thường."
        if (exam.get("status") != "DA_XAC_NHAN" or item.get("examId") != entry.get("examId")
                or batch.get("status") != "DA_THANH_TOAN" or entry.get("status") != "DA_XAC_NHAN"
                or item.get("previousTicketId") is not None):
            return "Phiếu thường chỉ được phát hành cho lượt đã thanh toán, xác nhận và đúng kỳ thi."
        if cutoff is None or issued < cutoff or issued >= start or issued > now:
            return "Phiếu chỉ được phát hành trong cửa sổ từ T−14 đến trước giờ thi."
        payment_time = paid_at.get(batch.get("id"))
        if payment_time is not None and payment_time > cutoff and not (item.get("exceptionReason") or "").strip():
            return "Thanh toán sau mốc T−14 cần lý do ngoại lệ."
    return None


def _validate_batches(previous, candidate, role, changed, now, exams, payments, extensions, results, policy, actor_id, actor_name):
    if "batches" not in changed and "payments" not in changed and "extensions" not in changed and "results" not in changed:
        return None
    try:
        old, new = _index(previous.get("batches", []), "đợt đăng ký"), _index(candidate.get("batches", []), "đợt đăng ký")
    except ValueError as error:
        return str(error)
    if old.keys() - new.keys():
        return "Không thể xóa đợt đăng ký đã lưu."
    old_entries, _ = _entries(previous)
    current_entries, _ = _entries(candidate)
    payments_by_batch = _payments_by_batch(candidate)
    result_entries = {item.get("entryId") for item in candidate.get("results", [])}
    extension_map = {item.get("id"): item for item in candidate.get("extensions", [])}
    completed_ext_for_entry = {item.get("entryId"): item for item in extension_map.values() if item.get("status") == "DA_DUYET"}
    for batch_id, batch in new.items():
        prior = old.get(batch_id)
        if prior is None:
            if role != "TIEP_NHAN":
                return "Chỉ tiếp nhận được tạo đợt đăng ký mới."
            error = _validate_new_batch(batch, previous, exams, policy, now, actor_id, actor_name)
            if error:
                return error
            continue
        if batch.get("status") not in BATCH_STATES:
            return "Trạng thái đợt đăng ký không hợp lệ."
        approval_error = _approval_error(prior, batch, batch, role, actor_id, actor_name, now, policy)
        if approval_error:
            return approval_error
        variable_top = {"status", "discountApproval"}
        if role == "KE_TOAN":
            variable_top |= {"discountRate", "discountAmount", "amountDue"}
        if _without(batch, variable_top | {"entries"}) != _without(prior, variable_top | {"entries"}):
            return "Thông tin khách hàng, hạn, tổng phí gốc và dữ liệu gốc của đợt là bất biến."
        if role != "KE_TOAN" and any(batch.get(k) != prior.get(k) for k in ("discountRate", "discountAmount", "amountDue")):
            return "Chỉ kế toán được thay đổi tổng giảm giá sau khi quyết định đề nghị."
        prior_entries = {item.get("id"): item for item in prior.get("entries", [])}
        next_entries = {item.get("id"): item for item in batch.get("entries", [])}
        if prior_entries.keys() != next_entries.keys():
            return "Không thể thêm hoặc xóa lượt thi sau khi tạo đợt đăng ký."
        for entry_id, entry in next_entries.items():
            old_entry = prior_entries[entry_id]
            mutable_entry = {"status"}
            if role == "KE_TOAN":
                mutable_entry.add("examId")
            if _without(entry, mutable_entry) != _without(old_entry, mutable_entry):
                return "Họ tên, lệ phí và định danh lượt thi không thể sửa sau khi tạo."
            if entry.get("examId") != old_entry.get("examId"):
                extension = completed_ext_for_entry.get(entry_id)
                if (role != "KE_TOAN" or not extension or extension.get("oldExamId") != old_entry.get("examId")
                        or extension.get("newExamId") != entry.get("examId")):
                    return "Chỉ hoàn tất gia hạn mới được chuyển lượt thi sang kỳ thi khác."
            if entry.get("status") != old_entry.get("status"):
                next_status = entry.get("status")
                if next_status == "DA_THI":
                    if role != "NHAP_LIEU" or entry_id not in result_entries:
                        return "Chỉ nhập liệu được chuyển lượt sang đã thi khi có kết quả hợp lệ."
                elif next_status == "DA_HUY":
                    deadline = _time(batch.get("paymentDeadline"))
                    settled, reserved = _settled_and_reserved(payments_by_batch.get(batch_id, []))
                    if (deadline is None or now <= deadline or settled > 0 or reserved > 0
                            or batch.get("status") != "DA_HUY"):
                        return "Chỉ tự hủy lượt chưa thanh toán sau khi đợt quá hạn."
                elif next_status == "DA_XAC_NHAN":
                    settled, _ = _settled_and_reserved(payments_by_batch.get(batch_id, []))
                    ext = completed_ext_for_entry.get(entry_id)
                    if (settled < int(batch.get("amountDue", 0))
                            and not (ext and ext.get("newExamId") == entry.get("examId"))):
                        return "Chỉ xác nhận lượt khi đã thu đủ hoặc hoàn tất gia hạn hợp lệ."
                else:
                    return "Chuyển trạng thái lượt thi không được phép."
        status_should_change = batch_id in new and (
            batch != prior or any(p.get("batchId") == batch_id for p in candidate.get("payments", []) if p.get("id") not in {x.get("id") for x in previous.get("payments", [])})
        )
        if status_should_change:
            expected = _batch_status(batch, payments_by_batch.get(batch_id, []), now)
            approval = batch.get("discountApproval") or {}
            deadline = _time(batch.get("paymentDeadline"))
            if approval.get("status") == "CHO_DUYET" and deadline is not None and now > deadline:
                return "Đề nghị giảm giá quá hạn phải được đánh dấu hết hạn trong cùng lần cập nhật."
            if batch.get("status") != expected:
                return "Trạng thái đợt không khớp sổ giao dịch và thời hạn thanh toán."
    return None


def validate_business_mutations(previous, candidate, role, actor_id, actor_name, changed, now):
    """Return an error message if a workspace mutation violates business rules."""
    try:
        exams = _index(candidate.get("exams", []), "kỳ thi")
        batches = _index(candidate.get("batches", []), "đợt đăng ký")
        tickets = _index(candidate.get("tickets", []), "phiếu dự thi")
        extensions = _index(candidate.get("extensions", []), "gia hạn")
        _index(candidate.get("payments", []), "giao dịch")
        _index(candidate.get("results", []), "kết quả")
        entries, _ = _entries(candidate)
    except (ValueError, TypeError, KeyError) as error:
        return str(error)
    policy = candidate.get("policy", {})
    if not isinstance(policy, dict):
        return "Chính sách nghiệp vụ không hợp lệ."
    integer_policy = ("paymentWindowHours", "discountThreshold", "extensionLimit", "extensionNoticeHours", "extensionFeeDemo")
    for key in integer_policy:
        value = policy.get(key)
        if not isinstance(value, int) or isinstance(value, bool) or value < 0:
            return f"Tham số chính sách {key} phải là số nguyên không âm."
    if policy.get("paymentWindowHours", 0) <= 0 or policy.get("extensionLimit", 0) <= 0 or policy.get("extensionNoticeHours", 0) <= 0:
        return "Thời hạn thanh toán, giới hạn gia hạn và thời hạn báo trước phải lớn hơn 0."
    for key in ("discountDefault", "discountCap"):
        value = policy.get(key)
        if (isinstance(value, bool) or not isinstance(value, (int, float))
                or not math.isfinite(value) or not 0 <= value <= 1):
            return f"Tham số chính sách {key} phải nằm trong khoảng 0–1."
    if policy["discountDefault"] > policy["discountCap"]:
        return "Mức giảm mặc định không được vượt trần chính sách."
    if any(batch.get("status") not in BATCH_STATES for batch in candidate.get("batches", [])):
        return "Trạng thái đợt đăng ký không hợp lệ."
    error = _validate_exam_changes(previous, candidate, role, changed, now)
    if error:
        return error
    error = _validate_extensions(previous, candidate, role, changed, now, entries, exams, tickets, policy, actor_name)
    if error:
        return error
    error = _validate_payments(previous, candidate, role, changed, now, batches, extensions)
    if error:
        return error
    error = _validate_tickets(previous, candidate, role, changed, now, batches, entries, exams,
                              _index(candidate.get("payments", []), "giao dịch"), extensions)
    if error:
        return error
    result_index = {item.get("entryId"): item for item in candidate.get("results", [])}
    for entry_id, (batch, entry) in entries.items():
        if entry.get("status") == "DA_THI":
            result = result_index.get(entry_id)
            if not result:
                return "Lượt đã thi phải có kết quả tương ứng."
    error = _validate_batches(previous, candidate, role, changed, now, exams,
                              _index(candidate.get("payments", []), "giao dịch"), extensions,
                              result_index, policy, actor_id, actor_name)
    if error:
        return error
    # Protect capacity in the same BEGIN IMMEDIATE transaction as the write.
    occupancy = {}
    for batch in candidate.get("batches", []):
        for entry in batch.get("entries", []):
            if entry.get("status") in ACTIVE_ENTRY_STATES:
                occupancy[entry.get("examId")] = occupancy.get(entry.get("examId"), 0) + 1
    for extension in candidate.get("extensions", []):
        if extension.get("status") in PENDING_EXTENSION_STATES:
            occupancy[extension.get("newExamId")] = occupancy.get(extension.get("newExamId"), 0) + 1
    for exam_id, count in occupancy.items():
        exam = exams.get(exam_id)
        if exam and count > int(exam.get("capacity", 0)):
            return f"Sức chứa của kỳ thi {exam_id} bị vượt quá."
    return None
