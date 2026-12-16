function isLateTicketException(batch, examId = "") {
  const fullyPaidAt = batchFullyPaidAt(batch);
  return Boolean(fullyPaidAt && batch.entries.some((entry) => {
    if (examId && entry.examId !== examId) return false;
    const exam = getExam(entry.examId);
    return exam && fullyPaidAt > new Date(new Date(exam.startsAt).getTime() - 14 * DAY_MS);
  }));
}
function schedule() {
  const now = Date.now();
  const exams = state.exams.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const cards = exams.map((exam) => {
    const entries = state.batches.flatMap((batch) => batch.entries.map((entry) => ({ batch, entry }))).filter(({ entry }) => entry.examId === exam.id && entry.status !== "DA_HUY");
    const issued = state.tickets.filter((ticket) => ticket.examId === exam.id && ticket.status === "HIEU_LUC");
    const cutoff = new Date(new Date(exam.startsAt).getTime() - 14 * DAY_MS);
    const paidEligible = entries.filter(({ batch, entry }) => batch.status === "DA_THANH_TOAN" && entry.status !== "DA_HUY");
    const canIssue = exam.status === "DA_XAC_NHAN" && now >= cutoff.getTime() && now < new Date(exam.startsAt).getTime() && paidEligible.length > 0;
    const needsReason = paidEligible.some(({ batch, entry }) => entry.examId === exam.id && isLateTicketException(batch, exam.id) && !activeTicketForEntry(entry.id));
    const confirmed = exam.status === "DA_XAC_NHAN";
    const proposed = exam.status === "DU_KIEN";
    const cancelled = exam.status === "DA_HUY";
    const statusLabel = confirmed ? "Đã xác nhận" : proposed ? "Dự kiến" : "Đã hủy";
    return `<article class="room-card"><div class="card-title"><h3>${esc(exam.name)}</h3>${badge(statusLabel, confirmed ? "paid" : cancelled ? "cancelled" : "pending")}</div>
      <p><strong>${dateTimeText(exam.startsAt)}–${new Intl.DateTimeFormat(appLocale(), { timeStyle: "short" }).format(new Date(exam.endsAt))}</strong><br/>${esc(exam.room)} · Giám thị: ${exam.invigilators.map(esc).join(", ")}<br/>Mã lịch: ${esc(exam.id)}</p>
      <div class="room-count">Đã giữ ${activeEntriesForExam(exam.id)} / ${exam.capacity} chỗ · ${issued.length} phiếu hiệu lực</div>
      <div class="progress-track" aria-label="Tỷ lệ chỗ đã giữ"><span style="width:${Math.min(100, activeEntriesForExam(exam.id) / exam.capacity * 100)}%"></span></div>
      <p>Hạn phát hành theo mốc T−14: ${dateTimeText(cutoff.toISOString())}. ${now < cutoff.getTime() ? "Chưa đến thời điểm phát hành." : now >= new Date(exam.startsAt).getTime() ? "Kỳ thi đã diễn ra." : "Đang trong cửa sổ phát hành."}</p>
      ${proposed && new Date(exam.startsAt) > new Date() ? `<div class="form-actions"><button class="button secondary" type="button" data-confirm-exam="${esc(exam.id)}">Xác nhận lịch</button><button class="button ghost danger" type="button" data-cancel-exam="${esc(exam.id)}">Hủy lịch dự kiến</button></div>` : ""}
      ${canIssue ? `<div class="form-grid" style="margin-top:12px"><div class="field full"><label for="issue-reason-${esc(exam.id)}">${needsReason ? "Lý do phát hành muộn (bắt buộc)" : "Ghi chú phát hành (nếu có)"}</label><input id="issue-reason-${esc(exam.id)}" data-issue-reason="${esc(exam.id)}" placeholder="Nhập lý do nếu hồ sơ thanh toán sau T−14" /></div></div><button class="button" type="button" data-issue-tickets="${esc(exam.id)}">Phát hành phiếu đủ điều kiện</button>` : ""}
    </article>`;
  }).join("");
  const ticketRows = state.tickets.slice().sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)).map((ticket) => {
    const rel = getEntry(ticket.entryId); const exam = getExam(ticket.examId);
    return `<tr><td><span class="primary-text">${esc(ticket.id)}</span><span class="secondary-text">${esc(rel?.entry.candidateName || "")}</span></td><td>${esc(exam?.name || "—")}<span class="secondary-text">${exam ? dateTimeText(exam.startsAt) : ""}</span></td><td>${esc(rel?.batch.id || "—")}</td><td>${simpleBadge(ticket.status)}</td><td>${simpleBadge(ticket.notificationStatus)}</td><td>${esc(ticket.exceptionReason || "—")}</td><td><div class="table-actions"><button class="button ghost" type="button" data-view-ticket="${esc(ticket.id)}">Xem phiếu</button>${ticket.status === "HIEU_LUC" ? `<button class="button ghost" type="button" data-resend-ticket="${esc(ticket.id)}">Ghi nhận gửi lại thông báo</button>` : "—"}</div></td></tr>`;
  }).join("");
  return `${pageHeader("Lịch thi & phiếu dự thi", "Theo dõi phòng, thời gian, giám thị, sức chứa; phát hành phiếu từ T−14 cho hồ sơ đã thanh toán.")}
    <div class="notice info overview-lower"><span aria-hidden="true">i</span><div>Phát hành phiếu theo mốc T−14; ghi nhận riêng trạng thái thông báo. Nếu thanh toán sau mốc T−14, cần lưu lý do ngoại lệ.</div></div>
    <section class="card overview-lower"><form id="exam-form">
      ${cardTitle("Lập kỳ thi và phân công", "BR-03 · lịch mới ở trạng thái dự kiến đến khi được xác nhận")}
      <div class="form-grid">
        <div class="field"><label for="exam-name">Tên kỳ thi <span class="required">*</span></label><input id="exam-name" name="name" required maxlength="100" placeholder="Ví dụ: Anh ngữ B1" /></div>
        <div class="field"><label for="exam-type">Loại chứng chỉ <span class="required">*</span></label><select id="exam-type" name="certificateType" required><option value="B1">Anh ngữ B1</option><option value="A2">Anh ngữ A2</option><option value="IT">Tin học cơ bản</option></select></div>
        <div class="field"><label for="exam-start">Bắt đầu <span class="required">*</span></label><input id="exam-start" name="startsAt" type="datetime-local" required /></div>
        <div class="field"><label for="exam-end">Kết thúc <span class="required">*</span></label><input id="exam-end" name="endsAt" type="datetime-local" required /></div>
        <div class="field"><label for="exam-room">Phòng thi <span class="required">*</span></label><input id="exam-room" name="room" required maxlength="80" /></div>
        <div class="field"><label for="exam-room-capacity">Sức chứa phòng <span class="required">*</span></label><input id="exam-room-capacity" name="roomCapacity" type="number" min="1" step="1" required /></div>
        <div class="field"><label for="exam-capacity">Số chỗ xếp <span class="required">*</span></label><input id="exam-capacity" name="capacity" type="number" min="1" step="1" required /></div>
        <div class="field"><label for="exam-fee">Lệ phí (VND) <span class="required">*</span></label><input id="exam-fee" name="fee" type="number" min="0" step="1000" required /></div>
        <div class="field"><label for="exam-pass-mark">Điểm đạt (0–100)</label><input id="exam-pass-mark" name="passMark" type="number" min="0" max="100" step="0.1" value="70" required /></div>
        <div class="field full"><label for="exam-invigilators">Giám thị <span class="required">*</span></label><input id="exam-invigilators" name="invigilators" required placeholder="Phân tách nhiều tên bằng dấu phẩy" /><span class="field-hint">Lịch bị chặn nếu cùng phòng hoặc giám thị đã được phân công trong khoảng giờ trùng.</span></div>
      </div>
      <div class="form-actions"><button class="button" type="submit">Tạo lịch dự kiến</button></div>
    </form></section>
    <section class="room-grid overview-lower">${cards || '<div class="empty-state">Chưa có kỳ thi.</div>'}</section>
    <section class="card overview-lower">${cardTitle("Phiếu dự thi", "Mỗi lượt thi tối đa một phiếu còn hiệu lực")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Mã phiếu / thí sinh</th><th>Kỳ thi</th><th>Đợt đăng ký</th><th>Trạng thái</th><th>Thông báo</th><th>Ngoại lệ</th><th>Thao tác</th></tr></thead><tbody>${ticketRows || '<tr><td colspan="7" class="empty-state">Chưa phát hành phiếu.</td></tr>'}</tbody></table></div>
    </section>`;
}
function bindSchedule() {
  document.querySelector("#exam-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const certificateType = String(fd.get("certificateType") || "");
    const startInput = String(fd.get("startsAt") || "");
    const endInput = String(fd.get("endsAt") || "");
    const startDate = new Date(startInput);
    const endDate = new Date(endInput);
    const room = String(fd.get("room") || "").trim();
    const roomCapacity = Number(fd.get("roomCapacity"));
    const capacity = Number(fd.get("capacity"));
    const fee = Number(fd.get("fee"));
    const passMark = Number(fd.get("passMark"));
    const invigilators = [...new Set(String(fd.get("invigilators") || "").split(/[,;\n]+/).map((nameValue) => nameValue.trim()).filter(Boolean))];
    if (!name || !room || !invigilators.length || !Number.isInteger(roomCapacity) || roomCapacity < 1 || !Number.isInteger(capacity) || capacity < 1 || capacity > roomCapacity || !Number.isFinite(fee) || fee < 0 || !Number.isFinite(passMark) || passMark < 0 || passMark > 100 || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate <= new Date() || endDate <= startDate) {
      return notify("Kiểm tra lại giờ thi, giám thị, lệ phí và sức chứa phòng/lịch.");
    }
    const startsAt = startDate.toISOString();
    const endsAt = endDate.toISOString();
    const conflict = scheduleConflict(startsAt, endsAt, room, invigilators);
    if (conflict) return notify(`Trùng phòng hoặc giám thị với lịch ${conflict.id}; chọn thời gian hoặc phân công khác.`);
    const exam = { id: newId("EX", nextCounter("exam"), 3), certificateType, name, startsAt, endsAt, room, roomCapacity, capacity, invigilators, fee: Math.round(fee), passMark, status: "DU_KIEN" };
    state.exams.push(exam);
    audit("Tạo lịch thi dự kiến", "KyThi", exam.id, `${exam.name} · ${exam.room} · ${invigilators.join(", ")}`);
    saveState(); notify(`Đã tạo lịch dự kiến ${exam.id}. Xác nhận lịch để mở đăng ký.`); route();
  });
  document.querySelectorAll("[data-confirm-exam]").forEach((button) => button.addEventListener("click", () => {
    const exam = getExam(button.dataset.confirmExam);
    if (!exam || exam.status !== "DU_KIEN") return;
    if (new Date(exam.startsAt) <= new Date()) return notify("Không thể xác nhận lịch đã bắt đầu hoặc đã qua.");
    const conflict = scheduleConflict(exam.startsAt, exam.endsAt, exam.room, exam.invigilators, exam.id);
    if (conflict) return notify(`Không thể xác nhận: phòng hoặc giám thị trùng với lịch ${conflict.id}.`);
    exam.status = "DA_XAC_NHAN";
    audit("Xác nhận lịch thi", "KyThi", exam.id, `${exam.room} · ${exam.invigilators.join(", ")}`);
    saveState(); notify(`Đã xác nhận lịch ${exam.id}; lịch này có thể được chọn khi đăng ký.`); route();
  }));
  document.querySelectorAll("[data-cancel-exam]").forEach((button) => button.addEventListener("click", () => {
    const exam = getExam(button.dataset.cancelExam);
    if (!exam || exam.status !== "DU_KIEN") return;
    exam.status = "DA_HUY";
    audit("Hủy lịch thi dự kiến", "KyThi", exam.id, "Lịch chưa được mở đăng ký.");
    saveState(); notify(`Đã hủy lịch dự kiến ${exam.id}; phòng và giám thị được giải phóng.`); route();
  }));
  document.querySelectorAll("[data-issue-tickets]").forEach((button) => button.addEventListener("click", () => {
    const exam = getExam(button.dataset.issueTickets);
    if (!exam) return;
    const now = Date.now(); const cutoff = new Date(new Date(exam.startsAt).getTime() - 14 * DAY_MS).getTime();
    if (now < cutoff || now >= new Date(exam.startsAt).getTime()) return notify("Kỳ thi đang ngoài cửa sổ phát hành T−14.");
    const candidates = state.batches.flatMap((batch) => batch.entries.map((entry) => ({ batch, entry }))).filter(({ batch, entry }) => batch.status === "DA_THANH_TOAN" && entry.examId === exam.id && entry.status !== "DA_HUY" && !activeTicketForEntry(entry.id));
    if (!candidates.length) return notify("Không có lượt thi đã thanh toán đang chờ phiếu.");
    const input = document.querySelector(`[data-issue-reason="${CSS.escape(exam.id)}"]`);
    const reason = String(input?.value || "").trim();
    if (candidates.some(({ batch }) => isLateTicketException(batch, exam.id)) && !reason) return notify("Ít nhất một đợt đã thanh toán sau T−14; nhập lý do ngoại lệ trước khi phát hành.");
    if (activeEntriesForExam(exam.id) > exam.capacity) return notify("Số chỗ vượt giới hạn; rà soát dữ liệu kỳ thi trước khi phát hành.");
    candidates.forEach(({ batch, entry }) => {
      const ticket = { id: newId("PDT", nextCounter("ticket")), entryId: entry.id, examId: exam.id, issuedAt: isoNow(), status: "HIEU_LUC", notificationStatus: "CHUA_GUI", exceptionReason: isLateTicketException(batch, exam.id) ? reason : "", previousTicketId: null };
      state.tickets.unshift(ticket);
      audit("Phát hành phiếu dự thi", "PhieuDuThi", ticket.id, `${entry.candidateName} · ${exam.id}${ticket.exceptionReason ? ` · ngoại lệ: ${ticket.exceptionReason}` : ""}`);
    });
    saveState(); notify(`Đã phát hành ${candidates.length} phiếu dự thi.`); route();
  }));
  document.querySelectorAll("[data-view-ticket]").forEach((button) => button.addEventListener("click", () => openTicketPreview(button.dataset.viewTicket)));
  document.querySelectorAll("[data-resend-ticket]").forEach((button) => button.addEventListener("click", () => {
    const ticket = getTicket(button.dataset.resendTicket);
    if (!ticket || ticket.status !== "HIEU_LUC") return;
    ticket.notificationStatus = "DA_GUI";
    ticket.lastNotificationAt = isoNow();
    audit("Ghi nhận gửi lại thông báo phiếu", "PhieuDuThi", ticket.id, "Trạng thái thông báo được cập nhật thủ công.");
    saveState(); notify("Đã cập nhật trạng thái thông báo của phiếu."); route();
  }));
}
