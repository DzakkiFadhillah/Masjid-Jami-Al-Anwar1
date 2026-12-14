# Masjid Jami Al Anwar

Website masjid server-rendered dengan Node.js, Express, EJS, dan SQLite. Antarmuka menggunakan HTML, CSS, dan JavaScript vanilla.

## Persyaratan

- Node.js LTS (Node.js 26 atau lebih baru direkomendasikan)
- npm
- Toolchain C/C++ yang sesuai dengan platform untuk membangun `better-sqlite3` jika prebuilt binary tidak tersedia

## Menjalankan secara lokal

```powershell
Copy-Item .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`. Data contoh hanya berupa konten fiktif. Lokasi dan koordinat awal pada `.env.example` adalah contoh Jakarta; ubah sesuai lokasi masjid.

## Membuat akun admin

Jalankan `npm run admin:create`, lalu masukkan username dan kata sandi minimal 12 karakter. Akun tidak dibuat otomatis oleh seed. Masuk melalui `/admin/login`.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan server dengan `node --watch` |
| `npm start` | Menjalankan server |
| `npm test` | Menjalankan unit test bawaan Node.js |
| `npm run db:migrate` | Menerapkan migrasi SQL yang belum dijalankan |
| `npm run db:seed` | Memasukkan contoh berita dan galeri tanpa menghapus data |
| `npm run admin:create` | Membuat akun admin dengan hash bcrypt |

## Fitur

- Halaman Profile, berita, galeri, kontak, jadwal sholat, serta infaq/donasi.
- Jadwal sholat diperbarui otomatis setiap hari dari API Aladhan. Jika API tidak tersedia, situs menghitung jadwal secara lokal melalui `adhan`; metode, koordinat, dan zona waktu diatur di `.env`.
- Tanggal Hijriyah menggunakan `Intl.DateTimeFormat` dengan kalender Islam.
- Dashboard admin, login/logout, CRUD berita dan galeri, serta unggah gambar yang di-resize/dioptimasi ke WebP.
- Profile DKM di `/profil-dkm` dengan data pengurus dari SQLite, fallback foto Ketua, detail modal, serta CRUD di `/admin/pengurus`. Foto pengurus diunggah sebagai JPG/PNG/WebP lalu dipangkas menjadi WebP 600 × 750.
- Form kontak dan minat donasi tersimpan di SQLite. Donasi **bukan** pembayaran online.
- Parser CSV kegiatan tersedia di `src/services/import-csv.js`; format header: `title,description,starts_at,location`, dengan waktu ISO 8601. Batas file 1 MB dan 1.000 baris.

## Konfigurasi produksi

Salin `.env.example` ke environment deployment dan atur `NODE_ENV=production`, `SESSION_SECRET` acak minimal 32 karakter, `DB_PATH`, detail situs, zona waktu, koordinat masjid, metode perhitungan, serta harga emas. Gunakan HTTPS di balik reverse proxy. Database SQLite dan direktori `public/uploads` harus berada pada volume persisten dan memiliki izin tulis untuk user aplikasi.

Skema utama tersedia di `src/db/schema.sql`; migrasi terurut tersedia di `migrations/`. Server menggunakan session store SQLite, cookie `HttpOnly`, `SameSite=Lax`, CSRF berbasis session, Helmet, rate limit formulir/login, validasi input, query prepared statement, dan output EJS yang di-escape.

### Data Profile DKM

Seed memasukkan Drs. KH. Mursyid Anwar dan Bpk. Rachman sebagai data awal. Anggota lainnya merupakan **data contoh** dan wajib diperiksa atau diganti sebelum situs dipublikasikan. Nama, jabatan, tingkat, masa bakti, urutan, nomor WhatsApp, foto, serta status tampil dapat diperbarui melalui `/admin/pengurus`. Foto seed dicari di `public/img/pengurus/<slug-nama>.jpg`; jika belum tersedia, situs menampilkan avatar pengganti. Foto yang diunggah lewat panel admin menjadi WebP 600 × 750.
