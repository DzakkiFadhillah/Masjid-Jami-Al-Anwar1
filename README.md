
<div align="center">

<table width="100%">
<tr>
<td align="center" bgcolor="#176B50">

<br>

<img src="public/img/Logo/LogoMasjid.png" width="105" alt="Logo Masjid Jami Al Anwar">

<br>

<h1>MASJID JAMI AL ANWAR</h1>

<strong>Digital Information & Mosque Management</strong>

<p>
Website informasi dan pengelolaan masjid berbasis web
untuk mendukung penyampaian informasi, kegiatan,
serta layanan digital masjid.
</p>

<br>

</td>
</tr>
</table>

<br>

### TECHNOLOGY STACK

<img src="https://img.shields.io/badge/Node.js-Runtime-339933?style=flat-square&logo=nodedotjs&logoColor=white">
<img src="https://img.shields.io/badge/Express.js-Backend_Framework-222222?style=flat-square&logo=express&logoColor=white">
<img src="https://img.shields.io/badge/EJS-Templating-B4CA65?style=flat-square">
<img src="https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white">

<br>

<img src="https://img.shields.io/badge/HTML5-Markup-E34F26?style=flat-square&logo=html5&logoColor=white">
<img src="https://img.shields.io/badge/CSS3-Styling-1572B6?style=flat-square&logo=css3&logoColor=white">
<img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black">
<img src="https://img.shields.io/badge/better--sqlite3-Database_Driver-176B50?style=flat-square">

<br>

<img src="https://img.shields.io/badge/Adhan-Prayer_Time-176B50?style=flat-square">

<br><br>

</div>

---

## Overview

Masjid Jami Al Anwar merupakan aplikasi website berbasis server-rendered yang dikembangkan untuk mendukung digitalisasi informasi dan pengelolaan konten masjid.

Website ini menyediakan informasi profil masjid, berita, galeri kegiatan, jadwal sholat, informasi pengurus DKM, serta layanan kontak dan minat donasi.

Selain halaman publik, aplikasi dilengkapi dashboard administrator untuk mengelola informasi dan konten website secara terpusat.

---

## Technology Stack

| Technology | Role |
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

---

## Features

### Public Website

- **Home & Profile** — Informasi dan identitas masjid.
- **News** — Publikasi berita dan informasi kegiatan.
- **Gallery** — Dokumentasi kegiatan masjid.
- **Prayer Schedule** — Jadwal sholat yang diperbarui setiap hari.
- **Hijri Calendar** — Informasi tanggal berdasarkan kalender Islam.
- **Profile DKM** — Informasi struktur dan kepengurusan masjid.
- **Contact** — Formulir pesan dan komunikasi.
- **Donation** — Informasi infaq dan minat donasi.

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
