<div align="center">

<table width="100%" bgcolor="#f0f7f2" style="border: 1px solid #d6e8da; border-radius: 12px;">
<tr>
<td align="center" style="padding: 35px 15px;">

<img src="public/img/Logo/LogoMasjid.png" width="105" alt="Logo Masjid Jami Al Anwar">

<br><br>

<h1>MASJID JAMI AL ANWAR</h1>

<p>
<strong>Digital Information & Mosque Management</strong>
</p>

<p>
Website informasi dan pengelolaan masjid berbasis web untuk mendukung penyampaian informasi, kegiatan, serta layanan digital masjid.
</p>

<br>

<img src="https://img.shields.io/badge/Node.js-Runtime-339933?style=flat-square&logo=nodedotjs&logoColor=white">
<img src="https://img.shields.io/badge/Express.js-Framework-000000?style=flat-square&logo=express&logoColor=white">
<img src="https://img.shields.io/badge/EJS-Templating-B4CA65?style=flat-square">
<img src="https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white">
<img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black">

</td>
</tr>
</table>

</div>

---

## Overview

Masjid Jami Al Anwar merupakan aplikasi website berbasis server-rendered yang dikembangkan untuk mendukung digitalisasi informasi dan pengelolaan konten masjid.

Website ini menyediakan informasi profil masjid dan pengurus DKM, berita, galeri kegiatan, jadwal sholat harian, jadwal khatib dan imam sholat Jumat, serta layanan kontak dan minat donasi.

Selain halaman publik, aplikasi dilengkapi dashboard administrator untuk mengelola informasi dan konten website secara terpusat.

## Technology Stack

| Technology | Description |
|:---|:---|
| Node.js | JavaScript Runtime |
| Express.js | Backend Framework |
| EJS | Server-side Templating |
| SQLite | Relational Database |
| better-sqlite3 | Database Driver |
| HTML5 | Page Structure |
| CSS3 | Interface Styling |
| JavaScript | Client-side Functionality |
| Adhan | Prayer Time Calculation |

## Features

### Public Website

| Feature | Description |
|:---|:---|
| Home | Banner, hitung mundur sholat berikutnya, dan kotak jadwal Jumat yang muncul otomatis setiap hari Jumat |
| Profile | Profil masjid, visi dan kegiatan, serta struktur pengurus DKM dalam satu halaman |
| Prayer Schedule | Jadwal sholat yang diperbarui setiap hari |
| Friday Prayer Schedule | Daftar khatib, imam, mu'adzin, dan bilal sholat Jumat satu tahun penuh |
| Hijri Calendar | Informasi tanggal berdasarkan kalender Islam |
| News | Publikasi berita dan informasi kegiatan |
| Gallery | Dokumentasi kegiatan masjid |
| Contact | Formulir pesan dan komunikasi |
| Donation | Informasi infaq dan minat donasi |
| Dark Mode | Pilihan tampilan terang dan gelap |

### Admin Dashboard

- Administrator authentication.
- Dashboard pengelolaan konten.
- CRUD berita dan galeri.
- Pengelolaan data pengurus DKM.
- Upload dan optimasi gambar ke format WebP.
- Pengelolaan data menggunakan SQLite.

### Additional Capabilities

- Integrasi API Aladhan dengan perhitungan lokal sebagai fallback.
- Konfigurasi koordinat, zona waktu, dan metode perhitungan jadwal sholat.
- Kalender Hijriyah menggunakan `Intl.DateTimeFormat`.
- Import data kegiatan melalui CSV.

## Project Structure

```text
masjid-jami-al-anwar/
│
├── migrations/
│
├── public/
│   ├── css/
│   │   ├── main.css
│   │   ├── animations.css
│   │   ├── dkm.css
│   │   └── jumat.css
│   ├── img/
│   │   ├── Logo/
│   │   │   └── LogoMasjid.png
│   │   ├── masjid/
│   │   └── pengurus/
│   ├── js/
│   └── uploads/
│
├── src/
│   ├── config/
│   │   ├── env.js
│   │   ├── site.js
│   │   └── jumat.json
│   ├── controllers/
│   ├── db/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   │   ├── import-csv.js
│   │   ├── prayer.js
│   │   └── jumat.js
│   └── views/
│       ├── pages/
│       └── partials/
│
├── .env.example
├── package.json
└── README.md
```

<sub>Struktur di atas merupakan gambaran direktori utama proyek.