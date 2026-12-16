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
