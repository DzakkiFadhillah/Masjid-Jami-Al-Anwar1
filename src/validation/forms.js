import { body, param } from 'express-validator';

export const contactValidators = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Nama harus terdiri dari 2-80 karakter.'),
  body('email').trim().isEmail().withMessage('Alamat email tidak valid.').normalizeEmail(),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Pesan harus terdiri dari 10-3000 karakter.'),
];

export const donationValidators = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Nama harus terdiri dari 2-80 karakter.'),
  body('category').isIn(['infaq', 'wakaf']).withMessage('Pilih kategori donasi yang tersedia.'),
  body('amount').isInt({ min: 1, max: 100000000000 }).withMessage('Nominal harus berupa angka positif.').toInt(),
  body('note').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Catatan maksimal 500 karakter.'),
];

export const articleSlugValidators = [
  param('slug').matches(/^[a-z0-9-]+$/),
];

export const contentIdValidators = [
  param('id').isInt({ min: 1 }).withMessage('ID konten tidak valid.').toInt(),
];

export const galleryValidators = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Judul foto harus terdiri dari 2-120 karakter.'),
];

export const loginValidators = [
  body('username').trim().matches(/^[a-zA-Z0-9._-]{3,40}$/).withMessage('Nama pengguna tidak valid.'),
  body('password').isLength({ min: 1, max: 200 }).withMessage('Kata sandi harus diisi.'),
];

export const postValidators = [
  body('title').trim().isLength({ min: 5, max: 150 }).withMessage('Judul harus terdiri dari 5-150 karakter.'),
  body('excerpt').trim().isLength({ min: 10, max: 300 }).withMessage('Ringkasan harus terdiri dari 10-300 karakter.'),
  body('body').trim().isLength({ min: 20, max: 20000 }).withMessage('Isi berita harus terdiri dari 20-20.000 karakter.'),
];

export const pengurusValidators = [
  body('nama').trim().isLength({ min: 2, max: 120 }).withMessage('Nama harus terdiri dari 2-120 karakter.'),
  body('jabatan').trim().isLength({ min: 2, max: 120 }).withMessage('Jabatan harus terdiri dari 2-120 karakter.'),
  body('tingkat').isInt({ min: 1, max: 3 }).withMessage('Pilih tingkat kepengurusan yang valid.').toInt(),
  body('whatsapp').optional({ values: 'falsy' }).trim()
    .matches(/^\+?[0-9\s()-]{8,20}$/).withMessage('Nomor WhatsApp harus berisi 8-20 digit atau simbol telepon.'),
  body('urutan').isInt({ min: 0, max: 10000 }).withMessage('Urutan harus berupa angka antara 0-10000.').toInt(),
  body('masa_bakti').optional({ values: 'falsy' }).trim().isLength({ max: 80 }).withMessage('Masa bakti maksimal 80 karakter.'),
];
