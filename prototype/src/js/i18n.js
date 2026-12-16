/* Lightweight, local Vietnamese/English UI strings for the ACCI prototype. */
(() => {
  const LANGUAGE_KEY = "acci-ui-language";
  const textPairs = window.ACCII18nMessages || [];
  const translations = new Map(textPairs);
  const textState = new WeakMap();
  const attributeState = new WeakMap();
  const supportedAttributes = ["title", "placeholder", "aria-label", "alt"];
  let language = "vi";
  try { language = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "vi"; } catch { /* Language preference is optional. */ }

  function locale() { return language === "en" ? "en-GB" : "vi-VN"; }
  function formatDate(match, time, day, month, year) {
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(time?.slice(0, 2) || 12), Number(time?.slice(3, 5) || 0));
    const options = time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" };
    return new Intl.DateTimeFormat("en-GB", options).format(date);
  }
  function englishText(value) {
    let result = value
      .replace(/(\d{1,2}):(\d{2}) (\d{1,2}) thg (\d{1,2}), (\d{4})/g, (match, h, m, d, mo, y) => formatDate(match, `${h}:${m}`, d, mo, y))
      .replace(/(\d{1,2}) thg (\d{1,2}), (\d{4})/g, (match, d, mo, y) => formatDate(match, "", d, mo, y))
      .replace(/([\d.]+)\s*₫/g, (_, amount) => `₫${Number(amount.replace(/\./g, "")).toLocaleString("en-GB")}`);
    result = result.replaceAll("Giám thị:", "Invigilators:").replaceAll("Mã lịch:", "Session ID:").replaceAll("PHIẾU DỰ THI", "ADMISSION TICKET");

    const transactionCount = result.match(/^(\d+) giao dịch$/);
    if (transactionCount) {
      const count = Number(transactionCount[1]);
      return `${count} transaction${count === 1 ? "" : "s"}`;
    }
    const importedCount = result.match(/^Đã thêm (\d+) thí sinh vào danh sách\.$/);
    if (importedCount) {
      const count = Number(importedCount[1]);
      return `Added ${count} candidate${count === 1 ? "" : "s"} to the list.`;
    }
    const csvCount = result.match(/^Đã tải (\d+) dòng CSV đang hiển thị\.$/);
    if (csvCount) {
      const count = Number(csvCount[1]);
      return `Downloaded ${count} visible CSV row${count === 1 ? "" : "s"}.`;
    }

    const dynamicRules = [
      [/^(\d+) hồ sơ · 4 vai trò nghiệp vụ \+ quản trị$/, "$1 staff profiles · four operational roles plus administration"],
      [/^Hiển thị (\d+) \/ (\d+) dòng$/, "Showing $1 of $2 rows"],
      [/^(\d+) hồ sơ đang lưu trên trình duyệt$/, "$1 batches stored in this browser"],
      [/^(\d+) hồ sơ đến hạn trong 24 giờ$/, "$1 batches due within 24 hours"],
      [/^(\d+) đợt cần theo dõi thanh toán$/, "$1 batches need payment follow-up"],
      [/^₫([\d,]+) đã thu thành công$/, "₫$1 collected successfully"],
      [/^(\d+) lịch sắp tới$/, "$1 upcoming sessions"],
      [/^(\d+) \/ (\d+) chỗ đã giữ$/, "$1 / $2 seats reserved"],
      [/^Đã giữ (\d+)% sức chứa$/, "$1% of capacity reserved"],
      [/^Hiện có (\d+) người duy nhất; cần trên (\d+) người và khách loại Đơn vị\.$/, "$1 unique candidates; more than $2 candidates and an organisation customer are required."],
      [/^Đủ điều kiện: (\d+) người duy nhất\. Mức trên ([\d,.]+)% cần ghi người duyệt và lý do\.$/, "Eligible: $1 unique candidates. Rates above $2% require an approver and a reason."],
      [/^(\d+) chỗ còn$/, "$1 seats available"],
      [/^(DOT-[\w-]+ · .+ · )còn (₫[\d,]+)$/, "$1$2 remaining"],
      [/^(\d+) giao dịch$/, "$1 transactions"],
      [/^(\d+) \/ (\d+) lần đã duyệt$/, "$1 / $2 approved extensions"],
      [/^Tạm tính (.+)$/, "Estimated total $1"],
      [/^(\d+) người có tên · phí gốc (.+) · giảm (.+) \((\d+)%\)\. Mỗi người được gắn kỳ thi riêng\.$/, "$1 named candidates · base fee $2 · discount $3 ($4%). Each candidate is assigned to an individual exam."],
      [/^Đã giữ (\d+) \/ (\d+) chỗ · (\d+) phiếu hiệu lực$/, "$1 / $2 seats reserved · $3 active tickets"],
      [/^(.+) (\d+) \/ (\d+) lần đã duyệt$/, "$1 $2 / $3 approved extensions"],
      [/^Có thể ghi thêm (.+)$/, "$1 available to record"],
      [/^Đã tạo (\d+) phiếu trong dữ liệu làm việc\.$/, "$1 tickets created in the workspace data."],
      [/^Đã tạo (DOT-[\w-]+); hạn thanh toán (.+)\.$/, "$1 created; payment due $2."],
      [/^Hạn thanh toán: (.+)$/, "Payment deadline: $1"],
      [/^Đã thu: (.+) · chờ đối soát: (.+)$/, "Collected: $1 · awaiting reconciliation: $2"],
      [/^Phí gốc (.+) · giảm (.+) \((\d+)%\)\. Khoản chuyển khoản chờ xác nhận đã được giữ chỗ trong tổng phải thu\.$/, "Base fee $1 · discount $2 ($3%). Transfers awaiting confirmation are reserved against the amount due."],
      [/^Hạn phát hành theo mốc T−14: (.+)\. (.+)$/, "Ticket issue window opens at T−14: $1. $2"],
      [/^Trùng phòng hoặc giám thị với lịch ([\w-]+); chọn thời gian hoặc phân công khác\.$/, "Room or invigilator conflicts with session $1; choose another time or assignment."],
      [/^Không thể xác nhận: phòng hoặc giám thị trùng với lịch ([\w-]+)\.$/, "Cannot confirm: the room or an invigilator conflicts with session $1."],
      [/^Đã tạo lịch dự kiến ([\w-]+)\. Xác nhận lịch để mở đăng ký\.$/, "Proposed session $1 created. Confirm it to open registration."],
      [/^Đã xác nhận lịch ([\w-]+); lịch này có thể được chọn khi đăng ký\.$/, "Session $1 confirmed and available for registration."],
      [/^Đã hủy lịch dự kiến ([\w-]+); phòng và giám thị được giải phóng\.$/, "Proposed session $1 cancelled; the room and invigilators are released."],
      [/^Tỷ lệ vượt trần ([\d,.]+)%\.$/, "The discount exceeds the $1% cap."],
      [/^Đơn vị có trên (\d+) người thi duy nhất mới đủ điều kiện đề xuất giảm\.$/, "An organisation must have more than $1 unique candidates to be eligible for a discount."],
      [/^Kiểm tra lại giờ thi, giám thị, lệ phí và sức chứa phòng\/lịch\.$/, "Check the session times, invigilators, fee and room/session capacity."],
      [/^Phí thường (.+) và trường hợp đặc biệt miễn phí là giả định đang chờ xác nhận chính sách\. Tệp đính kèm hiện chỉ lưu thông tin tệp, chưa tải lên hoặc kiểm chứng giấy tờ\.$/, "Standard fees and special-case fee waivers are assumptions pending policy approval. Attachments currently store file details only; documents are not uploaded or verified."],
      [/^(\d+) lượt · phải thu (.+)$/, "$1 attempts · amount due $2"],
      [/^Đã tạo (.+); hạn thanh toán (.+)\.$/, "$1 created; payment due $2."],
      [/^(\d+) đợt đăng ký$/, "$1 registration batches"],
      [/^(\d+) yêu cầu đang chờ$/, "$1 requests awaiting action"],
      [/^(\d+) hồ sơ chờ bàn giao$/, "$1 records awaiting handover"],
      [/^(\d+) đợt · (\d+) đến hạn trong 24 giờ$/, "$1 batches · $2 due within 24 hours"],
      [/^(\d+) yêu cầu chờ thu$/, "$1 requests awaiting collection"],
      [/^(\d+) kỳ thi$/, "$1 exam sessions"],
      [/^(\d+) yêu cầu chờ duyệt$/, "$1 requests awaiting review"],
      [/^(\d+) phiếu đủ điều kiện$/, "$1 eligible tickets"],
      [/^(\d+) lượt thi$/, "$1 exam entries"],
    ];
    const activeTicketCount = result.match(/^Đã giữ (\d+) \/ (\d+) chỗ · (\d+) phiếu hiệu lực$/);
    if (activeTicketCount) {
      const ticketCount = Number(activeTicketCount[3]);
      return `${activeTicketCount[1]} / ${activeTicketCount[2]} seats reserved · ${ticketCount} active ticket${ticketCount === 1 ? "" : "s"}`;
    }
    const issueWindow = result.match(/^Hạn phát hành theo mốc T−14: (.+)\. (.+)$/);
    if (issueWindow) return `Ticket issue window opens at T−14: ${issueWindow[1]}. ${translations.get(issueWindow[2]) || issueWindow[2]}`;
    for (const [pattern, replacement] of dynamicRules) {
      const match = result.match(pattern);
      if (match) return result.replace(pattern, replacement);
    }
    return translations.get(result.trim()) || result;
  }

  function translateTextNode(node) {
    if (node.parentElement?.closest("[data-i18n-skip]")) return;
    const current = node.nodeValue;
    let state = textState.get(node);
    if (!state) state = { source: current, rendered: current };
    else if (current !== state.rendered) state.source = current;
    if (!state.source.trim()) {
      state.rendered = state.source;
      textState.set(node, state);
      return;
    }
    const optionText = node.parentElement?.closest("option");
    const leading = state.source.match(/^\s*/)?.[0] || "";
    const trailing = state.source.match(/\s*$/)?.[0] || "";
    const coreEnd = Math.max(leading.length, state.source.length - trailing.length);
    let sourceText = state.source.slice(leading.length, coreEnd);
    if (language === "en" && optionText) {
      sourceText = sourceText.replaceAll("Anh ngữ B1", "English B1").replaceAll("Anh ngữ A2", "English A2").replaceAll("Tin học cơ bản", "Basic IT");
    }
    let translatedCore = language === "en" ? englishText(sourceText) : sourceText;
    if (language === "en" && node.parentElement?.closest(".nav-list a") && sourceText === "Đợt đăng ký") translatedCore = "Registration";
    const translated = `${leading}${translatedCore}${trailing}`;
    state.rendered = translated;
    textState.set(node, state);
    if (current !== translated) node.nodeValue = translated;
  }

  function translateAttribute(element, name) {
    const current = element.getAttribute(name);
    if (current === null) return;
    let states = attributeState.get(element);
    if (!states) { states = new Map(); attributeState.set(element, states); }
    let state = states.get(name);
    if (!state) state = { source: current, rendered: current };
    else if (current !== state.rendered) state.source = current;
    const translated = language === "en" ? englishText(state.source) : state.source;
    state.rendered = translated;
    states.set(name, state);
    if (current !== translated) element.setAttribute(name, translated);
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) { translateTextNode(root); return; }
    if (root.nodeType === Node.ELEMENT_NODE) {
      if (root.matches("script, style, svg, [data-i18n-skip]")) return;
      supportedAttributes.forEach((name) => translateAttribute(root, name));
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest("script, style, svg, [data-i18n-skip]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    let node;
    while ((node = walker.nextNode())) translateTextNode(node);
    if (root.querySelectorAll) root.querySelectorAll("[title], [placeholder], [aria-label], [alt]").forEach((element) => supportedAttributes.forEach((name) => translateAttribute(element, name)));
  }

  function updateControls() {
    document.documentElement.lang = language === "en" ? "en-GB" : "vi";
    document.querySelectorAll("[data-language]").forEach((button) => {
      const active = button.dataset.language === language;
      button.setAttribute("aria-pressed", String(active));
    });
    const today = document.querySelector("#today-label");
    if (today) today.textContent = new Intl.DateTimeFormat(locale(), { dateStyle: "full" }).format(new Date());
  }

  function setLanguage(next) {
    if (next !== "vi" && next !== "en") return;
    language = next;
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* Keep the current choice for this page. */ }
    updateControls();
    scan(document.body);
  }

  document.querySelectorAll("[data-language]").forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.language)));
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") translateTextNode(record.target);
      if (record.type === "childList") record.addedNodes.forEach((node) => scan(node));
      if (record.type === "attributes" && supportedAttributes.includes(record.attributeName)) translateAttribute(record.target, record.attributeName);
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: supportedAttributes });

  window.ACCII18n = {
    get language() { return language; },
    get locale() { return locale(); },
    t(value) { return language === "en" ? englishText(String(value)) : String(value); },
    setLanguage,
  };
  updateControls();
  document.addEventListener("DOMContentLoaded", () => scan(document.body), { once: true });
})();
