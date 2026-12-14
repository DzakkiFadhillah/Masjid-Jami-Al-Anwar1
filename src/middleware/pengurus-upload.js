import multer from 'multer';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { createSlug } from '../services/slug.js';

const projectRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const uploadDirectory = join(projectRoot, 'public', 'img', 'pengurus');
const acceptedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const pengurusPhotoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.uploadMaxBytes, files: 1 },
  fileFilter(_req, file, callback) {
    if (!acceptedMimeTypes.has(file.mimetype)) {
      const error = new Error('Foto harus berformat JPG, PNG, atau WebP.');
      error.code = 'INVALID_IMAGE_TYPE';
      callback(error);
      return;
    }
    callback(null, true);
  },
}).single('foto');

export async function optimizePengurusPhoto(file) {
  if (!file) return null;
  try {
    const image = sharp(file.buffer, { failOn: 'error', limitInputPixels: 40000000 });
    const metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format)
      || !metadata.width || !metadata.height || metadata.width > 8000 || metadata.height > 8000) {
      const error = new Error('Foto tidak valid atau dimensinya terlalu besar.');
      error.code = 'INVALID_IMAGE';
      throw error;
    }
    return await image.rotate().resize(600, 750, { fit: 'cover', position: 'centre' }).webp({ quality: 82 }).toBuffer();
  } catch (error) {
    if (error.code === 'INVALID_IMAGE') throw error;
    const invalidImage = new Error('Foto tidak valid atau tidak dapat diproses.');
    invalidImage.code = 'INVALID_IMAGE';
    throw invalidImage;
  }
}

export async function persistPengurusPhoto(buffer, personId, name) {
  if (!buffer) return null;
  await mkdir(uploadDirectory, { recursive: true });
  const filename = `${createSlug(name)}-${personId}-${randomUUID().slice(0, 8)}.webp`;
  await writeFile(join(uploadDirectory, filename), buffer, { flag: 'wx' });
  return `/img/pengurus/${filename}`;
}

export async function removePengurusPhoto(photo) {
  if (!photo || !photo.startsWith('/img/pengurus/')) return;
  const filename = basename(photo);
  if (!/^[a-z0-9-]+\.webp$/i.test(filename)) return;
  try {
    await unlink(join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
