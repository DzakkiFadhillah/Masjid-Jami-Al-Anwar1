# Masjid Jami Al Anwar

<p align="center">
  <img src="public/img/logo.png" width="100" alt="Logo Masjid Jami Al Anwar">
</p>

<h3 align="center">Masjid Jami Al Anwar</h3>

<p align="center">
  Website resmi masjid untuk menyajikan informasi, kegiatan, jadwal ibadah, dan pengelolaan konten secara digital.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img src="https://img.shields.io/badge/Express.js-Framework-000000?style=flat-square&logo=express&logoColor=white">
  <img src="https://img.shields.io/badge/EJS-Template-B4CA65?style=flat-square">
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white">
</p>

---

## Overview

Masjid Jami Al Anwar merupakan aplikasi website berbasis server-rendered yang dikembangkan untuk mendukung penyampaian informasi masjid dan pengelolaan konten secara terpusat.

Website ini menyediakan informasi profil masjid, berita, galeri kegiatan, jadwal sholat, informasi pengurus DKM, serta layanan kontak dan minat donasi.

Selain halaman publik, tersedia dashboard administrator untuk mengelola informasi dan konten website melalui satu sistem.

## Technology Stack

| Technology | Description |
|:--|:--|
| Node.js | Runtime environment |
| Express.js | Backend web framework |
| EJS | Server-side templating |
| SQLite | Relational database |
| better-sqlite3 | Database driver |
| HTML5 | Page structure |
| CSS3 | Interface styling |
| JavaScript | Client-side functionality |
| Adhan | Local prayer time calculation |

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

### Administration

- Authentication untuk administrator.
- Dashboard pengelolaan konten.
- CRUD berita dan galeri.
- Pengelolaan data pengurus DKM.
- Upload dan optimasi gambar ke format WebP.
- Pengelolaan data melalui SQLite.

### Additional Capabilities

- Integrasi API Aladhan dengan perhitungan lokal sebagai fallback.
- Konfigurasi lokasi, koordinat, metode perhitungan, dan zona waktu.
- Parser CSV untuk impor data kegiatan.
- Tanggal Hijriyah menggunakan `Intl.DateTimeFormat`.

## Project Structure

```text
masjid-jami-al-anwar/
│
├── migrations/          # Database migrations
├── public/
│   ├── css/             # Stylesheets
│   ├── js/              # Client-side scripts
│   ├── img/             # Static images
│   └── uploads/         # Uploaded media
│
├── src/
│   ├── db/
│   │   └── schema.sql   # Database schema
│   └── services/
│       └── import-csv.js
│
├── views/               # EJS templates
├── .env.example         # Environment configuration
├── package.json
└── README.md
```

*Struktur di atas merupakan gambaran direktori utama, bukan daftar seluruh file proyek.*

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

### 2. Configure Environment

```powershell
Copy-Item .env.example .env
```

Sesuaikan konfigurasi `.env` dengan kebutuhan proyek, terutama lokasi masjid, koordinat, zona waktu, dan konfigurasi database.

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Setup

```bash
npm run db:migrate
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Buka alamat berikut melalui browser:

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

Setelah akun berhasil dibuat, akses halaman login melalui:

```text
/admin/login
```

## Available Commands

| Command | Description |
|:--|:--|
| `npm run dev` | Menjalankan development server |
| `npm start` | Menjalankan production server |
| `npm test` | Menjalankan unit tests |
| `npm run db:migrate` | Menjalankan database migrations |
| `npm run db:seed` | Memasukkan data contoh |
| `npm run admin:create` | Membuat akun administrator |

## Database & Data Management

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

**Catatan data:** Seed awal memasukkan Drs. KH. Mursyid Anwar dan Bpk. Rachman. Anggota lainnya merupakan data contoh yang perlu diperiksa dan disesuaikan sebelum website dipublikasikan.

Foto seed menggunakan pola nama:

```text
public/img/pengurus/<slug-nama>.jpg
```

Jika foto belum tersedia, website akan menampilkan avatar pengganti.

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

## CSV Import

Parser kegiatan tersedia pada:

```text
src/services/import-csv.js
```

Format header CSV yang digunakan:

```csv
title,description,starts_at,location
```

Ketentuan impor:

- Format waktu menggunakan ISO 8601.
- Ukuran file maksimal 1 MB.
- Maksimal 1.000 baris data.

## Production Configuration

Sebelum deployment, pastikan konfigurasi berikut sudah disesuaikan:

- `NODE_ENV=production`
- `SESSION_SECRET` menggunakan nilai acak minimal 32 karakter.
- `DB_PATH` mengarah ke lokasi database yang persisten.
- Detail identitas dan informasi website.
- Koordinat masjid.
- Zona waktu.
- Metode perhitungan jadwal sholat.
- Harga emas.

Gunakan HTTPS melalui reverse proxy.

Database SQLite dan direktori `public/uploads` harus berada pada persistent volume dengan izin baca dan tulis yang sesuai untuk user aplikasi.

**Donation Notice:** Fitur donasi hanya digunakan untuk menyimpan informasi dan minat donatur. Website ini tidak menyediakan sistem pembayaran online.

---

<p align="center">
  <strong>Masjid Jami Al Anwar</strong>
  <br>
  Digital Information & Mosque Management
  <br><br>
  <sub>Built with Node.js, Express.js, EJS, and SQLite.</sub>
</p>
