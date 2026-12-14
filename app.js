// 往年今日 · 交互逻辑

const state = {
  date: new Date(),          // 当前查看的日期
};

const $ = (sel) => document.querySelector(sel);
const WEEK = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function toISO(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fmtDate(d) {
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

function sameDay(a, b) {
  return a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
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

// 找离当前日期最近、且有事件的那一天
function nearestDay(m, d) {
  for (let off = 1; off <= 60; off++) {
    for (const sign of [-1, 1]) {
      const dt = new Date(2000, m - 1, d + sign * off);   // 用闰年作基准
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
  $("#datePicker").value = toISO(state.date);

  const isToday = sameDay(state.date, new Date());
  $("#todayHint").textContent = isToday ? "今天" : "";
  $("#todayHint").classList.toggle("is-today", isToday);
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
      const nd = new Date(state.date);
      nd.setMonth(near.m - 1, near.d);
      setDate(nd);
    });

    renderCards(near.ev, 2);
    $("#count").textContent = `本日 0 条 · 邻近有 ${near.ev.length} 条`;
    return;
  }

  renderCards(list);
  $("#count").textContent = `共 ${list.length} 条`;
}

document.addEventListener("DOMContentLoaded", () => {
  $("#prevBtn").addEventListener("click", () => shift(-1));
  $("#nextBtn").addEventListener("click", () => shift(1));
  $("#todayBtn").addEventListener("click", () => setDate(new Date()));

  // 日期选择器
  $("#datePicker").addEventListener("change", (e) => {
    const v = e.target.value;                 // "2026-12-14"
    if (!v) return;
    const [y, mm, dd] = v.split("-").map(Number);
    if (!y || !mm || !dd) return;
    setDate(new Date(y, mm - 1, dd));
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;  // 输入日期时不抢键盘
    if (e.key === "ArrowLeft") shift(-1);
    if (e.key === "ArrowRight") shift(1);
  });

  render();
});
