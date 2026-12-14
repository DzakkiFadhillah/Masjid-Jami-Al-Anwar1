import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';
import { site } from '../src/config/site.js';

const root = fileURLToPath(new URL('../', import.meta.url));

const publicLocals = {
  title: 'Profile DKM',
  site,
  currentPath: '/profil-dkm',
  csrfToken: 'test-token',
  adminUser: null,
  whatsappUrl: 'https://wa.me/6281234567890?text=Assalamualaikum',
  members: [{
    id: 1,
    nama: 'Drs. KH. Mursyid Anwar',
    jabatan: 'Ketua DKM',
    tingkat: 1,
    foto: '',
    whatsapp: '',
    urutan: 0,
    masa_bakti: '',
    tampil: 1,
    photoUrl: '',
    whatsappUrl: '',
    initials: 'DKM',
    tugas: 'Mendukung pelayanan jamaah.',
  }],
  chairman: {
    id: 1,
    nama: 'Drs. KH. Mursyid Anwar',
    jabatan: 'Ketua DKM',
    tingkat: 1,
    foto: '',
    whatsapp: '',
    urutan: 0,
    masa_bakti: '',
    tampil: 1,
    photoUrl: '',
    whatsappUrl: '',
    initials: 'DKM',
    tugas: 'Mendukung pelayanan jamaah.',
  },
};

test('public DKM page renders the chairman portrait without placeholder copy', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'pages', 'dkm-profile.ejs'), publicLocals);
  assert.match(html, /Drs\. KH\. Mursyid Anwar/);
  assert.doesNotMatch(html, /\[ISI sambutan ketua/);
  assert.match(html, /src="\/img\/pengurus\/abi-mursyid\.png"/);
  assert.match(html, /data-member-photo="\/img\/pengurus\/abi-mursyid\.png"/);
  assert.doesNotMatch(html, /<img[^>]+src=""/);
});

test('home DKM cards show the chairman portrait and render the four-card layout', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'partials', 'dkm-profile.ejs'), {
    ...publicLocals,
    compactProfile: true,
    members: [
      publicLocals.chairman,
      { ...publicLocals.chairman, id: 2, nama: 'Bpk. Sekretaris', tingkat: 2, photoUrl: '' },
      { ...publicLocals.chairman, id: 3, nama: 'Bpk. Wakil', tingkat: 2, photoUrl: '' },
      { ...publicLocals.chairman, id: 4, nama: 'Bpk. Bendahara', tingkat: 2, photoUrl: '' },
    ],
  });
  assert.match(html, /src="\/img\/pengurus\/abi-mursyid\.png"/);
  assert.match(html, /data-member-photo="\/img\/pengurus\/abi-mursyid\.png"/);
  assert.equal((html.match(/class="dkm-card dkm-card--compact"/g) || []).length, 4);
});

test('admin pengurus page renders CRUD controls and does not require public data', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'admin', 'pengurus.ejs'), {
    title: 'Kelola Profile DKM',
    site,
    currentPath: '/admin/pengurus',
    csrfToken: 'test-token',
    whatsappUrl: 'https://wa.me/6281234567890',
    adminUser: { id: 1, username: 'admin' },
    people: [],
    errors: [],
    values: {},
    success: '',
  });
  assert.match(html, /Tambah pengurus/);
  assert.match(html, /enctype="multipart\/form-data"/);
  assert.match(html, /3 — Divisi \/ Imam/);
  assert.doesNotMatch(html, /Seksi/);
  assert.match(html, /Belum ada data pengurus/);
});

test('admin pengurus page uses the chairman portrait when the stored photo is missing', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'admin', 'pengurus.ejs'), {
    title: 'Kelola Profile DKM',
    site,
    currentPath: '/admin/pengurus',
    csrfToken: 'test-token',
    whatsappUrl: 'https://wa.me/6281234567890',
    adminUser: { id: 1, username: 'admin' },
    people: [{
      id: 1,
      nama: 'Drs. KH. Mursyid Anwar',
      jabatan: 'Ketua DKM',
      tingkat: 1,
      foto: '',
      photoUrl: '',
      whatsapp: '',
      urutan: 0,
      masa_bakti: '',
      tampil: 1,
    }],
    errors: [],
    values: {},
    success: '',
  });
  assert.match(html, /src="\/img\/pengurus\/abi-mursyid\.png"/);
  assert.match(html, /Foto Drs\. KH\. Mursyid Anwar saat ini/);
});
