function batchCollection(batch) {
  return state.payments.filter((payment) => payment.batchId === batch.id).reduce((sum, payment) => sum + (payment.status === "THANH_CONG" ? payment.amount : 0), 0);
}
function paymentCandidateBatches() {
  return state.batches.filter((batch) => batch.discountApproval?.status !== "CHO_DUYET" && !["DA_HUY", "DA_THANH_TOAN", "QUA_HAN_XU_LY"].includes(batch.status) && new Date(batch.paymentDeadline) >= new Date() && totalDue(batch) > reservedBatchPayments(batch.id));
}
function payments() {
  state.batches.forEach(updateBatchStatus);
  const eligible = paymentCandidateBatches();
  const batchOptions = eligible.map((batch) => `<option value="${esc(batch.id)}">${esc(batch.id)} · ${esc(batch.customer.name)} · còn ${money(totalDue(batch) - reservedBatchPayments(batch.id))}</option>`).join("");
  const rows = state.batches.map((batch) => {
    const transactions = state.payments.filter((payment) => payment.batchId === batch.id);
    const received = batchCollection(batch);
    const discountCell = batch.discountApproval?.status === "CHO_DUYET" ? `${Math.round(batch.discountApproval.requestedRate * 100)}% · chờ duyệt` : `${Math.round(batch.discountRate * 100)}% · ${money(batch.discountAmount)}`;
    const decisionActions = batch.discountApproval?.status === "CHO_DUYET" ? `<button class="button ghost" type="button" data-discount-decision="approve" data-batch="${esc(batch.id)}">Duyệt mức ${Math.round(batch.discountApproval.requestedRate * 100)}%</button><button class="button ghost danger" type="button" data-discount-decision="reject" data-batch="${esc(batch.id)}">Từ chối</button>` : "";
    const refreshAction = !["DA_THANH_TOAN", "DA_HUY"].includes(batch.status) ? `<button class="button ghost" type="button" data-refresh-batch="${esc(batch.id)}">Cập nhật trạng thái</button>` : "";
    return `<tr><td><span class="primary-text">${esc(batch.id)}</span><span class="secondary-text">${esc(batch.customer.name)}</span></td><td>${money(batch.grossAmount)}</td><td>${discountCell}</td><td>${money(totalDue(batch))}</td><td>${money(received)}<span class="secondary-text">${transactions.length} giao dịch</span></td><td>${badge(batchLabel(batch.status)[0], batchLabel(batch.status)[1])}</td><td><div class="table-actions">${decisionActions || refreshAction || "—"}</div></td></tr>`;
  }).join("");
  const ledger = state.payments.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((payment) => `<tr><td>${esc(payment.id)}<span class="secondary-text">${dateTimeText(payment.createdAt)}</span></td><td>${esc(payment.batchId || `Gia hạn ${payment.extensionId || ""}`)}</td><td>${payment.method === "TIEN_MAT" ? "Tiền mặt" : "Chuyển khoản"}</td><td>${esc(payment.reference || "—")}</td><td>${money(payment.amount)}</td><td>${simpleBadge(payment.status)}</td><td>${payment.status === "CHO_DOI_SOAT" ? `<button class="button ghost" data-reconcile="${esc(payment.id)}" data-result="THANH_CONG">Xác nhận</button><button class="button ghost danger" data-reconcile="${esc(payment.id)}" data-result="THAT_BAI">Từ chối</button>` : esc(payment.note || "—")}</td></tr>`).join("");
  return `${pageHeader("Thanh toán & đối soát", "Mỗi lần thu được lưu thành giao dịch riêng; chuyển khoản chờ nhân viên xác nhận.")}
    <div class="grid two">
      <section class="card"><form id="payment-form">
        ${cardTitle("Ghi nhận khoản thu", "Ghi nhận từng khoản thu và theo dõi số dư")}
        <div class="form-grid">
          <div class="field full"><label for="payment-batch">Đợt đăng ký <span class="required">*</span></label><select id="payment-batch" name="batchId" required>${batchOptions || '<option value="">Không có khoản phải thu</option>'}</select></div>
          <div class="field"><label for="payment-amount">Số tiền <span class="required">*</span></label><input id="payment-amount" name="amount" type="number" min="1" step="1000" required /></div>
          <div class="field"><label for="payment-method">Phương thức</label><select id="payment-method" name="method"><option value="TIEN_MAT">Tiền mặt</option><option value="CHUYEN_KHOAN">Chuyển khoản</option></select></div>
          <div class="field full"><label for="payment-reference">Mã tham chiếu giao dịch</label><input id="payment-reference" name="reference" placeholder="Bắt buộc với chuyển khoản" /></div>
          <div class="field full"><label for="payment-note">Ghi chú đối soát</label><input id="payment-note" name="note" /></div>
        </div>
        <div id="payment-summary" class="notice info" style="margin-top:16px"></div>
        <div class="form-actions"><button class="button" type="submit">Lưu giao dịch</button></div>
      </form></section>
      <aside class="stack">
        <section class="card">${cardTitle("Quy tắc ghi nhận", "Sổ thu")}
          <div class="split-line"><span>Tiền mặt</span><strong>Ghi nhận sau khi quầy đã thu tiền</strong></div>
          <div class="split-line"><span>Chuyển khoản</span><strong>Chờ đối soát thủ công</strong></div>
          <div class="split-line"><span>Quá hạn</span><strong>Có giao dịch chờ/đã thu → rà soát</strong></div>
          <p class="field-hint">Chuyển khoản chỉ được chốt sau khi kế toán đối chiếu chứng từ và mã tham chiếu.</p>
        </section>
        <section class="card">${cardTitle("Hạn của đợt đang chọn")}
          <div id="payment-deadline" class="field-hint">Chọn đợt để xem số dư.</div>
        </section>
      </aside>
    </div>
    <section class="card overview-lower">${cardTitle("Số dư theo đợt", "Giảm giá và khoản thu được tách riêng")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Đợt / khách</th><th>Phí gốc</th><th>Giảm giá</th><th>Phải thu</th><th>Đã thu</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${rows || '<tr><td colspan="7" class="empty-state">Chưa có đợt đăng ký.</td></tr>'}</tbody></table></div>
    </section>
    <section class="card overview-lower">${cardTitle("Sổ giao dịch", "Mã tham chiếu được kiểm tra trùng trong sổ giao dịch")}
      <div class="table-wrap"><table data-table-tools><thead><tr><th>Mã / thời điểm</th><th>Liên kết</th><th>Phương thức</th><th>Tham chiếu</th><th>Số tiền</th><th>Trạng thái</th><th>Đối soát / ghi chú</th></tr></thead><tbody>${ledger || '<tr><td colspan="7" class="empty-state">Chưa phát sinh giao dịch.</td></tr>'}</tbody></table></div>
    </section>`;
}
function bindPayments() {
  const form = document.querySelector("#payment-form");
  const batchSelect = document.querySelector("#payment-batch");
  const method = document.querySelector("#payment-method");
  const reference = document.querySelector("#payment-reference");
  const updateSummary = () => {
    const batch = getBatch(batchSelect.value);
    const paymentSummary = document.querySelector("#payment-summary");
    const deadline = document.querySelector("#payment-deadline");
    if (!batch) { paymentSummary.innerHTML = "<div>Không có đợt đang cần thu.</div>"; deadline.textContent = "Không có hồ sơ đang chọn."; return; }
    const remaining = Math.max(0, totalDue(batch) - reservedBatchPayments(batch.id));
    paymentSummary.innerHTML = `<span aria-hidden="true">i</span><div><strong>Có thể ghi thêm ${money(remaining)}</strong><br />Phí gốc ${money(batch.grossAmount)} · giảm ${money(batch.discountAmount)} (${Math.round(batch.discountRate * 100)}%). Khoản chuyển khoản chờ xác nhận đã được giữ chỗ trong tổng phải thu.</div>`;
    deadline.innerHTML = `Hạn thanh toán: <strong>${dateTimeText(batch.paymentDeadline)}</strong><br/>Đã thu: <strong>${money(batchCollection(batch))}</strong> · chờ đối soát: <strong>${money(pendingBatchPayments(batch.id))}</strong>`;
  };
  method.addEventListener("change", () => { reference.required = method.value === "CHUYEN_KHOAN"; });
  batchSelect.addEventListener("change", updateSummary);
  let pendingPaymentSubmission = null;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!hasRole("KE_TOAN")) return notify("Thao tác này chỉ dành cho vai trò kế toán.");
    const fd = new FormData(form);
    const batch = getBatch(String(fd.get("batchId") || ""));
    const amount = Number(fd.get("amount"));
    const methodValue = String(fd.get("method"));
    const ref = String(fd.get("reference") || "").trim();
    if (!batch || !Number.isInteger(amount) || amount <= 0) return notify("Chọn đợt và nhập số tiền nguyên VND hợp lệ.");
    const remaining = totalDue(batch) - reservedBatchPayments(batch.id);
    if (["DA_HUY", "DA_THANH_TOAN"].includes(batch.status) || amount > remaining) return notify("Đợt đã đóng hoặc số tiền vượt số dư còn phải thu.");
    if (new Date() > new Date(batch.paymentDeadline)) return notify("Đợt đã quá hạn; cần nhân viên rà soát trước khi ghi thêm giao dịch.");
    if (methodValue === "CHUYEN_KHOAN" && !ref) return notify("Nhập mã tham chiếu để đối soát chuyển khoản.");
    if (ref && state.payments.some((item) => item.reference.toLocaleLowerCase() === ref.toLocaleLowerCase())) return notify("Mã tham chiếu này đã có trong sổ giao dịch.");
    const command = { batchId: batch.id, amount, method: methodValue, reference: ref, note: String(fd.get("note") || "").trim() };
    const fingerprint = JSON.stringify(command);
    if (!pendingPaymentSubmission || pendingPaymentSubmission.fingerprint !== fingerprint) {
      const randomPart = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      pendingPaymentSubmission = { fingerprint, requestId: randomPart };
    }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Đang ghi nhận…";
    try {
      const result = await recordBatchPayment({ ...command, requestId: pendingPaymentSubmission.requestId });
      pendingPaymentSubmission = null;
      const suffix = result.refreshFailed ? " Làm mới dữ liệu chưa hoàn tất; tải lại trang trước thao tác tiếp theo." : "";
      notify(result.payment.status === "THANH_CONG"
        ? `Đã ghi nhận khoản thu ${money(result.payment.amount)} cho ${result.batch.id}.${suffix}`
        : `Đã ghi nhận chuyển khoản; khoản thu đang chờ đối soát.${suffix}`);
      route();
    } catch (error) {
      if (error.status === 401) {
        backendReady = false;
        showLogin("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.");
      } else {
        notify(error.message || "Không thể ghi nhận khoản thu.");
      }
    } finally {
      if (submit.isConnected) {
        submit.disabled = false;
        submit.textContent = "Lưu giao dịch";
      }
    }
  });
  const decisionDialog = document.querySelector("#discount-decision-dialog");
  const decisionForm = document.querySelector("#discount-decision-form");
  const decisionReason = document.querySelector("#discount-decision-reason");
  if (decisionDialog && decisionForm && !decisionForm.dataset.bound) {
    decisionForm.dataset.bound = "true";
    document.querySelector("#discount-decision-cancel")?.addEventListener("click", () => decisionDialog.close());
    decisionDialog.addEventListener("click", (event) => { if (event.target === decisionDialog) decisionDialog.close(); });
    decisionForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!hasRole("KE_TOAN")) return notify("Chỉ kế toán được quyết định đề nghị giảm giá.");
      const batch = getBatch(decisionForm.dataset.batchId || "");
      const request = batch?.discountApproval;
      const approve = decisionForm.dataset.decision === "approve";
      const reason = String(decisionReason?.value || "").trim();
      if (!batch || request?.status !== "CHO_DUYET") return notify("Đề nghị đã được xử lý hoặc không còn tồn tại.");
      if (request.requesterId === activeStaff.id) return notify("Người đề nghị không được tự duyệt mức giảm giá.");
      if (new Date() > new Date(batch.paymentDeadline)) { updateBatchStatus(batch); saveState(); decisionDialog.close(); route(); return notify("Yêu cầu đã quá hạn; rà soát hồ sơ trước khi quyết định."); }
      if (!reason) { decisionReason?.setCustomValidity("Nhập căn cứ quyết định."); decisionReason?.reportValidity(); return; }
      decisionReason?.setCustomValidity("");
      const uniqueCandidates = new Set(batch.entries.map((entry) => normalizeCandidateName(entry.candidateName))).size;
      if (approve && (batch.customer.type !== "Đơn vị" || uniqueCandidates <= state.policy.discountThreshold || request.requestedRate > state.policy.discountCap)) {
        return notify("Đề nghị không còn đáp ứng điều kiện khách hàng, số lượng hoặc trần giảm giá.");
      }
      request.status = approve ? "DA_DUYET" : "TU_CHOI";
      request.approverId = activeStaff.id;
      request.approverName = activeStaff.name;
      request.decisionReason = reason;
      request.decidedAt = isoNow();
      batch.discountRate = approve ? request.requestedRate : 0;
      batch.discountAmount = Math.round(batch.grossAmount * batch.discountRate);
      batch.amountDue = batch.grossAmount - batch.discountAmount;
      updateBatchStatus(batch);
      audit(approve ? "Duyệt đề nghị giảm giá" : "Từ chối đề nghị giảm giá", "PheDuyetGiamGia", batch.id, `${request.requestedRate * 100}% · ${reason}`);
      saveState();
      decisionDialog.close();
      notify(approve ? "Đã duyệt; đợt đăng ký chuyển sang chờ thanh toán." : "Đã từ chối; đợt đăng ký chờ thanh toán theo mức phí gốc.");
      route();
    });
  }
  document.querySelectorAll("[data-discount-decision]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("KE_TOAN")) return notify("Chỉ kế toán được quyết định đề nghị giảm giá.");
    const batch = getBatch(button.dataset.batch);
    const request = batch?.discountApproval;
    if (!batch || request?.status !== "CHO_DUYET") return;
    if (request.requesterId === activeStaff.id) return notify("Người đề nghị không được tự duyệt mức giảm giá.");
    if (new Date() > new Date(batch.paymentDeadline)) { updateBatchStatus(batch); saveState(); route(); return notify("Yêu cầu đã quá hạn; rà soát hồ sơ trước khi quyết định."); }
    if (!decisionDialog || !decisionForm || !decisionReason) return notify("Không mở được biểu mẫu quyết định.");
    const approve = button.dataset.discountDecision === "approve";
    decisionForm.dataset.batchId = batch.id;
    decisionForm.dataset.decision = approve ? "approve" : "reject";
    decisionForm.querySelector(".page-kicker").textContent = approve ? "PHÊ DUYỆT KẾ TOÁN" : "TỪ CHỐI ĐỀ NGHỊ";
    document.querySelector("#discount-decision-title").textContent = approve ? "Phê duyệt mức giảm giá" : "Từ chối mức giảm giá";
    document.querySelector("#discount-decision-copy").textContent = `${batch.id} · ${batch.customer.name} · ${request.requestedRate * 100}% · ${request.reason}`;
    decisionReason.value = "";
    decisionReason.setCustomValidity("");
    document.querySelector("#discount-decision-submit").textContent = approve ? "Xác nhận phê duyệt" : "Xác nhận từ chối";
    decisionDialog.showModal();
    decisionReason.focus();
  }));
  document.querySelectorAll("[data-reconcile]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("KE_TOAN")) return notify("Chỉ kế toán được đối soát giao dịch.");
    const payment = state.payments.find((item) => item.id === button.dataset.reconcile);
    if (!payment || payment.status !== "CHO_DOI_SOAT") return;
    if (button.dataset.result === "THANH_CONG" && payment.batchId) {
      const otherReserved = state.payments.filter((item) => item.batchId === payment.batchId && item.id !== payment.id && ["THANH_CONG", "CHO_DOI_SOAT"].includes(item.status)).reduce((sum, item) => sum + item.amount, 0);
      if (otherReserved + payment.amount > totalDue(getBatch(payment.batchId))) return notify("Không thể xác nhận: khoản này làm tổng giao dịch vượt số phải thu.");
    }
    payment.status = button.dataset.result;
    payment.reconciledAt = isoNow();
    payment.note = payment.note ? `${payment.note} · ${payment.status === "THANH_CONG" ? "Đã xác nhận" : "Bị từ chối"}` : (payment.status === "THANH_CONG" ? "Đã xác nhận đối soát" : "Từ chối đối soát");
    const batch = getBatch(payment.batchId);
    if (batch) updateBatchStatus(batch);
    audit(payment.status === "THANH_CONG" ? "Xác nhận đối soát" : "Từ chối đối soát", "ThanhToan", payment.id, payment.note);
    saveState(); route();
  }));
  document.querySelectorAll("[data-refresh-batch]").forEach((button) => button.addEventListener("click", () => {
    if (!hasRole("KE_TOAN")) return notify("Chỉ kế toán được cập nhật sổ thanh toán.");
    const batch = getBatch(button.dataset.refreshBatch);
    if (batch) { updateBatchStatus(batch); audit("Làm mới trạng thái đợt", "DotDangKy", batch.id, batchLabel(batch.status)[0]); saveState(); route(); }
  }));
  updateSummary();
}
