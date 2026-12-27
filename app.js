// Redirect to login if not authenticated
if (localStorage.getItem("wifi_auth") !== "true") {
  window.location.href = "login.html";
}

const defaultUsers = [
  { username: "user01", password: "pw101", name: "Somchai Jaidee", pkg: "100 / 50 Mbps", expiry: "2027-01-31", status: "active", mac: "A4:5E:60:11:22:33" },
  { username: "staff02", password: "pw202", name: "Suda Rakdee", pkg: "300 / 100 Mbps", expiry: "2027-03-15", status: "active", mac: "BC:D0:74:44:55:66" },
  { username: "guest_88", password: "gst88", name: "Visitor Lobby", pkg: "50 / 20 Mbps", expiry: "2026-12-20", status: "expired", mac: "12:34:56:78:9A:BC" },
  { username: "dev_team", password: "dev99", name: "IT Department", pkg: "1000 / 500 Mbps", expiry: "2027-12-31", status: "active", mac: "F0:18:98:AA:BB:CC" },
  { username: "temp05", password: "tmp05", name: "Temp Account", pkg: "50 / 20 Mbps", expiry: "2026-11-30", status: "disabled", mac: "" }
];

let users = JSON.parse(localStorage.getItem("wifi_users")) || defaultUsers;

function saveUsers() {
  localStorage.setItem("wifi_users", JSON.stringify(users));
}

function updateStats() {
  document.getElementById("statTotal").textContent = users.length;
  document.getElementById("statActive").textContent = users.filter(u => u.status === "active").length;
  document.getElementById("statExpired").textContent = users.filter(u => u.status === "expired").length;
}

function renderTable() {
  const tbody = document.getElementById("userTableBody");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("statusFilter").value;
  const dict = translations[getCurrentLang()] || translations.th;

  tbody.innerHTML = "";
  users.forEach((u, index) => {
    const matchSearch =
      u.username.toLowerCase().includes(search) ||
      u.name.toLowerCase().includes(search) ||
      (u.mac || "").toLowerCase().includes(search);
    const matchFilter = filter === "all" || u.status === filter;

    if (!matchSearch || !matchFilter) return;

    const statusText =
      u.status === "active" ? dict.statusActive :
      u.status === "expired" ? dict.statusExpired : dict.statusDisabled;

    const badgeClass =
      u.status === "active" ? "badge-active" :
      u.status === "expired" ? "badge-expired" : "badge-disabled";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${u.username}</strong><br><small style="color:var(--text-muted)">${u.mac || "-"}</small></td>
      <td>${u.name}</td>
      <td>${u.pkg}</td>
      <td>${u.expiry}</td>
      <td><span class="badge ${badgeClass}">${statusText}</span></td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="editUser(${index})">${dict.editBtn}</button>
        <button class="btn btn-danger btn-sm" onclick="deleteUser(${index})">${dict.deleteBtn}</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  updateStats();
}

function openModal(isEdit = false) {
  const dict = translations[getCurrentLang()] || translations.th;
  document.getElementById("modalTitle").textContent = isEdit ? dict.modalEditTitle : dict.modalAddTitle;
  document.getElementById("userModal").classList.add("show");
}

function closeModal() {
  document.getElementById("userModal").classList.remove("show");
  document.getElementById("userForm").reset();
  document.getElementById("editIndex").value = "-1";
}

function editUser(index) {
  const u = users[index];
  document.getElementById("editIndex").value = index;
  document.getElementById("uUsername").value = u.username;
  document.getElementById("uPassword").value = u.password;
  document.getElementById("uName").value = u.name;
  document.getElementById("uPackage").value = u.pkg;
  document.getElementById("uExpiry").value = u.expiry;
  document.getElementById("uStatus").value = u.status;
  document.getElementById("uMac").value = u.mac || "";
  openModal(true);
}

function deleteUser(index) {
  if (confirm("Delete this Wi-Fi account?")) {
    users.splice(index, 1);
    saveUsers();
    renderTable();
  }
}

document.getElementById("userForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const idx = parseInt(document.getElementById("editIndex").value, 10);
  const newUser = {
    username: document.getElementById("uUsername").value.trim(),
    password: document.getElementById("uPassword").value.trim(),
    name: document.getElementById("uName").value.trim(),
    pkg: document.getElementById("uPackage").value,
    expiry: document.getElementById("uExpiry").value,
    status: document.getElementById("uStatus").value,
    mac: document.getElementById("uMac").value.trim()
  };

  if (idx >= 0) {
    users[idx] = newUser;
  } else {
    users.unshift(newUser);
  }
  saveUsers();
  closeModal();
  renderTable();
});

function switchSection(name, el) {
  document.querySelectorAll(".nav-links a").forEach(a => a.classList.remove("active"));
  if (el) el.classList.add("active");
  document.querySelectorAll(".section-view").forEach(s => s.classList.remove("active"));
  if (name === "users" || name === "dashboard") {
    document.getElementById("sec-dashboard").classList.add("active");
  } else {
    document.getElementById("sec-" + name).classList.add("active");
  }
}

function generateVouchers() {
  const count = Math.min(12, Math.max(1, parseInt(document.getElementById("voucherCount").value, 10) || 4));
  const pkg = document.getElementById("voucherPkg").value;
  const container = document.getElementById("voucherList");
  container.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const code = "WF-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const card = document.createElement("div");
    card.className = "voucher-card";
    card.innerHTML = `
      <div style="font-size:0.8rem; color:var(--text-muted)">Wi-Fi Voucher</div>
      <div class="voucher-code">${code}</div>
      <div style="font-size:0.85rem; color:#e2e8f0">${pkg}</div>
    `;
    container.appendChild(card);
  }
}

function exportCSV() {
  let csv = "Username,Password,Full Name,Package,Expiry,Status,MAC\n";
  users.forEach(u => {
    csv += `"${u.username}","${u.password}","${u.name}","${u.pkg}","${u.expiry}","${u.status}","${u.mac || ""}"\n`;
  });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wifi_users.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function saveSettings() {
  const msg = document.getElementById("settingsSaved");
  msg.style.display = "inline";
  setTimeout(() => (msg.style.display = "none"), 2500);
}

function logout() {
  localStorage.removeItem("wifi_auth");
  window.location.href = "login.html";
}

// Init
setLanguage(getCurrentLang());
renderTable();
