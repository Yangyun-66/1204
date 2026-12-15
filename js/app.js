import { shopRepository } from "./repository.js?v=student-offers-reviews-2";
import { mockAuthService } from "./mock-auth.js";
import { CAMPUS_GATE, CATEGORY_LABELS, WEEKDAYS } from "./mock-data.js?v=student-offers-reviews-2";
import { filterAndSortShops, formatDateTime, formatDistance, isShopOpen, mapsUrl, taipeiDateKey } from "./logic.js";

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const state = {
  budget: "all", categories: [], openOnly: false,
  origin: CAMPUS_GATE, locationMode: "gate", formDraft: null,
  wheelOpen: false, wheelShops: [], wheelResult: null, wheelRotation: 0, wheelSpinning: false, wheelAnimationFrame: null,
  couponShopId: null, reviewShopId: null, reviewTags: []
};

const PRICE_FILTERS = [
  ["all", "全部價位"], ["under80", "$80 以下"], ["81to150", "$81–150"], ["over150", "$151 以上"]
];
const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS);
const REVIEW_TAGS = [
  { label: "#必點推薦", kind: "must" }, { label: "#份量超大", kind: "must" },
  { label: "#老闆很熱情", kind: "must" }, { label: "#冷氣很強", kind: "must" },
  { label: "#價格實在", kind: "must" }, { label: "#出餐快速", kind: "must" },
  { label: "#要等很久", kind: "avoid" }, { label: "#偏油", kind: "avoid" },
  { label: "#空間擁擠", kind: "avoid" }, { label: "#份量偏少", kind: "avoid" },
  { label: "#容易售完", kind: "avoid" }
];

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

function foodIllustration(categories = [], variant = 0, dish = "") {
  const kind = dish === "corner-pizza" ? "pizza" : categories.includes("western") ? "western" : categories.includes("noodle") ? "noodle" : "rice";
  const id = `food-${kind}-${variant}`;
  const fill = kind === "noodle"
    ? `<ellipse cx="151" cy="87" rx="65" ry="39" fill="url(#${id}-broth)"/><path d="M96 76c8 13 17 13 26 0s17-13 26 0 17 13 26 0 17-13 26 0 17 13 25 0M94 87c9 13 18 13 27 0s18-13 27 0 18 13 27 0 18-13 27 0 15 11 22 0M102 99c10 10 18 10 27 0s17-10 26 0 17 10 26 0 16-10 25 0" fill="none" stroke="#e3bd79" stroke-width="5.5" stroke-linecap="round"/><path d="M98 76c8 13 17 13 26 0s17-13 26 0 17 13 26 0 17-13 26 0 17 13 25 0" fill="none" stroke="#fff0c6" stroke-width="1.5" stroke-linecap="round" opacity=".82"/><path d="M111 65c7-11 22-12 30-2 5 6 3 15-3 19-8 5-23 3-29-4-3-4-2-9 2-13z" fill="url(#${id}-meat)"/><path d="M168 99c6-11 20-13 29-6 6 5 7 13 1 18-7 7-23 7-30 0-3-3-3-8 0-12z" fill="url(#${id}-meat)"/><ellipse cx="143" cy="83" rx="14" ry="10" fill="#fff4dc"/><ellipse cx="143" cy="83" rx="6" ry="5" fill="#e9aa56"/><circle cx="190" cy="68" r="9" fill="#84a27a"/><circle cx="190" cy="68" r="4.5" fill="#e7eee0"/><circle cx="120" cy="105" r="7" fill="#a8b986"/><circle cx="120" cy="105" r="3" fill="#edf0dc"/><path d="M193 51l18 4-3 23-17-5z" fill="#273f36"/><path d="M111 59c8-10 17-11 26-5-9 0-15 4-19 10" fill="#f8d99a" opacity=".55"/>`
    : kind === "pizza"
      ? `<ellipse cx="151" cy="87" rx="64" ry="40" fill="url(#${id}-crust)"/><ellipse cx="151" cy="85" rx="56" ry="33" fill="url(#${id}-cheese)"/><ellipse cx="151" cy="85" rx="53" ry="30" fill="none" stroke="#fff0be" stroke-width="2" opacity=".8"/><path d="M109 67c14-10 28-13 44-12M163 57c12 1 24 6 33 14M111 94c15 9 29 12 44 11M164 106c13-2 25-7 35-15" fill="none" stroke="#fff5d3" stroke-width="3.5" stroke-linecap="round" opacity=".8"/><g fill="url(#${id}-pepperoni)" stroke="#aa513a" stroke-width="1.4"><circle cx="128" cy="68" r="7"/><circle cx="166" cy="64" r="7.5"/><circle cx="147" cy="88" r="8"/><circle cx="185" cy="89" r="7"/><circle cx="119" cy="96" r="5.5"/></g><g fill="#45684c"><ellipse cx="145" cy="61" rx="4" ry="7" transform="rotate(35 145 61)"/><ellipse cx="174" cy="78" rx="4" ry="7" transform="rotate(-28 174 78)"/><ellipse cx="133" cy="104" rx="4" ry="7" transform="rotate(39 133 104)"/></g><g fill="#f5dda1"><circle cx="137" cy="78" r="1.5"/><circle cx="177" cy="98" r="1.5"/><circle cx="158" cy="72" r="1.3"/><circle cx="126" cy="87" r="1.3"/></g><ellipse cx="105" cy="65" rx="4" ry="2" fill="#fff7db" opacity=".7"/>`
      : kind === "western"
        ? `<ellipse cx="151" cy="87" rx="64" ry="39" fill="url(#${id}-sauce)"/><path d="M96 82c0-16 13-23 25-14 11 8 5 21-2 28-7 8-4 17 5 19s18-2 20-11c2-9-6-13-11-21-6-9 1-19 12-19s18 8 13 18c-5 9-11 14-5 23 6 9 20 7 22-4 1-9-8-15-7-24 2-10 15-14 22-6 8 9-1 17-5 25-6 11 3 18 13 14" fill="none" stroke="#c88843" stroke-width="12" stroke-linecap="round"/><path d="M96 78c1-13 13-18 23-10 9 7 4 18-2 25-7 8-5 14 4 17 8 3 15-2 16-10 1-8-7-12-11-20-5-8 2-16 11-16s14 7 10 15c-4 8-9 12-4 20 5 8 17 6 18-3 1-8-7-13-6-21 1-8 13-12 19-5 7 7-1 14-5 22-5 9 2 14 10 11" fill="none" stroke="#f2d18a" stroke-width="5" stroke-linecap="round"/><circle cx="119" cy="66" r="7" fill="url(#${id}-tomato)"/><circle cx="187" cy="68" r="7" fill="url(#${id}-tomato)"/><path d="M148 62c7-12 17-12 22-2-6 7-14 8-22 2zM180 101c7-11 17-10 20 0-7 7-14 7-20 0z" fill="#52734e"/><path d="M151 60l8-5M183 100l8-5" stroke="#9cad77" stroke-width="1.5" stroke-linecap="round"/><path d="M137 103l8-4m35-37 7-3" stroke="#fff3d5" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="154" cy="92" r="2.3" fill="#d9a14f"/><circle cx="168" cy="57" r="2" fill="#d9a14f"/>`
        : `<ellipse cx="151" cy="87" rx="64" ry="39" fill="url(#${id}-rice)"/><path d="M100 83c13-16 26-17 39-5 10-16 22-17 37-5 11-9 22-7 31 5-9 19-21 28-37 26-13 10-27 10-40 1-13 3-23-4-30-22z" fill="#73906a"/><path d="M105 79c10-11 19-11 29-2m16-4c8-10 17-10 25-1m8 16c8-7 16-8 23-1" fill="none" stroke="#9fb486" stroke-width="3" stroke-linecap="round"/><path d="M121 72c6-7 21-8 28-2 5 4 4 10-1 14-7 6-21 6-28 0-4-3-3-8 1-12zM157 82c7-8 22-9 30-3 6 5 4 11-2 15-8 5-22 4-28-2-3-3-3-7 0-10z" fill="url(#${id}-protein)"/><path d="M125 72c6-3 14-3 19 1m18 10c6-3 13-3 19 0" fill="none" stroke="#edc08c" stroke-width="2" stroke-linecap="round" opacity=".8"/><ellipse cx="111" cy="101" rx="11" ry="8" fill="#fff6e4"/><ellipse cx="111" cy="101" rx="4.5" ry="4.5" fill="#e4a64f"/><path d="M190 99c7-9 16-10 23-3-7 8-15 10-23 3zM103 63c7-8 14-8 20-1-7 7-14 7-20 1z" fill="#54744c"/><path d="M191 97l13-8M106 62l10-7" stroke="#aec28c" stroke-width="1.5" stroke-linecap="round"/><g fill="#f8eed5"><ellipse cx="139" cy="96" rx="2.2" ry="1" transform="rotate(30 139 96)"/><ellipse cx="148" cy="102" rx="2.2" ry="1" transform="rotate(-25 148 102)"/><ellipse cx="171" cy="70" rx="2.2" ry="1" transform="rotate(25 171 70)"/><ellipse cx="181" cy="78" rx="2.2" ry="1" transform="rotate(-20 181 78)"/><ellipse cx="128" cy="85" rx="2" ry="1" transform="rotate(40 128 85)"/></g><circle cx="121" cy="91" r="2" fill="#d6944d"/><circle cx="184" cy="104" r="2" fill="#d6944d"/>`;
  const aria = kind === "noodle" ? "麵食" : kind === "western" ? "西式料理" : kind === "pizza" ? "披薩" : "飯食";
  return `<svg class="food-illustration" viewBox="0 0 300 190" role="img" aria-label="${aria}插畫" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}-plate" x1=".15" y1="0" x2=".85" y2="1"><stop stop-color="#fffefa"/><stop offset=".55" stop-color="#f7f4eb"/><stop offset="1" stop-color="#e3ddcf"/></linearGradient><linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e9e4d9"/><stop offset="1" stop-color="#d5cbb9"/></linearGradient><radialGradient id="${id}-broth" cx="38%" cy="28%"><stop stop-color="#d8a366"/><stop offset=".7" stop-color="#b97642"/><stop offset="1" stop-color="#895637"/></radialGradient><linearGradient id="${id}-meat" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e4a078"/><stop offset="1" stop-color="#a8513f"/></linearGradient><linearGradient id="${id}-crust" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#f1ca80"/><stop offset=".55" stop-color="#d9964d"/><stop offset="1" stop-color="#b66f3c"/></linearGradient><radialGradient id="${id}-cheese" cx="38%" cy="28%"><stop stop-color="#ffe9a1"/><stop offset="1" stop-color="#d99547"/></radialGradient><radialGradient id="${id}-pepperoni" cx="35%" cy="28%"><stop stop-color="#dd8560"/><stop offset="1" stop-color="#a84132"/></radialGradient><linearGradient id="${id}-sauce" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0d2"/><stop offset="1" stop-color="#e7c591"/></linearGradient><radialGradient id="${id}-tomato" cx="30%" cy="25%"><stop stop-color="#f28d68"/><stop offset="1" stop-color="#a94234"/></radialGradient><radialGradient id="${id}-rice" cx="35%" cy="24%"><stop stop-color="#fffdf0"/><stop offset="1" stop-color="#e2d2ad"/></radialGradient><linearGradient id="${id}-protein" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e9b681"/><stop offset=".55" stop-color="#c57b51"/><stop offset="1" stop-color="#955538"/></linearGradient><filter id="${id}-shadow" x="-.3" y="-.3" width="1.6" height="1.8"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#37443a" flood-opacity=".2"/></filter><clipPath id="${id}-food-clip"><ellipse cx="151" cy="87" rx="66" ry="40"/></clipPath></defs><ellipse cx="151" cy="104" rx="99" ry="60" fill="url(#${id}-edge)" filter="url(#${id}-shadow)"/><ellipse cx="151" cy="101" rx="94" ry="56" fill="url(#${id}-plate)" stroke="#fffefa" stroke-width="2"/><ellipse cx="151" cy="98" rx="82" ry="47" fill="none" stroke="#d6cdbd" stroke-width="1.2"/><ellipse cx="151" cy="96" rx="77" ry="44" fill="#fffdf7" stroke="#fff" stroke-width="3"/><g clip-path="url(#${id}-food-clip)">${fill}</g><ellipse cx="151" cy="87" rx="67" ry="41" fill="none" stroke="#fffdf4" stroke-width="2.2" opacity=".9"/><ellipse cx="151" cy="87" rx="70" ry="43" fill="none" stroke="#d7cbb8" stroke-width=".8" opacity=".75"/><path d="M85 123c15 17 38 24 66 24s52-7 67-24" fill="none" stroke="#c8bdab" stroke-width="1.5" opacity=".62"/><path d="M91 67c4-7 10-11 17-13" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/></svg>`;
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
        <div class="hero-art" aria-hidden="true"><div class="sun-disc"></div>${foodIllustration(["rice"], 99)}<span class="art-spark spark-a">✳</span><span class="art-spark spark-b">✦</span><span class="art-note">GOOD FOOD<br>NEAR YOU</span></div>
      </section>

      ${studentOfferSection(all)}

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
      <div class="shop-card-art shop-art--${index % 4}"><span class="shop-art-number">${String(index + 1).padStart(2, "0")}</span><span class="shop-art-stamp">${CATEGORY_LABELS[shop.categories[0]] || "好味"}</span>${foodIllustration(shop.categories, index, shop.id)}<span class="shop-art-caption">A GOOD BITE<br>AROUND CAMPUS</span></div>
      <div class="shop-card-body"><div class="card-title-row"><h3>${escapeHTML(shop.name)}</h3>${shopStatus(shop)}</div><p class="shop-price">平均消費 <strong>${money(shop.averageSpend)}</strong></p><div class="shop-card-bottom"><div class="tag-row">${categoryPills(shop.categories)}</div><span class="distance-label">⌖ ${formatDistance(shop.distance)}</span></div></div>
      ${shop.studentOffer?.active ? `<div class="shop-offer-line"><span aria-hidden="true">✦</span>${escapeHTML(shop.studentOffer.title)}</div>` : ""}
    </a>
  </article>`;
}

function studentOfferSection(shops) {
  const offers = shops.filter((shop) => shop.published && shop.studentOffer?.active);
  return `<section class="student-offers" aria-labelledby="student-offers-title">
    <div class="student-offers-heading"><div><p class="eyebrow eyebrow--dark">STUDENT PERKS</p><h2 id="student-offers-title">學生證優惠專區 <span>${offers.length} 家</span></h2><p>點進店家詳情，出示學生證與 App 優惠碼。</p></div><span class="student-offers-mark" aria-hidden="true">✦</span></div>
    ${offers.length ? `<div class="offer-grid">${offers.map((shop) => `<a class="offer-tile" href="#/shop/${encodeURIComponent(shop.id)}"><span class="offer-tile-shop">${escapeHTML(shop.name)}</span><strong>${escapeHTML(shop.studentOffer.title)}</strong><span class="offer-tile-bottom"><span>${shop.studentOffer.code ? "App 數位券" : "憑學生證"}</span><span>查看優惠　→</span></span></a>`).join("")}</div>` : `<div class="offer-empty">目前沒有合作優惠，之後有新優惠會在這裡更新。</div>`}
    <p class="offer-demo-note">示範優惠供介面展示，實際合作與兌換方式請以店家公告為準。</p>
  </section>`;
}

function offerDetailMarkup(shop) {
  const offer = shop.studentOffer;
  if (!offer?.active) return "";
  const revealed = state.couponShopId === shop.id;
  return `<section class="detail-card offer-detail-card" aria-labelledby="offer-title-${escapeHTML(shop.id)}">
    <div class="section-title"><span class="section-icon section-icon--offer">✦</span><div><p class="eyebrow eyebrow--dark">STUDENT PERK · DEMO</p><h2 id="offer-title-${escapeHTML(shop.id)}">學生證專屬優惠</h2></div><span class="offer-demo-badge">示範優惠</span></div>
    <div class="offer-detail-copy"><h3>${escapeHTML(offer.title)}</h3><p>${escapeHTML(offer.description)}</p></div>
    ${offer.code ? revealed ? `<div class="coupon-ticket" role="status"><span>APP 數位優惠碼</span><strong>${escapeHTML(offer.code)}</strong><small>結帳前同時出示有效學生證與此畫面；示範版尚未串接店家核銷。</small></div><button class="button button--light coupon-hide-button" type="button" data-action="toggle-coupon" data-id="${escapeHTML(shop.id)}">收起優惠券</button>` : `<button class="button button--accent" type="button" data-action="toggle-coupon" data-id="${escapeHTML(shop.id)}">出示 App 優惠券 <span aria-hidden="true">→</span></button>` : `<p class="offer-card-rule">使用時請向店家出示有效學生證。</p>`}
    <p class="offer-demo-note">目前為展示用優惠資料，並非已確認的店家合作。</p>
  </section>`;
}

function reviewTagSummary(reviews, kind) {
  const counts = new Map();
  for (const review of reviews) for (const label of review.tags || []) counts.set(label, (counts.get(label) || 0) + 1);
  return REVIEW_TAGS.filter((tag) => tag.kind === kind && counts.has(tag.label))
    .sort((a, b) => counts.get(b.label) - counts.get(a.label))
    .map((tag) => `<span class="review-summary-tag review-summary-tag--${kind}">${escapeHTML(tag.label)} <small>${counts.get(tag.label)}</small></span>`).join("");
}

function reviewDateLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("zh-TW", { year: "numeric", month: "numeric", day: "numeric" });
}

function reviewsMarkup(shop) {
  const reviews = Array.isArray(shop.reviews) ? [...shop.reviews].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))) : [];
  const selectedTags = state.reviewShopId === shop.id ? state.reviewTags : [];
  const tagButtons = (kind) => REVIEW_TAGS.filter((tag) => tag.kind === kind).map((tag) => `<button class="review-pick ${selectedTags.includes(tag.label) ? "is-selected" : ""}" type="button" data-action="review-tag" data-shop-id="${escapeHTML(shop.id)}" data-tag="${escapeHTML(tag.label)}" aria-pressed="${selectedTags.includes(tag.label)}">${escapeHTML(tag.label)}</button>`).join("");
  return `<section class="reviews-panel" aria-labelledby="reviews-title">
    <div class="reviews-heading"><div><p class="eyebrow eyebrow--dark">STUDENT VOICES</p><h2 id="reviews-title">匿名真實評價 <span class="result-count">${reviews.length}</span></h2><p>用幾個標籤，分享這家店的真實感受。</p></div><span class="review-anon-mark" aria-hidden="true">◌</span></div>
    ${reviews.length ? `<div class="review-summary"><div class="review-summary-group"><strong>必點</strong>${reviewTagSummary(reviews, "must") || `<span class="muted-text">還沒有標籤</span>`}</div><div class="review-summary-group"><strong>避雷</strong>${reviewTagSummary(reviews, "avoid") || `<span class="muted-text">還沒有標籤</span>`}</div></div><div class="review-list">${reviews.map((review) => `<article class="review-entry"><div class="review-entry-top"><strong>匿名同學</strong><time datetime="${escapeHTML(review.createdAt || "")}">${escapeHTML(reviewDateLabel(review.createdAt))}</time></div><div class="review-entry-tags">${(review.tags || []).map((label) => { const tag = REVIEW_TAGS.find((item) => item.label === label); return `<span class="review-summary-tag review-summary-tag--${tag?.kind === "avoid" ? "avoid" : "must"}">${escapeHTML(label)}</span>`; }).join("")}</div>${review.note ? `<p>${escapeHTML(review.note)}</p>` : ""}</article>`).join("")}</div>` : `<div class="review-empty"><span aria-hidden="true">✳</span><strong>還沒有同學留下評價</strong><p>成為第一位分享用餐心得的人。</p></div>`}
    <form id="review-form" class="review-form" data-shop-id="${escapeHTML(shop.id)}">
      <fieldset class="review-tag-field"><legend>先選標籤 <span>最多 5 個，至少 1 個</span></legend><div class="review-tag-group"><strong>必點感受</strong><div class="review-pick-row">${tagButtons("must")}</div></div><div class="review-tag-group"><strong>避雷提醒</strong><div class="review-pick-row">${tagButtons("avoid")}</div></div></fieldset>
      <label class="review-note-label">補充一句（選填）<textarea name="note" maxlength="120" rows="2" placeholder="不需要寫姓名或聯絡方式"></textarea></label>
      <div class="review-form-footer"><p>不必登入、不收姓名；此示範版只會把評價存到目前瀏覽器。</p><button class="button button--dark" type="submit">匿名送出 <span aria-hidden="true">→</span></button></div>
    </form>
  </section>`;
}

function weeklyHoursMarkup(shop) {
  return `<div class="hours-list">${WEEKDAYS.map((day, index) => {
    const interval = shop.weeklyHours?.[index];
    return `<div class="hours-row"><span>${day}</span><span>${interval ? `${escapeHTML(interval.start)} – ${escapeHTML(interval.end)}` : "公休"}</span></div>`;
  }).join("")}</div>`;
}

async function renderDetail(id) {
  if (state.reviewShopId !== id) { state.reviewShopId = id; state.reviewTags = []; }
  if (state.couponShopId !== id) state.couponShopId = null;
  const shop = await shopRepository.get(id);
  if (!shop || !shop.published) {
    app.innerHTML = `${header()}<main class="page-shell"><div class="empty-state detail-missing"><span class="empty-icon">⌕</span><h2>找不到這間店家</h2><a class="button button--dark" href="#/">回到店家列表</a></div></main>`;
    return;
  }
  const menu = shop.menuItems || [];
  app.innerHTML = `${header({ compact: true })}<main class="page-shell detail-shell">
    <a class="back-link" href="#/">← 回到附近好店</a>
    <section class="detail-hero"><div class="detail-art shop-art--${Math.abs(shop.name.length) % 4}"><span class="shop-art-stamp">${CATEGORY_LABELS[shop.categories?.[0]] || "中大好味"}</span>${foodIllustration(shop.categories || [], Math.abs(shop.name.length), shop.id)}<span class="detail-art-caption">A LITTLE TASTE<br>OF CAMPUS</span></div>
      <div class="detail-intro"><p class="eyebrow eyebrow--dark">CAMPUS FOOD SPOT</p><h1>${escapeHTML(shop.name)}</h1><div class="detail-status-row">${shopStatus(shop)}<span class="detail-price-label">${priceLabel(shop.averageSpend)}</span></div><p class="detail-address"><span>⌖</span>${escapeHTML(shop.address)}</p><div class="tag-row detail-tags">${categoryPills(shop.categories)}</div><a class="button button--accent map-button" href="${mapsUrl(shop)}" target="_blank" rel="noopener noreferrer">在 Google Maps 查看 <span aria-hidden="true">↗</span></a></div></section>
    <div class="detail-columns"><section class="detail-card"><div class="section-title"><span class="section-icon">◷</span><div><p class="eyebrow eyebrow--dark">OPENING HOURS</p><h2>營業時間</h2></div></div>${weeklyHoursMarkup(shop)}</section>
      <section class="detail-card menu-card"><div class="section-title"><span class="section-icon">✳</span><div><p class="eyebrow eyebrow--dark">ON THE MENU</p><h2>菜單</h2></div></div>${menu.length ? `<div class="menu-list">${menu.map((item) => `<div class="menu-row ${item.available ? "" : "menu-row--unavailable"}"><div><h3>${escapeHTML(item.name)}${item.available ? "" : `<span class="unavailable-label">暫停供應</span>`}</h3><p>${escapeHTML(item.category || "")} ${item.note ? `· ${escapeHTML(item.note)}` : ""}</p></div><strong>${money(item.price)}</strong></div>`).join("")}</div>` : `<p class="muted-text">目前尚未提供菜單。</p>`}</section></div>
    ${offerDetailMarkup(shop)}
    ${reviewsMarkup(shop)}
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
    weeklyHours: Array(7).fill(null), temporaryStatus: "none", published: true, studentOffer: null, reviews: [],
    menuItems: [{ id: crypto.randomUUID(), name: "", price: "", category: "", note: "", available: true }]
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
    studentOffer: { active: form.elements.offerActive.checked, title: data.get("offerTitle") || "", description: data.get("offerDescription") || "", code: data.get("offerCode") || "" },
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
      <section class="form-card"><div class="form-section-title"><span>04</span><div><h2>學生證優惠</h2><p>確認合作內容後再上架；優惠碼目前只作畫面展示，尚未串接核銷。</p></div></div><label class="publish-check"><input type="checkbox" name="offerActive" ${draft.studentOffer?.active ? "checked" : ""}><span><strong>顯示學生證優惠</strong><small>上架後會出現在首頁優惠專區。</small></span></label><div class="form-grid offer-form-grid"><label class="field field--wide">優惠內容<input name="offerTitle" maxlength="80" value="${escapeHTML(draft.studentOffer?.title || "")}" placeholder="例如：憑學生證加送小菜"></label><label class="field field--wide">使用方式與條件<textarea name="offerDescription" maxlength="180" rows="3" placeholder="例如：內用消費滿 100 元，點餐前出示學生證。">${escapeHTML(draft.studentOffer?.description || "")}</textarea></label><label class="field field--wide">App 優惠碼（選填）<input name="offerCode" maxlength="32" value="${escapeHTML(draft.studentOffer?.code || "")}" placeholder="例如：NCU-SIDE-01"></label></div></section>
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
  const offerTitle = String(formData.get("offerTitle") || "").trim();
  const offerDescription = String(formData.get("offerDescription") || "").trim();
  const offerCode = String(formData.get("offerCode") || "").trim();
  const offerActive = form.elements.offerActive.checked;
  if (offerActive && (!offerTitle || !offerDescription)) return showToast("上架學生證優惠時，請填寫優惠內容與使用方式。");
  const studentOffer = offerTitle || offerDescription || offerCode
    ? { active: offerActive, title: offerTitle, description: offerDescription, code: offerCode }
    : null;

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
    menuItems, published: form.elements.published.checked, studentOffer,
    reviews: state.formDraft?.reviews || []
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
  if (action === "toggle-coupon") {
    state.couponShopId = state.couponShopId === id ? null : id;
    return renderDetail(id);
  }
  if (action === "review-tag") {
    const tag = control.dataset.tag;
    if (state.reviewShopId !== control.dataset.shopId) { state.reviewShopId = control.dataset.shopId; state.reviewTags = []; }
    if (state.reviewTags.includes(tag)) state.reviewTags = state.reviewTags.filter((item) => item !== tag);
    else if (state.reviewTags.length >= 5) return showToast("最多選擇 5 個標籤。");
    else state.reviewTags = [...state.reviewTags, tag];
    control.classList.toggle("is-selected", state.reviewTags.includes(tag));
    control.setAttribute("aria-pressed", String(state.reviewTags.includes(tag)));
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
  if (event.target.id === "shop-form") {
    event.preventDefault();
    try { await saveShopForm(event.target); }
    catch (error) { showToast(error.message || "儲存失敗，請檢查欄位。"); }
    return;
  }
  if (event.target.id === "review-form") {
    event.preventDefault();
    const shopId = event.target.dataset.shopId;
    const tags = state.reviewShopId === shopId ? [...state.reviewTags] : [];
    if (!tags.length) return showToast("請至少選一個必點或避雷標籤。");
    const note = String(new FormData(event.target).get("note") || "").trim();
    try {
      await shopRepository.addReview(shopId, { id: crypto.randomUUID(), tags, note, createdAt: new Date().toISOString() });
      state.reviewTags = [];
      await renderDetail(shopId);
      showToast("匿名評價已儲存在這台裝置。");
    } catch (error) { showToast(error.message || "評價儲存失敗，請稍後再試。"); }
  }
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
