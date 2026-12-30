/* Landing page: 10.000 titik = 10.000 akun */
(function () {
  const page = $("#p-beranda");
  if (!page) return;

  const total = ROWS.length;
  const mean = avg(ROWS);
  const indoIdx = C.indexOf("Indonesia");
  const indo = ROWS.filter((r) => C[r.c] === "Indonesia");
  const byY = group(ROWS, "y").sort((a, b) => a.k - b.k);
  const yes = ROWS.filter((r) => r.v).length;
  const byP = group(ROWS, "p").sort((a, b) => b.n - a.n);

  const steps = [
    {
      h: `10.000 akun.<br>Rata-rata ${n0(mean)} menit sehari.`,
      hero: true,
      p: "Setiap titik di layar ini adalah satu akun di data warehouse kami. Geser ke bawah dan titiknya akan menyusun diri. Arahkan kursor ke titik mana pun untuk melihat akunnya.",
    },
    {
      h: `Tersebar di ${C.length} negara dan wilayah`,
      p: `Titik kuning adalah Indonesia: ${n0(indo.length)} akun dengan rata-rata ${n1(avg(indo))} menit per hari. Globe bisa diputar dengan menyeretnya.`,
    },
    {
      h: `${P.length} platform, porsinya hampir rata`,
      p: `${short(P[byP[0].k][0])} paling banyak (${n0(byP[0].n)} akun), ${short(P[byP.at(-1).k][0])} paling sedikit (${n0(byP.at(-1).n)}). Selisihnya kecil.`,
    },
    {
      h: "Dari 5 sampai 300 menit, sama ratanya",
      p: "Disusun menurut durasi harian, tumpukannya nyaris datar. Pengguna 10 menit sehari sama banyaknya dengan pengguna 5 jam sehari.",
    },
    {
      h: "Bergabung sejak 2015",
      p: "Tahun 2016 sampai 2024 stabil di sekitar seribu akun. 2015 dan 2025 lebih pendek karena datanya hanya Mei 2015 sampai Mei 2025.",
    },
    {
      h: "Separuh terverifikasi",
      p: `${n0(yes)} akun terverifikasi (${pct(yes, total)}) dan ${n0(total - yes)} belum. Status centang hampir tidak membedakan lama pemakaian.`,
    },
  ];

  page.innerHTML = `
  <div class="story">
    <div class="stage">
      <canvas id="cloud" aria-label="Visualisasi 3D sepuluh ribu akun"></canvas>
      <div id="labels"></div>
      <div id="bigchart"></div>
    </div>
    <div class="steps">${steps
      .map(
        (s, i) => `
      <article class="step${s.hero ? " is-hero" : ""}" data-i="${i}"><div>
        ${s.hero ? `<h1>${s.h}</h1>` : `<h2>${s.h}</h2>`}<p>${s.p}</p>
        ${
          s.hero
            ? `<p class="actions"><a class="btn" href="#/dashboard">Buka dashboard</a><a class="btn ghost" href="#/analisis">Baca analisisnya</a></p>`
            : ""
        }
      </div></article>`,
      )
      .join("")}
    </div>
  </div>
  <section class="clock">
    <div>
      <h2>Kalau sehari digambar sebagai jam</h2>
      <p>Lingkaran ini 24 jam. Irisan terang adalah waktu rata-rata di satu platform. Pilih platform untuk membandingkan.</p>
      <div class="chips" id="clockchips"></div>
    </div>
    <svg id="clocksvg" viewBox="-200 -200 400 400" role="img" aria-label="Jam 24 jam"></svg>
  </section>
  <section class="marquee" aria-hidden="true"><div></div></section>
  <section class="outro">
    <h2>Sekarang giliran kamu yang membongkar datanya</h2>
    <p>Klik batang, negara, atau irisan di dashboard. Semua grafik lain ikut tersaring.</p>
    <a class="btn" href="#/dashboard">Buka dashboard</a>
    <footer>Proyek Data Warehouse Kelompok 11, 2 TI D. Rangga Surya Pratama dan Ryan Bayu Anugrah.</footer>
  </section>`;

  /* marquee platform */
  const mq = P.map(
    (p, i) =>
      `<span><i style="background:${PCOL[i]}"></i>${short(p[0])}</span>`,
  ).join("");
  $(".marquee div", page).innerHTML = mq + mq;

  /* jam 24 jam */
  const svg = $("#clocksvg");
  const chips = $("#clockchips");
  const arc = (a, r) => {
    const x = Math.sin(a) * r;
    const y = -Math.cos(a) * r;
    return `M0 0L0 ${-r}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}Z`;
  };

  let ticks = "";
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * 2 * Math.PI;
    const r1 = i % 4 ? 172 : 164;
    ticks += `<line x1="${Math.sin(a) * r1}" y1="${-Math.cos(a) * r1}" x2="${Math.sin(a) * 178}" y2="${-Math.cos(a) * 178}"/>`;
  }
  for (let i = 0; i < 24; i += 3) {
    const a = (i / 24) * 2 * Math.PI;
    ticks += `<text x="${Math.sin(a) * 191}" y="${-Math.cos(a) * 191 + 4}">${String(i).padStart(2, "0")}</text>`;
  }

  svg.innerHTML = `<g class="ticks">${ticks}</g><circle r="156" class="face"/><path id="wedge"/><circle r="84" class="hole"/><text id="cbig" y="2"></text><text id="csub" y="30"></text>`;

  const opts = [
    ["Semua platform", mean, "#ffd23f"],
    ...P.map((p, i) => [
      short(p[0]),
      avg(ROWS.filter((r) => r.p === i)),
      PCOL[i],
    ]),
  ];

  let cur = 0;
  let clockRaf = null;

  function setClock(i) {
    const [name, m] = opts[i];
    const from = cur;
    cur = m;

    $$("button", chips).forEach((b, j) =>
      b.setAttribute("aria-pressed", i === j),
    );

    cancelAnimationFrame(clockRaf);
    const t0 = performance.now();

    const stepClock = (t) => {
      const k = REDUCED ? 1 : clamp((t - t0) / 800, 0, 1);
      const e = 1 - (1 - k) ** 3;
      const v = from + (m - from) * e;
      $("#wedge").setAttribute(
        "d",
        arc(Math.max(0.001, (v / 1440) * 2 * Math.PI), 156),
      );
      $("#cbig").textContent = `${Math.floor(v / 60)}j ${Math.floor(v % 60)}m`;
      if (k < 1) clockRaf = requestAnimationFrame(stepClock);
    };
    clockRaf = requestAnimationFrame(stepClock);

    $("#csub").textContent = name;
    $("#wedge").dataset.tip =
      `<b>${name}</b><br>${n1(m)} menit per hari<br>${pct(m, 1440)} dari sehari`;
  }

  opts.forEach((o, i) => {
    const b = h("button", "", o[0]);
    b.onclick = () => setClock(i);
    b.onpointerenter = () => setClock(i);
    chips.append(b);
  });
  setClock(0);

  /* ---------- awan titik 3D ---------- */
  const canvas = $("#cloud");
  const labels = $("#labels");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
  } catch {
    page.classList.add("nogl");
    return;
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
  cam.position.z = 38;
  const world = new THREE.Group();
  scene.add(world);

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = 10;
  const sphere = (lat, lng, r) => {
    const a = (lat * Math.PI) / 180;
    const b = (lng * Math.PI) / 180;
    return [
      r * Math.cos(a) * Math.sin(b),
      r * Math.sin(a),
      r * Math.cos(a) * Math.cos(b),
    ];
  };

  const N = total;
  const layouts = [];
  const colors = [];
  const lab = [];

  const base = () => new Float32Array(N * 3);
  const colArr = (fn) => {
    const a = new Float32Array(N * 3);
    const c = new THREE.Color();
    ROWS.forEach((r, i) => {
      c.set(fn(r));
      a.set([c.r, c.g, c.b], i * 3);
    });
    return a;
  };

  /* 0 & 1: globe */
  const globe = base();
  ROWS.forEach((r, i) => {
    const [la, ln] = GEO.countries[r.c]?.ll || [0, 0];
    const j = 1.6 * Math.sqrt(rnd());
    const t = rnd() * 6.283;
    globe.set(
      sphere(
        la + j * Math.sin(t) * 1.6,
        ln + j * Math.cos(t) * 1.6,
        R + rnd() * 0.9,
      ),
      i * 3,
    );
  });
  layouts[0] = globe;

  /* langkah 1: akun Indonesia naik jadi menara */
  const spike = globe.slice();
  const [ila, iln] =
    indoIdx >= 0 && GEO.countries[indoIdx]
      ? GEO.countries[indoIdx].ll
      : [-2.5, 118];

  let ni = 0;
  ROWS.forEach((r, i) => {
    if (C[r.c] !== "Indonesia") return;
    const a = ni * 2.4;
    spike.set(
      sphere(
        ila + Math.sin(a) * 1.3,
        iln + Math.cos(a) * 1.3,
        R + 0.3 + ni * 0.08,
      ),
      i * 3,
    );
    ni++;
  });
  layouts[1] = spike;
  colors[0] = colArr(
    (r) => ["#ffffff", "#ffd23f", "#7df0d6", "#ff9db5"][r.p % 4],
  );
  colors[1] = colArr((r) => (C[r.c] === "Indonesia" ? "#ffd23f" : "#8f9cff"));
  lab[0] = [];
  lab[1] = [
    {
      pos: sphere(ila, iln, R + 4.6),
      t: "Indonesia",
      s: `${n0(indo.length)} akun`,
      ll: true,
    },
  ];

  /* tumpukan batang titik */
  function stacks(keys, keyOf, width, perRow, dot, colorFn, labelFn) {
    const pos = base();
    const cnt = keys.map(() => 0);
    const gap = width / keys.length;
    const max = Math.max(
      ...keys.map((k) =>
        ROWS.reduce((s, r) => s + (keyOf(r) === k ? 1 : 0), 0),
      ),
    );
    const hgt = Math.ceil(max / perRow) * dot;
    const y0 = -hgt / 2;

    ROWS.forEach((r, i) => {
      const k = keys.indexOf(keyOf(r));
      const n = cnt[k]++;
      pos.set(
        [
          -width / 2 +
            gap * (k + 0.5) +
            ((n % perRow) - (perRow - 1) / 2) * dot,
          y0 + Math.floor(n / perRow) * dot,
          (rnd() - 0.5) * 0.5,
        ],
        i * 3,
      );
    });

    const ls = keys.map((k, j) => ({
      pos: [-width / 2 + gap * (j + 0.5), y0 - 0.5, 0],
      ...labelFn(k, cnt[j]),
      rot: keys.length > 12,
    }));
    return [pos, colArr(colorFn), ls];
  }

  [layouts[2], colors[2], lab[2]] = stacks(
    byP.map((g) => g.k),
    (r) => r.p,
    24,
    7,
    0.16,
    (r) => ["#ffffff", "#ffd23f"][byP.findIndex((g) => g.k === r.p) % 2],
    (k, n) => ({ t: short(P[k][0]), s: n0(n) }),
  );

  /* 3: durasi */
  const bins = [...Array(30).keys()];
  const binOf = (r) => Math.min(29, Math.floor((r.m - 5) / (295 / 30)));
  [layouts[3], colors[3], lab[3]] = stacks(
    bins,
    binOf,
    24,
    5,
    0.15,
    (r) => `hsl(${165 - (r.m / 300) * 140},95%,68%)`,
    (k) => ({
      t: k % 6 === 0 ? n0(5 + (k * 295) / 30) : k === 29 ? "300 mnt" : "",
      s: "",
    }),
  );
  lab[3].forEach((l) => (l.rot = false));

  /* 4: tahun */
  [layouts[4], colors[4], lab[4]] = stacks(
    byY.map((g) => g.k),
    (r) => r.y,
    23,
    10,
    0.16,
    (r) => (r.y === 2015 || r.y === 2025 ? "#ff9db5" : "#ffffff"),
    (k, n) => ({ t: String(k), s: n0(n) }),
  );
  lab[4].forEach((l) => (l.rot = false));

  /* 5: dua bola */
  const two = base();
  const c2 = [0, 0];
  ROWS.forEach((r, i) => {
    const n = c2[r.v]++;
    const m = r.v ? yes : N - yes;
    const y = 1 - (2 * (n + 0.5)) / m;
    const rr = Math.sqrt(Math.max(0, 1 - y * y));
    const th = n * 2.39996;
    const s = 5.2 * (0.82 + rnd() * 0.18);
    two.set(
      [
        (r.v ? -6.4 : 6.4) + Math.cos(th) * rr * s,
        y * s,
        Math.sin(th) * rr * s,
      ],
      i * 3,
    );
  });
  layouts[5] = two;
  colors[5] = colArr((r) => (r.v ? "#7df0d6" : "#ff9db5"));
  lab[5] = [
    { pos: [-6.4, -6.3, 0], t: "Terverifikasi", s: pct(yes, N) },
    { pos: [6.4, -6.3, 0], t: "Belum", s: pct(N - yes, N) },
  ];

  const geo = new THREE.BufferGeometry();
  const posNow = base();
  const colNow = colors[0].slice();
  ROWS.forEach((_, i) =>
    posNow.set(
      [(rnd() - 0.5) * 70, (rnd() - 0.5) * 50, (rnd() - 0.5) * 30],
      i * 3,
    ),
  );
  geo.setAttribute("position", new THREE.BufferAttribute(posNow, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colNow, 3));

  const sprite = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(32, 32, 30, 0, Math.PI * 2);
    x.fill();
    return new THREE.CanvasTexture(c);
  })();

  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.155,
      map: sprite,
      vertexColors: true,
      transparent: true,
      alphaTest: 0.4,
    }),
  );
  pts.frustumCulled = false;
  world.add(pts);

  /* daratan globe + bola penutup sisi belakang */
  const ig = new THREE.BufferGeometry();
  ig.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      ROWS.flatMap((r, i) =>
        C[r.c] === "Indonesia" ? [...spike.slice(i * 3, i * 3 + 3)] : [],
      ),
      3,
    ),
  );
  const indoMat = new THREE.PointsMaterial({
    map: sprite,
    color: "#ffd23f",
    transparent: true,
    opacity: 0,
    alphaTest: 0.02,
  });
  const indoPts = new THREE.Points(ig, indoMat);
  world.add(indoPts);

  const lg = new THREE.BufferGeometry();
  lg.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      GEO.land.flatMap(([a, b]) => sphere(a, b, R - 0.08)),
      3,
    ),
  );
  const landMat = new THREE.PointsMaterial({
    size: 0.17,
    map: sprite,
    color: "#8c9aff",
    transparent: true,
    alphaTest: 0.05,
  });
  const land = new THREE.Points(lg, landMat);
  world.add(land);

  const coreMat = new THREE.MeshBasicMaterial({
    color: "#1c2ab8",
    transparent: true,
  });
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R - 0.35, 48, 48),
    coreMat,
  );
  world.add(core);

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.32, 24),
    new THREE.MeshBasicMaterial({
      color: "#fff",
      side: THREE.DoubleSide,
      depthTest: false,
    }),
  );
  marker.visible = false;
  world.add(marker);

  /* grafik tegas untuk langkah 2-4 */
  const row = (name, v, max, hot, tip, i) =>
    `<div class="hb${hot ? " hot" : ""}" data-tip="${tip}" tabindex="0" style="--s:${v / (max || 1)};--i:${i}"><span>${name}</span><i><u></u></i><b>${n0(v)}</b></div>`;
  const column = (name, v, max, hot, tip, i) =>
    `<div class="vb${hot ? " hot" : ""}" data-tip="${tip}" tabindex="0" style="--s:${v / (max || 1)};--i:${i}"><i><u><b>${n0(v)}</b></u></i><span>${name}</span></div>`;

  const dur = [0, 1, 2, 3, 4].map((k) => ({
    a: 5 + k * 59,
    b: k === 4 ? 300 : 63 + k * 59,
    n: ROWS.filter((r) => Math.min(4, Math.floor((r.m - 5) / 59)) === k).length,
  }));

  const maxDur = Math.max(...dur.map((x) => x.n), 1);
  const maxYear = Math.max(...byY.map((x) => x.n), 1);

  const CHARTS = {
    2: [
      "Jumlah akun per platform",
      `<div class="hbars">${byP
        .map((g, i) =>
          row(
            short(P[g.k][0]),
            g.n,
            byP[0].n,
            i === 0 || i === byP.length - 1,
            `<b>${short(P[g.k][0])}</b><br>${n0(g.n)} akun (${pct(g.n, total)})`,
            i,
          ),
        )
        .join("")}</div>`,
    ],
    3: [
      "Jumlah akun menurut durasi harian (menit)",
      `<div class="vbars">${dur
        .map((d, i) =>
          column(
            `${d.a}–${d.b}`,
            d.n,
            maxDur,
            false,
            `<b>${d.a}–${d.b} menit</b><br>${n0(d.n)} akun (${pct(d.n, total)})`,
            i,
          ),
        )
        .join("")}</div>`,
    ],
    4: [
      "Jumlah akun menurut tahun bergabung",
      `<div class="vbars years">${byY
        .map((g, i) =>
          column(
            g.k,
            g.n,
            maxYear,
            g.k === 2015 || g.k === 2025,
            `<b>${g.k}</b><br>${n0(g.n)} akun${
              g.k === 2015 || g.k === 2025 ? "<br>hanya sebagian tahun" : ""
            }`,
            i,
          ),
        )
        .join("")}</div>`,
    ],
  };

  const big = $("#bigchart");
  const stage = $(".stage", page);

  let step = 0;
  let W = 0;
  let H = 0;
  let mobile = false;
  let rotY = -2.0;
  let rotX = 0.12;
  let userMoved = false;
  let drag = null;
  let mx = 0;
  let my = 0;
  let hover = -1;
  let labelEls = [];

  const delays = Float32Array.from({ length: N }, () => rnd() * 0.35);
  let from = posNow.slice();
  let cfrom = colNow.slice();
  let t0 = performance.now();

  function setStep(i) {
    step = i;
    from = posNow.slice();
    cfrom = colNow.slice();
    t0 = performance.now();
    hover = -1;
    marker.visible = false;
    hideTip();
    labels.innerHTML = "";

    const ch = CHARTS[i];
    stage.classList.toggle("charting", !!ch);
    big.className = "";
    if (ch) {
      big.innerHTML = `<h3>${ch[0]}</h3>${ch[1]}`;
      void big.offsetWidth;
      big.className = "on";
    }

    labelEls = (ch ? [] : lab[i]).map((l) => {
      const e = h(
        "span",
        l.rot ? "rot" : "",
        `${l.t}${l.s ? `<b>${l.s}</b>` : ""}`,
      );
      labels.append(e);
      return [e, new THREE.Vector3(...l.pos)];
    });
  }

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    mobile = W < 860;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
  }
  addEventListener("resize", resize);

  const v = new THREE.Vector3();

  function frame(now) {
    requestAnimationFrame(frame);
    if (!page.classList.contains("on")) return;
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
    if (!W || !H) return;

    const T = REDUCED ? 1 : (now - t0) / 1500;
    const L = layouts[step];
    const Ccol = colors[step];

    for (let i = 0; i < N; i++) {
      let k = clamp(T - delays[i], 0, 1);
      k = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      const baseIdx = i * 3;
      for (let a = baseIdx; a < baseIdx + 3; a++) {
        posNow[a] = from[a] + (L[a] - from[a]) * k;
        colNow[a] = cfrom[a] + (Ccol[a] - cfrom[a]) * k;
      }
    }

    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;

    const isGlobe = step < 2;
    landMat.opacity += ((isGlobe ? 0.9 : 0) - landMat.opacity) * 0.08;
    coreMat.opacity = landMat.opacity;
    land.visible = core.visible = landMat.opacity > 0.02;

    if (isGlobe) {
      if (!drag && hover < 0 && !REDUCED) rotY += step ? 0 : 0.0016;
      if (step === 1 && !drag && hover < 0 && !userMoved) {
        const goal = (-113 * Math.PI) / 180;
        rotY += Math.atan2(Math.sin(goal - rotY), Math.cos(goal - rotY)) * 0.04;
      }
    }

    const ty = isGlobe ? rotY : (mx - 0.5) * 0.22;
    const tx = isGlobe ? rotX : (my - 0.5) * 0.1;

    if (isGlobe) {
      world.rotation.y = ty;
      world.rotation.x = tx;
    } else {
      world.rotation.y +=
        Math.atan2(
          Math.sin(ty - world.rotation.y),
          Math.cos(ty - world.rotation.y),
        ) * 0.06;
      world.rotation.x += (tx - world.rotation.x) * 0.06;
    }

    const viewH = 2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360);
    const viewW = viewH * cam.aspect;
    const areaW = mobile ? viewW * 0.94 : viewW * 0.57;
    const areaH = mobile ? viewH * 0.46 : viewH * 0.74;
    const s = Math.min(
      areaW / (isGlobe ? 22 : 25.5),
      areaH / (isGlobe ? 22 : 15),
    );

    world.scale.setScalar(world.scale.x + (s - world.scale.x) * 0.07);
    world.position.x = mobile ? 0 : viewW * 0.19;
    world.position.y = mobile ? viewH * 0.17 : 0;

    pts.material.size = (isGlobe ? 0.3 : 0.26) * world.scale.x;
    landMat.size = 0.2 * world.scale.x;
    indoMat.size = 0.55 * world.scale.x;
    indoMat.opacity += ((step === 1 ? 1 : 0) - indoMat.opacity) * 0.08;
    indoPts.visible = indoMat.opacity > 0.03;

    renderer.render(scene, cam);

    for (const [el, p] of labelEls) {
      v.copy(p).applyMatrix4(world.matrixWorld).project(cam);
      el.style.left = `${((v.x + 1) / 2) * W}px`;
      el.style.top = `${((1 - v.y) / 2) * H}px`;
    }

    if (marker.visible && hover >= 0) {
      marker.position.fromArray(posNow, hover * 3);
      marker.quaternion.copy(world.quaternion).invert();
    }
  }

  function pick(e) {
    if (!W || !H) return;
    const b = canvas.getBoundingClientRect();
    const px = e.clientX - b.left;
    const py = e.clientY - b.top;
    let best = -1;
    let bd = 64;
    let bz = 9;

    world.updateMatrixWorld();

    for (let i = 0; i < N; i++) {
      v.fromArray(posNow, i * 3).applyMatrix4(world.matrixWorld);
      if (step < 2 && v.z < 0) continue;
      v.project(cam);
      const d =
        (((v.x + 1) / 2) * W - px) ** 2 + (((1 - v.y) / 2) * H - py) ** 2;
      if (d < bd - 2 || (d < bd + 2 && v.z < bz)) {
        bd = d;
        bz = v.z;
        best = i;
      }
    }

    hover = best;
    marker.visible = best >= 0;
    if (best < 0) return hideTip();

    const r = ROWS[best];
    showTip(
      `<b>${short(P[r.p][0])}</b> <small>${r.o}</small><br>${C[r.c]}<br>${n1(r.m)} menit per hari<br>Bergabung ${r.d.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" })}<br>${r.v ? "Terverifikasi" : "Belum terverifikasi"}`,
      e.clientX,
      e.clientY,
    );
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (step < 2) {
      drag = [e.clientX, e.clientY];
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    }
    pick(e);
  });

  canvas.addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth;
    my = e.clientY / innerHeight;
    if (drag) {
      rotY += (e.clientX - drag[0]) * 0.006;
      rotX = clamp(rotX + (e.clientY - drag[1]) * 0.004, -1, 1);
      drag = [e.clientX, e.clientY];
      userMoved = true;
      hideTip();
    } else {
      pick(e);
    }
  });

  const up = () => (drag = null);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => {
    hover = -1;
    marker.visible = false;
    hideTip();
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const i = +entry.target.dataset.i;
        if (i !== step) {
          userMoved = false;
          setStep(i);
        }
      });
    },
    { rootMargin: "-50% 0px -49% 0px" },
  );

  $$(".step", page).forEach((s) => io.observe(s));
  setStep(0);
  resize();
  requestAnimationFrame(frame);
})();
