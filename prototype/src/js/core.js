/*
 * ACCI examination-centre workflow prototype.
 * Browser client for the authenticated ACCI operations service.
 */
const PAYMENT_WINDOW_HOURS = 72;
const EXTENSION_FEE_DEMO = 100000; // Unapproved example value; confirm before real use.
const MAX_AUDIT_EVENTS = 100;
const DAY_MS = 24 * 60 * 60 * 1000;

const titles = {
  overview: "Tổng quan",
  registration: "Đợt đăng ký",
  payments: "Thanh toán",
  schedule: "Lịch & phiếu dự thi",
  extensions: "Gia hạn",
  results: "Kết quả & chứng chỉ",
  admin: "Phân công nhân viên",
};
const STAFF_ACCOUNTS = [
  { id: "ACCI-NV-001", initials: "DI", name: "Demo Intake Operator", title: "Chuyên viên tiếp nhận", role: "TIEP_NHAN", code: "TN" },
  { id: "ACCI-NV-002", initials: "DA", name: "Demo Accounting Operator", title: "Chuyên viên kế toán", role: "KE_TOAN", code: "KT" },
  { id: "ACCI-NV-003", initials: "DS", name: "Demo Scheduling Operator", title: "Điều phối khảo thí", role: "DIEU_PHOI", code: "DP" },
  { id: "ACCI-NV-004", initials: "DR", name: "Demo Results Operator", title: "Chuyên viên nhập liệu", role: "NHAP_LIEU", code: "NL" },
  { id: "ACCI-NV-005", initials: "DA", name: "Demo Administrator", title: "Quản trị hệ thống", role: "QUAN_TRI", code: "QT" },
];
const ROLE_ROUTES = {
  TIEP_NHAN: ["overview", "registration", "extensions", "results"],
  KE_TOAN: ["overview", "payments", "extensions"],
  DIEU_PHOI: ["overview", "schedule"],
  NHAP_LIEU: ["overview", "results"],
  QUAN_TRI: ["overview", "admin"],
};
let activeStaff = null;
let staffDirectory = [];
function isAllowed(routeName) { return Boolean(activeStaff && (ROLE_ROUTES[activeStaff.role] || []).includes(routeName)); }
function hasRole(role) { return activeStaff.role === role; }

function offsetDate(days, hour = 8) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}
function isoNow() { return new Date().toISOString(); }
function appLocale() { return window.ACCII18n?.locale || "vi-VN"; }
function dayText(date) { return new Intl.DateTimeFormat(appLocale(), { dateStyle: "medium" }).format(new Date(date)); }
function dateTimeText(date) { return new Intl.DateTimeFormat(appLocale(), { dateStyle: "medium", timeStyle: "short" }).format(new Date(date)); }
function dateInputValue(date) {
  const value = new Date(date);
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
function newId(prefix, counter, width = 5) {
  return `${prefix}-${new Date().getFullYear()}-${String(counter).padStart(width, "0")}`;
}

function demoState() {
  const exams = [
    { id: "EX-B1-PAST", certificateType: "B1", name: "Anh ngữ B1", startsAt: offsetDate(-3, 8), endsAt: offsetDate(-3, 11), room: "P.203", capacity: 30, invigilators: ["Invigilator A", "Invigilator B"], fee: 300000, passMark: 70, status: "DA_XAC_NHAN" },
    { id: "EX-B1-NOW", certificateType: "B1", name: "Anh ngữ B1", startsAt: offsetDate(10, 8), endsAt: offsetDate(10, 11), room: "P.203", capacity: 30, invigilators: ["Invigilator A", "Invigilator B"], fee: 300000, passMark: 70, status: "DA_XAC_NHAN" },
    { id: "EX-IT-NEXT", certificateType: "IT", name: "Tin học cơ bản", startsAt: offsetDate(22, 13), endsAt: offsetDate(22, 16), room: "P.105", capacity: 24, invigilators: ["Invigilator C", "Invigilator D"], fee: 450000, passMark: 70, status: "DA_XAC_NHAN" },
    { id: "EX-A2-NEXT", certificateType: "A2", name: "Anh ngữ A2", startsAt: offsetDate(35, 8), endsAt: offsetDate(35, 11), room: "P.301", capacity: 20, invigilators: ["Invigilator E"], fee: 300000, passMark: 70, status: "DA_XAC_NHAN" },
    { id: "EX-B1-FUTURE", certificateType: "B1", name: "Anh ngữ B1", startsAt: offsetDate(44, 8), endsAt: offsetDate(44, 11), room: "P.203", capacity: 30, invigilators: ["Invigilator A", "Invigilator B"], fee: 300000, passMark: 70, status: "DA_XAC_NHAN" },
  ];
  const pastCreated = offsetDate(-6, 9);
  const currentCreated = offsetDate(-2, 10);
  const groupCreated = offsetDate(-1, 10);
  const makeEntry = (id, name, examId) => ({ id, candidateName: name, examId, status: "DA_XAC_NHAN", fee: exams.find((exam) => exam.id === examId).fee });
  const pastBatch = {
    id: "DOT-2026-0140", customer: { type: "Cá nhân", name: "Demo Individual 001", email: "individual.001@example.test", phone: "0000000000", addressSnapshot: "Fictional sample address" },
    createdAt: pastCreated, paymentDeadline: new Date(new Date(pastCreated).getTime() + PAYMENT_WINDOW_HOURS * 3600000).toISOString(),
    entries: [makeEntry("CT-2026-0140", "Candidate 001", "EX-B1-PAST")], grossAmount: 300000, discountRate: 0, discountAmount: 0, amountDue: 300000, status: "DA_THANH_TOAN",
  };
  const paidBatch = {
    id: "DOT-2026-0141", customer: { type: "Cá nhân", name: "Demo Individual 002", email: "individual.002@example.test", phone: "0000000000", addressSnapshot: "Fictional sample address" },
    createdAt: currentCreated, paymentDeadline: new Date(new Date(currentCreated).getTime() + PAYMENT_WINDOW_HOURS * 3600000).toISOString(),
    entries: [makeEntry("CT-2026-0141", "Candidate 002", "EX-B1-NOW"), makeEntry("CT-2026-0142", "Candidate 003", "EX-B1-NOW")], grossAmount: 600000, discountRate: 0, discountAmount: 0, amountDue: 600000, status: "DA_THANH_TOAN",
  };
  const groupEntries = Array.from({ length: 21 }, (_, index) => makeEntry(`CT-2026-${String(1500 + index).padStart(4, "0")}`, `Thí sinh mẫu ${String(index + 1).padStart(2, "0")}`, "EX-B1-FUTURE"));
  const groupGross = groupEntries.reduce((sum, entry) => sum + entry.fee, 0);
  const groupBatch = {
    id: "DOT-2026-0142", customer: { type: "Đơn vị", name: "Demo Organisation 003", email: "organisation.003@example.test", phone: "0000000000", addressSnapshot: "Fictional sample address" },
    createdAt: groupCreated, paymentDeadline: new Date(new Date(groupCreated).getTime() + PAYMENT_WINDOW_HOURS * 3600000).toISOString(),
    entries: groupEntries, grossAmount: groupGross, discountRate: 0.10, discountAmount: Math.round(groupGross * 0.10), amountDue: Math.round(groupGross * 0.90), status: "CHO_THANH_TOAN",
  };
  const sampleResultAt = offsetDate(-2, 14);
  const sampleCertificateAt = offsetDate(-1, 10);
  pastBatch.entries[0].status = "DA_THI";
  const sampleResult = { id: `KQ-${new Date().getFullYear()}-00001`, ticketId: "PDT-2026-00001", entryId: "CT-2026-0140", examId: "EX-B1-PAST", score: 86, passed: true, passMark: 70, source: "BB-MAU-0140", enteredAt: sampleResultAt, documentsComplete: true };
  const sampleCertificate = { id: `CC-${new Date().getFullYear()}-00001`, number: `ACCI-CC-${new Date().getFullYear()}-00001`, entryId: "CT-2026-0140", resultId: sampleResult.id, issuedAt: sampleCertificateAt, documentsComplete: true, status: "CHO_GIAO" };
  return {
    schemaVersion: 2,
    counters: { batch: 143, entry: 1521, exam: 5, payment: 2, ticket: 1, extension: 28, result: 1, certificate: 1, delivery: 0 },
    policy: { paymentWindowHours: PAYMENT_WINDOW_HOURS, discountThreshold: 20, discountDefault: 0.10, discountCap: 0.15, extensionLimit: 2, extensionNoticeHours: 24, extensionFeeDemo: EXTENSION_FEE_DEMO },
    exams,
    batches: [pastBatch, paidBatch, groupBatch],
    payments: [
      { id: "TT-2026-00001", batchId: pastBatch.id, extensionId: null, amount: 300000, method: "CHUYEN_KHOAN", reference: "ACCI-CK-0140", status: "THANH_CONG", createdAt: pastCreated, reconciledAt: pastCreated, note: "Giao dịch mẫu" },
      { id: "TT-2026-00002", batchId: paidBatch.id, extensionId: null, amount: 600000, method: "TIEN_MAT", reference: "", status: "THANH_CONG", createdAt: currentCreated, reconciledAt: currentCreated, note: "Giao dịch mẫu" },
    ],
    tickets: [{ id: "PDT-2026-00001", entryId: "CT-2026-0140", examId: "EX-B1-PAST", issuedAt: pastCreated, status: "HIEU_LUC", notificationStatus: "DA_GUI", exceptionReason: "", previousTicketId: null }],
    extensions: [], results: [sampleResult], certificates: [sampleCertificate], deliveries: [], audit: [
      { id: "AUD-3", at: sampleCertificateAt, action: "Tạo chứng chỉ mẫu", entity: "ChungChi", entityId: sampleCertificate.id, detail: `${sampleCertificate.number} · dữ liệu minh họa` },
      { id: "AUD-2", at: sampleResultAt, action: "Nhập kết quả mẫu", entity: "KetQuaThi", entityId: sampleResult.id, detail: "Candidate 001 · 86/100 · đạt" },
      { id: "AUD-1", at: pastCreated, action: "Khởi tạo hồ sơ ban đầu", entity: "PROJECT", entityId: "INIT", detail: "Dữ liệu khởi tạo phục vụ rà soát quy trình." },
    ],
  };
}

let state = null;
let stateRevision = 0;
let backendReady = false;
let saveQueue = Promise.resolve();

async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET") headers.set("X-Requested-With", "ACCI-workspace");
  const response = await fetch(path, { ...options, headers, credentials: "same-origin" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || "Yêu cầu không thực hiện được.");
    error.status = response.status;
    throw error;
  }
  return payload;
}

const view = document.querySelector("#app-view");
const pageTitle = document.querySelector("#page-title");
const announcer = document.querySelector("#announcer");

function saveState() {
  if (!backendReady || !state) return false;
  const snapshot = JSON.parse(JSON.stringify(state));
  saveQueue = saveQueue.then(async () => {
    try {
      const result = await apiRequest("/api/state", {
        method: "PUT",
        body: JSON.stringify({ state: snapshot, revision: stateRevision }),
      });
      stateRevision = result.revision;
      return true;
    } catch (error) {
      if (error.status === 409) {
        try {
          const latest = await apiRequest("/api/state");
          state = latest.state;
          stateRevision = latest.revision;
          route();
          notify("Dữ liệu vừa được cập nhật ở phiên khác. Màn hình đã tải lại bản mới nhất.");
          return false;
        } catch { /* Show the original save error below. */ }
      }
      if (error.status === 401) {
        backendReady = false;
        showLogin("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.");
      } else {
        notify(error.message || "Không thể lưu dữ liệu lên máy chủ.");
      }
      return false;
    }
  });
  return true;
}
function createRegistrationBatch(command) {
  if (!backendReady || !state) return Promise.reject(new Error("Phiên làm việc chưa sẵn sàng."));
  const knownRevision = stateRevision;
  const operation = saveQueue.then(async () => {
    const result = await apiRequest("/api/registration-batches", {
      method: "POST",
      body: JSON.stringify(command),
    });
    if (!result.replayed && result.baseRevision === knownRevision) {
      state.batches.unshift(result.batch);
      state.counters = result.counters;
      if (result.audit) state.audit.unshift(result.audit);
      state.audit = state.audit.slice(0, MAX_AUDIT_EVENTS);
      stateRevision = result.revision;
      return result;
    }
    // If the client started from an older revision or the server replayed an
    // idempotent request, refresh before accepting a newer snapshot revision.
    try {
      const latest = await apiRequest("/api/state");
      state = latest.state;
      stateRevision = latest.revision;
    } catch {
      if (!state.batches.some((batch) => batch.id === result.batch.id)) state.batches.unshift(result.batch);
      state.counters = result.counters;
      if (result.audit && !state.audit.some((event) => event.id === result.audit.id)) state.audit.unshift(result.audit);
      state.audit = state.audit.slice(0, MAX_AUDIT_EVENTS);
      result.refreshFailed = true;
      // Keep the old revision so a subsequent snapshot is rejected instead of
      // overwriting another user's intervening work.
    }
    return result;
  });
  saveQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
function recordBatchPayment(command) {
  if (!backendReady || !state) return Promise.reject(new Error("Phiên làm việc chưa sẵn sàng."));
  const knownRevision = stateRevision;
  const operation = saveQueue.then(async () => {
    const result = await apiRequest("/api/payments", {
      method: "POST",
      body: JSON.stringify(command),
    });
    const applyResult = () => {
      const batchIndex = state.batches.findIndex((batch) => batch.id === result.batch.id);
      if (batchIndex < 0) state.batches.unshift(result.batch);
      else state.batches[batchIndex] = result.batch;
      if (!state.payments.some((payment) => payment.id === result.payment.id)) state.payments.unshift(result.payment);
      state.counters = result.counters;
      if (result.audit && !state.audit.some((event) => event.id === result.audit.id)) state.audit.unshift(result.audit);
      state.audit = state.audit.slice(0, MAX_AUDIT_EVENTS);
    };
    if (!result.replayed && result.baseRevision === knownRevision) {
      applyResult();
      stateRevision = result.revision;
      return result;
    }
    try {
      const latest = await apiRequest("/api/state");
      state = latest.state;
      stateRevision = latest.revision;
    } catch {
      applyResult();
      result.refreshFailed = true;
      // Preserve the old revision so the next snapshot cannot overwrite concurrent work.
    }
    return result;
  });
  saveQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
function audit(action, entity, entityId, detail) {
  state.audit.unshift({ id: `AUD-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, at: isoNow(), actorId: activeStaff.id, actorName: activeStaff.name, action, entity, entityId: String(entityId), detail: String(detail || "") });
  state.audit = state.audit.slice(0, MAX_AUDIT_EVENTS);
}
function money(value) {
  return new Intl.NumberFormat(appLocale(), { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(Number(value || 0));
}
function normalizeCandidateName(value) {
  return String(value || "").normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi-VN");
}
function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function notify(message) {
  announcer.textContent = message;
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(notify.timeout);
  notify.timeout = setTimeout(() => { toast.hidden = true; }, 3600);
}
function badge(label, kind = "neutral") { return `<span class="status ${kind}">${esc(label)}</span>`; }
function batchLabel(status) {
  return ({ NHAP: ["Bản nháp", "neutral"], CHO_DUYET_GIAM_GIA: ["Chờ duyệt giảm giá", "pending"], CHO_THANH_TOAN: ["Chờ thanh toán", "pending"], THANH_TOAN_MOT_PHAN: ["Thanh toán một phần", "pending"], CHO_DOI_SOAT: ["Chờ đối soát", "pending"], DA_THANH_TOAN: ["Đã thanh toán", "paid"], QUA_HAN_XU_LY: ["Quá hạn · cần đối soát", "review"], DA_HUY: ["Đã hủy", "cancelled"] })[status] || [status, "neutral"];
}
function simpleBadge(status) {
  const map = { HIEU_LUC: ["Còn hiệu lực", "paid"], DA_GUI: ["Đã ghi nhận gửi", "paid"], CHUA_GUI: ["Chưa gửi", "pending"], THAY_THE: ["Đã thay thế", "neutral"], DA_HUY: ["Đã hủy", "cancelled"], CHO_DOI_SOAT: ["Chờ đối soát", "pending"], THANH_CONG: ["Thành công", "paid"], THAT_BAI: ["Thất bại", "cancelled"], CHO_DUYET: ["Chờ duyệt", "pending"], CHO_KE_TOAN: ["Chờ kế toán ghi nhận", "pending"], CHO_THANH_TOAN: ["Chờ thanh toán phí", "pending"], DA_DUYET: ["Đã ghi nhận", "paid"], TU_CHOI: ["Từ chối", "cancelled"], CHO_HO_SO: ["Chờ hồ sơ", "review"], CHO_GIAO: ["Chờ giao", "pending"], DANG_GIAO: ["Đang giao", "info"], DA_GIAO: ["Đã giao", "delivered"], HOAN_TRA: ["Hoàn trả", "cancelled"], THAT_LAC: ["Thất lạc", "cancelled"], DA_NHAP_KQ: ["Đã nhập kết quả", "neutral"] };
  const [text, kind] = map[status] || [status, "neutral"];
  return badge(text, kind);
}
function pageHeader(title, description, action = "") {
  return `<div class="page-heading"><div><span class="page-kicker">ACCI <span aria-hidden="true">/</span> VẬN HÀNH KHẢO THÍ</span><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${action ? `<div class="heading-actions">${action}</div>` : ""}</div>`;
}
function cardTitle(title, note = "") {
  return `<div class="card-title"><h2>${esc(title)}</h2>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
}
function metric(label, value, note, icon) {
  const icons = {
    "▤": '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h4"/></svg>',
    "₫": '<svg viewBox="0 0 24 24"><path d="M6 7h12M6 12h12M8 4h8a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h8"/></svg>',
    "↗": '<svg viewBox="0 0 24 24"><path d="M4 17.5 9.5 12l3.5 3.5L20 8.5M14.5 8.5H20v5.5"/></svg>',
    "✓": '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.5 17 19 7.5"/><circle cx="12" cy="12" r="9"/></svg>',
  };
  const tone = label.includes("Chờ thu") || label.includes("Gia hạn") ? "amber" : label.includes("Chứng chỉ") ? "blue" : "indigo";
  return `<article class="card metric-card" data-tone="${tone}"><div class="metric-top"><span>${esc(label)}</span><span class="metric-icon" aria-hidden="true">${icons[icon] || ""}</span></div><div class="metric-value">${value}</div><div class="metric-note">${esc(note)}</div></article>`;
}
function getExam(id) { return state.exams.find((exam) => exam.id === id); }
function getBatch(id) { return state.batches.find((batch) => batch.id === id); }
function getEntry(id) {
  for (const batch of state.batches) {
    const entry = batch.entries.find((item) => item.id === id);
    if (entry) return { batch, entry };
  }
  return null;
}
function getTicket(id) { return state.tickets.find((ticket) => ticket.id === id); }
function successfulBatchPayments(batchId) {
  return state.payments.filter((payment) => payment.batchId === batchId && payment.status === "THANH_CONG").reduce((sum, payment) => sum + payment.amount, 0);
}
function pendingBatchPayments(batchId) {
  return state.payments.filter((payment) => payment.batchId === batchId && payment.status === "CHO_DOI_SOAT").reduce((sum, payment) => sum + payment.amount, 0);
}
function reservedBatchPayments(batchId) {
  return successfulBatchPayments(batchId) + pendingBatchPayments(batchId);
}
function activeEntriesForExam(examId, excludeEntryId = "") {
  const occupied = state.batches.flatMap((batch) => batch.entries).filter((entry) => entry.examId === examId && entry.id !== excludeEntryId && !["DA_HUY", "DA_THI"].includes(entry.status)).length;
  const reserved = state.extensions.filter((item) => item.newExamId === examId && ["CHO_KE_TOAN", "CHO_THANH_TOAN"].includes(item.status) && item.entryId !== excludeEntryId).length;
  return occupied + reserved;
}
function activeTicketForEntry(entryId) { return state.tickets.find((ticket) => ticket.entryId === entryId && ticket.status === "HIEU_LUC"); }
function extensionCount(entryId) { return state.extensions.filter((item) => item.entryId === entryId && item.status === "DA_DUYET").length; }
function totalDue(batch) { return Number(batch.amountDue ?? Math.max(0, batch.grossAmount - batch.discountAmount)); }
function batchFullyPaidAt(batch) {
  if (!batch) return null;
  const due = totalDue(batch);
  if (due <= 0) return new Date(batch.createdAt);
  const settled = state.payments
    .filter((payment) => payment.batchId === batch.id && payment.status === "THANH_CONG")
    .sort((left, right) => new Date(left.reconciledAt || left.createdAt) - new Date(right.reconciledAt || right.createdAt));
  let received = 0;
  for (const payment of settled) {
    received += Number(payment.amount || 0);
    if (received >= due) return new Date(payment.reconciledAt || payment.createdAt);
  }
  return null;
}
function updateBatchStatus(batch) {
  const paid = successfulBatchPayments(batch.id);
  if (batch.status === "DA_HUY") return;
  if (batch.discountApproval?.status === "CHO_DUYET" && new Date() <= new Date(batch.paymentDeadline)) {
    batch.status = "CHO_DUYET_GIAM_GIA";
    return;
  }
  if (batch.discountApproval?.status === "CHO_DUYET" && new Date() > new Date(batch.paymentDeadline)) {
    batch.discountApproval.status = "HET_HAN";
    batch.discountApproval.expiredAt = isoNow();
  }
  if (paid >= totalDue(batch)) {
    batch.status = "DA_THANH_TOAN";
    batch.entries.forEach((entry) => { if (entry.status !== "DA_HUY" && entry.status !== "DA_THI") entry.status = "DA_XAC_NHAN"; });
  } else if (new Date() > new Date(batch.paymentDeadline)) {
    batch.status = paid > 0 || pendingBatchPayments(batch.id) ? "QUA_HAN_XU_LY" : "DA_HUY";
    if (batch.status === "DA_HUY") batch.entries.forEach((entry) => { entry.status = "DA_HUY"; });
  } else if (paid > 0) {
    batch.status = "THANH_TOAN_MOT_PHAN";
  } else if (pendingBatchPayments(batch.id)) {
    batch.status = "CHO_DOI_SOAT";
  } else {
    batch.status = "CHO_THANH_TOAN";
  }
}
function sweepOverdue() {
  // Expiry processing is a business-state change; a read-only administrator
  // session must not submit those transitions as if they were administrative writes.
  if (activeStaff?.role === "QUAN_TRI") return;
  let changed = false;
  for (const batch of state.batches) {
    const before = batch.status;
    if (!["DA_THANH_TOAN", "DA_HUY"].includes(batch.status) && new Date() > new Date(batch.paymentDeadline)) {
      updateBatchStatus(batch);
      if (batch.status !== before) {
        audit(batch.status === "DA_HUY" ? "Tự động hủy đợt hết hạn, không có giao dịch thành công" : "Đưa hồ sơ quá hạn vào hàng đợi đối soát", "DotDangKy", batch.id, `Hạn: ${dateTimeText(batch.paymentDeadline)}`);
        changed = true;
      }
    }
  }
  if (changed) saveState();
}
function nextCounter(key) { state.counters[key] = (state.counters[key] || 0) + 1; return state.counters[key]; }
function examOptions({ futureOnly = true, certificateType = "", excludeId = "" } = {}) {
  const now = Date.now();
  return state.exams.filter((exam) => exam.id !== excludeId && exam.status === "DA_XAC_NHAN" && (!futureOnly || new Date(exam.startsAt).getTime() > now) && (!certificateType || exam.certificateType === certificateType) && activeEntriesForExam(exam.id) < exam.capacity);
}

function scheduleConflict(startsAt, endsAt, room, invigilators, excludeExamId = "") {
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();
  const normalizedRoom = room.trim().toLocaleLowerCase("vi-VN");
  const assigned = new Set(invigilators.map((name) => name.trim().toLocaleLowerCase("vi-VN")));
  return state.exams.find((exam) => {
    if (exam.id === excludeExamId || exam.status === "DA_HUY") return false;
    const overlaps = start < new Date(exam.endsAt).getTime() && new Date(exam.startsAt).getTime() < end;
    if (!overlaps) return false;
    const roomTaken = String(exam.room || "").trim().toLocaleLowerCase("vi-VN") === normalizedRoom;
    const invigilatorTaken = (exam.invigilators || []).some((name) => assigned.has(String(name).trim().toLocaleLowerCase("vi-VN")));
    return roomTaken || invigilatorTaken;
  }) || null;
}
