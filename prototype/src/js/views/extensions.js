function extensions() {
  const isIntake = hasRole("TIEP_NHAN");
  const isAccounting = hasRole("KE_TOAN");
  const eligibleTickets = state.tickets.filter((ticket) => ticket.status === "HIEU_LUC" && new Date(getExam(ticket.examId)?.startsAt || 0) > new Date() && !state.extensions.some((item) => item.ticketId === ticket.id && ["CHO_KE_TOAN", "CHO_DUYET", "CHO_THANH_TOAN", "DA_DUYET"].includes(item.status)));
  const options = eligibleTickets.map((ticket) => { const rel = getEntry(ticket.entryId); const exam = getExam(ticket.examId); return `<option value="${esc(ticket.id)}">${esc(ticket.id)} · ${esc(rel?.entry.candidateName || "")} · ${esc(exam?.name || "")} · ${dateTimeText(exam?.startsAt || new Date())}</option>`; }).join("");
  const rows = state.extensions.slice().sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)).map((item) => {
    const rel = getEntry(item.entryId); const source = getTicket(item.ticketId); const target = getExam(item.newExamId);
    let actions = "—";
    if (["CHO_KE_TOAN", "CHO_THANH_TOAN"].includes(item.status) && isAccounting) actions = item.fee > 0
      ? `<button class="button ghost" data-extension-action="fee" data-extension="${esc(item.id)}">Ghi nhận phí</button>`
      : `<button class="button ghost" data-extension-action="record" data-extension="${esc(item.id)}">Ghi nhận gia hạn</button>`;
    return `<tr><td>${esc(item.id)}<span class="secondary-text">${dateTimeText(item.requestedAt)}</span></td><td>${esc(rel?.entry.candidateName || "—")}<span class="secondary-text">${esc(source?.id || "")}</span></td><td>${esc(target?.name || "—")}<span class="secondary-text">${target ? dateTimeText(target.startsAt) : ""}</span></td><td>${item.special ? "Trường hợp đặc biệt · miễn phí" : money(item.fee)}</td><td>${esc(item.reason)}<span class="secondary-text">${esc(item.evidenceNote || "")}</span>${item.evidenceFileName ? `<span class="secondary-text">${esc(item.evidenceFileName)} · thông tin tệp</span>` : ""}</td><td>${simpleBadge(item.status)}</td><td>${actions}</td></tr>`;
  }).join("");
  const requestPanel = isIntake ? `<section class="card"><form id="extension-form">
        ${cardTitle("Lập yêu cầu gia hạn", "Kiểm tra phiếu dự thi, thời hạn và hồ sơ trước khi gửi")}
        <div class="form-grid">
          <div class="field full"><label for="extension-ticket">Phiếu dự thi hiện tại <span class="required">*</span></label><select id="extension-ticket" name="ticketId" required>${options || '<option value="">Không có phiếu đủ điều kiện</option>'}</select></div>
          <div class="field full"><label for="extension-exam">Kỳ thi mới <span class="required">*</span></label><select id="extension-exam" name="newExamId" required><option value="">Chọn phiếu trước</option></select></div>
          <div class="field full"><label for="extension-reason">Lý do <span class="required">*</span></label><textarea id="extension-reason" name="reason" required></textarea></div>
          <div class="field"><label for="extension-special">Phân loại yêu cầu</label><select id="extension-special" name="special"><option value="false">Thông thường · có phí</option><option value="true">Trường hợp đặc biệt · miễn phí theo quy định</option></select></div>
          <div class="field"><label for="extension-evidence">Ghi chú hồ sơ minh chứng</label><input id="extension-evidence" name="evidence" placeholder="Ghi nhận hồ sơ đã nhận/đang chờ" /></div>
          <div class="field full"><label for="extension-evidence-file">Tệp minh chứng (PDF/JPG/PNG)</label><input id="extension-evidence-file" name="evidenceFile" type="file" accept="application/pdf,image/jpeg,image/png" /><span class="field-hint">Tệp được kiểm tra định dạng và dung lượng trước khi tiếp nhận.</span></div>
        </div>
        <div class="form-actions"><button class="button" type="submit" ${eligibleTickets.length ? "" : "disabled"}>Chuyển kế toán ghi nhận</button></div>
  </form></section>` : `<section class="card role-task-card">${cardTitle("Ghi nhận gia hạn", "Hồ sơ đã được tiếp nhận kiểm tra")}<p>Kế toán ghi nhận thông tin gia hạn; yêu cầu thông thường cần thu phí, trường hợp đặc biệt ghi nhận miễn phí theo hồ sơ.</p></section>`;
  return `${pageHeader("Yêu cầu gia hạn", "Tiếp nhận kiểm tra điều kiện và chọn lịch mới; kế toán ghi nhận gia hạn và thu phí nếu áp dụng.")}
    <div class="grid two">
      ${requestPanel}
      <aside class="card">${cardTitle("Giới hạn theo lượt thi")}
        ${state.batches.flatMap((batch) => batch.entries.map((entry) => ({ batch, entry }))).filter(({ entry }) => activeTicketForEntry(entry.id)).slice(0, 8).map(({ batch, entry }) => `<div class="split-line"><span>${esc(entry.candidateName)}<small class="secondary-text">${esc(batch.id)}</small></span><strong>${extensionCount(entry.id)} / ${state.policy.extensionLimit} lần đã duyệt</strong></div>`).join("") || '<div class="empty-state">Chưa có phiếu còn hiệu lực.</div>'}
      </aside>
    </div>
    <section class="card overview-lower">${cardTitle("Theo dõi yêu cầu gia hạn", "Kế toán ghi nhận yêu cầu sau khi tiếp nhận đã kiểm tra điều kiện và lịch mới")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Mã / thời điểm</th><th>Thí sinh / phiếu cũ</th><th>Kỳ thi mới</th><th>Phí</th><th>Lý do / hồ sơ</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${rows || '<tr><td colspan="7" class="empty-state">Chưa có yêu cầu.</td></tr>'}</tbody></table></div>
    </section>`;
}
function bindExtensions() {
  const form = document.querySelector("#extension-form");
  if (!form || !hasRole("TIEP_NHAN")) {
    bindExtensionDecisions();
    return;
  }
  const ticketSelect = document.querySelector("#extension-ticket");
  const examSelect = document.querySelector("#extension-exam");
  const specialSelect = document.querySelector("#extension-special");
  const evidenceNote = document.querySelector("#extension-evidence");
  const evidenceFile = document.querySelector("#extension-evidence-file");
  const updateEvidenceRequirement = () => { evidenceFile.required = specialSelect.value === "true" && !evidenceNote.value.trim(); };
  specialSelect?.addEventListener("change", updateEvidenceRequirement);
  evidenceNote?.addEventListener("input", updateEvidenceRequirement);
  const refreshExams = () => {
    const ticket = getTicket(ticketSelect.value); const rel = ticket && getEntry(ticket.entryId); const currentExam = ticket && getExam(ticket.examId);
    if (!currentExam) { examSelect.innerHTML = '<option value="">Chọn phiếu trước</option>'; return; }
    const options = examOptions({ futureOnly: true, certificateType: currentExam.certificateType, excludeId: currentExam.id });
    examSelect.innerHTML = `<option value="">Chọn kỳ thi mới</option>${options.map((exam) => `<option value="${esc(exam.id)}">${esc(exam.name)} · ${dateTimeText(exam.startsAt)} · ${money(exam.fee)}</option>`).join("")}`;
    const counter = rel ? extensionCount(rel.entry.id) : 0;
    if (counter >= state.policy.extensionLimit) examSelect.setCustomValidity("Đã đủ số lần gia hạn được duyệt."); else examSelect.setCustomValidity("");
  };
  ticketSelect.addEventListener("change", refreshExams); refreshExams();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fd = new FormData(form); const ticket = getTicket(String(fd.get("ticketId") || "")); const rel = ticket && getEntry(ticket.entryId); const sourceExam = ticket && getExam(ticket.examId); const targetExam = getExam(String(fd.get("newExamId") || ""));
    const reason = String(fd.get("reason") || "").trim(); const special = fd.get("special") === "true"; const evidence = String(fd.get("evidence") || "").trim(); const file = fd.get("evidenceFile");
    if (!ticket || !rel || !sourceExam || !targetExam || !reason) return notify("Cần phiếu, kỳ thi mới và lý do hợp lệ.");
    if (ticket.status !== "HIEU_LUC" || new Date(sourceExam.startsAt) <= new Date()) return notify("Phiếu không còn đủ điều kiện gia hạn.");
    const cutoff = new Date(new Date(sourceExam.startsAt).getTime() - state.policy.extensionNoticeHours * 3600000);
    if (Date.now() > cutoff.getTime()) return notify("Yêu cầu phải được gửi trước giờ thi ít nhất 24 tiếng.");
    if (extensionCount(rel.entry.id) >= state.policy.extensionLimit) return notify("Đã đạt tối đa hai lần gia hạn được duyệt.");
    if (state.extensions.some((item) => item.ticketId === ticket.id && ["CHO_KE_TOAN", "CHO_DUYET", "CHO_THANH_TOAN", "DA_DUYET"].includes(item.status))) return notify("Phiếu này đã có yêu cầu đang xử lý hoặc đã gia hạn.");
    if (targetExam.certificateType !== sourceExam.certificateType) return notify("Kỳ thi mới phải cùng loại chứng chỉ.");
    if (activeEntriesForExam(targetExam.id) >= targetExam.capacity) return notify("Kỳ thi mới đã hết chỗ.");
    if (special && !evidence && !(file instanceof File && file.size > 0)) return notify("Trường hợp đặc biệt cần ghi chú hoặc tệp minh chứng.");
    if (file instanceof File && file.size > 10 * 1024 * 1024) return notify("Tệp minh chứng không được vượt quá 10 MB.");
    if (file instanceof File && file.size > 0) {
      const extension = file.name.split(".").pop()?.toLocaleLowerCase("en-US");
      const validExtension = ["pdf", "jpg", "jpeg", "png"].includes(extension);
      const validType = !file.type || ["application/pdf", "image/jpeg", "image/png"].includes(file.type);
      if (!validExtension || !validType) return notify("Chỉ nhận tệp PDF, JPG hoặc PNG.");
    }
    const item = { id: newId("GH", nextCounter("extension")), ticketId: ticket.id, entryId: rel.entry.id, oldExamId: sourceExam.id, newExamId: targetExam.id, requestedAt: isoNow(), reason, special, evidenceNote: evidence, evidenceFileName: file instanceof File && file.size ? file.name : "", evidenceMimeType: file instanceof File && file.size ? file.type : "", evidenceSize: file instanceof File && file.size ? file.size : 0, fee: special ? 0 : state.policy.extensionFeeDemo, status: "CHO_KE_TOAN", intakeReviewedBy: activeStaff.name, intakeReviewedAt: isoNow(), reviewer: null, reviewedAt: null, replacementTicketId: null };
    state.extensions.unshift(item); audit("Chuyển gia hạn sang kế toán", "GiaHan", item.id, `${rel.entry.candidateName} → ${targetExam.id} · ${special ? "trường hợp đặc biệt" : money(item.fee)}`); saveState(); notify("Đã kiểm tra điều kiện và chuyển hồ sơ sang kế toán ghi nhận."); route();
  });
  bindExtensionDecisions();
}
function bindExtensionDecisions() {
  document.querySelectorAll("[data-extension-action]").forEach((button) => button.addEventListener("click", () => {
    const item = state.extensions.find((candidate) => candidate.id === button.dataset.extension); if (!item) return;
    if (!hasRole("KE_TOAN")) return notify("Thao tác này chỉ dành cho vai trò kế toán.");
    if (!["CHO_KE_TOAN", "CHO_THANH_TOAN"].includes(item.status)) return notify("Yêu cầu đã được ghi nhận hoặc không còn ở hàng đợi kế toán.");
    const action = button.dataset.extensionAction;
    if (![(item.fee > 0 ? "fee" : "record")].includes(action)) return;
    const target = getExam(item.newExamId);
    if (!target || activeEntriesForExam(target.id, item.entryId) >= target.capacity) return notify("Không còn chỗ trong lịch mới; cần chọn lịch khác trước khi ghi nhận.");
    let payment = null;
    if (item.fee > 0) {
      payment = { id: newId("TT", nextCounter("payment")), batchId: null, extensionId: item.id, amount: item.fee, method: "TIEN_MAT", reference: "", status: "THANH_CONG", createdAt: isoNow(), reconciledAt: isoNow(), note: "Thu phí gia hạn" };
      state.payments.unshift(payment); item.paymentId = payment.id;
    }
    if (!completeExtension(item)) {
      if (payment) { state.payments = state.payments.filter((candidate) => candidate.id !== payment.id); delete item.paymentId; }
      return notify("Không thể ghi nhận gia hạn; kiểm tra lại phiếu và sức chứa.");
    }
    item.accountingStaff = activeStaff.name;
    item.accountingRecordedAt = isoNow();
    if (payment) audit("Ghi nhận phí gia hạn", "ThanhToan", payment.id, `${item.id} · ${money(item.fee)}`);
    saveState(); notify(payment ? "Đã ghi nhận phí và cập nhật lịch thi." : "Đã ghi nhận gia hạn đặc biệt và cập nhật lịch thi."); route();
  }));
}
function completeExtension(item) {
  const rel = getEntry(item.entryId); const old = getTicket(item.ticketId); const target = getExam(item.newExamId);
  if (!rel || !old || !target) return false;
  if (activeEntriesForExam(target.id, item.entryId) >= target.capacity) return false;
  old.status = "THAY_THE";
  rel.entry.examId = target.id; rel.entry.status = "DA_XAC_NHAN";
  item.status = "DA_DUYET"; item.accountingStaff = activeStaff.name; item.accountingRecordedAt = isoNow();
  const cutoff = new Date(new Date(target.startsAt).getTime() - 14 * DAY_MS);
  if (Date.now() >= cutoff.getTime() && Date.now() < new Date(target.startsAt).getTime()) {
    const newTicket = { id: newId("PDT", nextCounter("ticket")), entryId: rel.entry.id, examId: target.id, issuedAt: isoNow(), status: "HIEU_LUC", notificationStatus: "CHUA_GUI", exceptionReason: "Phiếu thay thế sau gia hạn được duyệt", previousTicketId: old.id };
    state.tickets.unshift(newTicket); item.replacementTicketId = newTicket.id;
  }
  audit("Hoàn tất gia hạn", "GiaHan", item.id, `${old.id} → ${item.replacementTicketId || "chờ cửa sổ phát hành"}`);
  return true;
}
