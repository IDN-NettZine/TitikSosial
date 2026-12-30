/* Dashboard dengan cross-filter. Tiga tab mengikuti tiga dashboard Tableau. */
const Dash = (function () {
  const page = $("#p-dashboard");
  if (!page) return { show() {} };

  const F = {}; // filter aktif: {p, o, u, c, v, y}
  const DIM = {
    p: "Platform",
    o: "Pemilik",
    u: "Penggunaan utama",
    c: "Negara",
    v: "Status",
    y: "Tahun",
  };

  const label = (d, k) => {
    if (d === "p") return short(P[k][0]);
    if (d === "c") return C[k];
    if (d === "v") return k ? "Terverifikasi" : "Belum terverifikasi";
    return String(k);
  };

  const rowsFor = (except) =>
    ROWS.filter((r) =>
      Object.keys(F).every((d) => d === except || r[d] === F[d]),
    );

  let tab = "jumlah";
  let zoomAvg = false;
  let activeAbort = null; // untuk membersihkan listener global saat ganti tab

  page.innerHTML = `
  <div class="dhead">
    <h1>Dashboard</h1>
    <div class="tabs" role="tablist">
      <button role="tab" data-t="jumlah">Jumlah akun</button>
      <button role="tab" data-t="rata">Rata-rata durasi</button>
      <button role="tab" data-t="proporsi">Total dan proporsi</button>
      <i></i>
    </div>
  </div>
  <div class="filterbar">
    <label>Platform<select data-d="p"></select></label>
    <label>Negara<select data-d="c"></select></label>
    <label>Tahun<select data-d="y"></select></label>
    <label>Status<select data-d="v"></select></label>
    <div id="active" aria-live="polite"></div>
    <button id="reset">Hapus semua filter</button>
  </div>
  <div class="kpis">
    <div><b id="k-n">0</b><span>akun</span></div>
    <div><b id="k-a">0</b><span>menit per hari, rata-rata</span></div>
    <div><b id="k-v">0</b><span>terverifikasi</span></div>
    <div><b id="k-c">0</b><span>negara dan wilayah</span></div>
  </div>
  <div id="grid"></div>`;

  /* opsi select */
  const opts = {
    p: P.map((_, i) => i).sort((a, b) => P[a][0].localeCompare(P[b][0])),
    c: C.map((_, i) => i),
    y: [...new Set(ROWS.map((r) => r.y))].sort((a, b) => a - b),
    v: [1, 0],
  };

  $$("select", page).forEach((s) => {
    const d = s.dataset.d;
    s.innerHTML =
      '<option value="">Semua</option>' +
      opts[d]
        .map((k) => `<option value="${k}">${label(d, k)}</option>`)
        .join("");

    s.onchange = () => {
      if (s.value === "") delete F[d];
      else F[d] = +s.value;
      update();
    };
  });

  $("#reset").onclick = () => {
    Object.keys(F).forEach((k) => delete F[k]);
    update();
  };

  function toggle(d, k) {
    if (F[d] === k) delete F[d];
    else F[d] = k;
    hideTip();
    update();
  }

  /* ---------- kartu ---------- */
  function card(id, title, wide) {
    const c = h("article", "card" + (wide ? " wide" : ""));
    c.id = "c-" + id;
    c.innerHTML = `<header><h2>${title}</h2></header><div class="viz"></div><p class="insight"></p>`;
    $("#grid").append(c);
    return {
      el: c,
      viz: $(".viz", c),
      ins: $(".insight", c),
      head: $("header", c),
    };
  }

  const empty = (c, list) => {
    const none = !list.length;
    c.el.classList.toggle("empty", none);
    if (none) {
      c.ins.textContent =
        "Tidak ada akun untuk kombinasi filter ini. Hapus salah satu filter.";
    }
    return none;
  };

  const clickable = (el, d, k) => {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.onclick = () => toggle(d, k);
    el.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle(d, k);
      }
    };
  };

  const scaleFor = (vals) => {
    if (!zoomAvg) {
      const max = Math.max(...vals) || 1;
      return (v) => v / max;
    }
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = (hi - lo) * 0.25 || 5;
    const base = Math.max(0, lo - pad);
    const span = hi - base || 1;
    return (v) => (v - base) / span;
  };

  function zoomToggle(c) {
    const b = h("button", "toggle zoomtg", "Perbesar selisih");
    b.onclick = () => {
      zoomAvg = !zoomAvg;
      update();
    };
    c.head.append(b);
  }

  const view = {};
  function switcher(c, key, names) {
    const box = h("span", "switch");
    names.forEach((n, i) => {
      const b = h("button", "toggle", n);
      b.onclick = () => {
        view[key] = i;
        update();
      };
      box.append(b);
    });
    c.head.append(box);
    return () => {
      const v = view[key] || 0;
      $$("button", box).forEach((b, i) =>
        b.setAttribute("aria-pressed", i === v),
      );
      return v;
    };
  }

  const gapNote = (g) => {
    const s = [...g].sort((a, b) => b.avg - a.avg);
    return { hi: s[0], lo: s.at(-1), gap: s[0].avg - s.at(-1).avg };
  };

  /* batang horizontal/vertikal */
  function bars(c, { d, metric, vertical, cls = "" }) {
    const list = h("div", (vertical ? "cols " : "bars ") + cls);
    c.viz.append(list);

    const keys = [...new Set(ROWS.map((r) => r[d]))].sort((a, b) =>
      label(d, a).localeCompare(label(d, b)),
    );
    const els = new Map();
    if (metric === "avg") zoomToggle(c);

    return function (note) {
      const g = group(rowsFor(d), d).sort(
        (a, b) => keys.indexOf(a.k) - keys.indexOf(b.k),
      );

      const scale = g.length
        ? metric === "avg"
          ? scaleFor(g.map((x) => x.avg))
          : (
              (m) => (v) =>
                v / (m || 1)
            )(Math.max(...g.map((x) => x.n)))
        : null;

      const b = $(".zoomtg", c.el);
      if (b) {
        b.setAttribute("aria-pressed", zoomAvg);
        c.el.classList.toggle("zoomed", zoomAvg);
      }

      const total = g.reduce((s, x) => s + x.n, 0);
      els.forEach((e, k) => (e.hidden = !g.some((x) => x.k === k)));

      g.forEach((x, i) => {
        let e = els.get(x.k);
        if (!e) {
          e = h(
            "div",
            "bar",
            '<span class="name"></span><span class="track"><span class="fill"></span></span><span class="val"></span>',
          );
          clickable(e, d, x.k);
          els.set(x.k, e);
          $(".name", e).textContent = label(d, x.k);
          $(".fill", e).style.background =
            PCOL[keys.indexOf(x.k) % PCOL.length];
        }

        e.style.order = i;
        e.hidden = false;
        e.classList.toggle("dim", d in F && F[d] !== x.k);
        e.classList.toggle("sel", F[d] === x.k);
        $(".fill", e).style.setProperty(
          "--s",
          Math.max(0.015, scale(x[metric])),
        );
        $(".val", e).textContent = metric === "avg" ? n1(x.avg) : n0(x.n);
        e.dataset.tip = `<b>${label(d, x.k)}</b><br>${n0(x.n)} akun (${pct(
          x.n,
          total,
        )})<br>rata-rata ${n1(x.avg)} menit per hari<br><small>Klik untuk ${
          F[d] === x.k ? "melepas" : "menyaring"
        }</small>`;

        if (!e.isConnected) list.append(e);
      });

      if (!empty(c, g) && note) c.ins.innerHTML = note(g, total);
    };
  }

  /* pie status */
  function pie(c) {
    c.viz.innerHTML = `<div class="donut"><svg viewBox="-110 -110 220 220"></svg><ul></ul></div>`;
    const svg = $("svg", c.viz);
    const ul = $("ul", c.viz);
    const R = 50;
    const L = 2 * Math.PI * R;

    const segs = [1, 0].map((k) => {
      const circle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      circle.setAttribute("r", R);
      circle.setAttribute("class", "seg");
      circle.style.stroke = k ? YES : NO;
      svg.append(circle);
      clickable(circle, "v", k);

      const li = h("li");
      clickable(li, "v", k);
      ul.append(li);
      return { k, circle, li };
    });

    return function () {
      const rows = rowsFor("v");
      const n = rows.length;
      const y = rows.filter((r) => r.v).length;
      let off = 0;

      segs.forEach(({ k, circle, li }) => {
        const m = k ? y : n - y;
        const len = n ? (m / n) * L : 0;
        circle.style.strokeDasharray = `${len} ${L}`;
        circle.style.strokeDashoffset = -off;
        off += len;

        const t = `<b>${label("v", k)}</b><br>${n0(m)} akun (${pct(
          m,
          n,
        )})<br>rata-rata ${n1(avg(rows.filter((r) => r.v === k)))} menit`;

        circle.dataset.tip = li.dataset.tip = t;
        li.innerHTML = `<i style="background:${
          k ? YES : NO
        }"></i>${label("v", k)}<b>${n0(m)}</b><small>${pct(m, n)}</small>`;
        li.classList.toggle("dim", "v" in F && F.v !== k);
        circle.classList.toggle("dim", "v" in F && F.v !== k);
      });

      if (!empty(c, rows)) {
        c.ins.innerHTML = `${pct(y, n)} akun terverifikasi dan ${pct(
          n - y,
          n,
        )} belum. Selisihnya ${n0(Math.abs(2 * y - n))} akun.`;
      }
    };
  }

  /* kolom bertumpuk per pemilik */
  function stacked(c) {
    const wrap = h("div", "stacked");
    c.viz.append(wrap);
    c.head.insertAdjacentHTML(
      "beforeend",
      `<span class="legend"><i style="background:${YES}"></i>Terverifikasi<i style="background:${NO}"></i>Belum</span>`,
    );

    const mode = switcher(c, "prop", ["Jumlah", "Persen"]);
    const owners = [...new Set(P.map((p) => p[1]))].sort((a, b) =>
      a.localeCompare(b),
    );
    const els = new Map();

    owners.forEach((o) => {
      const e = h(
        "div",
        "st",
        `<div class="stk"><span class="n"></span><span class="y"></span></div><span class="name">${o}</span>`,
      );
      clickable(e, "o", o);
      wrap.append(e);
      els.set(o, e);
    });

    return function () {
      const g = group(rowsFor("o"), "o");
      const asPct = mode() === 1;
      const max = Math.max(1, ...g.map((x) => x.n));

      els.forEach((e) => (e.hidden = true));

      g.forEach((x) => {
        const e = els.get(x.k);
        if (!e) return;
        e.hidden = false;
        e.classList.toggle("dim", "o" in F && F.o !== x.k);

        const base = asPct ? x.n : max;
        const no = x.n - x.yes;

        $(".y", e).style.height = (x.yes / base) * 100 + "%";
        $(".y", e).textContent = asPct
          ? n0((x.yes / x.n) * 100) + "%"
          : n0(x.yes);
        $(".n", e).style.height = (no / base) * 100 + "%";
        $(".n", e).textContent = asPct ? n0((no / x.n) * 100) + "%" : n0(no);

        e.dataset.tip = `<b>${x.k}</b><br>${n0(x.yes)} terverifikasi (${pct(
          x.yes,
          x.n,
        )})<br>${n0(no)} belum (${pct(no, x.n)})`;
      });

      if (empty(c, g)) return;

      const s = g
        .map((x) => ({ ...x, share: x.yes / x.n }))
        .sort((a, b) => b.share - a.share);
      const big = [...g].sort((a, b) => b.n - a.n)[0];

      c.ins.innerHTML =
        g.length > 1
          ? `<b>${big.k}</b> punya akun terbanyak (${n0(big.n)}: ${n0(
              big.yes,
            )} terverifikasi, ${n0(
              big.n - big.yes,
            )} belum). Secara persentase, tertinggi <b>${s[0].k}</b> (${pct(
              s[0].yes,
              s[0].n,
            )}) dan terendah <b>${s.at(-1).k}</b> (${pct(
              s.at(-1).yes,
              s.at(-1).n,
            )}).`
          : `${g[0].k}: ${pct(g[0].yes, g[0].n)} akun terverifikasi.`;
    };
  }

  /* rata-rata per platform dan status */
  function statusAvg(c) {
    const wrap = h("div", "stacked plat");
    c.viz.append(wrap);
    c.head.insertAdjacentHTML(
      "beforeend",
      `<span class="legend"><i style="background:${YES}"></i>Terverifikasi<i style="background:${NO}"></i>Belum</span>`,
    );

    const mode = switcher(c, "stat", ["Bertumpuk", "Berdampingan"]);
    const els = P.map((p, i) => {
      const e = h(
        "div",
        "st",
        `<div class="stk"><span class="n"></span><span class="y"></span></div><span class="name">${short(
          p[0],
        )}</span>`,
      );
      clickable(e, "p", i);
      wrap.append(e);
      return e;
    });

    return function () {
      const rows = rowsFor("p");
      const side = mode() === 1;
      const data = P.map((_, i) => {
        const s = rows.filter((r) => r.p === i);
        return {
          i,
          len: s.length,
          y: avg(s.filter((r) => r.v)),
          n: avg(s.filter((r) => !r.v)),
        };
      });

      const max = Math.max(
        1,
        ...data.map((d) => (side ? Math.max(d.y, d.n) : d.y + d.n)),
      );

      wrap.classList.toggle("side", side);

      data.forEach((d) => {
        const e = els[d.i];
        e.hidden = !d.len;
        $(".y", e).style.height = (d.y / max) * 100 + "%";
        $(".y", e).textContent = d.y ? n0(d.y) : "";
        $(".n", e).style.height = (d.n / max) * 100 + "%";
        $(".n", e).textContent = d.n ? n0(d.n) : "";
        e.classList.toggle("dim", "p" in F && F.p !== d.i);
        e.dataset.tip = `<b>${short(P[d.i][0])}</b><br>Terverifikasi: ${
          d.y ? n1(d.y) + " menit" : "tidak ada"
        }<br>Belum: ${d.n ? n1(d.n) + " menit" : "tidak ada"}`;
      });

      if (empty(c, rows)) return;

      const both = data
        .filter((d) => d.y && d.n)
        .sort((a, b) => Math.abs(b.y - b.n) - Math.abs(a.y - a.n));

      c.ins.innerHTML =
        (both.length
          ? `Selisih terbesar antara terverifikasi dan belum ada di <b>${short(
              P[both[0].i][0],
            )}</b> (${n1(
              Math.abs(both[0].y - both[0].n),
            )} menit). Arahnya berbeda-beda antar platform. `
          : "") +
        (side
          ? ""
          : "Pada tampilan bertumpuk, tinggi total adalah gabungan dua rata-rata, jadi bandingkan tiap bagian, bukan tinggi totalnya.");
    };
  }

  /* grafik per tahun */
  function line(c, metric) {
    c.viz.innerHTML = '<svg class="line" viewBox="0 0 640 280"></svg>';
    const svg = $("svg", c.viz);
    const isAvg = metric === "avg";
    if (isAvg) zoomToggle(c);

    const years = [...new Set(ROWS.map((r) => r.y))].sort((a, b) => a - b);
    const col = (y) => PCOL[years.indexOf(y) % PCOL.length];
    let prev = null;
    let rafId = null;

    return function () {
      const g = group(rowsFor("y"), "y").sort((a, b) => a.k - b.k);
      $(".zoomtg", c.el)?.setAttribute("aria-pressed", zoomAvg);

      if (empty(c, g)) {
        svg.innerHTML = "";
        return;
      }

      const vals = g.map((x) => x[metric]);
      const lo =
        isAvg && zoomAvg
          ? Math.max(0, Math.floor((Math.min(...vals) - 5) / 5) * 5)
          : 0;
      const maxVal = Math.max(...vals, 1);
      const raw = (maxVal * 1.1) / 4;
      const mag = 10 ** Math.floor(Math.log10(raw));
      const step = isAvg
        ? 40
        : Math.max(1, (Math.ceil((raw / mag) * 2) / 2) * mag);
      const hi =
        isAvg && zoomAvg
          ? Math.ceil((maxVal + 10) / 5) * 5
          : isAvg
            ? Math.ceil((maxVal + 15) / step) * step
            : step * 4;

      const W = Math.max(320, svg.clientWidth || 640);
      svg.setAttribute("viewBox", `0 0 ${W} 280`);

      const spanYears = Math.max(1, years.length - 1);
      const X = (y) => 52 + years.indexOf(y) * ((W - 80) / spanYears);
      const Y = (v) => 240 - ((v - lo) / (hi - lo || 1)) * 215;

      const goal = g.map((x) => [X(x.k), Y(x[metric])]);
      const start =
        prev && prev.length === goal.length
          ? prev
          : goal.map((p) => [p[0], 240]);
      prev = goal;

      let grid = "";
      for (let i = 0; i <= 4; i++) {
        const v = lo + ((hi - lo) * i) / 4;
        grid += `<line class="grid" x1="40" x2="${
          W - 10
        }" y1="${Y(v)}" y2="${Y(v)}"/><text x="36" y="${
          Y(v) + 4
        }" text-anchor="end">${n0(v)}</text>`;
      }

      svg.innerHTML =
        grid +
        years
          .map(
            (y) =>
              `<text x="${X(y)}" y="264" text-anchor="middle">${
                W < 520 ? "'" + String(y).slice(2) : y
              }</text>`,
          )
          .join("") +
        (isAvg
          ? ""
          : g
              .slice(1)
              .map((_, i) => `<line class="segl" stroke="${col(g[i].k)}"/>`)
              .join("")) +
        g
          .map(
            (x) =>
              `<g class="pt${isAvg ? " hollow" : ""}${
                "y" in F && F.y !== x.k ? " dim" : ""
              }" data-k="${x.k}" data-tip="<b>${x.k}</b><br>${
                isAvg ? "rata-rata " + n1(x.avg) + " menit<br>" : ""
              }${n0(x.n)} akun"><circle r="16" class="hit"/><circle class="dot" r="${
                isAvg ? 7 : 5
              }" style="stroke:${col(x.k)};fill:${
                isAvg ? "#fff" : col(x.k)
              }"/><text y="-13" text-anchor="middle">${
                isAvg ? n0(x.avg) : n0(x.n)
              }</text></g>`,
          )
          .join("");

      const pts = $$(".pt", svg);
      const segs = $$(".segl", svg);
      pts.forEach((p) => clickable(p, "y", +p.dataset.k));

      cancelAnimationFrame(rafId);
      const t0 = performance.now();

      const animate = (t) => {
        const k = REDUCED ? 1 : clamp((t - t0) / 700, 0, 1);
        const e = 1 - (1 - k) ** 3;
        const now = goal.map((p, i) => [
          p[0],
          start[i][1] + (p[1] - start[i][1]) * e,
        ]);

        segs.forEach((s, i) => {
          s.setAttribute("x1", now[i][0]);
          s.setAttribute("y1", now[i][1]);
          s.setAttribute("x2", now[i + 1][0]);
          s.setAttribute("y2", now[i + 1][1]);
        });
        pts.forEach((p, i) =>
          p.setAttribute("transform", `translate(${now[i]})`),
        );

        if (k < 1) rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);

      const s = [...g].sort((a, b) => b[metric] - a[metric]);
      const fmt = (x) => (isAvg ? n1(x.avg) + " menit" : n0(x.n) + " akun");

      c.ins.innerHTML =
        g.length > 1
          ? `Tertinggi pada angkatan <b>${s[0].k}</b> (${fmt(
              s[0],
            )}), terendah <b>${s.at(-1).k}</b> (${fmt(
              s.at(-1),
            )}). 2015 dan 2025 hanya berisi sebagian tahun.`
          : `Angkatan ${g[0].k}: ${fmt(g[0])}.`;
    };
  }

  /* peta dunia: zoom, geser, hover, klik */
  function map(c, metric) {
    const seq = [
      "#d9defc",
      "#b0bbf8",
      "#8291f1",
      "#5366e8",
      "#2536e0",
      "#141f8c",
    ];
    c.viz.innerHTML = `<div class="mapwrap"><div class="mapbox">
      <svg viewBox="0 0 1000 520"><g><path class="sea" d="${GEO.sphere}"/>${GEO.shapes
        .map(([code, d]) => `<path class="land" data-c="${code}" d="${d}"/>`)
        .join("")}${GEO.countries
        .map((ct, i) =>
          ct.k.length
            ? ""
            : `<circle class="land" data-c="${i}" cx="${ct.xy[0]}" cy="${ct.xy[1]}" r="3"/>`,
        )
        .join("")}</g></svg>
      <div class="zoom"><button aria-label="Perbesar" data-z="1.6">+</button><button aria-label="Perkecil" data-z="0.625">−</button><button data-z="0">Pusatkan</button><button data-z="id">Indonesia</button></div>
      <div class="key"></div></div><div class="rank"></div></div>`;

    const svg = $("svg", c.viz);
    const g = $("g", svg);
    const rank = $(".rank", c.viz);
    const shapes = $$(".land", svg);

    let k = 1,
      tx = 0,
      ty = 0,
      drag = null,
      moved = 0;

    const mode =
      metric === "avg"
        ? switcher(c, "map", ["Warna per negara", "Warna per rata-rata"])
        : null;

    const apply = () => {
      tx = clamp(tx, 1000 - 1000 * k, 0);
      ty = clamp(ty, 520 - 520 * k, 0);
      g.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
    };

    const zoomAt = (f, x, y) => {
      const nk = clamp(k * f, 1, 12);
      tx = x - ((x - tx) * nk) / k;
      ty = y - ((y - ty) * nk) / k;
      k = nk;
      apply();
    };

    const toSvg = (e) => {
      const b = svg.getBoundingClientRect();
      return [
        ((e.clientX - b.left) / b.width) * 1000,
        ((e.clientY - b.top) / b.height) * 520,
      ];
    };

    const idIdx = C.indexOf("Indonesia");

    $$(".zoom button", c.viz).forEach((b) => {
      b.onclick = () => {
        const z = b.dataset.z;
        if (z === "0") {
          k = 1;
          tx = ty = 0;
          apply();
        } else if (z === "id" && idIdx >= 0 && GEO.countries[idIdx]) {
          const [x, y] = GEO.countries[idIdx].xy;
          k = 4.5;
          tx = 500 - x * k;
          ty = 260 - y * k;
          apply();
        } else {
          zoomAt(+z, 500, 260);
        }
      };
    });

    svg.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && k === 1 && e.deltaY > 0) return;
        e.preventDefault();
        zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...toSvg(e));
      },
      { passive: false },
    );

    svg.addEventListener("pointerdown", (e) => {
      drag = toSvg(e);
      moved = 0;
    });

    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const p = toSvg(e);
      const dx = p[0] - drag[0];
      const dy = p[1] - drag[1];
      moved += Math.abs(dx) + Math.abs(dy);
      tx += dx;
      ty += dy;
      drag = p;
      apply();
    });

    // Hindari memory leak saat tab di-render ulang
    addEventListener(
      "pointerup",
      () => {
        drag = null;
      },
      { signal: activeAbort?.signal },
    );

    svg.addEventListener("click", (e) => {
      const code = +e.target.dataset.c;
      if (moved < 5 && code >= 0 && e.target.dataset.has) toggle("c", code);
    });

    return function () {
      const byCountry = mode ? mode() === 0 : false;
      const data = group(rowsFor("c"), "c");
      const by = new Map(data.map((d) => [d.k, d]));
      const key = metric === "n" ? "n" : "avg";
      const sortedVals = data.map((d) => d[key]).sort((a, b) => a - b);
      const cuts = [1, 2, 3, 4, 5].map(
        (i) => sortedVals[Math.floor((i / 6) * (sortedVals.length - 1))],
      );

      shapes.forEach((s) => {
        const code = +s.dataset.c;
        const d = by.get(code);
        s.style.fill = d
          ? byCountry
            ? PCOL[code % PCOL.length]
            : seq[cuts.filter((v) => d[key] > v).length]
          : "";
        s.classList.toggle("sel", F.c === code);
        s.classList.toggle("dim", "c" in F && F.c !== code);
        s.dataset.has = d ? "1" : "";

        if (code >= 0 && C[code]) {
          s.dataset.tip =
            `<b>${C[code]}</b><br>` +
            (d
              ? `${n0(d.n)} akun<br>rata-rata ${n1(d.avg)} menit`
              : "tidak ada akun pada filter ini");
        } else {
          delete s.dataset.tip;
        }
      });

      $(".key", c.viz).innerHTML =
        data.length && !byCountry
          ? `<span>${
              key === "n" ? n0(sortedVals[0]) : n1(sortedVals[0])
            }</span>${seq
              .map((col) => `<i style="background:${col}"></i>`)
              .join("")}<span>${
              key === "n"
                ? n0(sortedVals.at(-1)) + " akun"
                : n1(sortedVals.at(-1)) + " menit"
            }</span>`
          : "";

      const minN = key === "avg" && data.some((d) => d.n >= 20) ? 20 : 1;
      const top = data
        .filter((d) => d.n >= minN)
        .sort((a, b) => b[key] - a[key]);

      rank.innerHTML = `<h3>10 teratas</h3><ol>${top
        .slice(0, 10)
        .map(
          (d) =>
            `<li><button data-c="${d.k}" data-tip="<b>${C[d.k]}</b><br>${n0(
              d.n,
            )} akun, ${n1(d.avg)} menit">${C[d.k]}<b>${
              key === "n" ? n0(d.n) : n1(d.avg)
            }</b></button></li>`,
        )
        .join("")}</ol>${
        minN > 1 ? "<small>Hanya negara dengan minimal 20 akun.</small>" : ""
      }`;

      $$("button", rank).forEach(
        (b) => (b.onclick = () => toggle("c", +b.dataset.c)),
      );

      if (empty(c, data)) return;

      const idData = idIdx >= 0 ? by.get(idIdx) : null;
      c.ins.innerHTML =
        `<b>${C[top[0].k]}</b> teratas dengan ${
          key === "n"
            ? n0(top[0].n) + " akun"
            : n1(top[0].avg) + " menit per hari"
        }. ` +
        (idData
          ? `Indonesia: ${n0(idData.n)} akun, rata-rata ${n1(
              idData.avg,
            )} menit. `
          : "") +
        (key === "n"
          ? '"Korea" dan "Congo" masing-masing mencakup dua negara karena begitu penulisannya di data.'
          : "Tiap negara hanya punya puluhan akun, jadi perbedaan rata-ratanya mudah berubah oleh kebetulan.");
    };
  }

  const share = (g, t) =>
    `<b>${label(g.d, g.x.k)}</b> (${n0(g.x.n)} akun, ${pct(g.x.n, t)})`;

  const countNote = (d, extra) => (g, t) =>
    g.length === 1
      ? `${label(d, g[0].k)}: ${n0(g[0].n)} akun.`
      : `Terbanyak ${share(
          { d, x: g.reduce((a, b) => (b.n > a.n ? b : a)) },
          t,
        )}, paling sedikit ${share(
          { d, x: g.reduce((a, b) => (b.n < a.n ? b : a)) },
          t,
        )}. ${extra}`;

  /* lokasi (jumlah) */
  function location(c) {
    const mode = switcher(c, "loc", ["Batang", "Peta"]);
    const a = h("div");
    const b = h("div");
    c.viz.append(a, b);

    const bar = bars({ ...c, viz: a }, { d: "c", metric: "n", cls: "scroll" });
    const peta = map({ ...c, viz: b }, "n");

    const note = (g) => {
      const s = [...g].sort((x, y) => y.n - x.n);
      const id = g.find((x) => C[x.k] === "Indonesia");
      return `<b>${C[s[0].k]}</b> terbanyak (${n0(s[0].n)} akun). ${
        id ? `Indonesia: ${n0(id.n)} akun. ` : ""
      }Gulir daftar untuk melihat ${n0(
        g.length,
      )} negara. "Korea" dan "Congo" masing-masing mencakup dua negara.`;
    };

    return () => {
      const v = mode();
      a.hidden = v !== 0;
      b.hidden = v !== 1;
      if (v) peta();
      else bar(note);
    };
  }

  function totalBar(c) {
    c.viz.innerHTML = `<div class="one"><div class="axisy">${[10, 8, 6, 4, 2, 0]
      .map((v) => `<span>${v ? v + " rb" : 0}</span>`)
      .join(
        "",
      )}</div><div class="area"><div class="col" tabindex="0"><b></b></div></div></div>`;

    return () => {
      const n = rowsFor().length;
      const col = $(".col", c.viz);
      col.style.height = (n / ROWS.length) * 100 + "%";
      countUp($("b", col), n);
      col.dataset.tip = `<b>${n0(n)} akun</b><br>${pct(
        n,
        ROWS.length,
      )} dari seluruh data`;
      c.ins.innerHTML = `Filter saat ini mencakup ${n0(n)} akun atau ${pct(
        n,
        ROWS.length,
      )} dari ${n0(ROWS.length)} akun.`;
    };
  }

  const third = (c) => (c.el.classList.add("third"), c);
  const avgNote = (g) => {
    const s = gapNote(g);
    return g.length > 1
      ? `<b>${label("p", s.hi.k)}</b> paling lama (${n1(
          s.hi.avg,
        )} menit), <b>${label("p", s.lo.k)}</b> paling singkat (${n1(
          s.lo.avg,
        )} menit). Selisih ${n1(s.gap)} menit.`
      : `${label("p", g[0].k)}: ${n1(g[0].avg)} menit per hari.`;
  };

  const BUILD = {
    jumlah: () => [
      [pie(third(card("n-status", "Jumlah akun berdasarkan status akun")))],
      [location(third(card("n-lokasi", "Jumlah akun berdasarkan lokasi")))],
      [
        bars(
          third(card("n-platform", "Jumlah akun berdasarkan nama platform")),
          { d: "p", metric: "n" },
        ),
        countNote("p", "Penyebaran antar platform hampir merata."),
      ],
      [
        line(
          card("n-waktu", "Jumlah akun berdasarkan waktu bergabung", true),
          "n",
        ),
      ],
      [
        bars(card("n-owner", "Jumlah akun berdasarkan pemilik platform"), {
          d: "o",
          metric: "n",
          vertical: true,
          cls: "long",
        }),
        countNote(
          "o",
          "Meta unggul karena memiliki empat platform: Facebook, Instagram, Threads, dan WhatsApp.",
        ),
      ],
      [
        bars(
          card("n-usage", "Jumlah akun berdasarkan penggunaan utama platform"),
          { d: "u", metric: "n" },
        ),
        countNote(
          "u",
          "Messaging paling besar karena dipakai dua platform (WhatsApp dan Telegram).",
        ),
      ],
    ],
    rata: () => [
      [
        statusAvg(
          card(
            "a-status",
            "Rata-rata durasi penggunaan harian berdasarkan status akun",
            true,
          ),
        ),
      ],
      [
        bars(card("a-waktuplatform", "Rata-rata waktu per platform", true), {
          d: "p",
          metric: "avg",
        }),
        avgNote,
      ],
      [
        map(
          third(
            card(
              "a-lokasi",
              "Rata-rata durasi penggunaan harian berdasarkan lokasi",
            ),
          ),
          "avg",
        ),
      ],
      [
        line(
          third(
            card(
              "a-waktu",
              "Rata-rata durasi penggunaan harian berdasarkan waktu bergabung",
            ),
          ),
          "avg",
        ),
      ],
      [
        bars(
          third(
            card(
              "a-platform",
              "Rata-rata durasi penggunaan harian berdasarkan platform",
            ),
          ),
          { d: "p", metric: "avg", vertical: true, cls: "long" },
        ),
        avgNote,
      ],
    ],
    proporsi: () => [
      [stacked(card("prop-owner", "Proporsi akun terverifikasi", true))],
      [totalBar(card("total", "Total akun keseluruhan", true))],
    ],
  };

  let updaters = [];

  function setTab(t) {
    if (activeAbort) activeAbort.abort();
    activeAbort = new AbortController();

    tab = t;
    $("#grid").innerHTML = "";
    updaters = BUILD[t]();

    $$("[role=tab]", page).forEach((b) =>
      b.setAttribute("aria-selected", b.dataset.t === t),
    );

    const b = $(`[data-t="${t}"]`, page);
    const ink = $(".tabs i", page);
    if (b && ink) {
      ink.style.width = b.offsetWidth + "px";
      ink.style.transform = `translateX(${b.offsetLeft}px)`;
    }

    $$(".card", page).forEach(
      (c, i) => (c.style.animationDelay = i * 70 + "ms"),
    );

    requestAnimationFrame(update);
  }

  function update() {
    updaters.forEach(([f, note]) => f(note));

    const rows = rowsFor();
    const n = rows.length;
    countUp($("#k-n"), n);
    countUp($("#k-a"), avg(rows), n1);
    countUp(
      $("#k-v"),
      n ? (rows.filter((r) => r.v).length / n) * 100 : 0,
      (v) => n1(v) + "%",
    );
    countUp($("#k-c"), new Set(rows.map((r) => r.c)).size);

    $$("select", page).forEach(
      (s) => (s.value = s.dataset.d in F ? F[s.dataset.d] : ""),
    );

    const act = $("#active");
    act.innerHTML = "";
    Object.keys(F).forEach((d) => {
      const b = h(
        "button",
        "chip",
        `${DIM[d]}: ${label(d, F[d])} <span aria-hidden="true">×</span>`,
      );
      b.onclick = () => {
        delete F[d];
        update();
      };
      act.append(b);
    });

    $("#reset").hidden = !Object.keys(F).length;
  }

  $$("[role=tab]", page).forEach(
    (b) => (b.onclick = () => setTab(b.dataset.t)),
  );

  return {
    show(t, anchor) {
      setTab(t || tab);
      if (anchor) {
        setTimeout(() => {
          const el = $("#c-" + anchor);
          el?.scrollIntoView({
            behavior: REDUCED ? "auto" : "smooth",
            block: "center",
          });
          el?.classList.add("flash");
        }, 300);
      }
    },
  };
})();
