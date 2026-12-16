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
