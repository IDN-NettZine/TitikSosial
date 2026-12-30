<<<<<<< HEAD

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

| Halaman            | Deskripsi                                                                                                                                                                                 |
| :----------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Beranda**        | 10.000 titik 3D (_satu titik = satu akun_) yang menyusun diri saat di-scroll, grafik ringkas, dan simulasi **jam 24 jam** untuk rata-rata pemakaian harian per platform.                  |
| **Dashboard**      | Adaptasi dari tiga dashboard Tableau (_jumlah akun_, _rata-rata durasi_, _total & proporsi_) lengkap dengan hover tooltip, **cross-filter**, dan peta dunia interaktif yang bisa di-zoom. |
| **Analisis**       | Temuan utama, interpretasi statistik, dan _insight_ dari setiap visualisasi yang dihitung langsung dari hasil ETL.                                                                        |
| **Tentang Proyek** | Skema bintang interaktif, dokumentasi alur ETL, sembilan langkah Kimball, serta profil tim pengembang.                                                                                    |

---

## 🚀 Cara Menjalankan

Tidak perlu instalasi _package_, server lokal, maupun koneksi internet — semua aset dan font sudah tertanam secara lokal.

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
- **Uji statistik:** Perbedaan rata-rata durasi antar platform, negara, status, dan tahun bergabung **tidak signifikan secara statistik** (ANOVA, _p_ > 0,05).

> [!NOTE]
> Durasi harian tersebar merata dari **5 sampai 300 menit**, pola yang khas pada data sintetis. Hasil visualisasi di proyek ini ditujukan untuk mendemonstrasikan arsitektur _Data Warehouse_, bukan merepresentasikan perilaku pengguna media sosial di dunia nyata.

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

| Kolom                    | Keterangan                           |
| :----------------------- | :----------------------------------- |
| `Platform`               | Nama platform (14 platform)          |
| `Owner`                  | Pemilik platform (11 entitas)        |
| `Primary Usage`          | Penggunaan utama platform            |
| `Country`                | Negara atau wilayah (243 nama)       |
| `Daily Time Spent (min)` | Durasi pemakaian harian, dalam menit |
| `Verified Account`       | Status centang (`Yes` / `No`)        |
| `Date Joined`            | Rentang Mei 2015 sampai Mei 2025     |

</details>

---

## 📁 Struktur Proyek

```text
=======
<p align="center"><img src="docs/banner.svg" alt="Sehari di Media Sosial" width="100%"></p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML-2536e0?style=for-the-badge&logo=html5&logoColor=white" alt="HTML">
  <img src="https://img.shields.io/badge/CSS-141f8c?style=for-the-badge&logo=css&logoColor=white" alt="CSS">
  <img src="https://img.shields.io/badge/JavaScript-ffd23f?style=for-the-badge&logo=javascript&logoColor=121a4a" alt="JavaScript">
  <img src="https://img.shields.io/badge/Three.js-121a4a?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js">
  <img src="https://img.shields.io/badge/Tableau-e8503a?style=for-the-badge" alt="Tableau">
</p>

<p align="center">Website visualisasi data untuk proyek mata kuliah <b>Data Warehouse</b>:<br>analisis penggunaan platform media sosial dari 10.000 akun.</p>

<p align="center"><a href="#fitur">Fitur</a> · <a href="#tampilan">Tampilan</a> · <a href="#cara-menjalankan">Cara menjalankan</a> · <a href="#skema-bintang">Skema</a> · <a href="#ringkasan-temuan">Temuan</a></p>

---

## Fitur

- **Beranda**: 10.000 titik 3D (satu titik satu akun) yang menyusun diri saat di-scroll, grafik ringkas, dan jam 24 jam untuk rata-rata pemakaian per platform
- **Dashboard**: visualisasi dari tiga dashboard Tableau (jumlah akun, rata-rata durasi, total dan proporsi) dengan hover, filter silang, dan peta yang bisa di-zoom
- **Analisis**: temuan dan insight tiap visualisasi
- **Tentang proyek**: skema bintang interaktif, alur ETL, sembilan langkah Kimball, dan tim

## Tampilan

| Beranda | Dashboard |
|:---:|:---:|
| <img src="docs/beranda.png" alt="Halaman beranda"> | <img src="docs/dashboard.png" alt="Halaman dashboard"> |
| **Analisis** | **Tentang proyek** |
| <img src="docs/analisis.png" alt="Halaman analisis"> | <img src="docs/proyek.png" alt="Halaman tentang proyek"> |

## Cara menjalankan

Tidak perlu instalasi, server, atau internet.

1. Clone atau unduh repo ini.
2. Buka `index.html` di Chrome, Edge, atau Firefox.

## Struktur

<details>
<summary>Lihat struktur folder</summary>

```

> > > > > > > 30b131d (tambah readme)
> > > > > > > .
> > > > > > > ├── index.html
> > > > > > > ├── css/
> > > > > > > │ ├── style.css
> > > > > > > <<<<<<< HEAD
> > > > > > > │ └── fonts.css # Font ditanam agar berjalan offline
> > > > > > > └── js/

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

Proyek Mata Kuliah **Data Warehouse**

| Nama | NIM |
| :--- | :--- |
| **Rangga Surya Pratama** | `2555301165` |
| **Ryan Bayu Anugrah** | `2555301177` |

**Dosen Pengampu:** Mutia Sari Zulvi, S.S.T., M.M.S.I
**AIL:** Asmawati, S.Tr.Kom
=======
│   └── fonts.css        # font ditanam agar bisa offline
└── js/
    ├── data.js          # 10.000 baris hasil ETL
    ├── geo.js           # bentuk peta dan koordinat negara
    ├── core.js          # agregasi, tooltip, fungsi bersama
    ├── hero.js          # beranda dan animasi 3D
    ├── dash.js          # dashboard dan filter
    ├── pages.js         # analisis, tentang proyek, navigasi
    └── three.min.js     # Three.js
```

</details>

## Data

Sumber: [umaradnaan/Social_Media_Users](https://huggingface.co/datasets/umaradnaan/Social_Media_Users) di Hugging Face.

| Kolom                  | Keterangan                           |
| ---------------------- | ------------------------------------ |
| Platform               | Nama platform (14)                   |
| Owner                  | Pemilik platform (11)                |
| Primary Usage          | Penggunaan utama                     |
| Country                | Negara atau wilayah (243 nama)       |
| Daily Time Spent (min) | Durasi pemakaian harian, dalam menit |
| Verified Account       | Yes atau No                          |
| Date Joined            | Mei 2015 sampai Mei 2025             |

### Alur ETL (Tableau Prep)

```mermaid
flowchart LR
    A[CSV] --> B[Durasi jadi desimal] --> C[Tanggal jadi tipe Date] --> D[Output Excel] --> E[Tableau dan website]
```

## Skema bintang

```mermaid
erDiagram
    PLATFORM ||--o{ FAKTA : platform_id
    LOKASI ||--o{ FAKTA : id_lokasi
    STATUS_AKUN ||--o{ FAKTA : id_status
    WAKTU ||--o{ FAKTA : id_waktu
    PLATFORM {
        int platform_id
        string platform_nama
        string owner
        string primary_usage
    }
    LOKASI {
        int id_lokasi
        string country
    }
    STATUS_AKUN {
        int id_status
        string status_akun
    }
    WAKTU {
        int id_waktu
        date date_joined
        float daily_time_spent
        int tanggal
        int bulan
        int tahun
    }
    FAKTA {
        int platform_id
        int id_lokasi
        int id_status
        int id_waktu
    }
```

Measure: `jumlah_akun` dan `rata_rata_durasi_penggunaan`.

## Ringkasan temuan

- Rata-rata pemakaian 152,2 menit per hari.
- Meta memiliki akun terbanyak (2.857) karena mencakup empat platform.
- Akun terverifikasi 49,9%.
- Perbedaan rata-rata durasi antar platform, negara, status, dan tahun bergabung tidak signifikan secara statistik (ANOVA, p > 0,05).

> **Catatan:** durasi tersebar merata dari 5 sampai 300 menit, pola yang khas pada data sintetis. Hasil di sini tidak menggambarkan perilaku pengguna media sosial di dunia nyata.

## Teknologi

HTML, CSS, JavaScript, [Three.js](https://threejs.org/), Tableau, dan Tableau Prep. Peta memakai data [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth). Font: Ubuntu dan Instrument Sans.

## Tim

| Nama                 | NIM        |
| -------------------- | ---------- |
| Rangga Surya Pratama | 2555301165 |
| Ryan Bayu Anugrah    | 2555301177 |

Dosen pengampu: Mutia Sari Zulvi, S.S.T., M.M.S.I · AIL: Asmawati, S.Tr.Kom

> > > > > > > 30b131d (tambah readme)
