import multer from 'multer';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const publicDir = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const uploadDir = join(publicDir, 'public', 'uploads');
const acceptedFormats = new Set(['jpeg', 'png', 'webp']);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.uploadMaxBytes, files: 1 },
  fileFilter(_req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Format gambar harus JPG, PNG, atau WebP.');
      error.code = 'INVALID_IMAGE_TYPE';
      return callback(error);
    }
    return callback(null, true);
  },
}).single('image');

export async function saveOptimizedImage(file) {
  if (!file) return null;
  let output;
  try {
    const image = sharp(file.buffer, { failOn: 'error', limitInputPixels: 40000000 });
    const metadata = await image.metadata();
    if (!acceptedFormats.has(metadata.format) || !metadata.width || !metadata.height
      || metadata.width > 8000 || metadata.height > 8000) {
      const error = new Error('Gambar tidak valid atau dimensinya terlalu besar.');
      error.code = 'INVALID_IMAGE';
      throw error;
    }
    output = await image.rotate().resize({ width: 1800, height: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer();
  } catch (error) {
    if (error.code === 'INVALID_IMAGE') throw error;
    const invalidImage = new Error('File gambar tidak valid atau tidak dapat diproses.');
    invalidImage.code = 'INVALID_IMAGE';
    throw invalidImage;
  }
  const filename = `${randomUUID()}.webp`;
  await mkdir(uploadDir, { recursive: true });
  await writeFile(join(uploadDir, filename), output, { flag: 'wx' });
  return `/uploads/${filename}`;
}

export async function removeOptimizedImage(imageUrl) {
  const filename = typeof imageUrl === 'string' && imageUrl.startsWith('/uploads/')
    ? imageUrl.slice('/uploads/'.length)
    : '';
  if (!/^[\da-f-]{36}\.webp$/i.test(filename)) return;
  try {
    await unlink(join(uploadDir, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
