"use strict";
const SPOTS = window.SPOTS || [];
const byId = Object.fromEntries(SPOTS.map(s => [s.id, s]));
const REGIONS = ["北部", "中部", "南部", "東部", "離島"];
const CATEGORIES = [...new Set(SPOTS.map(s => s.category))];
const LS_TRIP = "tw_itinerary_v1", LS_RECORDS = "tw_trip_records_v1";
const ROUTES = [
{ name: "北台灣經典", desc: "台北101 × 九份山城 × 野柳奇岩，兩天玩遍北台灣代表作。", ids: ["taipei101", "jiufen", "yehliu"]},
{ name: "中台灣山湖", desc: "日月潭湖光、清境草原與高美濕地夕陽，山與海一次收藏。", ids: ["sunmoon", "cingjing", "gaomei"]},
{ name: "南台灣古都與港都", desc: "台南安平古堡、高雄駁二，再南下墾丁鵝鑾鼻看海。", ids: ["anping", "pier2", "kenting"]},
{ name: "東台灣自然與離島", desc: "太魯閣峽谷、三仙台跨海橋，再跳島澎湖與金門。", ids: ["taroko", "sanxiantai", "penghu", "kinmen"]},
];
let state = loadTrip();
let sharedView = null; // 分享檢視（唯讀）時的 {title, days}

function loadTrip() {
try {
const raw = localStorage.getItem(LS_TRIP);
if (raw) { const t = JSON.parse(raw); if (Array.isArray(t.days) && t.days.length) return t;}
} catch (e) { /* ignore */}
return { title: "我的台灣之旅", days: [[]]};
}
function saveTrip() { if (!sharedView) localStorage.setItem(LS_TRIP, JSON.stringify(state));}
function current() { return sharedView || state;}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));}
function money(n) { return "NT$ " + Math.round(n).toLocaleString("zh-TW");}
function toast(msg) { const el = document.getElementById("toast"); el.textContent = msg; setTimeout(() => { if (el.textContent === msg) el.textContent = "";}, 3500);}
function mapsUrl(s) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.name + " " + s.city);}

/* ---------- 分享連結編碼 ---------- */
function encodeTrip(t) {
const payload = JSON.stringify({ v: 1, title: t.title, days: t.days});
const b64 = btoa(unescape(encodeURIComponent(payload)));
return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeTrip(code) {
const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
const json = decodeURIComponent(escape(atob(b64)));
const t = JSON.parse(json);
if (!Array.isArray(t.days)) throw new Error("bad format");
t.days = t.days.map(d => (Array.isArray(d)? d.filter(id => byId[id]): []));
if (!t.days.length) t.days = [[]];
t.title = String(t.title || "分享的行程");
return t;
}
function shareUrl() {
return location.origin + location.pathname + "#trip=" + encodeTrip(current());
}
async function copyText(text, okMsg) {
try { await navigator.clipboard.writeText(text); toast(okMsg); return true;}
catch (e) {
const ta = document.createElement("textarea");
ta.value = text; document.body.appendChild(ta); ta.select();
let ok = false; try { ok = document.execCommand("copy");} catch (_) {}
ta.remove(); toast(ok? okMsg: "複製失敗，請手動複製：" + text); return ok;
}
}

/* ---------- 路線 ---------- */
function renderRoutes() {
document.getElementById("routesGrid").innerHTML = ROUTES.map((r, i) => `
<article class="route">
<img src="${byId[r.ids[0]].img}" alt="${esc(byId[r.ids[0]].name)}真實照片" loading="lazy">
<h3>${esc(r.name)}</h3><p>${esc(r.desc)}</p>
<p class="meta">${r.ids.map(id => esc(byId[id].name)).join(" → ")}</p>
<button class="btn small" type="button" data-route="${i}">加入規劃器</button>
</article>`).join("");
document.querySelectorAll("[data-route]").forEach(btn => btn.addEventListener("click", () => {
if (sharedView) { toast("唯讀檢視中，請先複製為自己的行程"); return;}
const r = ROUTES[Number(btn.dataset.route)];
r.ids.forEach(id => { if (!state.days.flat().includes(id)) state.days[state.days.length - 1].push(id);});
saveTrip(); renderPlanner(); toast("已加入「" + r.name + "」到行程");
document.getElementById("planner").scrollIntoView({ behavior: "smooth"});
}));
}

/* ---------- 篩選 + 卡片 ---------- */
function filteredSpots() {
const q = document.getElementById("q").value.trim();
const region = document.getElementById("regionSel").value;
const cat = document.getElementById("catSel").value;
const sort = document.getElementById("sortSel").value;
let list = SPOTS.filter(s =>
(!region || s.region === region) && (!cat || s.category === cat) &&
(!q || (s.name + s.city + s.region + s.category + s.desc).includes(q)));
if (sort === "costAsc") list = [...list].sort((a, b) => a.cost - b.cost);
if (sort === "costDesc") list = [...list].sort((a, b) => b.cost - a.cost);
if (sort === "hoursAsc") list = [...list].sort((a, b) => a.hours - b.hours);
return list;
}
function renderSpots() {
const list = filteredSpots();
const dayOptions = current().days.map((_, i) => `<option value="${i}">第 ${i + 1} 天</option>`).join("");
document.getElementById("resultCount").textContent = `共 ${list.length} 個景點`;
document.getElementById("noResult").hidden = list.length > 0;
document.getElementById("spotGrid").innerHTML = list.map(s => `
<article class="card">
<img src="${s.img}" alt="${esc(s.name)}真實照片" loading="lazy">
<div class="card-body">
<div class="badges"><span class="badge">${esc(s.region)}</span><span class="badge">${esc(s.category)}</span><span class="badge">${esc(s.season)}</span></div>
<h3>${esc(s.name)}</h3>
<p class="meta">📍 ${esc(s.city)} · ⏱ 建議 ${s.hours} 小時 · 💰 估算 ${money(s.cost)}</p>
<p>${esc(s.desc)}</p>
<p class="meta">💡 ${esc(s.tip)}</p>
<div class="actions">
<label class="sr" for="day-${s.id}">加入天數</label>
<select id="day-${s.id}" aria-label="選擇加入第幾天">${dayOptions}</select>
<button class="btn small primary" type="button" data-add="${s.id}">加入行程</button>
<a class="btn small" href="${mapsUrl(s)}" target="_blank" rel="noopener">Google Maps</a>
</div>
</div>
</article>`).join("");
document.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", () => {
if (sharedView) { toast("唯讀檢視中，請先複製為自己的行程"); return;}
const id = btn.dataset.add;
const day = Number(document.getElementById("day-" + id).value);
if (state.days.flat().includes(id)) { toast("這個景點已經在行程裡了"); return;}
state.days[day].push(id); saveTrip(); renderPlanner();
toast(`已把「${byId[id].name}」加入第 ${day + 1} 天`);
}));
renderDashboard(list);
}

/* ---------- 儀表板 ---------- */
function bars(rows, fmt, orange) {
const max = Math.max(1,...rows.map(r => r.value));
return rows.map(r => `<div class="bar-row"><span>${esc(r.label)}</span>
<div class="bar-track"><div class="bar-fill${orange? " orange": ""}" style="width:${(r.value / max * 100).toFixed(1)}%"></div></div>
<span>${fmt(r)}</span></div>`).join("") || "<p class='meta'>無資料</p>";
}
function renderDashboard(list) {
const totalCost = list.reduce((a, s) => a + s.cost, 0);
const totalHours = list.reduce((a, s) => a + s.hours, 0);
const avg = (arr, k) => arr.length? arr.reduce((a, s) => a + s[k], 0) / arr.length: 0;
document.getElementById("dashStats").innerHTML = [
[list.length, "符合條件景點"], [money(avg(list, "cost")), "平均預估花費"],
[avg(list, "hours").toFixed(1) + " 小時", "平均停留時間"],
[new Set(list.map(s => s.region)).size, "涵蓋區域"],
[money(totalCost), "全部走完估算"], [totalHours.toFixed(1) + " 小時", "總建議時間"],
].map(([v, l]) => `<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join("");

document.getElementById("regionChart").innerHTML = bars(
REGIONS.map(r => { const g = list.filter(s => s.region === r); return { label: r, value: g.length, avgCost: avg(g, "cost")};}).filter(r => r.value),
r => `${r.value} 個 · 均 ${money(r.avgCost)}`);
document.getElementById("catChart").innerHTML = bars(
CATEGORIES.map(c => { const g = list.filter(s => s.category === c); return { label: c, value: avg(g, "hours"), n: g.length};}).filter(r => r.n),
r => `${r.value.toFixed(1)} 小時`, true);
const seasons = ["春季", "夏秋", "春夏", "秋冬", "春秋", "四季皆宜"];
document.getElementById("seasonChart").innerHTML = bars(
seasons.map(sn => ({ label: sn, value: list.filter(s => s.season === sn).length})).filter(r => r.value),
r => `${r.value} 個`);

const head = `<tr><th>區域＼分類</th>${CATEGORIES.map(c => `<th>${esc(c)}</th>`).join("")}<th>合計</th></tr>`;
const body = REGIONS.map(r => {
const cells = CATEGORIES.map(c => list.filter(s => s.region === r && s.category === c).length);
const sum = cells.reduce((a, b) => a + b, 0);
return `<tr><th>${r}</th>${cells.map(n => `<td class="${n >= 2? "hot": ""}">${n || "—"}</td>`).join("")}<td><strong>${sum}</strong></td></tr>`;
}).join("");
const foot = `<tr><th>合計</th>${CATEGORIES.map(c => `<td><strong>${list.filter(s => s.category === c).length}</strong></td>`).join("")}<td><strong>${list.length}</strong></td></tr>`;
document.getElementById("crossTable").innerHTML = `<table>${head}${body}${foot}</table>`;
}

/* ---------- 規劃器 ---------- */
function tripTotals(t) {
const ids = t.days.flat();
return { count: ids.length, hours: ids.reduce((a, id) => a + byId[id].hours, 0), cost: ids.reduce((a, id) => a + byId[id].cost, 0)};
}
function renderPlanner() {
const t = current();
const titleEl = document.getElementById("tripTitle");
titleEl.value = t.title; titleEl.disabled =!!sharedView;
const tot = tripTotals(t);
document.getElementById("tripStats").innerHTML = [
[t.days.length + " 天", "行程天數"], [tot.count, "總景點數"],
[tot.hours.toFixed(1) + " 小時", "總建議時間"], [money(tot.cost), "總預估花費"],
].map(([v, l]) => `<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join("");

document.getElementById("days").innerHTML = t.days.map((day, di) => `
<section class="day" aria-label="第 ${di + 1} 天">
<h3>第 ${di + 1} 天 <span class="meta">（${day.length} 個景點 · ${day.reduce((a, id) => a + byId[id].hours, 0).toFixed(1)} 小時 · ${money(day.reduce((a, id) => a + byId[id].cost, 0))}）</span></h3>
${day.length? day.map((id, ii) => { const s = byId[id]; return `
<div class="day-item">
<img src="${s.img}" alt="${esc(s.name)}照片" loading="lazy">
<div class="grow"><strong>${ii + 1}. ${esc(s.name)}</strong><br>
<span class="meta">${esc(s.city)} · ${s.hours} 小時 · 估算 ${money(s.cost)} · ${esc(s.season)}</span></div>
<a class="btn small" href="${mapsUrl(s)}" target="_blank" rel="noopener">地圖</a>
${sharedView? "": `
<button class="btn small" type="button" data-move="${di}:${ii}:-1" ${ii === 0? "disabled": ""} aria-label="上移 ${esc(s.name)}">↑</button>
<button class="btn small" type="button" data-move="${di}:${ii}:1" ${ii === day.length - 1? "disabled": ""} aria-label="下移 ${esc(s.name)}">↓</button>
<button class="btn small" type="button" data-remove="${di}:${ii}">移除</button>`}
</div>`;}).join(""): "<p class='empty'>這天還沒有景點，從上方景點卡加入吧。</p>"}
</section>`).join("");

document.querySelectorAll("[data-move]").forEach(b => b.addEventListener("click", () => {
const [d, i, dir] = b.dataset.move.split(":").map(Number);
const arr = state.days[d]; [arr[i], arr[i + dir]] = [arr[i + dir], arr[i]];
saveTrip(); renderPlanner();
}));
document.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
const [d, i] = b.dataset.remove.split(":").map(Number);
state.days[d].splice(i, 1); saveTrip(); renderPlanner(); renderSpots();
}));
["addDayBtn", "removeDayBtn", "clearBtn", "saveRecordBtn"].forEach(id => document.getElementById(id).disabled =!!sharedView);
}
function tripText(t) {
const tot = tripTotals(t);
const lines = [`共 ${t.days.length} 天 · ${tot.count} 個景點 · 約 ${tot.hours.toFixed(1)} 小時 · 預估 ${money(tot.cost)}`];
t.days.forEach((day, di) => {
lines.push(`\n第 ${di + 1} 天`);
day.forEach((id, ii) => { const s = byId[id]; lines.push(`${ii + 1}. ${s.name}（${s.city}，${s.hours} 小時，估算 ${money(s.cost)}）`);});
if (!day.length) lines.push("（自由活動）");
});
lines.push("\n分享連結：" + shareUrl());
return lines.join("\n");
}

/* ---------- 初始化 ---------- */
function init() {
const regionSel = document.getElementById("regionSel"), catSel = document.getElementById("catSel");
REGIONS.forEach(r => regionSel.insertAdjacentHTML("beforeend", `<option>${r}</option>`));
CATEGORIES.forEach(c => catSel.insertAdjacentHTML("beforeend", `<option>${c}</option>`));
["q", "regionSel", "catSel", "sortSel"].forEach(id =>
document.getElementById(id).addEventListener("input", renderSpots));
document.getElementById("filters").addEventListener("submit", e => e.preventDefault());

// 分享連結：#trip=<base64url>
const m = location.hash.match(/#trip=([A-Za-z0-9_-]+)/);
if (m) {
try { sharedView = decodeTrip(m[1]);} catch (e) { toast("分享連結格式不正確");}
}
document.getElementById("shareBanner").hidden =!sharedView;
document.getElementById("copySharedBtn").addEventListener("click", () => {
state = JSON.parse(JSON.stringify(sharedView)); sharedView = null;
history.replaceState(null, "", location.pathname);
document.getElementById("shareBanner").hidden = true;
saveTrip(); renderPlanner(); renderSpots(); toast("已複製為你的行程，可以開始編輯了");
});
document.getElementById("exitShareBtn").addEventListener("click", () => {
sharedView = null; history.replaceState(null, "", location.pathname);
document.getElementById("shareBanner").hidden = true;
renderPlanner(); renderSpots();
});

document.getElementById("tripTitle").addEventListener("input", e => { state.title = e.target.value; saveTrip();});
document.getElementById("addDayBtn").addEventListener("click", () => { state.days.push([]); saveTrip(); renderPlanner(); renderSpots();});
document.getElementById("removeDayBtn").addEventListener("click", () => {
if (state.days.length <= 1) { toast("至少保留一天"); return;}
if (state.days[state.days.length - 1].length &&!confirm("最後一天還有景點，確定要刪除這一天嗎？")) return;
state.days.pop(); saveTrip(); renderPlanner(); renderSpots();
});
document.getElementById("clearBtn").addEventListener("click", () => {
if (!confirm("確定清空整個行程嗎？")) return;
state = { title: state.title, days: [[]]}; saveTrip(); renderPlanner(); renderSpots(); toast("行程已清空");
});
document.getElementById("copyTextBtn").addEventListener("click", () => copyText(tripText(current()), "行程文字已複製"));
document.getElementById("shareBtn").addEventListener("click", () =>
copyText(shareUrl(), "分享連結已複製！別人開啟即可在線上查看行程"));
document.getElementById("saveRecordBtn").addEventListener("click", () => {
const tot = tripTotals(state);
const records = JSON.parse(localStorage.getItem(LS_RECORDS) || "[]");
records.unshift({ id: Date.now(), title: state.title, days: state.days, count: tot.count, hours: tot.hours, cost: tot.cost, createdAt: new Date().toISOString(), share: shareUrl()});
localStorage.setItem(LS_RECORDS, JSON.stringify(records));
toast("已儲存行程紀錄，可在後台管理頁查看");
});
document.getElementById("printBtn").addEventListener("click", () => window.print());

document.getElementById("credits").innerHTML = SPOTS.map(s =>
`<li>${esc(s.name)}：<a href="${s.source}" target="_blank" rel="noopener">Wikimedia Commons 來源頁</a>，作者 ${esc(s.artist)}，授權 <a href="${s.licenseUrl}" target="_blank" rel="noopener">${esc(s.license)}</a></li>`).join("");

renderRoutes(); renderSpots(); renderPlanner();
if (sharedView) document.getElementById("planner").scrollIntoView();
}
document.addEventListener("DOMContentLoaded", init);
