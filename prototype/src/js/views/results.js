function results() {
  const canEnterResults = hasRole("NHAP_LIEU");
  const canDeliverCertificates = hasRole("TIEP_NHAN");
  const eligibleTickets = state.tickets.filter((ticket) => ticket.status === "HIEU_LUC" && new Date(getExam(ticket.examId)?.endsAt || 0) < new Date() && !state.results.some((result) => result.entryId === ticket.entryId));
  const options = eligibleTickets.map((ticket) => { const rel = getEntry(ticket.entryId); const exam = getExam(ticket.examId); return `<option value="${esc(ticket.id)}">${esc(ticket.id)} · ${esc(rel?.entry.candidateName || "")} · ${esc(exam?.name || "")} · ${esc(rel?.entry.id || "")}</option>`; }).join("");
  const resultRows = state.results.slice().sort((a, b) => b.enteredAt.localeCompare(a.enteredAt)).map((result) => {
    const rel = getEntry(result.entryId);
    const exam = getExam(result.examId);
    const certificate = state.certificates.find((item) => item.entryId === result.entryId);
    let action = "—";
    if (canEnterResults && result.passed && !result.documentsComplete) {
      action = `<button class="button ghost" data-complete-result="${esc(result.id)}">Xác nhận đã đối chiếu hồ sơ</button>`;
    } else if (canEnterResults && result.passed && result.documentsComplete && !certificate) {
      action = `<form class="certificate-record-form" data-certificate-result="${esc(result.id)}" aria-label="Ghi nhận chứng chỉ từ đơn vị chấm thi">
        <input name="certificateNumber" aria-label="Mã chứng chỉ do đơn vị chấm thi cấp" placeholder="Mã chứng chỉ nhận được" maxlength="120" required />
        <input name="certificateIssuedDate" aria-label="Ngày cấp ghi trên chứng chỉ" type="date" required />
        <button class="button ghost" type="submit">Ghi nhận chứng chỉ</button>
      </form>`;
    }
    return `<tr><td>${esc(result.ticketId)}<span class="secondary-text">${esc(rel?.entry.candidateName || "—")}</span></td><td>${esc(exam?.name || "—")}</td><td>${result.score} / 100</td><td>${result.passed ? badge("Đạt", "paid") : badge("Chưa đạt", "cancelled")}</td><td>${esc(result.source)}</td><td>${dateTimeText(result.enteredAt)}</td><td>${action}</td></tr>`;
  }).join("");
  const certRows = state.certificates.map((certificate) => { const rel = getEntry(certificate.entryId); const delivery = state.deliveries.find((item) => item.certificateId === certificate.id); const details = delivery ? `${delivery.method === "BUU_CHINH" ? `${delivery.carrier} · ${delivery.tracking}` : "Nhận tại quầy"}` : ""; const individual = rel?.batch.customer.type === "Cá nhân"; const canStart = !delivery || delivery.status === "HOAN_TRA"; const actions = !canDeliverCertificates ? "—" : canStart ? `<button class="button ghost" data-start-delivery="${esc(certificate.id)}">${individual ? "Ghi nhận nhận tại quầy" : "Lập vận đơn"}</button>` : delivery.status === "DANG_GIAO" || delivery.status === "CHO_GIAO" ? `<button class="button ghost" data-mark-delivered="${esc(delivery.id)}">Xác nhận đã giao</button><button class="button ghost danger" data-mark-returned="${esc(delivery.id)}">Hoàn trả</button>` : "—"; return `<tr><td><span class="primary-text">${esc(certificate.number)}</span><span class="secondary-text">${esc(rel?.entry.candidateName || "")}</span></td><td>${esc(certificate.entryId)}</td><td>${dateTimeText(certificate.issuedAt)}</td><td>${certificate.documentsComplete ? "Đủ hồ sơ" : "Thiếu hồ sơ"}</td><td>${delivery ? `${simpleBadge(delivery.status)}<span class="secondary-text">${esc(details)}</span>` : badge("Chưa lập giao nhận", "pending")}</td><td>${actions}</td></tr>`; }).join("");
  const resultEntryPanel = canEnterResults ? `<section class="card"><form id="result-form">
        ${cardTitle("Nhập kết quả thi", "Nhập kết quả do đơn vị phụ trách chấm thi gửi về")}
        <div class="form-grid">
          <div class="field full"><label for="result-ticket">Phiếu dự thi <span class="required">*</span></label><select id="result-ticket" name="ticketId" required>${options || '<option value="">Không còn phiếu đủ điều kiện</option>'}</select></div>
          <div class="field"><label for="result-score">Điểm số (0–100) <span class="required">*</span></label><input id="result-score" type="number" name="score" min="0" max="100" step="0.1" required /></div>
          <div class="field"><label for="result-source">Nguồn biên bản <span class="required">*</span></label><input id="result-source" name="source" placeholder="Mã biên bản/lô nhận kết quả" required /></div>
          <label class="inline-check field full"><input type="checkbox" name="documentsComplete" /> Hồ sơ kết quả đã được đối chiếu đầy đủ</label>
        </div>
        <div class="form-actions"><button class="button" type="submit" ${eligibleTickets.length ? "" : "disabled"}>Lưu kết quả</button></div>
      </form></section>` : `<section class="card role-task-card">${cardTitle("Tra cứu và giao chứng chỉ", "Nhiệm vụ của tiếp nhận")}<p>Nhân viên tiếp nhận tra cứu tình trạng hồ sơ, bàn giao tại quầy hoặc theo dõi việc gửi đến đơn vị.</p></section>`;
  return `${pageHeader("Kết quả & chứng chỉ", "Ghi nhận kết quả và mã chứng chỉ do đơn vị chấm gửi về; chỉ ghi chứng chỉ cho trường hợp đạt, đủ hồ sơ theo chính sách cấu hình.")}
    <div class="grid two">
      ${resultEntryPanel}
      <aside class="card">${cardTitle("Quy trình tiếp nhận", "Theo đề bài")}
        <div class="split-line"><span>Đơn vị chấm thi</span><strong>Gửi kết quả và chứng chỉ</strong></div><div class="split-line"><span>Nhập liệu</span><strong>Đối chiếu kết quả, ghi mã đã nhận</strong></div><div class="split-line"><span>Khách cá nhân</span><strong>Xác nhận nhận tại quầy</strong></div><div class="split-line"><span>Khách đơn vị</span><strong>Gửi theo địa chỉ đăng ký</strong></div>
      </aside>
    </div>
    ${canEnterResults ? `<section class="card overview-lower">${cardTitle("Kết quả đã nhập", "Không cho nhập lặp một lượt thi")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Phiếu / thí sinh</th><th>Kỳ thi</th><th>Điểm</th><th>Kết quả</th><th>Nguồn</th><th>Thời điểm nhập</th><th>Hồ sơ chứng chỉ</th></tr></thead><tbody>${resultRows || '<tr><td colspan="7" class="empty-state">Chưa nhập kết quả.</td></tr>'}</tbody></table></div>
    </section>` : ""}
    <section class="card overview-lower">${cardTitle("Chứng chỉ & giao nhận", "Thí sinh cá nhân nhận tại quầy; khách đơn vị chuyển bưu chính theo snapshot địa chỉ")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Số chứng chỉ / thí sinh</th><th>Lượt thi</th><th>Ngày cấp</th><th>Hồ sơ</th><th>Giao nhận</th><th>Thao tác</th></tr></thead><tbody>${certRows || '<tr><td colspan="6" class="empty-state">Chưa có chứng chỉ.</td></tr>'}</tbody></table></div>
    </section>`;
}
function recordReceivedCertificate(entryId, resultId, documentsComplete, externalNumber, issueDate) {
  const number = String(externalNumber || "").trim();
  const issueTimestamp = new Date(`${String(issueDate || "").trim()}T12:00:00`);
  if (!documentsComplete || !number || Number.isNaN(issueTimestamp.getTime())) return null;
  if (state.certificates.some((certificate) => certificate.entryId === entryId)) return state.certificates.find((certificate) => certificate.entryId === entryId);
  const certificate = { id: newId("CC", nextCounter("certificate")), number, entryId, resultId, issuedAt: issueTimestamp.toISOString(), documentsComplete: true, status: "CHO_GIAO" };
  state.certificates.unshift(certificate); audit("Ghi nhận chứng chỉ nhận từ đơn vị chấm thi", "ChungChi", certificate.id, certificate.number); return certificate;
}
function bindResults() {
  document.querySelector("#result-form")?.addEventListener("submit", (event) => {
    if (!hasRole("NHAP_LIEU")) return notify("Thao tác này chỉ dành cho vai trò nhập liệu.");
    event.preventDefault(); const fd = new FormData(event.currentTarget); const ticket = getTicket(String(fd.get("ticketId") || "")); const rel = ticket && getEntry(ticket.entryId); const exam = ticket && getExam(ticket.examId); const score = Number(fd.get("score")); const source = String(fd.get("source") || "").trim();
    if (!ticket || !rel || !exam || ticket.status !== "HIEU_LUC" || new Date(exam.endsAt) >= new Date()) return notify("Chỉ nhập kết quả cho phiếu hợp lệ của kỳ thi đã kết thúc.");
    if (state.results.some((item) => item.entryId === rel.entry.id)) return notify("Lượt thi này đã có kết quả.");
    if (!Number.isFinite(score) || score < 0 || score > 100 || !source) return notify("Điểm phải trong khoảng 0–100 và cần mã nguồn biên bản.");
    const result = { id: newId("KQ", nextCounter("result")), ticketId: ticket.id, entryId: rel.entry.id, examId: exam.id, score, passed: score >= exam.passMark, passMark: exam.passMark, source, enteredAt: isoNow(), documentsComplete: fd.get("documentsComplete") === "on" };
    state.results.unshift(result); rel.entry.status = "DA_THI";
    audit("Nhập kết quả thi", "KetQuaThi", result.id, `${rel.entry.candidateName} · ${score}/100 · ${result.passed ? "đạt" : "chưa đạt"}`);
    saveState(); notify(result.documentsComplete ? "Đã lưu kết quả. Hãy ghi nhận mã chứng chỉ khi đơn vị chấm gửi chứng chỉ về." : "Đã lưu kết quả; hãy xác nhận hồ sơ sau khi đối chiếu."); route();
  });
  document.querySelectorAll("[data-certificate-result]").forEach((form) => form.addEventListener("submit", (event) => {
    if (!hasRole("NHAP_LIEU")) return notify("Thao tác này chỉ dành cho vai trò nhập liệu.");
    event.preventDefault();
    const result = state.results.find((item) => item.id === form.dataset.certificateResult);
    const formData = new FormData(form);
    const number = String(formData.get("certificateNumber") || "").trim();
    const issueDate = String(formData.get("certificateIssuedDate") || "").trim();
    if (!result || !result.documentsComplete) return notify("Cần có kết quả và hồ sơ đã được đối chiếu trước khi ghi nhận chứng chỉ.");
    if (!number || number.length > 120 || !issueDate) return notify("Nhập mã chứng chỉ do đơn vị chấm cấp và ngày cấp ghi trên chứng chỉ.");
    if (state.certificates.some((item) => item.number.toLocaleLowerCase() === number.toLocaleLowerCase())) return notify("Mã chứng chỉ này đã được ghi nhận.");
    const certificate = recordReceivedCertificate(result.entryId, result.id, true, number, issueDate);
    if (!certificate) return notify("Không tạo được bản ghi chứng chỉ. Kiểm tra mã và ngày cấp.");
    saveState(); notify("Đã ghi nhận chứng chỉ nhận từ đơn vị chấm thi."); route();
  }));
  document.querySelectorAll("[data-complete-result]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("NHAP_LIEU")) return notify("Thao tác này chỉ dành cho vai trò nhập liệu.");
    const result = state.results.find((item) => item.id === button.dataset.completeResult);
    if (result && !result.documentsComplete) { result.documentsComplete = true; audit("Xác nhận hồ sơ kết quả đã đối chiếu", "KetQuaThi", result.id, "Đã đối chiếu hồ sơ nhận từ đơn vị chấm thi."); saveState(); route(); }
  }));
  document.querySelectorAll("[data-start-delivery]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("TIEP_NHAN")) return notify("Thao tác này chỉ dành cho vai trò tiếp nhận.");
    const certificate = state.certificates.find((item) => item.id === button.dataset.startDelivery); const rel = certificate && getEntry(certificate.entryId); if (!certificate || !rel || !certificate.documentsComplete) return;
    const batch = rel.batch; const individual = batch.customer.type === "Cá nhân";
    if (!individual && !batch.customer.addressSnapshot.trim()) return notify("Thiếu địa chỉ snapshot của đơn vị; cập nhật hồ sơ trước khi lập vận đơn.");
    const delivery = { id: newId("GHN", nextCounter("delivery")), certificateId: certificate.id, method: individual ? "NHAN_TAI_QUAY" : "BUU_CHINH", recipient: individual ? batch.customer.name : batch.customer.name, addressSnapshot: individual ? "Nhận tại quầy" : batch.customer.addressSnapshot, carrier: individual ? "" : "Đơn vị vận chuyển", tracking: individual ? "" : `VC-${String(state.counters.delivery).padStart(5, "0")}`, status: individual ? "DA_GIAO" : "DANG_GIAO", createdAt: isoNow(), deliveredAt: individual ? isoNow() : null, note: individual ? "Đã nhận tại quầy" : "Đã ghi nhận vận đơn" };
    state.deliveries.unshift(delivery); certificate.status = delivery.status; audit(individual ? "Ghi nhận nhận tại quầy" : "Lập vận đơn", "GiaoNhanChungChi", delivery.id, delivery.note); saveState(); notify(individual ? "Đã ghi nhận nhận tại quầy." : "Đã lập vận đơn và cập nhật trạng thái giao nhận."); route();
  }));
  document.querySelectorAll("[data-mark-delivered]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("TIEP_NHAN")) return notify("Thao tác này chỉ dành cho vai trò tiếp nhận.");
    const delivery = state.deliveries.find((item) => item.id === button.dataset.markDelivered); if (!delivery) return;
    delivery.status = "DA_GIAO"; delivery.deliveredAt = isoNow(); const cert = state.certificates.find((item) => item.id === delivery.certificateId); if (cert) cert.status = "DA_GIAO";
    audit("Xác nhận đã giao chứng chỉ", "GiaoNhanChungChi", delivery.id, delivery.tracking || delivery.note); saveState(); route();
  }));
  document.querySelectorAll("[data-mark-returned]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("TIEP_NHAN")) return notify("Thao tác này chỉ dành cho vai trò tiếp nhận.");
    const delivery = state.deliveries.find((item) => item.id === button.dataset.markReturned); if (!delivery) return;
    delivery.status = "HOAN_TRA"; delivery.returnedAt = isoNow(); const cert = state.certificates.find((item) => item.id === delivery.certificateId); if (cert) cert.status = "HOAN_TRA"; audit("Ghi nhận hoàn trả chứng chỉ", "GiaoNhanChungChi", delivery.id, delivery.tracking || delivery.note); saveState(); route();
  }));
}
