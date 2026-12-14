import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(_req, res) {
  res.status(404).render('pages/error', {
    title: 'Halaman tidak ditemukan',
    message: 'Halaman yang Anda cari tidak tersedia.',
  });
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).render('pages/error', {
      title: 'Unggahan terlalu besar',
      message: 'Ukuran gambar melebihi batas yang diizinkan.',
    });
  }
  if (error instanceof multer.MulterError) {
    return res.status(400).render('pages/error', {
      title: 'Unggahan tidak valid',
      message: 'File gambar tidak valid atau melebihi batas jumlah file yang diizinkan.',
    });
  }
  if (error.code === 'INVALID_IMAGE_TYPE' || error.code === 'INVALID_IMAGE') {
    return res.status(400).render('pages/error', {
      title: 'Gambar tidak valid',
      message: error.message,
    });
  }
  if (error.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('pages/error', {
      title: 'Formulir kedaluwarsa',
      message: 'Silakan muat ulang halaman, lalu kirim formulir kembali.',
    });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).render('pages/error', {
      title: 'Permintaan terlalu besar',
      message: 'Data yang dikirim melebihi batas yang diizinkan.',
    });
  }
  console.error(error);
  return res.status(error.status || 500).render('pages/error', {
    title: 'Terjadi kesalahan',
    message: env.isProduction
      ? 'Maaf, permintaan Anda belum dapat diproses.'
      : error.message,
  });
}
