"use strict";
/* 前端示範後台：純靜態網站無伺服器，資料存 localStorage，非正式安全認證。 */
const DEMO_USER = "admin", DEMO_PASS = "admin123";
const LS_USERS = "tw_users_v1", LS_RECORDS = "tw_trip_records_v1", LS_TRIP = "tw_itinerary_v1";
const SS_AUTH = "tw_admin_session";
const SPOTS = window.SPOTS || [];
const byId = Object.fromEntries(SPOTS.map(s => [s.id, s]));
const REGIONS = ["北部", "中部", "南部", "東部", "離島"];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "NT$ " + Math.round(n).toLocaleString("zh-TW");

function seedUsers() {
  if (localStorage.getItem(LS_USERS)) return;
  const today = new Date().toISOString().slice(0, 10);
  localStorage.setItem(LS_USERS, JSON.stringify([
    { id: 1, name: "示範用戶小明", email: "ming@example.com", phone: "0912-345-678", region: "北部", note: "喜歡老街與美食", createdAt: today },
    { id: 2, name: "示範用戶小華", email: "hua@example.com", phone: "0987-654-321", region: "東部", note: "想去太魯閣與三仙台", createdAt: today },
  ]));
}
const getUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || "[]");
const setUsers = u => localStorage.setItem(LS_USERS, JSON.stringify(u));
const getRecords = () => JSON.parse(localStorage.getItem(LS_RECORDS) || "[]");

function isLoggedIn() { return sessionStorage.getItem(SS_AUTH) === DEMO_USER; }
function renderAuth() {
  const ok = isLoggedIn();
  $("loginSection").hidden = ok;
  $("adminSection").hidden = !ok;
  $("logoutBtn").hidden = !ok;
  if (ok) { $("sessionInfo").textContent = `目前登入：${DEMO_USER}（session 保存在 sessionStorage，關閉分頁即失效）`; renderAdmin(); }
}
$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  if ($("username").value.trim() === DEMO_USER && $("password").value === DEMO_PASS) {
    sessionStorage.setItem(SS_AUTH, DEMO_USER); $("loginError").textContent = ""; renderAuth();
  } else $("loginError").textContent = "帳號或密碼不正確（示範帳號 admin / admin123）";
});
$("logoutBtn").addEventListener("click", () => { sessionStorage.removeItem(SS_AUTH); renderAuth(); });

function bars(rows, fmt) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return rows.length ? rows.map(r => `<div class="bar-row"><span>${esc(r.label)}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${(r.value / max * 100).toFixed(1)}%"></div></div>
    <span>${fmt(r)}</span></div>`).join("") : "<p class='meta'>尚無資料</p>";
}
function renderAdmin() {
  const users = getUsers(), records = getRecords();
  let currentIds = [];
  try { currentIds = (JSON.parse(localStorage.getItem(LS_TRIP) || "{}").days || []).flat(); } catch (e) {}
  const allIds = records.flatMap(r => (r.days || []).flat()).concat(currentIds).filter(id => byId[id]);
  const totalCost = records.reduce((a, r) => a + (r.cost || 0), 0);
  $("adminStats").innerHTML = [
    [users.length, "用戶總數"], [records.length, "已儲存行程數"],
    [allIds.length, "行程景點總次數"], [money(totalCost), "行程預估花費合計"],
    [SPOTS.length, "站上景點數"],
  ].map(([v, l]) => `<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join("");

  const counts = {};
  allIds.forEach(id => counts[id] = (counts[id] || 0) + 1);
  $("popularChart").innerHTML = bars(
    Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([id, n]) => ({ label: byId[id].name, value: n })), r => r.value + " 次");
  $("adminRegionChart").innerHTML = bars(
    REGIONS.map(r => ({ label: r, value: allIds.filter(id => byId[id].region === r).length })).filter(r => r.value),
    r => r.value + " 次");
  $("prefChart").innerHTML = bars(
    REGIONS.map(r => ({ label: r, value: users.filter(u => u.region === r).length })).filter(r => r.value),
    r => r.value + " 人");
  renderUsers(); renderTrips();
}
function renderUsers() {
  const q = $("userSearch").value.trim();
  const list = getUsers().filter(u => !q || (u.name + u.email + u.phone + u.region + u.note).includes(q));
  document.querySelector("#userTable tbody").innerHTML = list.map(u => `<tr>
    <td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td><td>${esc(u.region)}</td>
    <td>${esc(u.note)}</td><td>${esc(u.createdAt)}</td>
    <td><button class="btn small" type="button" data-edit="${u.id}">編輯</button>
        <button class="btn small" type="button" data-del="${u.id}">刪除</button></td></tr>`).join("")
    || `<tr><td colspan="7">沒有符合的用戶</td></tr>`;
  document.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
    const u = getUsers().find(x => x.id === Number(b.dataset.edit)); if (!u) return;
    $("uId").value = u.id; $("uName").value = u.name; $("uEmail").value = u.email;
    $("uPhone").value = u.phone; $("uRegion").value = u.region; $("uNote").value = u.note;
    $("uSubmit").textContent = "儲存修改"; $("uCancel").hidden = false;
  }));
  document.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("確定刪除這位用戶嗎？")) return;
    setUsers(getUsers().filter(x => x.id !== Number(b.dataset.del))); renderAdmin();
  }));
}
function resetForm() {
  $("userForm").reset(); $("uId").value = ""; $("uSubmit").textContent = "新增用戶"; $("uCancel").hidden = true;
}
$("userForm").addEventListener("submit", e => {
  e.preventDefault();
  const users = getUsers();
  const data = { name: $("uName").value.trim(), email: $("uEmail").value.trim(), phone: $("uPhone").value.trim(), region: $("uRegion").value, note: $("uNote").value.trim() };
  const id = $("uId").value;
  if (id) { const i = users.findIndex(u => u.id === Number(id)); if (i >= 0) users[i] = { ...users[i], ...data }; }
  else users.unshift({ id: Date.now(), ...data, createdAt: new Date().toISOString().slice(0, 10) });
  setUsers(users); resetForm(); renderAdmin();
});
$("uCancel").addEventListener("click", resetForm);
$("userSearch").addEventListener("input", renderUsers);

function renderTrips() {
  const records = getRecords();
  $("noTrips").hidden = records.length > 0;
  document.querySelector("#tripTable tbody").innerHTML = records.map(r => `<tr>
    <td>${esc(r.title)}</td><td>${(r.days || []).length}</td><td>${r.count}</td>
    <td>${Number(r.hours || 0).toFixed(1)} 小時</td><td>${money(r.cost || 0)}</td>
    <td>${esc(String(r.createdAt || "").slice(0, 16).replace("T", " "))}</td>
    <td>${r.share ? `<a href="${esc(r.share)}">線上查看</a>` : "—"}</td>
    <td><button class="btn small" type="button" data-deltrip="${r.id}">刪除</button></td></tr>`).join("");
  document.querySelectorAll("[data-deltrip]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("確定刪除這筆行程紀錄嗎？")) return;
    localStorage.setItem(LS_RECORDS, JSON.stringify(getRecords().filter(r => r.id !== Number(b.dataset.deltrip))));
    renderAdmin();
  }));
}
seedUsers();
renderAuth();
