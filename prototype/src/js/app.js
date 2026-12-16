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
