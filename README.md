# Masjid Jami Al Anwar

\<p align="center">   \<img src="public/img/Logo/LogoMasjid.png" width="115" alt="Logo Masjid Jami Al Anwar"> \</p>

\<h3 align="center">MASJID JAMI AL ANWAR\</h3>

\<p align="center">
&#x20; Website informasi dan pengelolaan masjid berbasis web untuk mendukung penyampaian informasi, kegiatan, serta layanan digital masjid.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Node.js-Runtime-339933?style=flat-square&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Runtime-339933?style=flat-square\&logo=nodedotjs\&logoColor=white)">
&#x20; \<img src="[https://img.shields.io/badge/Express.js-Framework-000000?style=flat-square&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-Framework-000000?style=flat-square\&logo=express\&logoColor=white)">
&#x20; \<img src="[https://img.shields.io/badge/EJS-Templating-B4CA65?style=flat-square](https://img.shields.io/badge/EJS-Templating-B4CA65?style=flat-square)">
&#x20; \<img src="[https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white](https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square\&logo=sqlite\&logoColor=white)">
&#x20; \<img src="[https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square\&logo=javascript\&logoColor=black)">
\</p>

---

## Overview

Masjid Jami Al Anwar merupakan aplikasi website berbasis server-rendered yang dikembangkan untuk mendukung digitalisasi informasi dan pengelolaan konten masjid.

Website ini menyediakan informasi profil masjid, berita, galeri kegiatan, jadwal sholat, informasi pengurus DKM, serta layanan kontak dan minat donasi.

Selain halaman publik, aplikasi dilengkapi dashboard administrator untuk mengelola informasi dan konten website secara terpusat.

## Technology Stack

| Technology     | Description               |
| :------------- | :------------------------ |
| Node.js        | JavaScript Runtime        |
| Express.js     | Backend Framework         |
| EJS            | Server-side Templating    |
| SQLite         | Relational Database       |
| better-sqlite3 | Database Driver           |
| HTML5          | Page Structure            |
| CSS3           | Interface Styling         |
| JavaScript     | Client-side Functionality |
| Adhan          | Prayer Time Calculation   |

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

## Project Structure

```text
masjid-jami-al-anwar/
│
├── migrations/
│
├── public/
│   ├── css/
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
│   ├── controllers/
│   ├── db/
│   └── services/
│       └── import-csv.js
│
├── views/
├── .env.example
├── package.json
└── README.md
```

*Struktur di atas merupakan gambaran direktori utama proyek.*

## Requirements

Pastikan perangkat sudah memiliki:

- Node.js LTS (Node.js 26 atau lebih baru direkomendasikan).
- npm.
- Toolchain C/C++ sesuai platform untuk membangun `better-sqlite3` apabila prebuilt binary tidak tersedia.

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd masjid-jami-al-anwar
```

### 2. Environment Configuration

```powershell
Copy-Item .env.example .env
```

Sesuaikan konfigurasi `.env` dengan kebutuhan proyek, terutama lokasi masjid, koordinat, zona waktu, dan database.

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Setup

```bash
npm run db:migrate
npm run db:seed
```

### 5. Run Development Server

```bash
npm run dev
```

Buka website melalui browser:

```text
http://localhost:3000
```

Data yang dimasukkan melalui seed merupakan data contoh dan bukan seluruhnya data resmi masjid.

## Administrator Account

Akun administrator tidak dibuat secara otomatis ketika proses seed dijalankan.

Untuk membuat akun administrator, jalankan:

```bash
npm run admin:create
```

Masukkan username dan kata sandi dengan panjang minimal 12 karakter.

Halaman login administrator:

```text
/admin/login
```

## Available Commands

| Command                | Description                     |
| :--------------------- | :------------------------------ |
| `npm run dev`          | Menjalankan development server  |
| `npm start`            | Menjalankan production server   |
| `npm test`             | Menjalankan unit tests          |
| `npm run db:migrate`   | Menjalankan database migrations |
| `npm run db:seed`      | Memasukkan data contoh          |
| `npm run admin:create` | Membuat akun administrator      |

## Database Management

Database utama menggunakan SQLite dengan pengelolaan skema melalui direktori `migrations/`.

Skema awal tersedia pada:

```text
src/db/schema.sql
```

Data berita dan galeri dapat dimasukkan menggunakan seed tanpa menghapus data yang sudah tersimpan.

### Profile DKM

Halaman profil pengurus tersedia melalui:

```text
/profil-dkm
```

Pengelolaan data dilakukan melalui:

```text
/admin/pengurus
```

Informasi yang dapat diperbarui meliputi:

- Nama dan jabatan pengurus.
- Tingkat kepengurusan.
- Masa bakti.
- Urutan tampilan.
- Nomor WhatsApp.
- Foto profil.
- Status publikasi.

Foto pengurus yang diunggah melalui dashboard akan diproses menjadi WebP dengan ukuran 600 × 750 piksel.

**Catatan:** Seed awal memasukkan Drs. KH. Mursyid Anwar dan Bpk. Rachman. Anggota lainnya merupakan data contoh yang perlu diperiksa dan disesuaikan sebelum website dipublikasikan.

Foto seed menggunakan pola nama:

```text
public/img/pengurus/<slug-nama>.jpg
```

Jika foto belum tersedia, website akan menampilkan avatar pengganti.

## CSV Import

Parser kegiatan tersedia pada:

```text
src/services/import-csv.js
```

Format header CSV:

```csv
title,description,starts_at,location
```

Ketentuan impor:

- Format waktu menggunakan ISO 8601.
- Ukuran file maksimal 1 MB.
- Maksimal 1.000 baris data.

## Security

Beberapa mekanisme keamanan yang diterapkan:

- Session management menggunakan SQLite.
- Cookie `HttpOnly` dan `SameSite=Lax`.
- CSRF protection berbasis session.
- Helmet untuk HTTP security headers.
- Rate limiting pada formulir dan autentikasi.
- Validasi input pengguna.
- Prepared statements untuk query database.
- Output EJS menggunakan escaping.
- Password administrator disimpan menggunakan hash bcrypt.

## Production Configuration

Sebelum melakukan deployment, pastikan konfigurasi berikut sudah disesuaikan:

- `NODE_ENV=production`
- `SESSION_SECRET` menggunakan nilai acak minimal 32 karakter.
- `DB_PATH` mengarah ke lokasi database persisten.
- Detail identitas dan informasi website.
- Koordinat masjid.
- Zona waktu.
- Metode perhitungan jadwal sholat.
- Harga emas.

Gunakan HTTPS melalui reverse proxy.

Database SQLite dan direktori `public/uploads` harus berada pada persistent volume dengan izin baca dan tulis yang sesuai untuk user aplikasi.

**Donation Notice:** Fitur donasi hanya digunakan untuk menyimpan informasi dan minat donatur. Website ini tidak menyediakan sistem pembayaran online.

---

\<p align="center">
&#x20; \<img src="public/img/Logo/LogoMasjid.png" width="65" alt="Masjid Jami Al Anwar">
&#x20; \<br>\<br>
&#x20; \<strong>MASJID JAMI AL ANWAR\</strong>
&#x20; \<br>
&#x20; Digital Information & Mosque Management
&#x20; \<br>\<br>
&#x20; \<sub>Built with Node.js · Express.js · EJS · SQLite\</sub>
\</p>
