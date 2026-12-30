/* Data, agregasi, tooltip, dan util bersama */
const P = DATA.platforms;
const C = GEO.countries.map((c) => c.n);

const MS_PER_DAY = 86_400_000;
const BASE_DATE_UTC = Date.UTC(2015, 0, 1);

const ROWS = DATA.rows.map((r) => {
  const date = new Date(BASE_DATE_UTC + r[4] * MS_PER_DAY);
  const platform = P[r[0]];

  return {
    p: r[0],
    c: r[1],
    m: r[2] / 100,
    v: r[3],
    d: date,
    y: date.getUTCFullYear(),
    o: platform[1],
    u: platform[2],
  };
});

const PCOL = [
  "#4e79a7",
  "#a0cbe8",
  "#f28e2b",
  "#ffbe7d",
  "#59a14f",
  "#8cd17d",
  "#b6992d",
  "#f1ce63",
  "#499894",
  "#86bcb6",
  "#e15759",
  "#ff9d9a",
  "#79706e",
  "#bab0ac",
  "#d37295",
  "#fabfd2",
  "#b07aa1",
  "#d4a6c8",
  "#9d7660",
  "#d7b5a6",
];

const YES = "#f28e2b";
const NO = "#4e79a7";

const PLATFORM_COLOR_MAP = new Map(
  P.map((platform, idx) => [platform[0], PCOL[idx] || "#2536e0"]),
);

const colorOf = (name) => PLATFORM_COLOR_MAP.get(name) || "#2536e0";
const short = (name) =>
  name === "X (formerly Twitter)" ? "X (Twitter)" : name;

/* Formatting & math helpers */
const nf = new Intl.NumberFormat("id-ID");
const n0 = (v) => nf.format(Math.round(v));
const n1 = (v) =>
  v.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const pct = (a, b) => (b ? `${n1((a / b) * 100)}%` : "0%");

const hm = (minutes) => {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${hours} jam ${mins} menit`;
};

const avg = (rows) =>
  rows.length ? rows.reduce((sum, r) => sum + r.m, 0) / rows.length : 0;

function group(rows, key) {
  const map = new Map();

  for (const r of rows) {
    const k = r[key];
    let g = map.get(k);
    if (!g) {
      g = { k, n: 0, sum: 0, yes: 0, avg: 0 };
      map.set(k, g);
    }
    g.n++;
    g.sum += r.m;
    g.yes += r.v;
  }

  return [...map.values()].map((g) => {
    g.avg = g.sum / g.n;
    return g;
  });
}

/* DOM helpers */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const h = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html != null) el.innerHTML = html;
  return el;
};

const clamp = (val, min, max) => Math.max(min, Math.min(val, max));
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Tooltip: elemen apa pun dengan data-tip */
const tip = $("#tip");

function showTip(html, x, y) {
  if (!tip) return;
  tip.innerHTML = html;
  tip.classList.add("on");

  const w = tip.offsetWidth;
  const ht = tip.offsetHeight;

  tip.style.left = `${clamp(x + 14, 8, innerWidth - w - 8)}px`;
  tip.style.top = `${y + ht + 24 > innerHeight ? y - ht - 12 : y + 18}px`;
}

const hideTip = () => tip?.classList.remove("on");

document.addEventListener("pointermove", (e) => {
  const target = e.target.closest?.("[data-tip]");
  if (target) {
    showTip(target.dataset.tip, e.clientX, e.clientY);
  } else if (!e.target.closest?.("canvas")) {
    hideTip();
  }
});

document.addEventListener("focusin", (e) => {
  const target = e.target.closest?.("[data-tip]");
  if (!target) return;
  const rect = target.getBoundingClientRect();
  showTip(target.dataset.tip, rect.left + rect.width / 2, rect.top);
});

document.addEventListener("focusout", hideTip);
addEventListener("scroll", hideTip, { passive: true });

/* Animasi angka naik */
function countUp(el, to, fmt = n0, dur = 900) {
  if (!el) return;
  const from = el._v ?? 0;
  el._v = to;

  cancelAnimationFrame(el._raf);

  if (REDUCED || dur <= 0) {
    el.textContent = fmt(to);
    return;
  }

  const start = performance.now();
  const step = (now) => {
    const progress = clamp((now - start) / dur, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = fmt(from + (to - from) * eased);

    if (progress < 1) {
      el._raf = requestAnimationFrame(step);
    }
  };

  el._raf = requestAnimationFrame(step);
}
