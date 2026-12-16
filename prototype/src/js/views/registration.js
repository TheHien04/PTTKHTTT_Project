function candidateRow(index) {
  const options = examOptions().map((exam) => `<option value="${esc(exam.id)}">${esc(exam.name)} · ${dateTimeText(exam.startsAt)} · ${money(exam.fee)}</option>`).join("");
  return `<div class="candidate-row" data-candidate-row><div class="field"><label for="candidate-${index}">Họ và tên thí sinh <span class="required">*</span></label><input id="candidate-${index}" name="candidateName" required autocomplete="off" placeholder="Nhập họ tên đầy đủ" /></div><div class="field"><label for="candidate-exam-${index}">Kỳ thi <span class="required">*</span></label><select id="candidate-exam-${index}" name="examId" required>${options || '<option value="">Không còn kỳ thi mở</option>'}</select></div><button class="remove-candidate" type="button" aria-label="Xóa thí sinh" ${index === 1 ? "disabled" : ""}>×</button></div>`;
}
function registration() {
  const openSessions = examOptions();
  const defaultRate = state.policy.discountDefault;
  const discountCap = state.policy.discountCap;
  const defaultPercent = Math.round(defaultRate * 100);
  const capPercent = Math.round(discountCap * 100);
  const bulkExamOptions = openSessions.map((exam) => `<option value="${esc(exam.id)}">${esc(exam.name)} · ${dateTimeText(exam.startsAt)} · ${money(exam.fee)}</option>`).join("");
  const sessionItems = openSessions.map((exam) => {
    const reserved = activeEntriesForExam(exam.id);
    const occupancy = Math.min(100, Math.round(reserved / exam.capacity * 100));
    return `<article class="session-option">
      <div class="session-option-header"><div class="session-option-copy"><strong>${esc(exam.name)}</strong><time datetime="${new Date(exam.startsAt).toISOString()}">${dateTimeText(exam.startsAt)}</time></div><span class="session-fee">${money(exam.fee)}</span></div>
      <div class="session-option-meta"><span>${reserved} / ${exam.capacity} chỗ đã giữ</span><span>${exam.capacity - reserved} chỗ còn</span></div>
      <div class="progress-track session-progress" role="img" aria-label="Đã giữ ${occupancy}% sức chứa"><span style="width:${occupancy}%"></span></div>
    </article>`;
  }).join("");
  return `${pageHeader("Lập đợt đăng ký", "Tạo một hồ sơ thu phí, gắn từng người thi với một kỳ thi cụ thể và kiểm tra chỗ trước khi lưu.")}
    <div class="grid two registration-layout">
      <section class="card"><form id="registration-form" novalidate>
        ${cardTitle("Thông tin khách hàng", "Tạo đợt đăng ký và rà soát danh sách thí sinh")}
        <div class="form-grid">
          <div class="field"><label for="customer-type">Loại khách hàng <span class="required">*</span></label><select id="customer-type" name="type"><option value="Cá nhân">Cá nhân</option><option value="Đơn vị">Đơn vị</option></select></div>
          <div class="field"><label for="customer-name">Tên khách hàng/đơn vị <span class="required">*</span></label><input id="customer-name" name="customer" required /><span class="field-error" data-error="customer">Vui lòng nhập tên khách hàng.</span></div>
          <div class="field"><label for="customer-email">Email liên hệ <span class="required">*</span></label><input id="customer-email" name="email" type="email" required /><span class="field-error" data-error="email">Vui lòng nhập email hợp lệ.</span></div>
          <div class="field"><label for="customer-phone">Số điện thoại</label><input id="customer-phone" name="phone" inputmode="tel" /></div>
          <div class="field full"><label for="delivery-address">Địa chỉ nhận chứng chỉ ban đầu</label><input id="delivery-address" name="address" /><span class="field-hint">Lưu snapshot theo hồ sơ để đối chiếu khi giao chứng chỉ cho khách đơn vị.</span></div>
        </div>
        <div class="card-title" style="margin-top:24px"><h2>Danh sách người thi</h2><button id="add-candidate" class="button secondary" type="button">＋ Thêm người thi</button></div>
        <details class="bulk-entry">
          <summary>Nhập nhanh nhiều thí sinh</summary>
          <div class="bulk-entry-panel">
            <div class="field"><label for="bulk-candidate-names">Danh sách họ tên</label><textarea id="bulk-candidate-names" rows="4" placeholder="Mỗi dòng nhập một họ tên"></textarea><span class="field-hint">Sau khi thêm, kiểm tra và đổi kỳ thi riêng cho từng người nếu cần.</span></div>
            <div class="bulk-entry-footer"><div class="field"><label for="bulk-default-exam">Kỳ thi mặc định</label><select id="bulk-default-exam" ${openSessions.length ? "" : "disabled"}>${bulkExamOptions || '<option value="">Không còn kỳ thi mở</option>'}</select></div><button id="import-candidates" class="button secondary" type="button" ${openSessions.length ? "" : "disabled"}>Thêm danh sách</button></div>
          </div>
        </details>
        <div id="candidate-list" class="candidate-list">${candidateRow(1)}</div>
        <div class="form-grid" style="margin-top:18px">
          <div class="field"><label for="discount-rate">Tỷ lệ giảm giá đề xuất</label><select id="discount-rate" name="discountRate"><option value="0">Không giảm</option><option value="${defaultRate}">${defaultPercent}% · mức mặc định</option>${discountCap > defaultRate ? `<option value="${discountCap}">${capPercent}% · chờ kế toán duyệt</option>` : ""}</select><span id="discount-hint" class="field-hint">Đơn vị có trên ${state.policy.discountThreshold} người thi duy nhất mới đủ điều kiện đề xuất giảm.</span></div>
          <div class="field full"><label for="discount-reason">Lý do đề nghị mức trên ${defaultPercent}%</label><input id="discount-reason" name="discountReason" /></div>
        </div>
        <div id="registration-preview" class="notice info" style="margin-top:16px" aria-live="polite"></div>
        <div class="form-actions"><button class="button secondary" type="reset">Xóa nội dung</button><button class="button" type="submit">Lưu đợt đăng ký</button></div>
      </form></section>
      <aside class="stack">
        <section class="card">${cardTitle("Kỳ thi mở đăng ký", `${openSessions.length} lịch sắp tới`)}
          <div class="session-list">${sessionItems || '<p class="empty-state">Không còn kỳ thi sắp tới.</p>'}</div>
        </section>
        <section class="card">${cardTitle("Quy tắc đang áp dụng", "Chính sách đang áp dụng")}
          <div class="split-line"><span>Hạn thanh toán</span><strong>${state.policy.paymentWindowHours} giờ từ lúc lưu đợt</strong></div>
          <div class="split-line"><span>Giảm đơn vị</span><strong>&gt;${state.policy.discountThreshold} người · mặc định ${defaultPercent}%</strong></div>
          <div class="split-line"><span>Mức trên ${defaultPercent}%</span><strong>Chờ kế toán duyệt riêng</strong></div>
        </section>
      </aside>
    </div>`;
}
function bindRegistration() {
  const form = document.querySelector("#registration-form");
  const list = document.querySelector("#candidate-list");
  let rowNumber = 1;
  let pendingSubmission = null;
  document.querySelector("#customer-name").addEventListener("input", () => showFieldError("customer", false));
  document.querySelector("#customer-email").addEventListener("input", () => showFieldError("email", false));
  const refreshOptions = () => {
    const options = examOptions().map((exam) => `<option value="${esc(exam.id)}">${esc(exam.name)} · ${dateTimeText(exam.startsAt)} · ${money(exam.fee)}</option>`).join("");
    list.querySelectorAll('select[name="examId"]').forEach((select) => {
      const old = select.value;
      select.innerHTML = options || '<option value="">Không còn kỳ thi mở</option>';
      if ([...select.options].some((option) => option.value === old)) select.value = old;
    });
  };
  const updatePreview = () => {
    const type = document.querySelector("#customer-type").value;
    const rows = [...list.querySelectorAll("[data-candidate-row]")];
    const names = rows.map((row) => row.querySelector('[name="candidateName"]').value.trim()).filter(Boolean);
    const uniqueNames = new Set(names.map(normalizeCandidateName)).size;
    const eligible = type === "Đơn vị" && uniqueNames > state.policy.discountThreshold;
    const discount = document.querySelector("#discount-rate");
    const hint = document.querySelector("#discount-hint");
    discount.disabled = !eligible;
    if (!eligible) discount.value = "0";
    else if (discount.value === "0") discount.value = String(state.policy.discountDefault);
    hint.textContent = eligible ? `Đủ điều kiện: ${uniqueNames} người duy nhất. Mức trên ${Math.round(state.policy.discountDefault * 100)}% sẽ chờ kế toán duyệt.` : `Hiện có ${uniqueNames} người duy nhất; cần trên ${state.policy.discountThreshold} người và khách loại Đơn vị.`;
    const rate = Number(discount.value || 0);
    const requiresApproval = rate > state.policy.discountDefault;
    const reasonInput = document.querySelector("#discount-reason");
    reasonInput.disabled = !requiresApproval;
    reasonInput.required = requiresApproval;
    const gross = rows.reduce((sum, row) => {
      const exam = getExam(row.querySelector('[name="examId"]').value);
      return sum + (exam ? exam.fee : 0);
    }, 0);
    const discountAmount = Math.round(gross * rate);
    const duePreview = requiresApproval ? gross : gross - discountAmount;
    const approvalNote = requiresApproval ? `<br /><strong>Chưa áp dụng giảm giá.</strong> Đợt chỉ được thanh toán sau khi kế toán quyết định.` : "";
    document.querySelector("#registration-preview").innerHTML = `<span aria-hidden="true">i</span><div><strong>${requiresApproval ? "Tạm tính trước phê duyệt" : "Tạm tính"} ${money(duePreview)}</strong><br />${names.length} người có tên · phí gốc ${money(gross)} · ${requiresApproval ? `đề nghị giảm ${money(discountAmount)} (${Math.round(rate * 100)}%)` : `giảm ${money(discountAmount)} (${Math.round(rate * 100)}%)`}. Mỗi người được gắn kỳ thi riêng.${approvalNote}</div>`;
  };
  document.querySelector("#add-candidate").addEventListener("click", () => {
    rowNumber += 1;
    list.insertAdjacentHTML("beforeend", candidateRow(rowNumber));
    updatePreview();
  });
  document.querySelector("#import-candidates").addEventListener("click", () => {
    const input = document.querySelector("#bulk-candidate-names");
    const examId = document.querySelector("#bulk-default-exam").value;
    const names = input.value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
    if (!names.length) return notify("Dán ít nhất một họ tên, mỗi người trên một dòng.");
    if (names.length > 250) return notify("Mỗi lần chỉ thêm tối đa 250 thí sinh để giữ biểu mẫu dễ kiểm tra.");
    if (!getExam(examId) || !examOptions().some((exam) => exam.id === examId)) return notify("Chọn một kỳ thi còn mở trước khi thêm danh sách.");
    let firstAddedRow = null;
    names.forEach((name) => {
      rowNumber += 1;
      list.insertAdjacentHTML("beforeend", candidateRow(rowNumber));
      const row = list.lastElementChild;
      row.querySelector('[name="candidateName"]').value = name;
      const select = row.querySelector('[name="examId"]');
      if ([...select.options].some((option) => option.value === examId)) select.value = examId;
      firstAddedRow ||= row;
    });
    input.value = "";
    updatePreview();
    firstAddedRow?.querySelector('[name="candidateName"]').focus();
    notify(`Đã thêm ${names.length} thí sinh vào danh sách.`);
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest(".remove-candidate");
    if (button && !button.disabled) { button.closest("[data-candidate-row]").remove(); updatePreview(); }
  });
  list.addEventListener("input", updatePreview);
  list.addEventListener("change", updatePreview);
  document.querySelector("#customer-type").addEventListener("change", updatePreview);
  document.querySelector("#discount-rate").addEventListener("change", updatePreview);
  form.addEventListener("reset", () => setTimeout(() => { rowNumber = 1; list.innerHTML = candidateRow(1); refreshOptions(); updatePreview(); }, 0));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const customer = String(fd.get("customer") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const rows = [...list.querySelectorAll("[data-candidate-row]")];
    const entriesInput = rows.map((row) => ({ candidateName: row.querySelector('[name="candidateName"]').value.trim(), examId: row.querySelector('[name="examId"]').value }));
    const missing = entriesInput.some((item) => !item.candidateName || !item.examId || !getExam(item.examId));
    const duplicateKeys = entriesInput.map((item) => `${normalizeCandidateName(item.candidateName)}|${item.examId}`);
    const duplicate = new Set(duplicateKeys).size !== duplicateKeys.length;
    const rate = Number(fd.get("discountRate") || 0);
    const uniqueCount = new Set(entriesInput.map((item) => normalizeCandidateName(item.candidateName))).size;
    const eligible = fd.get("type") === "Đơn vị" && uniqueCount > state.policy.discountThreshold;
    const reason = String(fd.get("discountReason") || "").trim();
    const byExam = {};
    entriesInput.forEach((item) => { byExam[item.examId] = (byExam[item.examId] || 0) + 1; });
    const capacityIssue = Object.entries(byExam).some(([examId, count]) => activeEntriesForExam(examId) + count > getExam(examId).capacity);
    if (!customer || !emailOK || missing || duplicate || capacityIssue || (rate > 0 && !eligible) || rate > state.policy.discountCap || (rate > state.policy.discountDefault && !reason)) {
      if (!customer) showFieldError("customer", true);
      if (!emailOK) showFieldError("email", true);
      const message = !customer ? "Nhập tên khách hàng." : !emailOK ? "Nhập email đúng định dạng." : missing ? "Mỗi người cần họ tên và kỳ thi." : duplicate ? "Danh sách có người bị đăng ký trùng cùng kỳ thi." : capacityIssue ? "Một kỳ thi đã vượt sức chứa; chọn lại lịch hoặc tách danh sách." : rate > 0 && !eligible ? "Chỉ khách Đơn vị trên ngưỡng mới được giảm." : rate > state.policy.discountCap ? `Tỷ lệ vượt trần ${capPercent}%.` : "Nhập lý do đề nghị; kế toán sẽ quyết định riêng.";
      notify(message);
      return;
    }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Đang lưu đợt…";
    try {
      const command = {
        customer: {
          type: String(fd.get("type")), name: customer, email,
          phone: String(fd.get("phone") || "").trim(),
          addressSnapshot: String(fd.get("address") || "").trim(),
        },
        entries: entriesInput,
        requestedDiscountRate: rate,
        discountReason: reason,
      };
      const fingerprint = JSON.stringify(command);
      if (!pendingSubmission || pendingSubmission.fingerprint !== fingerprint) {
        const randomPart = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        pendingSubmission = { fingerprint, requestId: randomPart };
      }
      const result = await createRegistrationBatch({ ...command, requestId: pendingSubmission.requestId });
      pendingSubmission = null;
      const { batch } = result;
      const requiresApproval = Boolean(batch.discountApproval);
      notify(requiresApproval
        ? `Đã tạo ${batch.id}; đề nghị giảm giá đang chờ kế toán duyệt.${result.refreshFailed ? " Làm mới dữ liệu sau lưu chưa hoàn tất; tải lại trang trước thao tác tiếp theo." : ""}`
        : `Đã tạo ${batch.id}; hạn thanh toán ${dateTimeText(batch.paymentDeadline)}.${result.refreshFailed ? " Làm mới dữ liệu sau lưu chưa hoàn tất; tải lại trang trước thao tác tiếp theo." : ""}`);
      location.hash = "payments";
    } catch (error) {
      if (error.status === 401) {
        backendReady = false;
        showLogin("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.");
      } else {
        notify(error.message || "Không thể tạo đợt đăng ký.");
      }
    } finally {
      if (submit.isConnected) {
        submit.disabled = false;
        submit.textContent = "Lưu đợt đăng ký";
      }
    }
  });
  updatePreview();
}
function showFieldError(name, show) {
  const error = document.querySelector(`[data-error="${name}"]`);
  const input = document.querySelector(`#${name === "customer" ? "customer-name" : "customer-email"}`);
  if (error && input) { error.classList.toggle("visible", show); input.setAttribute("aria-invalid", String(show)); }
}
