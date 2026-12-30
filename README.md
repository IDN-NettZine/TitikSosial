<div align="center">

# TitikSosial

**10.000 akun media sosial dalam visualisasi 3D interaktif & dashboard cross-filter.**

Website visualisasi data untuk proyek mata kuliah **Data Warehouse** — menganalisis pola penggunaan platform media sosial menggunakan metode Kimball, ETL Tableau Prep, dan visualisasi berbasis browser.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tableau](https://img.shields.io/badge/Tableau-E97627?style=for-the-badge&logo=tableau&logoColor=white)](https://www.tableau.com/)

![Offline Ready](https://img.shields.io/badge/Mode-100%25_Offline-2ea44f?style=flat-square)
![Dataset](https://img.shields.io/badge/Rows-10.000_Akun-2536e0?style=flat-square)
![Platforms](https://img.shields.io/badge/Platforms-14-4e79a7?style=flat-square)

</div>

---

## ✨ Fitur Utama

| Halaman | Deskripsi |
| :--- | :--- |
| **Beranda** | 10.000 titik 3D (*satu titik = satu akun*) yang menyusun diri saat di-scroll, grafik ringkas, dan simulasi **jam 24 jam** untuk rata-rata pemakaian harian per platform. |
| **Dashboard** | Adaptasi dari tiga dashboard Tableau (*jumlah akun*, *rata-rata durasi*, *total & proporsi*) lengkap dengan hover tooltip, **cross-filter**, dan peta dunia interaktif yang bisa di-zoom. |
| **Analisis** | Temuan utama, interpretasi statistik, dan *insight* dari setiap visualisasi yang dihitung langsung dari hasil ETL. |
| **Tentang Proyek** | Skema bintang interaktif, dokumentasi alur ETL, sembilan langkah Kimball, serta profil tim pengembang. |

---

## 🚀 Cara Menjalankan

Tidak perlu instalasi *package*, server lokal, maupun koneksi internet — semua aset dan font sudah tertanam secara lokal.

```bash
# 1. Clone repository
git clone [https://github.com/username/titiksosial.git](https://github.com/username/titiksosial.git)

# 2. Buka langsung file index.html di browser (Chrome, Edge, atau Firefox)
```

---

## 📊 Ringkasan Temuan

- **Rata-rata durasi:** `152,2 menit` per hari.
- **Pemilik platform terbanyak:** **Meta** dengan `2.857` akun (mencakup 4 platform sekaligus).
- **Status verifikasi:** `49,9%` terverifikasi (praktis seimbang 50:50).
- **Uji statistik:** Perbedaan rata-rata durasi antar platform, negara, status, dan tahun bergabung **tidak signifikan secara statistik** (ANOVA, *p* > 0,05).

> [!NOTE]
> Durasi harian tersebar merata dari **5 sampai 300 menit**, pola yang khas pada data sintetis. Hasil visualisasi di proyek ini ditujukan untuk mendemonstrasikan arsitektur *Data Warehouse*, bukan merepresentasikan perilaku pengguna media sosial di dunia nyata.

---

## 🗄️ Data & Skema Bintang

Sumber data: [**umaradnaan/Social_Media_Users**](https://huggingface.co/datasets/umaradnaan/Social_Media_Users) di Hugging Face.

- **Alur ETL (Tableau Prep):** `CSV` → ubah durasi menjadi desimal → ubah tanggal menjadi tipe `Date` → output `Excel`.
- **Skema Bintang:** 1 tabel fakta penggunaan media sosial dengan 4 dimensi:
  - **Dimensi:** `Platform`, `Lokasi`, `Status Akun`, `Waktu`
  - **Measure:** `jumlah_akun` dan `rata_rata_durasi_penggunaan`

<details>
<summary><b>Lihat detail atribut kolom dataset (7 kolom)</b></summary>

<br>

| Kolom | Keterangan |
| :--- | :--- |
| `Platform` | Nama platform (14 platform) |
| `Owner` | Pemilik platform (11 entitas) |
| `Primary Usage` | Penggunaan utama platform |
| `Country` | Negara atau wilayah (243 nama) |
| `Daily Time Spent (min)` | Durasi pemakaian harian, dalam menit |
| `Verified Account` | Status centang (`Yes` / `No`) |
| `Date Joined` | Rentang Mei 2015 sampai Mei 2025 |

</details>

---

## 📁 Struktur Proyek

```text
.
├── index.html
├── css/
│   ├── style.css
│   └── fonts.css        # Font ditanam agar berjalan offline
└── js/
    ├── data.js          # 10.000 baris hasil ETL
    ├── geo.js           # Bentuk peta dan koordinat negara
    ├── core.js          # Agregasi, tooltip, dan utilitas bersama
    ├── hero.js          # Beranda dan animasi titik 3D
    ├── dash.js          # Dashboard dan logic cross-filter
    ├── pages.js         # Analisis, tentang proyek, dan router
    └── three.min.js     # Library Three.js
```

---

## 🛠️ Teknologi

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, [Three.js](https://threejs.org/)
- **BI & ETL:** Tableau Desktop & Tableau Prep
- **Geospasial & Font:** [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth), Font **Ubuntu** & **Instrument Sans**

---

## 👥 Tim Pengembang

Proyek Mata Kuliah **Data Warehouse** — Kelompok 11, Kelas 2 TI D (Politeknik Caltex Riau)

| Nama | NIM |
| :--- | :--- |
| **Rangga Surya Pratama** | `2555301165` |
| **Ryan Bayu Anugrah** | `2555301177` |

**Dosen Pengampu:** Mutia Sari Zulvi, S.S.T., M.M.S.I  
**AIL:** Asmawati, S.Tr.Kom
