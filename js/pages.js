/* Halaman Analisis, Tentang proyek, dan router */
(function () {
  const pageAnalisis = $("#p-analisis");
  const pageProyek = $("#p-proyek");
  if (!pageAnalisis || !pageProyek) return;

  const all = ROWS;
  const N = all.length;
  const mean = avg(all);

  const g = (k) => group(all, k);
  const top = (arr, m) => [...arr].sort((x, y) => y[m] - x[m]);

  const P_ = g("p");
  const O = g("o");
  const U = g("u");
  const Cn = g("c");
  const Y = g("y").sort((a, b) => a.k - b.k);

  const yes = all.filter((r) => r.v);
  const no = all.filter((r) => !r.v);

  const pn = (k) => short(P[k][0]);
  const cn = (k) => C[k];

  const topP = top(P_, "n");
  const topPAvg = top(P_, "avg");
  const topO = top(O, "n");
  const topU = top(U, "n");
  const topC = top(Cn, "n");
  const topYAvg = top(Y, "avg");

  const minC = Cn.filter((c) => c.n >= 20);
  const topMinCAvg = top(minC, "avg");

  const byStat = P.map((_, i) => ({
    k: i,
    d: avg(yes.filter((r) => r.p === i)) - avg(no.filter((r) => r.p === i)),
  })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));

  const ow = top(
    O.map((o) => ({ ...o, share: o.n ? o.yes / o.n : 0 })),
    "share",
  );

  const ids = Cn.find((c) => C[c.k] === "Indonesia");
  const meta = O.find((o) => o.k === "Meta");
  const midYears = Y.length > 2 ? Y.slice(1, -1) : Y;

  /* grafik mini */
  const spark = (items, fmt) => {
    const max = Math.max(...items.map((i) => i[1]), 1);
    return `<div class="mini">${items
      .map(
        ([l, v]) =>
          `<span style="--s:${v / max}" data-tip="<b>${l}</b><br>${fmt(
            v,
          )}" tabindex="0"><i></i></span>`,
      )
      .join("")}</div>`;
  };

  const akun = (v) => `${n0(v)} akun`;
  const mnt = (v) => `${n1(v)} menit`;

  const A = [
    [
      "Jumlah akun",
      [
        [
          "n-platform",
          "Berdasarkan nama platform",
          spark(
            topP.map((x) => [pn(x.k), x.n]),
            akun,
          ),
          `${pn(topP[0].k)} terbanyak dengan ${n0(topP[0].n)} akun, ${pn(
            topP.at(-1).k,
          )} paling sedikit dengan ${n0(
            topP.at(-1).n,
          )}. Rata-rata tiap platform sekitar ${n0(N / P.length)} akun.`,
          "Tidak ada platform yang dominan di data ini. Jangan menyimpulkan popularitas pasar dari urutan ini.",
        ],
        [
          "n-owner",
          "Berdasarkan pemilik platform",
          spark(
            topO.map((x) => [x.k, x.n]),
            akun,
          ),
          meta
            ? `Meta memiliki ${n0(meta.n)} akun (${pct(
                meta.n,
                N,
              )}), hampir empat kali pemilik lain.`
            : `${topO[0].k} memiliki ${n0(topO[0].n)} akun (${pct(
                topO[0].n,
                N,
              )}).`,
          "Keunggulan Meta datang dari jumlah produknya (Facebook, Instagram, Threads, WhatsApp), bukan karena satu produk yang jauh lebih besar.",
        ],
        [
          "n-usage",
          "Berdasarkan penggunaan utama",
          spark(
            topU.map((x) => [x.k, x.n]),
            akun,
          ),
          `${topU[0].k} teratas dengan ${n0(
            topU[0].n,
          )} akun. Dua belas kategori lain masing-masing sekitar 700.`,
          "Messaging terlihat besar karena menampung WhatsApp dan Telegram. Kategori lain hanya berisi satu platform.",
        ],
        [
          "n-lokasi",
          "Berdasarkan lokasi",
          spark(
            topC.slice(0, 20).map((x) => [cn(x.k), x.n]),
            akun,
          ),
          `Ada ${C.length} negara dan wilayah, rata-rata ${n0(
            N / C.length,
          )} akun per negara. ${cn(topC[0].k)} dan ${cn(topC[1].k)} tertinggi.${
            ids ? ` Indonesia punya ${n0(ids.n)} akun.` : ""
          }`,
          "Dua nama teratas masing-masing menggabungkan dua negara. Negara lain tersebar rata, termasuk wilayah berpenduduk sangat kecil, sehingga tidak mencerminkan populasi asli.",
        ],
        [
          "n-status",
          "Berdasarkan status akun",
          spark(
            [
              ["Terverifikasi", yes.length],
              ["Belum", no.length],
            ],
            akun,
          ),
          `${n0(yes.length)} terverifikasi dan ${n0(
            no.length,
          )} belum, praktis 50:50.`,
          "Di platform nyata akun terverifikasi biasanya minoritas, jadi komposisi ini khas dataset buatan.",
        ],
        [
          "n-waktu",
          "Berdasarkan waktu bergabung",
          spark(
            Y.map((x) => [x.k, x.n]),
            akun,
          ),
          `2016 sampai 2024 berada di rentang ${n0(
            Math.min(...midYears.map((y) => y.n)),
          )} sampai ${n0(
            Math.max(...midYears.map((y) => y.n)),
          )} akun per tahun.`,
          "Turunnya 2025 bukan penurunan minat. Datanya berhenti di Mei 2025, dan 2015 baru dimulai Mei.",
        ],
      ],
    ],
    [
      "Rata-rata durasi harian",
      [
        [
          "a-platform",
          "Berdasarkan platform",
          spark(
            topPAvg.map((x) => [pn(x.k), x.avg]),
            mnt,
          ),
          `${pn(topPAvg[0].k)} tertinggi (${n1(
            topPAvg[0].avg,
          )} menit), ${pn(topPAvg.at(-1).k)} terendah (${n1(
            topPAvg.at(-1).avg,
          )} menit).`,
          "Selisih sekitar 11 menit ini belum signifikan secara statistik (ANOVA, p ≈ 0,24). Urutannya bisa berubah pada sampel lain.",
        ],
        [
          "a-waktuplatform",
          "Rata-rata waktu per platform",
          spark(
            [...P_]
              .sort((a, b) => pn(a.k).localeCompare(pn(b.k)))
              .map((x) => [pn(x.k), x.avg]),
            mnt,
          ),
          `Semua platform berada di antara ${n1(
            Math.min(...P_.map((x) => x.avg)),
          )} dan ${n1(Math.max(...P_.map((x) => x.avg)))} menit per hari.`,
          "Batang yang hampir sama panjang menunjukkan lama pemakaian tidak banyak bergantung pada platform.",
        ],
        [
          "a-lokasi",
          "Berdasarkan lokasi",
          spark(
            topMinCAvg.slice(0, 20).map((x) => [cn(x.k), x.avg]),
            mnt,
          ),
          `${cn(topMinCAvg[0].k)} tertinggi (${n1(
            topMinCAvg[0].avg,
          )} menit), ${cn(topMinCAvg.at(-1).k)} terendah (${n1(
            topMinCAvg.at(-1).avg,
          )} menit).${ids ? ` Indonesia ${n1(ids.avg)} menit.` : ""}`,
          "Rentang antar negara tampak lebar, tetapi tiap negara hanya berisi puluhan akun. Perbedaannya juga tidak signifikan (p ≈ 0,20).",
        ],
        [
          "a-status",
          "Berdasarkan status akun",
          spark(
            [
              ["Terverifikasi", avg(yes)],
              ["Belum", avg(no)],
            ],
            mnt,
          ),
          `Terverifikasi ${n1(avg(yes))} menit, belum ${n1(
            avg(no),
          )} menit. Per platform, selisih terbesar di ${pn(byStat[0].k)} (${n1(
            Math.abs(byStat[0].d),
          )} menit).`,
          "Centang verifikasi tidak berkaitan dengan lama pemakaian (p ≈ 0,34).",
        ],
        [
          "a-waktu",
          "Berdasarkan waktu bergabung",
          spark(
            Y.map((x) => [x.k, x.avg]),
            mnt,
          ),
          `Tertinggi angkatan ${topYAvg[0].k} (${n1(
            topYAvg[0].avg,
          )} menit), terendah ${topYAvg.at(-1).k} (${n1(
            topYAvg.at(-1).avg,
          )} menit).`,
          "Akun lama tidak terbukti lebih betah daripada akun baru (p ≈ 0,14).",
        ],
      ],
    ],
    [
      "Total dan proporsi",
      [
        [
          "total",
          "Total akun keseluruhan",
          `<p class="huge">${n0(N)}</p>`,
          `Seluruh ${n0(N)} baris lolos ETL tanpa nilai kosong dan tanpa duplikat.`,
          "Satu baris dihitung satu akun, sesuai definisi jumlah_akun pada tabel fakta.",
        ],
        [
          "prop-owner",
          "Proporsi akun terverifikasi per pemilik",
          spark(
            ow.map((o) => [o.k, o.share * 100]),
            (v) => `${n1(v)}% terverifikasi`,
          ),
          `Tertinggi ${ow[0].k} (${pct(ow[0].yes, ow[0].n)}), terendah ${
            ow.at(-1).k
          } (${pct(ow.at(-1).yes, ow.at(-1).n)}).`,
          "Semua pemilik berada dekat 50%. Kebijakan pemilik platform tidak tampak memengaruhi verifikasi di data ini.",
        ],
      ],
    ],
  ];

  const tabOf = ["jumlah", "rata", "proporsi"];

  pageAnalisis.innerHTML = `
  <div class="lead">
    <h1>Apa yang dikatakan datanya, dan apa yang tidak</h1>
    <p>Setiap visualisasi di dashboard punya temuan dan cara membacanya di bawah ini. Angka dihitung langsung dari ${n0(
      N,
    )} baris hasil ETL.</p>
  </div>
  <aside class="caveat">
    <h2>Baca ini dulu</h2>
    <p>Durasi harian tersebar merata dari 5 sampai 300 menit, verifikasi hampir tepat 50:50, dan perbedaan rata-rata antar kelompok tidak signifikan. Pola seperti ini khas data sintetis. Website ini menunjukkan cara kerja data warehouse dan visualisasinya, bukan perilaku pengguna media sosial di dunia nyata.</p>
  </aside>
  ${A.map(
    ([sec, items], s) => `<h2 class="sec">${sec}</h2>
    ${items
      .map(
        ([id, t, chart, find, mean_]) => `
    <article class="finding">
      <div><h3>${t}</h3>${chart}</div>
      <div><p class="find">${find}</p><p>${mean_}</p><a href="#/dashboard/${tabOf[s]}/${id}">Lihat grafiknya di dashboard</a></div>
    </article>`,
      )
      .join("")}`,
  ).join("")}
  <div class="concl">
    <h2>Kesimpulan</h2>
    <p>Rata-rata akun dipakai ${hm(
      mean,
    )} sehari. Angka itu hampir sama di semua platform, pemilik, status, dan tahun bergabung. Perbedaan besar pada jumlah akun muncul di Meta (empat platform) dan kategori Messaging (dua platform), yaitu karena cara pengelompokannya.</p>
    <p>Saran untuk pengembangan: pakai data penggunaan yang nyata, tambahkan atribut pengguna seperti usia, dan simpan durasi harian sebagai measure di tabel fakta.</p>
  </div>`;

  /* ---------- Tentang proyek ---------- */
  const dims = {
    Platform: {
      keys: ["platform_id", "platform_nama", "owner", "primary_usage"],
      ex: `${P.length} anggota. Contoh: Instagram, Meta, Photo and video sharing.`,
      fk: "platform_id",
    },
    Lokasi: {
      keys: ["id_lokasi", "country"],
      ex: `${C.length} anggota. Contoh: Indonesia.`,
      fk: "id_lokasi",
    },
    "Status Akun": {
      keys: ["id_status", "status_akun"],
      ex: "2 anggota: terverifikasi (Yes) atau tidak (No).",
      fk: "id_status",
    },
    Waktu: {
      keys: [
        "id_waktu",
        "date_joined",
        "daily_time_spent",
        "tanggal",
        "bulan",
        "tahun",
      ],
      ex: "Tanggal bergabung dari Mei 2015 sampai Mei 2025.",
      fk: "id_waktu",
    },
  };

  const table = (name, keys, cls) =>
    `<button class="tbl ${cls}" data-dim="${name}"><strong>${name}</strong>${keys
      .map((k) => `<span data-k="${k}">${k}</span>`)
      .join("")}</button>`;

  const kimball = [
    ["Memilih proses", "Analisis penggunaan platform media sosial."],
    [
      "Menentukan grain",
      "Jumlah akun menurut platform, pemilik, penggunaan utama, lokasi, status, dan waktu bergabung. Rata-rata durasi harian menurut platform, lokasi, status, dan waktu bergabung.",
    ],
    [
      "Menentukan dimensi",
      "Platform, Lokasi, Status Akun, dan Waktu.<table><tr><th>Measure</th><th>Platform</th><th>Lokasi</th><th>Status</th><th>Waktu</th></tr><tr><td>jumlah_akun</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>rata_rata_durasi_penggunaan</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr></table>",
    ],
    [
      "Menentukan fakta",
      "Tabel fakta penggunaan media sosial. jumlah_akun menghitung catatan akun (satu baris satu akun). rata_rata_durasi_penggunaan dihitung dari kolom Daily Time Spent (min).",
    ],
    [
      "Menyimpan pre-kalkulasi",
      "jumlah_akun = SUM(jumlah_akun)<br>rata_rata_durasi_penggunaan = AVG(durasi_penggunaan)",
    ],
    [
      "Melengkapi tabel dimensi",
      "Atribut tiap dimensi bisa dilihat pada skema bintang di atas.",
    ],
    [
      "Menentukan durasi database",
      "Data sejak 2015. Rentang yang masuk warehouse 2015 sampai 2025, yaitu 10 tahun.",
    ],
    [
      "Menelusuri perubahan dimensi",
      "<table><tr><th>Dimensi</th><th>Atribut</th><th>SCD</th><th>Alasan</th></tr><tr><td>Platform</td><td>platform, owner, primary_usage</td><td>Tipe 2 dan 1</td><td>Perubahan bisnis (misalnya pergantian pemilik) menambah baris baru agar riwayat terjaga. Salah tulis cukup ditimpa.</td></tr><tr><td>Lokasi</td><td>country</td><td>Tipe 1</td><td>Perubahan nama negara cukup ditimpa agar konsisten.</td></tr></table>",
    ],
    [
      "Merancang skema",
      "Skema bintang: satu tabel fakta di tengah, empat tabel dimensi mengelilinginya.",
    ],
  ];

  const etl = [
    [
      "Sumber CSV",
      "Social Media Users.csv dari Hugging Face. 10.000 baris, 7 kolom.",
    ],
    [
      "Ubah tipe durasi",
      'Daily Time Spent (min) diubah menjadi bilangan desimal supaya bisa dirata-rata. Bagian dari langkah "bersih banget".',
    ],
    [
      "Ubah tipe tanggal",
      'Date Joined diubah menjadi tipe Date supaya bisa dikelompokkan per tahun. Bagian dari langkah "bersih banget".',
    ],
    ["Output Excel", "Hasilnya disimpan ke RanggaRyan_Kelompok11_ETL.xlsx."],
    [
      "Visualisasi",
      "File Excel dipakai di Tableau (tiga dashboard) dan di website ini.",
    ],
  ];

  pageProyek.innerHTML = `
  <div class="lead">
    <h1>Dari satu file CSV ke data warehouse</h1>
    <p>Proyek mata kuliah Data Warehouse, Kelompok 11 kelas 2 TI D. Dikerjakan dengan metode sembilan langkah Kimball, Tableau Prep untuk ETL, dan Tableau untuk visualisasi.</p>
  </div>
  <h2 class="sec">Skema bintang</h2>
  <p class="hint">Arahkan atau klik sebuah dimensi untuk melihat kunci yang menghubungkannya ke tabel fakta.</p>
  <div class="star">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path data-l="Platform" d="M50 20V50"/><path data-l="Lokasi" d="M16 50H50"/><path data-l="Status Akun" d="M84 50H50"/><path data-l="Waktu" d="M50 80V50"/></svg>
    ${table("Platform", dims.Platform.keys, "t")}${table(
      "Lokasi",
      dims.Lokasi.keys,
      "l",
    )}
    ${table(
      "Tabel Fakta",
      ["platform_id", "id_lokasi", "id_status", "id_waktu"],
      "f",
    )}
    ${table("Status Akun", dims["Status Akun"].keys, "r")}${table(
      "Waktu",
      dims.Waktu.keys,
      "b",
    )}
  </div>
  <p class="starnote" aria-live="polite">Tabel fakta menghubungkan keempat dimensi lewat kunci asing.</p>
  <h2 class="sec">Alur ETL di Tableau Prep</h2>
  <ol class="flow">${etl
    .map(
      (e, i) =>
        `<li><button aria-pressed="${!i}" data-i="${i}">${e[0]}</button></li>`,
    )
    .join("")}</ol>
  <p class="flownote" aria-live="polite">${etl[0][1]}</p>
  <h2 class="sec">Sembilan langkah Kimball</h2>
  <div class="kimball">${kimball
    .map(
      ([t, b], i) =>
        `<details${i ? "" : " open"}><summary><b>${
          i + 1
        }</b>${t}</summary><div>${b}</div></details>`,
    )
    .join("")}</div>
  <h2 class="sec">Tim</h2>
  <div class="team">
    <p><strong>Rangga Surya Pratama</strong>2555301165</p>
    <p><strong>Ryan Bayu Anugrah</strong>2555301177</p>
  </div>
  <h2 class="sec">Tentang website</h2>
  <p class="hint">Beranda menampilkan setiap akun sebagai titik 3D. Dashboard memuat seluruh visualisasi dengan filter silang. Analisis menjelaskan temuan tiap grafik. Semua berjalan di browser tanpa server dan tanpa internet.</p>
  <p class="hint">Sumber data: <a href="https://huggingface.co/datasets/umaradnaan/Social_Media_Users" target="_blank" rel="noopener">umaradnaan/Social_Media_Users di Hugging Face</a></p>`;

  const star = $(".star", pageProyek);
  function focusDim(name) {
    const d = dims[name];
    $$(".tbl", star).forEach((t) =>
      t.classList.toggle(
        "hot",
        t.dataset.dim === name || (!!d && t.dataset.dim === "Tabel Fakta"),
      ),
    );
    $$("path", star).forEach((p) =>
      p.classList.toggle("hot", p.dataset.l === name),
    );
    $$(".tbl span", star).forEach((s) =>
      s.classList.toggle(
        "key",
        !!d &&
          s.dataset.k === d.fk &&
          [name, "Tabel Fakta"].includes(s.parentElement.dataset.dim),
      ),
    );
    const noteEl = $(".starnote", pageProyek);
    if (noteEl) {
      noteEl.textContent = d
        ? `${name} terhubung lewat ${d.fk}. ${d.ex}`
        : "Tabel fakta menghubungkan keempat dimensi lewat kunci asing.";
    }
  }

  $$(".tbl", star).forEach((t) => {
    const activate = () => focusDim(t.dataset.dim);
    t.onpointerenter = activate;
    t.onclick = activate;
    t.onfocus = activate;
  });

  $$(".flow button", pageProyek).forEach((b) => {
    b.onclick = () => {
      $$(".flow button", pageProyek).forEach((x) =>
        x.setAttribute("aria-pressed", x === b),
      );
      const noteEl = $(".flownote", pageProyek);
      if (noteEl) noteEl.textContent = etl[+b.dataset.i][1];
    };
  });

  /* ---------- router + transisi ---------- */
  const wipe = $("#wipe");
  const pages = ["beranda", "dashboard", "analisis", "proyek"];
  let current = null;
  let timer = null;

  function render() {
    const [, name = "beranda", tab, anchor] = location.hash.split("/");
    const page = pages.includes(name) ? name : "beranda";

    $$(".page").forEach((p) => p.classList.toggle("on", p.id === `p-${page}`));
    $$(".nav nav a").forEach((a) =>
      a.toggleAttribute("aria-current", a.hash === `#/${page}`),
    );

    document.body.dataset.page = page;
    current = page;
    hideTip();
    scrollTo(0, 0);

    if (page === "dashboard") Dash.show(tab, anchor);
  }

  function go() {
    const name = location.hash.split("/")[1] || "beranda";
    clearTimeout(timer);

    if (!wipe || current === null || REDUCED || name === current) {
      return render();
    }

    wipe.classList.remove("run");
    void wipe.offsetWidth;
    wipe.classList.add("run");
    timer = setTimeout(render, 330);
  }

  addEventListener("hashchange", go);
  go();
})();
