import { shopRepository } from "./repository.js";
import { mockAuthService } from "./mock-auth.js";
import { CAMPUS_GATE, CATEGORY_LABELS, WEEKDAYS } from "./mock-data.js";
import { filterAndSortShops, formatDateTime, formatDistance, isShopOpen, mapsUrl, taipeiDateKey } from "./logic.js";

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const state = {
  budget: "all", categories: [], openOnly: false,
  origin: CAMPUS_GATE, locationMode: "gate", formDraft: null,
  wheelOpen: false, wheelShops: [], wheelResult: null, wheelRotation: 0, wheelSpinning: false, wheelAnimationFrame: null
};

const PRICE_FILTERS = [
  ["all", "全部價位"], ["under80", "$80 以下"], ["81to150", "$81–150"], ["over150", "$151 以上"]
];
const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS);

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function money(value) {
  return `NT$ ${Number(value || 0).toLocaleString("zh-TW")}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function header({ admin = false, compact = false } = {}) {
  return `<header class="site-header ${compact ? "site-header--compact" : ""}">
    <a class="brand" href="#/" aria-label="中大食刻首頁"><span class="brand-mark">食</span><span><strong>中大食刻</strong><small>NCU FOOD GUIDE</small></span></a>
    <nav class="header-nav" aria-label="主要導覽">
      <a class="nav-link ${admin ? "" : "is-active"}" href="#/">找店家</a>
      <a class="nav-admin ${admin ? "is-active" : ""}" href="#/admin">${admin ? "管理工作台" : "管理者入口"}<span aria-hidden="true">↗</span></a>
    </nav>
  </header>`;
}

function categoryPills(categories = []) {
  return categories.length
    ? categories.map((category) => `<span class="tag">${escapeHTML(CATEGORY_LABELS[category] || category)}</span>`).join("")
    : `<span class="muted-text">尚未設定類型</span>`;
}

function shopStatus(shop) {
  const open = isShopOpen(shop);
  const override = shop.temporaryStatus;
  const label = override === "paused" ? "暫停營業" : override === "closedToday" && shop.temporaryStatusDate === taipeiDateKey() ? "今日公休" : open ? "營業中" : "目前休息";
  return `<span class="status ${open ? "status--open" : "status--closed"}"><i></i>${label}</span>`;
}

function priceLabel(value) {
  if (value <= 80) return "$80 以下";
  if (value <= 150) return "$81–150";
  return "$151 以上";
}

function activeFilterLabel() {
  const count = Number(state.budget !== "all") + state.categories.length + Number(state.openOnly);
  return `${count} 個條件已套用`;
}

async function renderHome() {
  const all = await shopRepository.list();
  const shops = filterAndSortShops(all, state, state.origin);
  const wheelDisabled = state.budget === "all" || shops.length < 2;
  const wheelHint = state.budget === "all" ? "先選一個價位" : shops.length < 2 ? "候選店家不足" : `${shops.length} 家候選店`;
  app.innerHTML = `${header()}
    <main class="page-shell">
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot"></span> CENTRAL TAIWAN · NCU</p>
          <h1>今天，想吃點<span>什麼？</span></h1>
          <p class="hero-subtitle">校園裡和後門附近的好味道，幫你一次找好。</p>
          <div class="hero-meta"><span class="hero-meta-icon">✳</span> 校內與後門商圈 · 距離排序</div>
        </div>
        <div class="hero-art" aria-hidden="true"><div class="sun-disc"></div><div class="art-plate"><div class="art-bowl"><span>好好<br>吃飯</span></div><i class="leaf leaf-a"></i><i class="leaf leaf-b"></i></div><span class="art-spark spark-a">✳</span><span class="art-spark spark-b">✦</span><span class="art-note">GOOD FOOD<br>NEAR YOU</span></div>
      </section>

      <section class="filter-panel" aria-label="店家篩選條件">
        <div class="filter-panel-head"><div><p class="eyebrow eyebrow--dark">YOUR CRAVING, YOUR CALL</p><h2>挑選今天的好味道</h2></div><button class="text-button" data-action="clear-filters">清除條件 <span aria-hidden="true">↺</span></button></div>
        <div class="filter-group"><span class="filter-label">平均消費</span><div class="chip-row" role="group" aria-label="平均消費">
          ${PRICE_FILTERS.map(([value, label]) => `<button class="chip ${state.budget === value ? "is-selected" : ""}" data-action="budget" data-value="${value}" aria-pressed="${state.budget === value}">${label}</button>`).join("")}
        </div></div>
        <div class="filter-group filter-group--bottom"><span class="filter-label">餐點類型</span><div class="chip-row" role="group" aria-label="餐點類型">
          ${CATEGORY_KEYS.map((value) => `<button class="chip chip--category ${state.categories.includes(value) ? "is-selected" : ""}" data-action="category" data-value="${value}" aria-pressed="${state.categories.includes(value)}"><span class="category-dot category-dot--${value}"></span>${CATEGORY_LABELS[value]}</button>`).join("")}
          <span class="filter-divider"></span>
          <button class="open-toggle ${state.openOnly ? "is-on" : ""}" data-action="open-filter" aria-pressed="${state.openOnly}"><span class="toggle-track"><i></i></span>目前營業中</button>
        </div></div>
      </section>

      <section class="results-section" aria-labelledby="results-title">
        <div class="results-heading"><div><p class="eyebrow eyebrow--dark">NEARBY PICKS</p><h2 id="results-title">附近好店 <span class="result-count">${shops.length}</span></h2></div><div class="result-tools"><button class="wheel-cta" data-action="open-wheel" ${wheelDisabled ? "disabled" : ""} aria-label="轉盤幫我從目前條件中選一家店"><span class="wheel-cta-icon">◌</span><span class="wheel-cta-copy"><strong>轉盤幫我選</strong><small>${wheelHint}</small></span><span class="wheel-cta-arrow" aria-hidden="true">↗</span></button><div class="location-tools"><span class="location-hint"><i class="pin-dot"></i>${state.locationMode === "gps" ? "依照你的位置" : "以中央大學正門計距"}</span><button class="location-button" data-action="locate"><span aria-hidden="true">⌖</span> ${state.locationMode === "gps" ? "更新位置" : "使用我的位置"}</button></div></div></div>
        <p class="filter-summary">${escapeHTML(activeFilterLabel())} <span>·</span> 依距離由近到遠</p>
        ${shops.length ? `<div class="shop-grid">${shops.map((shop, index) => shopCard(shop, index)).join("")}</div>` : `<div class="empty-state"><span class="empty-icon">⌕</span><h3>這組條件還找不到店家</h3><p>試試其他價位或餐點類型，附近還有更多選擇。</p><button class="button button--dark" data-action="clear-filters">清除條件</button></div>`}
      </section>
      <p class="demo-notice"><span aria-hidden="true">ⓘ</span> 示範資料僅供介面操作展示，非實際店家或營業資訊。</p>
    </main><footer class="site-footer"><a class="brand brand--footer" href="#/"><span class="brand-mark">食</span><span><strong>中大食刻</strong><small>NCU FOOD GUIDE</small></span></a><span>為每一餐，少一點猶豫。</span></footer>`;
  if (state.wheelOpen) renderWheelDialog();
}

function wheelResultMarkup(shop) {
  if (!shop) return "";
  return `<div class="wheel-result-card"><span class="wheel-result-kicker">今天就吃這家</span><h3>${escapeHTML(shop.name)}</h3><div class="wheel-result-meta"><span>${money(shop.averageSpend)} 平均消費</span><span>${categoryPills(shop.categories)}</span></div><button class="button button--dark wheel-detail-button" data-action="open-picked-shop" data-id="${escapeHTML(shop.id)}">看看店家詳情 <span aria-hidden="true">→</span></button></div>`;
}

function renderWheelDialog() {
  if (!state.wheelShops.length) return;
  const budgetLabel = PRICE_FILTERS.find(([value]) => value === state.budget)?.[1] || "目前價位";
  app.insertAdjacentHTML("beforeend", `<div class="wheel-backdrop" data-action="wheel-backdrop"><section class="wheel-dialog" role="dialog" aria-modal="true" aria-labelledby="wheel-title" aria-describedby="wheel-description">
    <button class="wheel-close" data-action="close-wheel" aria-label="關閉轉盤">×</button>
    <div class="wheel-dialog-header"><p class="eyebrow eyebrow--dark">A LITTLE HELP DECIDING</p><h2 id="wheel-title">把選擇交給轉盤</h2><p id="wheel-description">從符合 <strong>${escapeHTML(budgetLabel)}</strong> ${state.categories.length || state.openOnly ? "與其他篩選條件" : "價位條件"}的 ${state.wheelShops.length} 家店中，替你挑一家。</p></div>
    <div class="wheel-stage"><span class="wheel-pointer" aria-hidden="true"></span><canvas id="shop-wheel" class="shop-wheel" width="560" height="560" role="img" aria-label="候選店家轉盤，共 ${state.wheelShops.length} 家店"></canvas><div class="wheel-hub" aria-hidden="true"><span>中大</span><small>食刻</small></div></div>
    <div id="wheel-result-slot" class="wheel-result-slot" aria-live="polite">${wheelResultMarkup(state.wheelResult)}</div>
    <button class="button button--accent wheel-spin-button" data-action="spin-wheel" ${state.wheelSpinning ? "disabled" : ""}>${state.wheelSpinning ? "轉盤轉動中…" : state.wheelResult ? "再轉一次" : "開始轉動"}<span aria-hidden="true">✦</span></button>
    <p class="wheel-candidates">候選店家：${state.wheelShops.map((shop) => escapeHTML(shop.name)).join("、")}</p>
  </section></div>`);
  drawWheel();
  document.querySelector(".wheel-close")?.focus();
}

function drawWheel(rotationDegrees = state.wheelRotation) {
  const canvas = document.querySelector("#shop-wheel");
  if (!canvas || !state.wheelShops.length) return;
  const context = canvas.getContext("2d");
  const center = canvas.width / 2;
  const radius = center - 8;
  const slice = (Math.PI * 2) / state.wheelShops.length;
  const rotation = rotationDegrees * Math.PI / 180;
  const colors = ["#245b4a", "#e48a58", "#7c9a72", "#d9ad66", "#466c67", "#c97754", "#97a979", "#bd8a56"];
  context.clearRect(0, 0, canvas.width, canvas.height);
  state.wheelShops.forEach((shop, index) => {
    const start = -Math.PI / 2 + rotation + index * slice;
    const end = start + slice;
    context.beginPath();
    context.moveTo(center, center);
    context.arc(center, center, radius, start, end);
    context.closePath();
    context.fillStyle = colors[index % colors.length];
    context.fill();
    context.lineWidth = 5;
    context.strokeStyle = "#fffaf0";
    context.stroke();

    const middle = start + slice / 2;
    const labelRadius = state.wheelShops.length > 10 ? radius * 0.59 : radius * 0.62;
    context.save();
    context.translate(center + Math.cos(middle) * labelRadius, center + Math.sin(middle) * labelRadius);
    context.fillStyle = "#fffdf8";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const fontSize = state.wheelShops.length > 10 ? 15 : state.wheelShops.length > 7 ? 17 : 20;
    context.font = `700 ${fontSize}px 'Noto Sans TC', sans-serif`;
    const label = shop.name.length > 9 ? `${shop.name.slice(0, 8)}…` : shop.name;
    context.fillText(label, 0, 0, radius * 0.52);
    context.restore();
  });
}

function animateWheelSpin(canvas, startRotation, targetRotation) {
  const startTime = performance.now();
  const duration = 5200;
  const drawFrame = (now) => {
    if (!state.wheelSpinning || !canvas.isConnected) return;
    const progress = Math.min((now - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 4);
    drawWheel(startRotation + (targetRotation - startRotation) * easedProgress);
    if (progress < 1) {
      state.wheelAnimationFrame = requestAnimationFrame(drawFrame);
      return;
    }
    state.wheelAnimationFrame = null;
    finishWheelSpin();
  };
  state.wheelAnimationFrame = requestAnimationFrame(drawFrame);
}

function stopWheelSpin() {
  state.wheelSpinning = false;
  if (state.wheelAnimationFrame !== null) cancelAnimationFrame(state.wheelAnimationFrame);
  state.wheelAnimationFrame = null;
}

function finishWheelSpin() {
  if (!state.wheelSpinning) return;
  state.wheelSpinning = false;
  state.wheelAnimationFrame = null;
  drawWheel(state.wheelRotation);
  const slot = document.querySelector("#wheel-result-slot");
  if (slot) slot.innerHTML = wheelResultMarkup(state.wheelResult);
  const button = document.querySelector('[data-action="spin-wheel"]');
  if (button) { button.disabled = false; button.innerHTML = '再轉一次<span aria-hidden="true">✦</span>'; }
  if (state.wheelResult) showToast(`轉到「${state.wheelResult.name}」，今天就吃這家！`);
}

function shopCard(shop, index) {
  return `<article class="shop-card" style="--card-index:${index}">
    <a class="shop-card-link" href="#/shop/${encodeURIComponent(shop.id)}" aria-label="查看${escapeHTML(shop.name)}詳情">
      <div class="shop-card-art shop-art--${index % 4}"><span class="shop-art-number">${String(index + 1).padStart(2, "0")}</span><span class="shop-art-stamp">${CATEGORY_LABELS[shop.categories[0]] || "好味"}</span><div class="food-illustration"><span></span><i></i><b></b></div><span class="shop-art-caption">A GOOD BITE<br>AROUND CAMPUS</span></div>
      <div class="shop-card-body"><div class="card-title-row"><h3>${escapeHTML(shop.name)}</h3>${shopStatus(shop)}</div><p class="shop-price">平均消費 <strong>${money(shop.averageSpend)}</strong></p><div class="shop-card-bottom"><div class="tag-row">${categoryPills(shop.categories)}</div><span class="distance-label">⌖ ${formatDistance(shop.distance)}</span></div></div>
    </a>
  </article>`;
}

function weeklyHoursMarkup(shop) {
  return `<div class="hours-list">${WEEKDAYS.map((day, index) => {
    const interval = shop.weeklyHours?.[index];
    return `<div class="hours-row"><span>${day}</span><span>${interval ? `${escapeHTML(interval.start)} – ${escapeHTML(interval.end)}` : "公休"}</span></div>`;
  }).join("")}</div>`;
}

async function renderDetail(id) {
  const shop = await shopRepository.get(id);
  if (!shop || !shop.published) {
    app.innerHTML = `${header()}<main class="page-shell"><div class="empty-state detail-missing"><span class="empty-icon">⌕</span><h2>找不到這間店家</h2><a class="button button--dark" href="#/">回到店家列表</a></div></main>`;
    return;
  }
  const menu = shop.menuItems || [];
  app.innerHTML = `${header({ compact: true })}<main class="page-shell detail-shell">
    <a class="back-link" href="#/">← 回到附近好店</a>
    <section class="detail-hero"><div class="detail-art shop-art--${Math.abs(shop.name.length) % 4}"><span class="shop-art-stamp">${CATEGORY_LABELS[shop.categories?.[0]] || "中大好味"}</span><div class="food-illustration"><span></span><i></i><b></b></div><span class="detail-art-caption">A LITTLE TASTE<br>OF CAMPUS</span></div>
      <div class="detail-intro"><p class="eyebrow eyebrow--dark">CAMPUS FOOD SPOT</p><h1>${escapeHTML(shop.name)}</h1><div class="detail-status-row">${shopStatus(shop)}<span class="detail-price-label">${priceLabel(shop.averageSpend)}</span></div><p class="detail-address"><span>⌖</span>${escapeHTML(shop.address)}</p><div class="tag-row detail-tags">${categoryPills(shop.categories)}</div><a class="button button--accent map-button" href="${mapsUrl(shop)}" target="_blank" rel="noopener noreferrer">在 Google Maps 查看 <span aria-hidden="true">↗</span></a></div></section>
    <div class="detail-columns"><section class="detail-card"><div class="section-title"><span class="section-icon">◷</span><div><p class="eyebrow eyebrow--dark">OPENING HOURS</p><h2>營業時間</h2></div></div>${weeklyHoursMarkup(shop)}</section>
      <section class="detail-card menu-card"><div class="section-title"><span class="section-icon">✳</span><div><p class="eyebrow eyebrow--dark">ON THE MENU</p><h2>菜單</h2></div></div>${menu.length ? `<div class="menu-list">${menu.map((item) => `<div class="menu-row ${item.available ? "" : "menu-row--unavailable"}"><div><h3>${escapeHTML(item.name)}${item.available ? "" : `<span class="unavailable-label">暫停供應</span>`}</h3><p>${escapeHTML(item.category || "")} ${item.note ? `· ${escapeHTML(item.note)}` : ""}</p></div><strong>${money(item.price)}</strong></div>`).join("")}</div>` : `<p class="muted-text">目前尚未提供菜單。</p>`}</section></div>
    <p class="updated-note">資料最後更新：${formatDateTime(shop.updatedAt)}</p><p class="demo-notice"><span aria-hidden="true">ⓘ</span> 本頁為示範店家資料，非實際店家或營業資訊。</p>
  </main>`;
}

function renderAdminLogin() {
  app.innerHTML = `${header({ admin: true, compact: true })}<main class="page-shell admin-shell"><a class="back-link" href="#/">← 回到店家列表</a><section class="login-card"><div class="login-mark">食</div><p class="eyebrow eyebrow--dark">MANAGER ACCESS</p><h1>管理者登入</h1><p class="login-copy">登入後即可維護店家資料、營業時間與菜單。公開查詢不需要登入。</p><button class="button button--dark google-button" data-action="mock-login"><span class="google-g">G</span> 模擬 Google 管理者登入</button><p class="prototype-note">前端展示模式：此按鈕不會連接 Google 或 Firebase。</p></section></main>`;
}

function adminStatusLabel(shop) {
  if (shop.temporaryStatus === "paused") return "暫停營業";
  if (shop.temporaryStatus === "closedToday" && shop.temporaryStatusDate === taipeiDateKey()) return "今日公休";
  return "一般營業狀態";
}

async function renderAdmin() {
  if (!mockAuthService.isManager()) return renderAdminLogin();
  const shops = await shopRepository.list();
  const published = shops.filter((shop) => shop.published).length;
  app.innerHTML = `${header({ admin: true, compact: true })}<main class="page-shell admin-shell">
    <div class="admin-heading"><div><p class="eyebrow eyebrow--dark">MANAGER WORKSPACE</p><h1>店家管理</h1><p>整理資料，讓下一餐更容易決定。</p></div><button class="button button--accent" data-action="new-shop"><span>＋</span> 新增店家</button></div>
    <div class="admin-summary"><div><span>全部店家</span><strong>${shops.length}</strong></div><div><span>公開上架</span><strong>${published}</strong></div><div><span>資料來源</span><strong class="summary-demo">示範資料</strong></div></div>
    <div class="admin-list-heading"><h2>店家資料</h2><button class="text-button" data-action="logout">登出 <span aria-hidden="true">↗</span></button></div>
    <div class="admin-shop-list">${shops.map((shop) => `<article class="admin-shop-row"><div class="admin-shop-icon shop-icon--${CATEGORY_KEYS.indexOf(shop.categories?.[0])}">${CATEGORY_LABELS[shop.categories?.[0]]?.slice(0, 1) || "食"}</div><div class="admin-shop-info"><div class="admin-shop-title"><h3>${escapeHTML(shop.name)}</h3><span class="publish-badge ${shop.published ? "is-published" : "is-draft"}">${shop.published ? "已上架" : "已下架"}</span></div><p>${escapeHTML(shop.address)} <span>·</span> ${money(shop.averageSpend)}</p><div class="tag-row">${categoryPills(shop.categories)}<span class="admin-temp-status">${adminStatusLabel(shop)}</span></div></div><div class="admin-row-actions"><label class="sr-only" for="status-${escapeHTML(shop.id)}">${escapeHTML(shop.name)}臨時營業狀態</label><select id="status-${escapeHTML(shop.id)}" class="status-select" data-action="status" data-id="${escapeHTML(shop.id)}"><option value="none" ${shop.temporaryStatus === "none" ? "selected" : ""}>一般狀態</option><option value="closedToday" ${shop.temporaryStatus === "closedToday" ? "selected" : ""}>今日公休</option><option value="paused" ${shop.temporaryStatus === "paused" ? "selected" : ""}>暫停營業</option></select><button class="icon-button" data-action="edit-shop" data-id="${escapeHTML(shop.id)}" aria-label="編輯${escapeHTML(shop.name)}">✎</button><button class="icon-button ${shop.published ? "icon-button--warn" : ""}" data-action="publish-shop" data-id="${escapeHTML(shop.id)}" aria-label="${shop.published ? "下架" : "上架"}${escapeHTML(shop.name)}">${shop.published ? "↓" : "↑"}</button></div></article>`).join("")}</div>
    <p class="demo-notice"><span aria-hidden="true">ⓘ</span> 示範資料儲存在此瀏覽器；清除網站資料會重設回範例。</p>
  </main>`;
}

function blankDraft() {
  return {
    id: "", name: "", address: "", lat: "24.9684", lng: "121.1947", averageSpend: "100", categories: ["noodle"],
    weeklyHours: Array(7).fill(null), temporaryStatus: "none", published: true, menuItems: [{ id: crypto.randomUUID(), name: "", price: "", category: "", note: "", available: true }]
  };
}

function draftFromShop(shop) {
  return {
    ...shop, lat: String(shop.location.lat), lng: String(shop.location.lng), averageSpend: String(shop.averageSpend),
    weeklyHours: shop.weeklyHours.map((hour) => hour ? { ...hour } : null),
    menuItems: shop.menuItems?.length ? shop.menuItems.map((item) => ({ ...item, price: String(item.price) })) : [{ id: crypto.randomUUID(), name: "", price: "", category: "", note: "", available: true }]
  };
}

function currentDraftFromForm() {
  const form = document.querySelector("#shop-form");
  if (!form) return state.formDraft;
  const data = new FormData(form);
  return {
    ...(state.formDraft || blankDraft()),
    id: data.get("id") || "", name: data.get("name") || "", address: data.get("address") || "",
    lat: data.get("lat") || "", lng: data.get("lng") || "", averageSpend: data.get("averageSpend") || "",
    categories: data.getAll("categories"), published: form.elements.published.checked,
    weeklyHours: WEEKDAYS.map((_, index) => form.elements[`closed-${index}`].checked ? null : { start: data.get(`start-${index}`) || "", end: data.get(`end-${index}`) || "" }),
    menuItems: [...form.querySelectorAll(".menu-editor-row")].map((row) => ({
      id: row.dataset.menuId, name: row.querySelector('[data-menu-field="name"]').value,
      price: row.querySelector('[data-menu-field="price"]').value, category: row.querySelector('[data-menu-field="category"]').value,
      note: row.querySelector('[data-menu-field="note"]').value, available: row.querySelector('[data-menu-field="available"]').checked
    }))
  };
}

async function renderShopForm() {
  if (!mockAuthService.isManager()) return renderAdminLogin();
  const draft = state.formDraft || blankDraft();
  const editing = Boolean(draft.id);
  app.innerHTML = `${header({ admin: true, compact: true })}<main class="page-shell admin-shell form-shell"><a class="back-link" href="#/admin">← 回到店家管理</a><div class="admin-heading form-heading"><div><p class="eyebrow eyebrow--dark">${editing ? "EDIT FOOD SPOT" : "NEW FOOD SPOT"}</p><h1>${editing ? "編輯店家" : "新增店家"}</h1><p>店家資訊會用在公開清單、篩選與距離排序。</p></div></div>
    <form id="shop-form" class="shop-form" novalidate>
      <input type="hidden" name="id" value="${escapeHTML(draft.id || "")}">
      <section class="form-card"><div class="form-section-title"><span>01</span><div><h2>基本資料</h2><p>讓大家知道店在哪裡、平均花費多少。</p></div></div>
        <div class="form-grid"><label class="field field--wide">店家名稱<input name="name" required maxlength="80" value="${escapeHTML(draft.name)}" placeholder="例如：中大好味食堂"></label><label class="field field--wide">地址<input name="address" required maxlength="180" value="${escapeHTML(draft.address)}" placeholder="輸入店家地址或位置描述"></label><label class="field">平均消費（元）<input name="averageSpend" type="number" required min="0" step="1" value="${escapeHTML(draft.averageSpend)}"></label><label class="field">緯度<input name="lat" type="number" required step="any" value="${escapeHTML(draft.lat)}"></label><label class="field">經度<input name="lng" type="number" required step="any" value="${escapeHTML(draft.lng)}"></label></div>
        <fieldset class="category-field"><legend>餐點類型 <span>可複選</span></legend><div class="category-checks">${CATEGORY_KEYS.map((key) => `<label class="check-chip"><input type="checkbox" name="categories" value="${key}" ${draft.categories.includes(key) ? "checked" : ""}><span>${CATEGORY_LABELS[key]}</span></label>`).join("")}</div></fieldset>
        <label class="publish-check"><input type="checkbox" name="published" ${draft.published ? "checked" : ""}><span><strong>上架公開</strong><small>取消勾選後，店家不會出現在學生端清單。</small></span></label>
      </section>
      <section class="form-card"><div class="form-section-title"><span>02</span><div><h2>每週營業時間</h2><p>結束時間早於開始時間，即代表跨午夜營業。</p></div></div><div class="schedule-editor">${WEEKDAYS.map((day, index) => { const interval = draft.weeklyHours?.[index]; return `<div class="schedule-row"><strong>${day}</strong><label class="schedule-time"><span class="sr-only">${day}開始時間</span><input type="time" name="start-${index}" value="${escapeHTML(interval?.start || "11:00")}" ${interval ? "" : "disabled"}></label><span class="schedule-dash">—</span><label class="schedule-time"><span class="sr-only">${day}結束時間</span><input type="time" name="end-${index}" value="${escapeHTML(interval?.end || "20:00")}" ${interval ? "" : "disabled"}></label><label class="closed-check"><input type="checkbox" name="closed-${index}" data-action="closed-day" data-day="${index}" ${interval ? "" : "checked"}><span>公休</span></label></div>`; }).join("")}</div></section>
      <section class="form-card"><div class="form-section-title"><span>03</span><div><h2>文字菜單</h2><p>填寫名稱、價格與供應狀態；目前不支援菜單圖片。</p></div></div><div id="menu-editor" class="menu-editor">${draft.menuItems.map((item) => menuEditorRow(item)).join("")}</div><button class="add-menu-button" type="button" data-action="add-menu-item">＋ 新增菜單品項</button></section>
      <div class="form-footer"><button type="button" class="button button--light" data-action="cancel-form">取消</button><button type="submit" class="button button--dark">儲存店家資料 <span aria-hidden="true">→</span></button></div>
    </form></main>`;
}

function menuEditorRow(item) {
  return `<div class="menu-editor-row" data-menu-id="${escapeHTML(item.id || crypto.randomUUID())}"><div class="menu-editor-main"><label class="field">品項名稱<input data-menu-field="name" maxlength="80" value="${escapeHTML(item.name)}" placeholder="例如：招牌雞腿飯"></label><label class="field">價格<input data-menu-field="price" type="number" min="0" step="1" value="${escapeHTML(item.price)}" placeholder="120"></label><label class="field">分類<input data-menu-field="category" maxlength="30" value="${escapeHTML(item.category)}" placeholder="飯食"></label><label class="field">備註<input data-menu-field="note" maxlength="100" value="${escapeHTML(item.note)}" placeholder="選填"></label></div><div class="menu-editor-actions"><label class="availability-check"><input type="checkbox" data-menu-field="available" ${item.available ? "checked" : ""}><span>供應中</span></label><button type="button" class="icon-button icon-button--warn" data-action="remove-menu-item" aria-label="移除菜單品項">×</button></div></div>`;
}

function clearFilters() {
  state.budget = "all";
  state.categories = [];
  state.openOnly = false;
}

async function route() {
  const path = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  if (path === "admin") return renderAdmin();
  if (path === "admin/new") {
    if (!mockAuthService.isManager()) return renderAdminLogin();
    state.formDraft = blankDraft();
    return renderShopForm();
  }
  if (path.startsWith("admin/edit/")) {
    if (!mockAuthService.isManager()) return renderAdminLogin();
    const shop = await shopRepository.get(path.slice("admin/edit/".length));
    if (!shop) { location.hash = "#/admin"; return; }
    state.formDraft = draftFromShop(shop);
    return renderShopForm();
  }
  if (path.startsWith("shop/")) return renderDetail(path.slice("shop/".length));
  return renderHome();
}

async function saveShopForm(form) {
  if (!mockAuthService.isManager()) return renderAdminLogin();
  const formData = new FormData(form);
  const categories = formData.getAll("categories");
  if (!categories.length) return showToast("請至少選擇一種餐點類型。");
  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim();
  if (!name || !address) return showToast("請填寫店家名稱與地址。");
  const averageSpend = Number(formData.get("averageSpend"));
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  if (![averageSpend, lat, lng].every(Number.isFinite) || averageSpend < 0 || lat < -90 || lat > 90 || lng < -180 || lng > 180) return showToast("請確認消費金額與座標格式正確。");

  const weeklyHours = WEEKDAYS.map((_, index) => {
    if (form.elements[`closed-${index}`].checked) return null;
    const start = formData.get(`start-${index}`);
    const end = formData.get(`end-${index}`);
    if (!start || !end || start === end) throw new Error(`${WEEKDAYS[index]}營業時間無效，請調整起訖時間或標記公休。`);
    return { start, end };
  });
  const menuItems = [...form.querySelectorAll(".menu-editor-row")].map((row) => {
    const item = {
      id: row.dataset.menuId || crypto.randomUUID(), name: row.querySelector('[data-menu-field="name"]').value.trim(),
      price: row.querySelector('[data-menu-field="price"]').value, category: row.querySelector('[data-menu-field="category"]').value.trim(),
      note: row.querySelector('[data-menu-field="note"]').value.trim(), available: row.querySelector('[data-menu-field="available"]').checked
    };
    if (item.name && (item.price === "" || Number(item.price) < 0)) throw new Error(`「${item.name}」需要填入有效價格。`);
    return item.name ? { ...item, price: Number(item.price) } : null;
  }).filter(Boolean);

  const id = formData.get("id") || `shop-${crypto.randomUUID()}`;
  await shopRepository.save({
    id, name, address, location: { lat, lng }, averageSpend, categories, weeklyHours,
    temporaryStatus: state.formDraft?.temporaryStatus || "none",
    temporaryStatusDate: state.formDraft?.temporaryStatusDate || null,
    menuItems, published: form.elements.published.checked
  });
  state.formDraft = null;
  location.hash = "#/admin";
  showToast("店家資料已儲存。");
}

app.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const { action, value, id } = control.dataset;
  if (action === "wheel-backdrop") {
    if (event.target === control) { state.wheelOpen = false; stopWheelSpin(); return renderHome(); }
    return;
  }
  if (action === "close-wheel") { state.wheelOpen = false; stopWheelSpin(); return renderHome(); }
  if (action === "open-wheel") {
    if (state.budget === "all") return showToast("先選擇一個價位，再轉盤幫你挑店家。");
    state.wheelShops = filterAndSortShops(await shopRepository.list(), state, state.origin);
    if (state.wheelShops.length < 2) return showToast("目前符合條件的店家不足兩家，無法轉盤選擇。");
    state.wheelOpen = true;
    state.wheelResult = null;
    state.wheelRotation = 0;
    stopWheelSpin();
    return renderHome();
  }
  if (action === "spin-wheel") {
    if (state.wheelSpinning || state.wheelShops.length < 2) return;
    const selectedIndex = Math.floor(Math.random() * state.wheelShops.length);
    const sectorCenter = -90 + (selectedIndex + 0.5) * (360 / state.wheelShops.length);
    const currentAngle = ((sectorCenter + state.wheelRotation) % 360 + 360) % 360;
    const pointerAngle = 270;
    const correction = (pointerAngle - currentAngle + 360) % 360;
    const rotations = 5 + Math.floor(Math.random() * 3);
    const startRotation = state.wheelRotation;
    const nextRotation = state.wheelRotation + rotations * 360 + correction;
    const canvas = document.querySelector("#shop-wheel");
    if (!canvas) return;
    state.wheelResult = state.wheelShops[selectedIndex];
    state.wheelRotation = nextRotation;
    state.wheelSpinning = true;
    control.disabled = true;
    control.innerHTML = '轉盤轉動中…<span aria-hidden="true">✦</span>';
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      state.wheelRotation = nextRotation;
      drawWheel(nextRotation);
      finishWheelSpin();
      return;
    }
    state.wheelRotation = nextRotation;
    animateWheelSpin(canvas, startRotation, nextRotation);
    return;
  }
  if (action === "open-picked-shop") {
    state.wheelOpen = false;
    stopWheelSpin();
    location.hash = `#/shop/${encodeURIComponent(id)}`;
    return;
  }
  if (action === "budget") { state.budget = value; return renderHome(); }
  if (action === "category") {
    state.categories = state.categories.includes(value) ? state.categories.filter((item) => item !== value) : [...state.categories, value];
    return renderHome();
  }
  if (action === "open-filter") { state.openOnly = !state.openOnly; return renderHome(); }
  if (action === "clear-filters") { clearFilters(); return renderHome(); }
  if (action === "locate") {
    if (!navigator.geolocation) { state.origin = CAMPUS_GATE; state.locationMode = "gate"; showToast("無法取得裝置定位，已改用中央大學正門計算距離。"); return renderHome(); }
    control.disabled = true;
    control.textContent = "正在取得位置…";
    navigator.geolocation.getCurrentPosition((position) => {
      state.origin = { lat: position.coords.latitude, lng: position.coords.longitude };
      state.locationMode = "gps";
      renderHome();
      showToast("已依照你的位置重新排序。");
    }, () => {
      state.origin = CAMPUS_GATE;
      state.locationMode = "gate";
      renderHome();
      showToast("定位未授權或無法取得，已使用中央大學正門位置。");
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 });
    return;
  }
  if (action === "mock-login") { await mockAuthService.signInWithGoogle(); location.hash = "#/admin"; showToast("已進入示範管理介面。"); return; }
  if (action === "logout") { await mockAuthService.signOut(); location.hash = "#/admin"; showToast("已登出。"); return; }
  if (action === "new-shop") { location.hash = "#/admin/new"; return; }
  if (action === "edit-shop") { location.hash = `#/admin/edit/${encodeURIComponent(id)}`; return; }
  if (action === "publish-shop") {
    const shop = await shopRepository.get(id);
    if (shop) { await shopRepository.update(id, { published: !shop.published }); await renderAdmin(); showToast(shop.published ? "店家已下架。" : "店家已重新上架。"); }
    return;
  }
  if (action === "status") return;
  if (action === "cancel-form") { state.formDraft = null; location.hash = "#/admin"; return; }
  if (action === "add-menu-item" || action === "remove-menu-item") {
    const draft = currentDraftFromForm();
    if (action === "add-menu-item") draft.menuItems.push({ id: crypto.randomUUID(), name: "", price: "", category: "", note: "", available: true });
    else draft.menuItems = draft.menuItems.filter((item) => item.id !== control.closest(".menu-editor-row")?.dataset.menuId);
    state.formDraft = draft;
    return renderShopForm();
  }
});

app.addEventListener("change", async (event) => {
  const control = event.target.closest("[data-action]");
  if (!control || control.dataset.action !== "status") return;
  const status = control.value;
  await shopRepository.update(control.dataset.id, {
    temporaryStatus: status,
    temporaryStatusDate: status === "closedToday" ? taipeiDateKey() : null
  });
  await renderAdmin();
  showToast(status === "none" ? "已清除臨時營業狀態。" : `已更新為${status === "paused" ? "暫停營業" : "今日公休"}。`);
});

app.addEventListener("change", (event) => {
  const control = event.target.closest('[data-action="closed-day"]');
  if (!control) return;
  const form = document.querySelector("#shop-form");
  const day = Number(control.dataset.day);
  form.elements[`start-${day}`].disabled = control.checked;
  form.elements[`end-${day}`].disabled = control.checked;
});

app.addEventListener("submit", async (event) => {
  if (event.target.id !== "shop-form") return;
  event.preventDefault();
  try { await saveShopForm(event.target); }
  catch (error) { showToast(error.message || "儲存失敗，請檢查欄位。"); }
});

window.addEventListener("hashchange", route);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.wheelOpen) {
    state.wheelOpen = false;
    stopWheelSpin();
    renderHome();
  }
});
if (!location.hash) location.hash = "#/";
route();
