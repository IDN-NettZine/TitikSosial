# TitikSosial

Website visualisasi data untuk proyek mata kuliah **Data Warehouse**: analisis penggunaan platform media sosial dari 10.000 akun.

## Fitur

- **Beranda**: 10.000 titik 3D (satu titik satu akun) yang menyusun diri saat di-scroll, grafik ringkas, dan jam 24 jam untuk rata-rata pemakaian per platform
- **Dashboard**: visualisasi dari tiga dashboard Tableau (jumlah akun, rata-rata durasi, total dan proporsi) dengan hover, filter silang, dan peta yang bisa di-zoom
- **Analisis**: temuan dan insight tiap visualisasi
- **Tentang proyek**: skema bintang interaktif, alur ETL, sembilan langkah Kimball, dan tim

## Cara menjalankan

Tidak perlu instalasi, server, atau internet.

1. Clone atau unduh repo ini.
2. Buka `index.html` di Chrome, Edge, atau Firefox.

## Struktur

```
.
├── index.html
├── css/
│   ├── style.css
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

## Data

Sumber: [umaradnaan/Social_Media_Users](https://huggingface.co/datasets/umaradnaan/Social_Media_Users) di Hugging Face.

| Kolom | Keterangan |
|---|---|
| Platform | Nama platform (14) |
| Owner | Pemilik platform (11) |
| Primary Usage | Penggunaan utama |
| Country | Negara atau wilayah (243 nama) |
| Daily Time Spent (min) | Durasi pemakaian harian, dalam menit |
| Verified Account | Yes atau No |
| Date Joined | Mei 2015 sampai Mei 2025 |

**ETL (Tableau Prep):** CSV → ubah durasi menjadi desimal → ubah tanggal menjadi tipe Date → output Excel.

## Skema bintang

Tabel fakta penggunaan media sosial dengan empat dimensi: **Platform**, **Lokasi**, **Status Akun**, dan **Waktu**.

Measure: `jumlah_akun` dan `rata_rata_durasi_penggunaan`.

## Ringkasan temuan

- Rata-rata pemakaian 152,2 menit per hari.
- Meta memiliki akun terbanyak (2.857) karena mencakup empat platform.
- Akun terverifikasi 49,9%.
- Perbedaan rata-rata durasi antar platform, negara, status, dan tahun bergabung tidak signifikan secara statistik (ANOVA, p > 0,05).

> **Catatan:** durasi tersebar merata dari 5 sampai 300 menit, pola yang khas pada data sintetis. Hasil di sini tidak menggambarkan perilaku pengguna media sosial di dunia nyata.

## Teknologi

HTML, CSS, JavaScript, [Three.js](https://threejs.org/), Tableau, dan Tableau Prep. Peta memakai data [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth). Font: Ubuntu dan Instrument Sans.

## Tim (Kelompok 11, 2 TI D)

| Nama | NIM |
|---|---|
| Rangga Surya Pratama | 2555301165 |
| Ryan Bayu Anugrah | 2555301177 |

Dosen pengampu: Mutia Sari Zulvi, S.S.T., M.M.S.I · AIL: Asmawati, S.Tr.Kom
