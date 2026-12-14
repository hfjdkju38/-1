// 往年今日 · 交互逻辑（只按“月 / 日”选择，不涉及年份）

const BASE_YEAR = 2024;      // 闰年，保证 2 月 29 日可选

const state = {
  date: new Date(),          // 只用到月、日
};

const $ = (sel) => document.querySelector(sel);
const WEEK = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function fmtDate(d) {
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

function sameDay(a, b) {
  return a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function daysInMonth(m) {
  return new Date(BASE_YEAR, m, 0).getDate();   // m 是 1~12
}

function shift(days) {
  const d = new Date(state.date);
  d.setDate(d.getDate() + days);
  state.date = d;
  render();
}

function setDate(d) {
  state.date = d;
  render();
}

/* ---------- 下拉框----------- */

function fillMonths() {
  const sel = $("#monthSel");
  sel.innerHTML = "";
  for (let m = 1; m <= 12; m++) {
    sel.add(new Option(`${m} 月`, String(m)));
  }
}

function fillDays(m, keep) {
  const sel = $("#daySel");
  sel.innerHTML = "";
  const n = daysInMonth(m);
  for (let d = 1; d <= n; d++) {
    sel.add(new Option(`${d} 日`, String(d)));
  }
  const want = Math.min(keep || 1, n);
  sel.value = String(want);
}

/* ---------- 渲染 ---------- */

function tagClass(c) {
  const map = {
    "政治": "tag-politics",
    "科技": "tag-tech",
    "文化": "tag-culture",
    "军事": "tag-military",
    "人物": "tag-people",
    "探险": "tag-explore",
    "社会": "tag-society",
  };
  return map[c] || "tag-society";
}

// 找离当前月日最近、且有事件的那一天
function nearestDay(m, d) {
  for (let off = 1; off <= 60; off++) {
    for (const sign of [-1, 1]) {
      const dt = new Date(BASE_YEAR, m - 1, d + sign * off);
      const mm = dt.getMonth() + 1;
      const dd = dt.getDate();
      const ev = EVENTS.filter((e) => e.m === mm && e.d === dd);
      if (ev.length) return { m: mm, d: dd, ev };
    }
  }
  return null;
}

function renderCards(list, delayBase = 0) {
  const box = $("#list");
  box.innerHTML = "";
  list.forEach((e, i) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.animationDelay = `${(delayBase + i) * 60}ms`;
    card.innerHTML = `
      <div class="year">${e.y}</div>
      <div class="body">
        <h3>${e.t}</h3>
        <p>${e.s}</p>
      </div>
      <span class="tag ${tagClass(e.c)}">${e.c}</span>
    `;
    box.appendChild(card);
  });
}

function render() {
  const m = state.date.getMonth() + 1;
  const d = state.date.getDate();

  $("#total").textContent = EVENTS.length;
  $("#dateText").textContent = fmtDate(state.date);
  $("#weekText").textContent = WEEK[state.date.getDay()];

  // 同步下拉框
  $("#monthSel").value = String(m);
  fillDays(m, d);

  const isToday = sameDay(state.date, new Date());
  $("#todayHint").textContent = isToday ? "今天" : "";
  $("#todayHint").style.display = isToday ? "inline-block" : "none";

  const list = EVENTS.filter((e) => e.m === m && e.d === d).sort((a, b) => a.y - b.y);

  if (list.length === 0) {
    const near = nearestDay(m, d);
    const box = $("#list");
    box.innerHTML = "";

    if (!near) {
      box.innerHTML = `<div class="empty"><p>这一天还没有收录事件。</p></div>`;
      $("#count").textContent = "";
      return;
    }

    box.innerHTML = `
      <div class="empty">
        <p>这一天暂无收录。</p>
        <p class="muted">离它最近有记录的是 ${near.m} 月 ${near.d} 日，先看看那天的：</p>
        <button id="jumpBtn" class="ghost">跳到 ${near.m} 月 ${near.d} 日</button>
      </div>`;
    $("#jumpBtn").addEventListener("click", () => {
      setDate(new Date(BASE_YEAR, near.m - 1, near.d));
    });

    renderCards(near.ev, 2);
    $("#count").textContent = `本日 0 条 · 邻近有 ${near.ev.length} 条`;
    return;
  }

  renderCards(list);
  $("#count").textContent = `共 ${list.length} 条`;
}

/* ---------- 初始化 ---------- */

document.addEventListener("DOMContentLoaded", () => {
  fillMonths();

  $("#prevBtn").addEventListener("click", () => shift(-1));
  $("#nextBtn").addEventListener("click", () => shift(1));
  $("#todayBtn").addEventListener("click", () => setDate(new Date()));

  // 改月份：保持当前“日”，超出该月天数就取月底
  $("#monthSel").addEventListener("change", (e) => {
    const m = Number(e.target.value);
    const d = Math.min(state.date.getDate(), daysInMonth(m));
    setDate(new Date(BASE_YEAR, m - 1, d));
  });

  // 改日
  $("#daySel").addEventListener("change", (e) => {
    const d = Number(e.target.value);
    setDate(new Date(BASE_YEAR, state.date.getMonth(), d));
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT") return;
    if (e.key === "ArrowLeft") shift(-1);
    if (e.key === "ArrowRight") shift(1);
  });

  render();
});
