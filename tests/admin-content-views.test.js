import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ejs from 'ejs';
import { site } from '../src/config/site.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const sharedLocals = {
  title: 'Kelola konten',
  site,
  currentPath: '/admin/berita',
  csrfToken: 'test-token',
  adminUser: { id: 1, username: 'admin' },
  whatsappUrl: 'https://wa.me/6281234567890',
};

test('admin news page renders an edit form with current content and publication state', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'admin', 'posts.ejs'), {
    ...sharedLocals,
    posts: [{
      id: 7,
      title: 'Berita masjid',
      slug: 'berita-masjid',
      excerpt: 'Ringkasan berita masjid yang cukup panjang.',
      body: 'Isi berita masjid untuk menguji formulir edit konten.',
      image: '/uploads/news.webp',
      published: 0,
    }],
    errors: [],
    values: {},
    editingId: null,
    success: false,
  });
  assert.match(html, /action="\/admin\/berita\/7"/);
  assert.match(html, /value="Berita masjid"/);
  assert.match(html, /Isi berita masjid untuk menguji formulir edit konten\./);
  assert.match(html, /name="published" > Terbitkan berita/);
});

test('admin gallery page supports adding, editing, and deleting photos', async () => {
  const html = await ejs.renderFile(join(root, 'src', 'views', 'admin', 'gallery.ejs'), {
    ...sharedLocals,
    items: [{ id: 4, title: 'Kegiatan masjid', image: '/uploads/gallery.webp' }],
    errors: [],
    values: {},
    editingId: null,
    success: false,
  });
  assert.match(html, /action="\/admin\/galeri"/);
  assert.match(html, /action="\/admin\/galeri\/4"/);
  assert.match(html, /action="\/admin\/galeri\/4\/hapus"/);
  assert.match(html, /Kegiatan masjid/);
});
