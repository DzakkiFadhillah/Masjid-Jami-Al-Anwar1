import { db } from './database.js';
import { createSlug } from '../services/slug.js';

const posts = [
  {
    title: 'Selamat Datang di Masjid Jami Al Anwar',
    slug: 'selamat-datang-di-masjid-jami-al-anwar',
    excerpt: 'Rumah ibadah, pusat ilmu, dan ruang kebersamaan bagi seluruh warga.',
    body: 'Masjid Jami Al Anwar mengundang seluruh warga untuk memakmurkan masjid melalui sholat berjamaah, kajian, dan kegiatan sosial. Mari tumbuh bersama dalam kebaikan.',
  },
  {
    title: 'Kajian Pekanan: Memakmurkan Masjid',
    slug: 'kajian-pekanan-memakmurkan-masjid',
    excerpt: 'Bergabung dalam kajian rutin dan silaturahmi jamaah.',
    body: 'Kajian pekanan terbuka untuk umum. Silakan datang lebih awal untuk bersilaturahmi dan mendapatkan tempat yang nyaman.',
  },
  {
    title: 'Program Berbagi untuk Sesama',
    slug: 'program-berbagi-untuk-sesama',
    excerpt: 'Menyalurkan infaq dan kepedulian kepada warga yang membutuhkan.',
    body: 'Program sosial masjid mengajak jamaah berbagi dengan tetangga dan keluarga yang membutuhkan. Informasi lebih lanjut dapat diperoleh melalui pengurus masjid.',
  },
];

const insertPost = db.prepare(`INSERT OR IGNORE INTO posts
  (title, slug, excerpt, body, published) VALUES (@title, @slug, @excerpt, @body, 1)`);
const pengurus = [
  { nama: 'Drs. KH. Mursyid Anwar', jabatan: 'Ketua DKM', tingkat: 1 },
  { nama: 'Bpk. Rachman', jabatan: 'Sekretaris', tingkat: 2 },
  { nama: 'Bpk. Ahmad Fauzi', jabatan: 'Wakil Ketua', tingkat: 2 },
  { nama: 'Bpk. Hasan Basri', jabatan: 'Bendahara', tingkat: 2 },
  { nama: 'Bpk. Yusuf Maulana', jabatan: 'Divisi Dakwah dan Pendidikan', tingkat: 3 },
  { nama: 'Bpk. Ibrahim Hakim', jabatan: 'Divisi Sosial dan Kemasyarakatan', tingkat: 3 },
  { nama: 'Bpk. Zainal Abidin', jabatan: 'Divisi Pembangunan dan Sarana', tingkat: 3 },
  { nama: 'Bpk. Abdullah Rasyid', jabatan: 'Divisi Humas dan Informasi', tingkat: 3 },
  { nama: 'Bpk. Khalid Rahman', jabatan: 'Divisi Zakat, Infaq, dan Shodaqoh', tingkat: 3 },
  { nama: 'Ustadz Muhammad Ridwan', jabatan: 'Imam Rawatib', tingkat: 3 },
];
const galleryItems = [
  { title: 'Masjid Jami Al Anwar', image: '/img/masjid-placeholder.svg' },
  { title: 'Ruang kebersamaan jamaah', image: '/img/masjid-placeholder.svg' },
  { title: 'Kegiatan di lingkungan masjid', image: '/img/masjid-placeholder.svg' },
];
db.transaction(() => {
  posts.forEach((post) => insertPost.run(post));
  const insertPengurus = db.prepare(`INSERT INTO pengurus
    (nama, jabatan, tingkat, foto, urutan, masa_bakti, tampil)
    SELECT @nama, @jabatan, @tingkat, @foto, @urutan, '', 1
    WHERE NOT EXISTS (SELECT 1 FROM pengurus WHERE nama = @nama AND jabatan = @jabatan)`);
  pengurus.forEach((person, urutan) => insertPengurus.run({
    ...person,
    foto: person.tingkat === 1
      ? '/img/pengurus/abi-mursyid.png'
      : `/img/pengurus/${createSlug(person.nama)}.jpg`,
    urutan,
  }));
  if (db.prepare('SELECT COUNT(*) AS count FROM gallery').get().count === 0) {
    const insertGallery = db.prepare('INSERT INTO gallery (title, image) VALUES (?, ?)');
    galleryItems.forEach((item) => insertGallery.run(item.title, item.image));
  }
})();
console.log(`Seeded ${posts.length} example posts (existing rows were preserved).`);
db.close();
