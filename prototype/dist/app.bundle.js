/* Generated from prototype/src/js. Edit source modules, then run node scripts/prototype/build.mjs. */

/* ===== core.js ===== */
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

/* ===== shell.js ===== */
function renderStaffSwitcher() {
  if (!activeStaff) return;
  const setText = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  setText("#sidebar-user-avatar", activeStaff.initials);
  setText("#sidebar-user-name", activeStaff.name);
  setText("#sidebar-user-role", activeStaff.title);
  setText("#sidebar-user-code", activeStaff.code);
  setText("#topbar-user-avatar", activeStaff.initials);
  setText("#topbar-user-name", activeStaff.name);
  setText("#topbar-user-role", activeStaff.title);
  setText("#account-profile-details", `${activeStaff.id} · ${activeStaff.title}`);
  document.querySelector("#account-trigger")?.setAttribute("aria-label", "Mở hồ sơ và đăng xuất");
}
function initStaffSwitcher() {
  const trigger = document.querySelector("#account-trigger");
  const menu = document.querySelector("#account-menu");
  const logoutButton = document.querySelector("#logout-button");
  if (!trigger || !menu || !logoutButton) return;
  renderStaffSwitcher();
  if (trigger.dataset.bound === "true") return;
  trigger.dataset.bound = "true";
  trigger.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    trigger.setAttribute("aria-expanded", String(!menu.hidden));
    if (!menu.hidden) logoutButton.focus();
  });
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try { await apiRequest("/api/auth/logout", { method: "POST", body: "{}" }); }
    catch { /* The server session may already have expired. */ }
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    activeStaff = null;
    staffDirectory = [];
    state = null;
    backendReady = false;
    logoutButton.disabled = false;
    showLogin();
  });
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !trigger.contains(event.target)) {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus();
    }
  });
}

function bind(routeName) {
  const handlers = {
    registration: bindRegistration,
    payments: bindPayments,
    schedule: bindSchedule,
    extensions: bindExtensions,
    results: bindResults,
    admin: bindAdministration,
  };
  handlers[routeName]?.();
}

function route() {
  sweepOverdue();
  const routeName = location.hash.replace("#", "") || "overview";
  let current = titles[routeName] ? routeName : "overview";
  if (!isAllowed(current)) {
    current = "overview";
    window.history.replaceState(null, "", `${location.pathname}${location.search}#overview`);
    notify("Tài khoản hiện tại không có quyền mở khu vực này.");
  }
  pageTitle.textContent = titles[current];
  document.querySelectorAll(".nav-list a").forEach((link) => {
    link.hidden = !isAllowed(link.dataset.route);
    if (link.dataset.route === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(appLocale(), { dateStyle: "full" }).format(new Date());
  const renderers = { overview, registration, payments, schedule, extensions, results, admin: administration };
  view.innerHTML = renderers[current]();
  bind(current);
  bindTableTools();
  bindSessionTilt();
}

function bindSessionTilt() {
  const card = view.querySelector(".session-glance");
  if (!card || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = card.getBoundingClientRect();
    const horizontal = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const vertical = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    card.style.setProperty("--tilt-x", `${(horizontal * 1.35).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(-vertical * 1.15).toFixed(2)}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
}

function normalizeSearchText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLocaleLowerCase();
}
function csvCell(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  const safe = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
function exportTableCsv(table) {
  const heading = table.tHead?.rows[0];
  const body = table.tBodies[0];
  if (!heading || !body) return;
  const visibleRows = [...body.rows].filter((row) => !row.hidden && !row.classList.contains("table-filter-empty") && !row.querySelector(".empty-state"));
  if (!visibleRows.length) return notify("Bảng hiện tại không có dòng dữ liệu để xuất.");
  const readCell = (cell) => {
    const copy = cell.cloneNode(true);
    copy.querySelectorAll("button, svg, [aria-hidden='true']").forEach((node) => node.remove());
    return (copy.innerText || copy.textContent || "").replace(/\s+/g, " ").trim();
  };
  const headerRow = [...heading.cells].map((cell) => csvCell(readCell(cell))).join(",");
  const records = visibleRows.map((row) => [...row.cells].map((cell) => csvCell(readCell(cell))).join(","));
  const blob = new Blob(["\uFEFF", [headerRow, ...records].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const objectURL = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectURL;
  anchor.download = `acci-${location.hash.slice(1) || "overview"}-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
  audit("Xuất CSV bảng", "PROJECT", location.hash.slice(1) || "overview", `${visibleRows.length} dòng đã lọc`);
  saveState();
  notify(`Đã tải ${visibleRows.length} dòng CSV đang hiển thị.`);
}
function bindTableTools() {
  view.querySelectorAll("table[data-table-tools]").forEach((table, index) => {
    const body = table.tBodies[0];
    const wrapper = table.closest(".table-wrap");
    const header = table.tHead?.rows[0];
    if (!body || !wrapper || !header) return;
    const rows = [...body.rows].filter((row) => !row.querySelector(".empty-state"));
    const toolbar = document.createElement("div");
    toolbar.className = "table-tools";
    const label = document.createElement("label");
    label.className = "table-search";
    label.htmlFor = `table-search-${index}`;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 4.5 4.5"></path>';
    const input = document.createElement("input");
    input.id = `table-search-${index}`;
    input.type = "search";
    input.placeholder = "Tìm trong bảng...";
    input.setAttribute("aria-label", "Tìm trong bảng...");
    label.append(icon, input);
    const status = document.createElement("span");
    status.className = "table-tools-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const exportButton = document.createElement("button");
    exportButton.type = "button";
    exportButton.className = "button secondary table-export";
    exportButton.title = "Tải CSV của các dòng đang hiển thị";
    exportButton.textContent = "Tải CSV";
    toolbar.append(label, status, exportButton);
    wrapper.before(toolbar);

    const emptyRow = document.createElement("tr");
    emptyRow.className = "table-filter-empty";
    emptyRow.hidden = true;
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = header.cells.length;
    emptyCell.className = "empty-state";
    emptyCell.textContent = "Không tìm thấy dòng phù hợp.";
    emptyRow.append(emptyCell);
    body.append(emptyRow);

    const update = () => {
      const query = normalizeSearchText(input.value.trim());
      let visible = 0;
      rows.forEach((row) => {
        const matches = !query || normalizeSearchText(row.innerText || row.textContent).includes(query);
        row.hidden = !matches;
        if (matches) visible += 1;
      });
      emptyRow.hidden = !query || visible > 0 || rows.length === 0;
      status.textContent = `Hiển thị ${visible} / ${rows.length} dòng`;
      exportButton.disabled = visible === 0;
    };
    input.addEventListener("input", update);
    exportButton.addEventListener("click", () => exportTableCsv(table));
    update();
  });
}

const commandItems = [
  { route: "overview", title: "Tổng quan", detail: "Chỉ số, lịch thi và hàng đợi công việc", keywords: "overview dashboard home" },
  { route: "registration", title: "Đợt đăng ký", detail: "Tạo hồ sơ và quản lý danh sách thí sinh", keywords: "registration batch candidate create" },
  { route: "payments", title: "Thanh toán & đối soát", detail: "Ghi nhận khoản thu và rà soát giao dịch", keywords: "payment reconcile receipt money" },
  { route: "schedule", title: "Lịch thi & phiếu dự thi", detail: "Phòng thi, phân công và phiếu dự thi", keywords: "schedule exam room invigilator ticket" },
  { route: "extensions", title: "Yêu cầu gia hạn", detail: "Kiểm tra điều kiện và xử lý gia hạn", keywords: "extension approve reschedule" },
  { route: "results", title: "Kết quả & chứng chỉ", detail: "Nhập kết quả và theo dõi giao chứng chỉ", keywords: "result certificate delivery" },
  { route: "admin", title: "Phân công nhân viên", detail: "Nhân sự và phạm vi vai trò", keywords: "staff access role administration" },
];
const commandDialog = document.querySelector("#command-dialog");
const commandInput = document.querySelector("#command-input");
const commandResults = document.querySelector("#command-results");
const ticketDialog = document.querySelector("#ticket-dialog");
const ticketPreview = document.querySelector("#ticket-preview");
const ticketPrintButton = document.querySelector("#ticket-print");
function commandText(value) { return window.ACCII18n?.t(value) || value; }
function openTicketPreview(ticketId) {
  const ticket = getTicket(ticketId);
  const relation = ticket && getEntry(ticket.entryId);
  const exam = ticket && getExam(ticket.examId);
  if (!ticket || !relation || !exam) return notify("Không tìm thấy dữ liệu phiếu dự thi.");
  const startTime = new Intl.DateTimeFormat(appLocale(), { timeStyle: "short" }).format(new Date(exam.startsAt));
  const endTime = new Intl.DateTimeFormat(appLocale(), { timeStyle: "short" }).format(new Date(exam.endsAt));
  const active = ticket.status === "HIEU_LUC";
  ticketPreview.innerHTML = `<article class="ticket-sheet">
    <div class="ticket-sheet-header"><div class="ticket-brand"><img src="assets/branding/favicon.svg" width="34" height="34" alt=""/><span><strong>ACCI</strong><small>TRUNG TÂM KHẢO THÍ</small></span></div><span class="ticket-stamp">BẢN XEM TRƯỚC</span></div>
    <div class="ticket-rule"></div>
    <p class="ticket-kicker">PHIẾU DỰ THI · ${esc(exam.certificateType)}</p>
    <h2 class="ticket-candidate">${esc(relation.entry.candidateName)}</h2>
    <p class="ticket-exam-name">${esc(exam.name)}</p>
    <div class="ticket-number-block"><span>Mã phiếu dự thi</span><strong>${esc(ticket.id)}</strong></div>
    <dl class="ticket-detail-grid">
      <div><dt>Ngày thi</dt><dd>${esc(dayText(exam.startsAt))}</dd></div>
      <div><dt>Giờ thi</dt><dd>${esc(startTime)}–${esc(endTime)}</dd></div>
      <div><dt>Địa điểm</dt><dd>${esc(exam.room)}</dd></div>
      <div><dt>Mã đợt đăng ký</dt><dd>${esc(relation.batch.id)}</dd></div>
      <div><dt>Ngày phát hành</dt><dd>${esc(dateTimeText(ticket.issuedAt))}</dd></div>
      <div><dt>Trạng thái phiếu</dt><dd>${simpleBadge(ticket.status)}</dd></div>
    </dl>
    ${ticket.exceptionReason ? `<div class="ticket-exception"><strong>Ghi chú ngoại lệ</strong><span>${esc(ticket.exceptionReason)}</span></div>` : ""}
    <div class="ticket-sheet-footer"><span>Vui lòng kiểm tra ngày, giờ và phòng thi trước khi đến.</span><strong>Bản xem trước · chưa có giá trị dự thi</strong></div>
  </article>`;
  ticketPrintButton.disabled = !active;
  ticketPrintButton.title = active ? "In hoặc lưu phiếu xem trước thành PDF" : "Phiếu đã được thay thế hoặc hủy nên không thể in";
  if (!ticketDialog.open) ticketDialog.showModal();
}
document.querySelector("#ticket-dialog-close")?.addEventListener("click", () => ticketDialog.close());
document.querySelector("#ticket-dialog-cancel")?.addEventListener("click", () => ticketDialog.close());
ticketDialog?.addEventListener("click", (event) => { if (event.target === ticketDialog) ticketDialog.close(); });
ticketPrintButton?.addEventListener("click", () => { if (!ticketPrintButton.disabled) window.print(); });
function renderCommandResults(query = "") {
  const normalized = query.trim().toLocaleLowerCase();
  const matches = commandItems.filter((item) => isAllowed(item.route) && `${item.title} ${item.detail} ${item.keywords}`.toLocaleLowerCase().includes(normalized));
  if (!matches.length) {
    commandResults.innerHTML = `<p class="command-empty">${commandText("Không tìm thấy trang phù hợp.")}</p>`;
    return;
  }
  const currentRoute = location.hash.slice(1) || "overview";
  commandResults.innerHTML = matches.map((item) => {
    const index = String(commandItems.indexOf(item) + 1).padStart(2, "0");
    const current = item.route === currentRoute ? ' aria-current="page"' : "";
    return `<button class="command-option" type="button" data-command-route="${item.route}"${current}>
      <span class="command-option-index" aria-hidden="true">${index}</span>
      <span class="command-option-copy"><strong>${commandText(item.title)}</strong><small>${commandText(item.detail)}</small></span>
      <span class="command-option-arrow" aria-hidden="true">↵</span>
    </button>`;
  }).join("");
  commandResults.querySelectorAll("[data-command-route]").forEach((button) => button.addEventListener("click", () => {
    const destination = button.dataset.commandRoute;
    commandDialog.close();
    if (location.hash === `#${destination}`) route();
    else location.hash = destination;
  }));
}
function openCommandMenu() {
  if (commandDialog.open) return;
  commandInput.value = "";
  renderCommandResults();
  commandDialog.showModal();
  requestAnimationFrame(() => commandInput.focus());
}
document.querySelector("#command-trigger")?.addEventListener("click", openCommandMenu);
document.querySelector("#command-close")?.addEventListener("click", () => commandDialog.close());
commandInput?.addEventListener("input", () => renderCommandResults(commandInput.value));
commandInput?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    const first = commandResults.querySelector("[data-command-route]");
    if (first) { event.preventDefault(); first.focus(); }
  }
  if (event.key === "Enter") {
    const first = commandResults.querySelector("[data-command-route]");
    if (first) { event.preventDefault(); first.click(); }
  }
});
commandResults?.addEventListener("keydown", (event) => {
  const options = [...commandResults.querySelectorAll("[data-command-route]")];
  const index = options.indexOf(document.activeElement);
  if (event.key === "ArrowDown" && options.length) { event.preventDefault(); options[(index + 1) % options.length].focus(); }
  if (event.key === "ArrowUp" && options.length) {
    event.preventDefault();
    if (index <= 0) commandInput.focus();
    else options[index - 1].focus();
  }
});
commandDialog?.addEventListener("click", (event) => { if (event.target === commandDialog) commandDialog.close(); });
commandDialog?.addEventListener("close", () => document.querySelector("#command-trigger")?.focus());
document.addEventListener("keydown", (event) => {
  const isTyping = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (commandDialog.open) commandDialog.close(); else openCommandMenu();
  } else if (event.key === "/" && !isTyping && !commandDialog.open) {
    event.preventDefault();
    openCommandMenu();
  }
});

/* ===== views/overview.js ===== */
function overview() {
  const roleActions = {
    TIEP_NHAN: [{ route: "registration", label: "Tạo đợt đăng ký" }, { route: "results", label: "Tra cứu chứng chỉ" }],
    KE_TOAN: [{ route: "payments", label: "Mở đối soát" }, { route: "extensions", label: "Theo dõi phí gia hạn" }],
    DIEU_PHOI: [{ route: "schedule", label: "Quản lý lịch thi" }],
    NHAP_LIEU: [{ route: "results", label: "Nhập kết quả" }],
    QUAN_TRI: [{ route: "admin", label: "Danh mục nhân viên" }],
  }[activeStaff.role] || [];
  const actionLinks = roleActions.map((action, index) => `<a class="button ${index ? "secondary" : ""}" href="#${action.route}">${index ? "" : '<span aria-hidden="true">＋</span>'}${esc(action.label)}${index ? ' <span aria-hidden="true">↗</span>' : ""}</a>`).join("");
  const steps = [
    ["registration", "01", "Tiếp nhận", "Đợt đăng ký"], ["payments", "02", "Đối soát", "Khoản thu"],
    ["schedule", "03", "Tổ chức thi", "Lịch & phiếu"], ["extensions", "04", "Điều chỉnh", "Gia hạn"],
    ["results", "05", "Hoàn tất", "Kết quả & chứng chỉ"],
  ].filter(([routeName]) => isAllowed(routeName));
  const workflow = steps.map(([routeName, number, label, note]) => `<a class="workflow-step" href="#${routeName}"><span class="workflow-number">${number}</span><span class="workflow-copy"><strong>${label}</strong><small>${note}</small></span><span class="workflow-arrow" aria-hidden="true">↗</span></a>`).join("");
  const unpaid = state.batches.filter((batch) => ["CHO_THANH_TOAN", "THANH_TOAN_MOT_PHAN", "CHO_DOI_SOAT", "QUA_HAN_XU_LY"].includes(batch.status)).length;
  const pendingDiscounts = state.batches.filter((batch) => batch.discountApproval?.status === "CHO_DUYET").length;
  const dueSoon = state.batches.filter((batch) => !["DA_THANH_TOAN", "DA_HUY"].includes(batch.status) && new Date(batch.paymentDeadline) > new Date() && new Date(batch.paymentDeadline) - Date.now() <= DAY_MS).length;
  const waiting = state.extensions.filter((item) => ["CHO_KE_TOAN", "CHO_DUYET", "CHO_THANH_TOAN"].includes(item.status)).length;
  const certs = state.certificates.filter((item) => item.status === "CHO_GIAO").length;
  const collected = state.payments.filter((payment) => payment.status === "THANH_CONG").reduce((sum, payment) => sum + payment.amount, 0);
  const eligibleResults = state.tickets.filter((ticket) => ticket.status === "HIEU_LUC" && new Date(getExam(ticket.examId)?.endsAt || 0) < new Date() && !state.results.some((result) => result.entryId === ticket.entryId)).length;
  const upcomingExams = state.exams.filter((exam) => new Date(exam.startsAt) > new Date()).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const nextSession = upcomingExams[0];
  const metricsByRole = {
    TIEP_NHAN: [["Đợt đăng ký", state.batches.length, "hồ sơ đang theo dõi", "▤"], ["Gia hạn cần xử lý", waiting, "yêu cầu đang chờ", "↗"], ["Chứng chỉ chờ giao", certs, "hồ sơ cần bàn giao", "✓"]],
    KE_TOAN: [["Chờ thu / đối soát", unpaid, `${dueSoon} hồ sơ đến hạn trong 24 giờ`, "₫"], ["Giảm giá chờ duyệt", pendingDiscounts, "đề nghị cần quyết định độc lập", "↗"], ["Tổng đã thu", money(collected), "giao dịch thành công", "✓"]],
    DIEU_PHOI: [["Kỳ thi sắp tới", upcomingExams.length, "lịch cần theo dõi", "▤"], ["Lịch cần xác nhận", state.exams.filter((exam) => exam.status === "DU_KIEN").length, "phương án đang chờ chốt", "↗"], ["Chỗ thi đã giữ", upcomingExams.reduce((sum, exam) => sum + activeEntriesForExam(exam.id), 0), "trên các kỳ thi sắp tới", "✓"]],
    NHAP_LIEU: [["Chờ nhập kết quả", eligibleResults, "phiếu thuộc kỳ đã kết thúc", "▤"], ["Kết quả đã nhập", state.results.length, "lượt thi đã ghi nhận", "✓"], ["Chứng chỉ đã tạo", state.certificates.length, "hồ sơ đủ điều kiện", "↗"]],
    QUAN_TRI: [["Nhân viên", STAFF_ACCOUNTS.length, "hồ sơ được phân vai", "▤"], ["Kỳ thi sắp tới", upcomingExams.length, "lịch đang theo dõi", "↗"], ["Lịch chờ xác nhận", state.exams.filter((exam) => exam.status === "DU_KIEN").length, "phương án đang chờ chốt", "✓"]],
  };
  const metricItems = (metricsByRole[activeStaff.role] || []).map(([label, value, note, icon]) => metric(label, value, note, icon)).join("");
  const queueByRole = {
    TIEP_NHAN: [["registration", "Tiếp nhận hồ sơ", `${state.batches.length} đợt đăng ký`, state.batches.length], ["extensions", "Yêu cầu gia hạn", `${waiting} yêu cầu đang chờ`, waiting], ["results", "Bàn giao chứng chỉ", `${certs} hồ sơ chờ bàn giao`, certs]],
    KE_TOAN: [["payments", "Khoản thu cần theo dõi", `${unpaid} đợt · ${dueSoon} đến hạn trong 24 giờ`, unpaid], ["payments", "Đề nghị giảm giá", `${pendingDiscounts} yêu cầu chờ duyệt`, pendingDiscounts], ["extensions", "Gia hạn cần ghi nhận", `${state.extensions.filter((item) => ["CHO_KE_TOAN", "CHO_THANH_TOAN"].includes(item.status)).length} yêu cầu chờ xử lý`, state.extensions.filter((item) => ["CHO_KE_TOAN", "CHO_THANH_TOAN"].includes(item.status)).length]],
    DIEU_PHOI: [["schedule", "Lịch thi sắp tới", `${upcomingExams.length} kỳ thi`, upcomingExams.length], ["schedule", "Lịch cần xác nhận", `${state.exams.filter((exam) => exam.status === "DU_KIEN").length} phương án`, state.exams.filter((exam) => exam.status === "DU_KIEN").length]],
    NHAP_LIEU: [["results", "Chờ nhập kết quả", `${eligibleResults} phiếu đủ điều kiện`, eligibleResults], ["results", "Kết quả đã nhập", `${state.results.length} lượt thi`, state.results.length]],
    QUAN_TRI: [["admin", "Phạm vi nhân viên", `${STAFF_ACCOUNTS.length} hồ sơ · 4 vai trò nghiệp vụ + quản trị`, STAFF_ACCOUNTS.length]],
  };
  const queueItems = (queueByRole[activeStaff.role] || []).map(([routeName, label, note, count], index) => `<a class="queue-item" href="#${routeName}"><span class="queue-mark ${index % 2 ? "queue-mark-amber" : "queue-mark-blue"}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span><span class="queue-copy"><strong>${label}</strong><small>${note}</small></span><span class="queue-count">${count}</span></a>`).join("");
  const canViewSchedule = ["TIEP_NHAN", "KE_TOAN", "DIEU_PHOI"].includes(activeStaff.role);
  const canViewRecentBatches = ["TIEP_NHAN", "KE_TOAN"].includes(activeStaff.role);
  const canViewPaymentAmounts = activeStaff.role === "KE_TOAN";
  const nextExams = upcomingExams.slice(0, 4).map((exam) => `<tr><td><span class="primary-text">${esc(exam.name)}</span><span class="secondary-text">${esc(exam.id)} · ${esc(exam.room)}</span></td><td>${dateTimeText(exam.startsAt)}</td><td>${activeEntriesForExam(exam.id)} / ${exam.capacity}<div class="progress-track"><span style="width:${Math.min(100, activeEntriesForExam(exam.id) / exam.capacity * 100)}%"></span></div></td><td>${money(exam.fee)}</td></tr>`).join("");
  const recentRows = [...state.batches].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((batch) => `<tr><td><span class="primary-text">${esc(batch.id)}</span><span class="secondary-text">${esc(batch.customer.name)}</span></td><td>${batch.entries.length}</td>${canViewPaymentAmounts ? `<td>${money(totalDue(batch))}</td><td>${money(successfulBatchPayments(batch.id))}</td>` : ""}<td>${badge(batchLabel(batch.status)[0], batchLabel(batch.status)[1])}</td></tr>`).join("");
  const recentBatchColumns = canViewPaymentAmounts ? "5" : "3";
  const recentDueHeading = canViewPaymentAmounts ? "<th>Phải thu</th>" : "";
  const recentPaymentHeading = canViewPaymentAmounts ? "<th>Đã thu</th>" : "";
  const recentBatchesPanel = canViewRecentBatches ? `<section class="card overview-lower">${cardTitle("Đợt đăng ký gần đây", canViewPaymentAmounts ? "Theo dõi số phải thu, số đã thu và trạng thái" : "Theo dõi trạng thái hồ sơ")}<div class="table-wrap"><table data-table-tools><thead><tr><th>Mã đợt / khách hàng</th><th>Thí sinh</th>${recentDueHeading}${recentPaymentHeading}<th>Trạng thái</th></tr></thead><tbody>${recentRows || `<tr><td colspan="${recentBatchColumns}" class="empty-state">Chưa có dữ liệu.</td></tr>`}</tbody></table></div></section>` : "";
  const visibleAudits = state.audit.filter((item) => item.actorId === activeStaff.id).slice(0, 6);
  const audits = visibleAudits.map((item) => `<tr><td>${dateTimeText(item.at)}</td><td>${esc(item.actorName || "Hệ thống")}</td><td>${esc(item.action)}</td><td>${esc(item.entityId)}</td><td>${esc(item.detail)}</td></tr>`).join("");
  const activityPanel = visibleAudits.length ? `<section class="card overview-lower">${cardTitle("Nhật ký thao tác gần đây", "Hoạt động trong phạm vi tài khoản")}<div class="table-wrap"><table data-table-tools><thead><tr><th>Thời điểm</th><th>Nhân viên</th><th>Thao tác</th><th>Mã hồ sơ</th><th>Ghi chú</th></tr></thead><tbody>${audits}</tbody></table></div></section>` : "";
  const nextSessionLink = isAllowed("schedule") ? '<a href="#schedule" class="session-glance-link">Mở lịch thi <span aria-hidden="true">↗</span></a>' : "";
  const sessionCapacity = activeStaff.role === "QUAN_TRI" || !nextSession ? "" : `<div class="session-glance-capacity"><span>Chỗ đã giữ</span><strong>${activeEntriesForExam(nextSession.id)} / ${nextSession.capacity}</strong></div>`;
  const sessionContent = nextSession ? `<div class="session-glance-top"><span class="session-glance-label">MIMO · KỲ THI KẾ TIẾP</span><span class="session-glance-status"><span class="live-dot" aria-hidden="true"></span>${esc(nextSession.status === "DA_XAC_NHAN" ? "Đã xác nhận" : "Đang chuẩn bị")}</span></div><p class="session-glance-date">${esc(dayText(nextSession.startsAt))}</p><h2>${esc(nextSession.name)}</h2><p class="session-glance-code">${esc(nextSession.id)}</p><div class="session-glance-meta"><span>${dateTimeText(nextSession.startsAt)}</span><span>${esc(nextSession.room)}</span></div>${sessionCapacity}${nextSessionLink}` : `<div class="session-glance-empty"><span class="session-glance-label">MIMO · LỊCH THI</span><h2>Chưa có kỳ thi sắp tới</h2><p>Các lịch sắp tới sẽ hiển thị tại đây.</p>${nextSessionLink}</div>`;
  return `<section class="welcome-hero" aria-labelledby="welcome-title"><div class="welcome-copy"><p class="welcome-eyebrow"><span class="welcome-eyebrow-dot" aria-hidden="true"></span> TRUNG TÂM KHẢO THÍ ACCI <span class="eyebrow-divider" aria-hidden="true">/</span> KHÔNG GIAN ĐIỀU HÀNH</p><h1 id="welcome-title">Mọi kỳ thi,<br /><em>đúng một nhịp.</em></h1><p class="welcome-description">Theo dõi đăng ký, lịch thi và kết quả trong một quy trình rõ ràng, để đội ngũ luôn biết việc tiếp theo.</p><div class="welcome-actions">${actionLinks}</div><div class="welcome-footnote"><span class="live-dot" aria-hidden="true"></span><span>${esc(activeStaff.title)}</span><span aria-hidden="true">·</span><span>${esc(activeStaff.id)}</span></div></div><div class="welcome-art"><div class="art-sun"></div><div class="art-ring art-ring-one"></div><div class="art-ring art-ring-two"></div><img class="architecture-model" src="assets/illustrations/exam-centre-model.svg" alt="" aria-hidden="true" width="520" height="350" decoding="async" /><article class="session-glance" aria-label="Kỳ thi sắp tới"><img class="mascot-mimo" src="assets/illustrations/mascot-mimo.png" alt="Mimo, cú mèo khối đồ chơi cầm phiếu dự thi." width="1312" height="1199" decoding="async" fetchpriority="high" /><div class="session-glance-copy">${sessionContent}</div></article></div></section>
    <nav class="workflow-path" aria-label="Quy trình khảo thí"><div class="workflow-intro"><span class="page-kicker">HÀNH TRÌNH NGHIỆP VỤ</span><strong>${esc(activeStaff.title)}</strong><small>Luồng công việc được phân công</small></div>${workflow}</nav>
    <section class="grid cards" aria-label="Chỉ số vận hành">${metricItems}</section>
    <section class="dashboard-grid">${canViewSchedule ? `<article class="card"><div class="card-title card-toolbar"><div><h2>Lịch thi sắp tới</h2><small>Phòng, thời gian và tình trạng giữ chỗ</small></div>${isAllowed("schedule") ? '<a class="card-link" href="#schedule">Mở lịch <span aria-hidden="true">↗</span></a>' : ""}</div><div class="table-wrap"><table><thead><tr><th>Kỳ thi / phòng</th><th>Thời gian</th><th>Đã giữ chỗ</th><th>Lệ phí</th></tr></thead><tbody>${nextExams || '<tr><td colspan="4" class="empty-state">Chưa có kỳ thi sắp tới.</td></tr>'}</tbody></table></div></article>` : ""}<article class="card queue-card"><div class="card-title"><div><h2>Hàng đợi công việc</h2><small>${esc(activeStaff.title)}</small></div></div><div class="queue-list">${queueItems || '<p class="empty-state">Không có công việc đang chờ.</p>'}</div><div class="queue-foot"><span class="live-dot" aria-hidden="true"></span>Danh sách theo phạm vi công việc</div></article></section>
    ${recentBatchesPanel}${activityPanel}`;
}

/* ===== views/registration.js ===== */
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

/* ===== views/payments.js ===== */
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

/* ===== views/schedule.js ===== */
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

/* ===== views/extensions.js ===== */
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

/* ===== views/results.js ===== */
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

/* ===== views/administration.js ===== */
function administration() {
  const en = window.ACCII18n?.locale?.startsWith("en");
  const t = (vi, english) => en ? english : vi;
  const roleNames = {
    TIEP_NHAN: t("Tiếp nhận", "Intake"),
    KE_TOAN: t("Kế toán", "Accounting"),
    DIEU_PHOI: t("Điều phối", "Scheduling"),
    NHAP_LIEU: t("Nhập liệu kết quả", "Results entry"),
    QUAN_TRI: t("Quản trị", "Administrator"),
  };
  const routeLabels = {
    overview: t("Tổng quan", "Overview"),
    registration: t("Đợt đăng ký", "Registration"),
    payments: t("Thanh toán", "Payments"),
    schedule: t("Lịch & phiếu dự thi", "Schedule & tickets"),
    extensions: t("Gia hạn", "Extensions"),
    results: t("Kết quả & chứng chỉ", "Results & certificates"),
    admin: t("Quản trị", "Administration"),
  };
  const roles = Object.keys(roleNames);
  const rows = staffDirectory.map((staff) => {
    const areas = (ROLE_ROUTES[staff.role] || []).filter((area) => area !== "overview").map((area) => routeLabels[area]).join(" · ") || "—";
    const isSelf = staff.id === activeStaff?.id;
    const roleOptions = roles.map((role) => `<option value="${role}" ${staff.role === role ? "selected" : ""}>${esc(roleNames[role])}</option>`).join("");
    return `<tr>
      <td><span class="primary-text">${esc(staff.name)}</span><span class="secondary-text">${esc(staff.id)} · ${esc(staff.initials)}</span></td>
      <td><span class="primary-text">${esc(staff.username || "")}</span></td>
      <td>${esc(staff.title)}</td>
      <td><label class="sr-only" for="role-${esc(staff.id)}">${t("Vai trò", "Role")} · ${esc(staff.name)}</label><select id="role-${esc(staff.id)}" data-staff-role="${esc(staff.id)}" ${isSelf ? "disabled" : ""}>${roleOptions}</select><span class="secondary-text">${esc(areas)}</span><label class="sr-only" for="password-${esc(staff.id)}">${t("Mật khẩu mới", "New password")} · ${esc(staff.name)}</label><input class="staff-password-reset" id="password-${esc(staff.id)}" data-staff-password="${esc(staff.id)}" type="password" autocomplete="new-password" minlength="12" maxlength="128" placeholder="${t("Đặt lại mật khẩu (tùy chọn)", "Reset password (optional)")}" ${isSelf ? "disabled" : ""} /></td>
      <td>${staff.active ? badge(t("Đang hoạt động", "Active"), "paid") : badge(t("Đã vô hiệu hóa", "Disabled"), "cancelled")}</td>
      <td><div class="table-actions"><button class="button ghost" type="button" data-save-staff-role="${esc(staff.id)}" ${isSelf || staff.role === "QUAN_TRI" && staff.active && staffDirectory.filter((item) => item.active && item.role === "QUAN_TRI").length === 1 ? "disabled" : ""}>${t("Lưu vai trò", "Save role")}</button><button class="button ghost ${staff.active ? "danger" : ""}" type="button" data-toggle-staff="${esc(staff.id)}" ${isSelf || staff.role === "QUAN_TRI" && staff.active && staffDirectory.filter((item) => item.active && item.role === "QUAN_TRI").length === 1 ? "disabled" : ""}>${staff.active ? t("Vô hiệu hóa", "Disable") : t("Kích hoạt", "Activate")}</button></div></td>
    </tr>`;
  }).join("");
  const accountRows = rows || `<tr><td colspan="6" class="empty-state">${t("Chưa có tài khoản nhân viên.", "No staff accounts yet.")}</td></tr>`;
  const createForm = `<section class="card"><form id="staff-create-form">
      ${cardTitle(t("Tạo tài khoản nhân viên", "Create staff account"), t("Mật khẩu được băm trước khi lưu", "Password is hashed before storage"))}
      <div class="form-grid">
        <div class="field"><label for="staff-name">${t("Họ tên", "Full name")} <span class="required">*</span></label><input id="staff-name" name="name" autocomplete="name" maxlength="100" required /></div>
        <div class="field"><label for="staff-title">${t("Chức danh", "Job title")} <span class="required">*</span></label><input id="staff-title" name="title" maxlength="80" required /></div>
        <div class="field"><label for="staff-username">${t("Tên đăng nhập", "Username")} <span class="required">*</span></label><input id="staff-username" name="username" autocomplete="off" pattern="[A-Za-z0-9._-]{3,32}" minlength="3" maxlength="32" required /><span class="field-hint">${t("3–32 ký tự: chữ, số, dấu chấm, _ hoặc -", "3–32 characters: letters, numbers, dot, underscore or hyphen")}</span></div>
        <div class="field"><label for="staff-password">${t("Mật khẩu khởi tạo", "Initial password")} <span class="required">*</span></label><input id="staff-password" name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required /><span class="field-hint">${t("Tối thiểu 12 ký tự; gửi cho nhân viên qua kênh riêng.", "At least 12 characters; share it with the employee through a separate channel.")}</span></div>
        <div class="field full"><label for="staff-role">${t("Vai trò", "Role")} <span class="required">*</span></label><select id="staff-role" name="role" required>${roles.map((role) => `<option value="${role}">${esc(roleNames[role])}</option>`).join("")}</select></div>
      </div>
      <div class="form-actions"><button class="button" type="submit">${t("Tạo tài khoản", "Create account")}</button></div>
    </form></section>`;
  return `${pageHeader(t("Tài khoản & phân quyền", "Accounts & access"), t("Cấp vai trò theo nhiệm vụ; quản trị tài khoản tách khỏi thao tác nghiệp vụ.", "Assign roles by responsibility; account administration is separated from operational work."))}
    <div class="grid two admin-account-layout">
      ${createForm}
      <aside class="card">${cardTitle(t("Phân tách trách nhiệm", "Separation of duties"), t("Quyền được kiểm tra ở máy chủ", "Permissions are enforced by the server"))}
        <div class="split-line"><span>${t("Tiếp nhận", "Intake")}</span><strong>${t("Đăng ký · gia hạn · giao chứng chỉ", "Registration · extensions · delivery")}</strong></div>
        <div class="split-line"><span>${t("Kế toán", "Accounting")}</span><strong>${t("Thanh toán · đối soát · phí gia hạn", "Payments · reconciliation · extension fees")}</strong></div>
        <div class="split-line"><span>${t("Điều phối", "Scheduling")}</span><strong>${t("Kỳ thi · phòng · phiếu dự thi", "Exams · rooms · admission tickets")}</strong></div>
        <div class="split-line"><span>${t("Nhập liệu", "Results")}</span><strong>${t("Kết quả · điều kiện cấp chứng chỉ", "Results · certificate eligibility")}</strong></div>
        <div class="split-line"><span>${t("Quản trị", "Administration")}</span><strong>${t("Tài khoản · vai trò · trạng thái", "Accounts · roles · account status")}</strong></div>
        <p class="field-hint">${t("Vô hiệu hóa tài khoản sẽ thu hồi phiên đăng nhập; lịch sử nghiệp vụ vẫn được giữ.", "Disabling an account revokes its sessions; business history is retained.")}</p>
      </aside>
    </div>
    <section class="card overview-lower"><div class="card-title"><div><h2>${t("Danh mục nhân viên", "Staff directory")}</h2><small>${t(`${staffDirectory.length} tài khoản`, `${staffDirectory.length} accounts`)}</small></div></div>
      <div class="table-wrap"><table><thead><tr><th>${t("Nhân viên / mã", "Staff / ID")}</th><th>${t("Tài khoản", "Account")}</th><th>${t("Chức danh", "Job title")}</th><th>${t("Vai trò / khu vực", "Role / areas")}</th><th>${t("Trạng thái", "Status")}</th><th>${t("Thao tác", "Actions")}</th></tr></thead><tbody>${accountRows}</tbody></table></div>
    </section>`;
}

async function refreshStaffDirectory() {
  const result = await apiRequest("/api/staff");
  staffDirectory = result.staff;
}

function bindAdministration() {
  const form = document.querySelector("#staff-create-form");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("[type=submit]");
    const data = new FormData(form);
    button.disabled = true;
    try {
      await apiRequest("/api/staff", {
        method: "POST",
        body: JSON.stringify({ username: data.get("username"), name: data.get("name"), title: data.get("title"), password: data.get("password"), role: data.get("role") }),
      });
      await refreshStaffDirectory();
      notify(window.ACCII18n?.locale?.startsWith("en") ? "Staff account created." : "Đã tạo tài khoản nhân viên.");
      route();
    } catch (error) {
      notify(error.message || "Không thể tạo tài khoản.");
    } finally {
      button.disabled = false;
    }
  });
  document.querySelectorAll("[data-save-staff-role]").forEach((button) => button.addEventListener("click", async () => {
    const staff = staffDirectory.find((item) => item.id === button.dataset.saveStaffRole);
    const select = document.querySelector(`[data-staff-role="${CSS.escape(button.dataset.saveStaffRole)}"]`);
    const password = document.querySelector(`[data-staff-password="${CSS.escape(button.dataset.saveStaffRole)}"]`);
    if (!staff || !select || !password) return;
    const nextPassword = password.value;
    if (nextPassword && (nextPassword.length < 12 || nextPassword.length > 128)) {
      notify(window.ACCII18n?.locale?.startsWith("en") ? "A new password must contain 12–128 characters." : "Mật khẩu mới cần từ 12 đến 128 ký tự.");
      password.focus();
      return;
    }
    if (select.value === staff.role && !nextPassword) {
      notify(window.ACCII18n?.locale?.startsWith("en") ? "There are no account changes to save." : "Tài khoản chưa có thay đổi để lưu.");
      return;
    }
    const update = { role: select.value, active: staff.active };
    if (nextPassword) update.password = nextPassword;
    button.disabled = true;
    try {
      const result = await apiRequest(`/api/staff/${encodeURIComponent(staff.id)}`, { method: "PATCH", body: JSON.stringify(update) });
      await refreshStaffDirectory();
      const en = window.ACCII18n?.locale?.startsWith("en");
      notify(result.sessionsRevoked
        ? (en ? "Account updated; existing sessions were revoked." : "Đã cập nhật tài khoản và thu hồi các phiên cũ.")
        : (en ? "Account updated." : "Đã cập nhật tài khoản."));
      route();
    } catch (error) {
      notify(error.message || "Không thể cập nhật vai trò.");
      button.disabled = false;
    }
  }));
  document.querySelectorAll("[data-toggle-staff]").forEach((button) => button.addEventListener("click", async () => {
    const staff = staffDirectory.find((item) => item.id === button.dataset.toggleStaff);
    if (!staff) return;
    const en = window.ACCII18n?.locale?.startsWith("en");
    if (staff.active && !window.confirm(en ? `Disable ${staff.name}'s account and revoke all sessions?` : `Vô hiệu hóa tài khoản ${staff.name} và thu hồi mọi phiên đăng nhập?`)) return;
    button.disabled = true;
    try {
      await apiRequest(`/api/staff/${encodeURIComponent(staff.id)}`, { method: "PATCH", body: JSON.stringify({ role: staff.role, active: !staff.active }) });
      await refreshStaffDirectory();
      notify(en ? (staff.active ? "Account disabled; sessions revoked." : "Account activated.") : (staff.active ? "Đã vô hiệu hóa tài khoản và thu hồi phiên." : "Đã kích hoạt tài khoản."));
      route();
    } catch (error) {
      notify(error.message || "Không thể cập nhật tài khoản.");
      button.disabled = false;
    }
  }));
}

/* ===== app.js ===== */
function showLogin(message = "") {
  const workspace = document.querySelector("#app-shell");
  const login = document.querySelector("#login-screen");
  const error = document.querySelector("#login-error");
  workspace.hidden = true;
  login.hidden = false;
  error.textContent = message;
  error.hidden = !message;
  document.querySelector("#login-username")?.focus();
}

function showWorkspace() {
  document.querySelector("#login-screen").hidden = true;
  document.querySelector("#app-shell").hidden = false;
}

async function loadWorkspace() {
  try {
    const session = await apiRequest("/api/auth/me");
    activeStaff = session.staff;
    const result = await apiRequest("/api/state");
    state = result.state;
    stateRevision = result.revision;
    staffDirectory = activeStaff.role === "QUAN_TRI" ? (await apiRequest("/api/staff")).staff : [];
    backendReady = true;
    showWorkspace();
    initStaffSwitcher();
    route();
  } catch (error) {
    activeStaff = null;
    staffDirectory = [];
    state = null;
    backendReady = false;
    if (error.status === 401) {
      showLogin();
      return;
    }
    showLogin("Không kết nối được máy chủ. Chạy `python3 backend/server.py`, rồi mở lại trang tại http://127.0.0.1:8000.");
  }
}

function bindLogin() {
  const form = document.querySelector("#login-form");
  const button = document.querySelector("#login-submit");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const error = document.querySelector("#login-error");
    error.hidden = true;
    button.disabled = true;
    button.textContent = "Đang xác thực…";
    try {
      await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: data.get("username"), password: data.get("password") }),
      });
      form.reset();
      await loadWorkspace();
    } catch (requestError) {
      error.textContent = requestError.status === 401 ? "Tên đăng nhập hoặc mật khẩu chưa đúng." : requestError.message;
      error.hidden = false;
      document.querySelector("#login-password").focus();
    } finally {
      button.disabled = false;
      button.innerHTML = 'Đăng nhập <span aria-hidden="true">↗</span>';
    }
  });
}

bindLogin();
window.addEventListener("hashchange", () => { if (backendReady) route(); });
window.setInterval(() => { if (backendReady) sweepOverdue(); }, 60000);
loadWorkspace();
