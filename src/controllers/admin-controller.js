import bcrypt from 'bcrypt';
import { validationResult } from 'express-validator';
import { db } from '../db/database.js';
import { contentModel } from '../models/content.js';
import { createSlug } from '../services/slug.js';
import { removeOptimizedImage, saveOptimizedImage } from '../middleware/upload.js';

function renderPosts(res, options = {}) {
  res.render('admin/posts', {
    title: 'Kelola Berita',
    posts: contentModel.listAllPosts(),
    errors: [],
    values: {},
    editingId: null,
    success: false,
    ...options,
  });
}

function renderGallery(res, options = {}) {
  res.render('admin/gallery', {
    title: 'Kelola Galeri',
    items: contentModel.listGallery(),
    errors: [],
    values: {},
    editingId: null,
    success: false,
    ...options,
  });
}

export function loginPage(req, res) {
  res.render('admin/login', { title: 'Masuk Admin', errors: [], username: '', success: req.query.created === '1' });
}

export async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('admin/login', {
      title: 'Masuk Admin', errors: errors.array(), username: req.body.username, success: false,
    });
  }
  const user = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?').get(req.body.username);
  const validPassword = user ? await bcrypt.compare(req.body.password, user.password_hash) : false;
  if (!validPassword) {
    return res.status(401).render('admin/login', {
      title: 'Masuk Admin',
      errors: [{ msg: 'Nama pengguna atau kata sandi tidak sesuai.' }],
      username: req.body.username,
      success: req.query.created === '1',
    });
  }
  await new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
  req.session.user = { id: user.id, username: user.username };
  return res.redirect('/admin');
}

export function dashboard(_req, res) {
  const counts = {
    posts: db.prepare('SELECT COUNT(*) AS count FROM posts').get().count,
    messages: db.prepare('SELECT COUNT(*) AS count FROM messages').get().count,
    donations: db.prepare('SELECT COUNT(*) AS count FROM donations').get().count,
  };
  res.render('admin/dashboard', { title: 'Dashboard', counts });
}

export function postsPage(req, res) {
  const success = req.query.created === '1'
    ? 'Berita berhasil disimpan.'
    : req.query.saved === '1' ? 'Perubahan berita berhasil disimpan.' : '';
  renderPosts(res, { success });
}

export async function createPost(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderPosts(res.status(422), {
      errors: errors.array(),
      values: { ...req.body, published: req.body.published === 'on' ? 'on' : 'off' },
    });
  }
  const image = await saveOptimizedImage(req.file);
  const title = req.body.title.trim();
  const baseSlug = createSlug(title);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;
  try {
    contentModel.createPost({
      title,
      slug,
      excerpt: req.body.excerpt.trim(),
      body: req.body.body.trim(),
      image,
      published: req.body.published === 'on' ? 1 : 0,
    });
  } catch (error) {
    await removeOptimizedImage(image);
    return next(error);
  }
  return res.redirect('/admin/berita?created=1');
}

export async function updatePost(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).render('pages/error', {
    title: 'ID berita tidak valid',
    message: 'ID berita yang diminta tidak valid.',
  });
  const existing = contentModel.findPostById(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Berita tidak ditemukan',
    message: 'Berita yang diminta tidak tersedia.',
  });

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderPosts(res.status(422), {
      errors: errors.array(),
      editingId: id,
      values: req.body,
    });
  }

  const image = await saveOptimizedImage(req.file);
  const updated = {
    title: req.body.title.trim(),
    excerpt: req.body.excerpt.trim(),
    body: req.body.body.trim(),
    image: image || existing.image,
    published: req.body.published === 'on' ? 1 : 0,
  };
  try {
    contentModel.updatePost(id, updated);
  } catch (error) {
    await removeOptimizedImage(image);
    return next(error);
  }
  if (image && existing.image) await removeOptimizedImage(existing.image);
  return res.redirect('/admin/berita?saved=1');
}

export async function deletePost(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).render('pages/error', {
    title: 'ID berita tidak valid',
    message: 'ID berita yang diminta tidak valid.',
  });
  const existing = contentModel.findPostById(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Berita tidak ditemukan',
    message: 'Berita yang diminta tidak tersedia.',
  });
  contentModel.deletePost(id);
  await removeOptimizedImage(existing.image);
  return res.redirect('/admin/berita?saved=1');
}

export function galleryPage(req, res) {
  renderGallery(res, { success: req.query.saved === '1' ? 'Galeri berhasil diperbarui.' : '' });
}

export async function createGalleryItem(req, res) {
  const validation = validationResult(req);
  const errors = validation.array();
  if (!req.file) errors.push({ msg: 'Pilih foto untuk ditambahkan ke galeri.' });
  if (errors.length) {
    return renderGallery(res.status(422), {
      errors,
      values: req.body,
    });
  }

  const image = await saveOptimizedImage(req.file);
  try {
    contentModel.createGalleryItem({ title: req.body.title.trim(), image });
  } catch (error) {
    await removeOptimizedImage(image);
    throw error;
  }
  return res.redirect('/admin/galeri?saved=1');
}

export async function updateGalleryItem(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).render('pages/error', {
    title: 'ID galeri tidak valid',
    message: 'ID foto galeri yang diminta tidak valid.',
  });
  const existing = contentModel.findGalleryItem(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Foto galeri tidak ditemukan',
    message: 'Foto galeri yang diminta tidak tersedia.',
  });

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderGallery(res.status(422), {
      errors: errors.array(),
      editingId: id,
      values: req.body,
    });
  }

  const image = await saveOptimizedImage(req.file);
  try {
    contentModel.updateGalleryItem(id, {
      title: req.body.title.trim(),
      image: image || existing.image,
    });
  } catch (error) {
    await removeOptimizedImage(image);
    return next(error);
  }
  if (image) await removeOptimizedImage(existing.image);
  return res.redirect('/admin/galeri?saved=1');
}

export async function deleteGalleryItem(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).render('pages/error', {
    title: 'ID galeri tidak valid',
    message: 'ID foto galeri yang diminta tidak valid.',
  });
  const existing = contentModel.findGalleryItem(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Foto galeri tidak ditemukan',
    message: 'Foto galeri yang diminta tidak tersedia.',
  });
  contentModel.deleteGalleryItem(id);
  await removeOptimizedImage(existing.image);
  return res.redirect('/admin/galeri?saved=1');
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('masjid.sid');
    return res.redirect('/');
  });
}
