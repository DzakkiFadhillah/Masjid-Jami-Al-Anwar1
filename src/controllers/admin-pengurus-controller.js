import { existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validationResult } from 'express-validator';
import { pengurusModel } from '../models/pengurus.js';
import {
  optimizePengurusPhoto,
  persistPengurusPhoto,
  removePengurusPhoto,
} from '../middleware/pengurus-upload.js';

const projectRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

function renderList(res, options = {}) {
  const people = pengurusModel.listAll().map((person) => {
    const filename = person.foto ? basename(person.foto) : '';
    const path = join(projectRoot, 'public', 'img', 'pengurus', filename);
    return { ...person, photoUrl: filename && existsSync(path) ? person.foto : '' };
  });
  res.render('admin/pengurus', {
    title: 'Kelola Profile DKM',
    people,
    errors: [],
    values: {},
    success: '',
    ...options,
  });
}

function formPerson(body) {
  return {
    nama: body.nama.trim(),
    jabatan: body.jabatan.trim(),
    tingkat: Number(body.tingkat),
    foto: '',
    whatsapp: normalizeWhatsapp(body.whatsapp || ''),
    urutan: Number(body.urutan),
    masa_bakti: (body.masa_bakti || '').trim(),
    tampil: body.tampil === 'on' ? 1 : 0,
  };
}

function normalizeWhatsapp(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('62') ? digits : `62${digits}`;
}

function validationErrors(req) {
  const result = validationResult(req);
  return result.isEmpty() ? [] : result.array();
}

export function page(req, res) {
  renderList(res, { success: req.query.saved === '1' ? 'Data pengurus berhasil disimpan.' : '' });
}

export async function create(req, res, next) {
  const errors = validationErrors(req);
  if (errors.length) {
    return renderList(res.status(422), { errors, values: req.body });
  }
  const person = formPerson(req.body);
  const image = await optimizePengurusPhoto(req.file);
  const inserted = pengurusModel.create(person);
  const id = Number(inserted.lastInsertRowid);
  try {
    const photo = await persistPengurusPhoto(image, id, person.nama);
    if (photo) pengurusModel.update(id, { ...person, foto: photo });
  } catch (error) {
    pengurusModel.delete(id);
    return next(error);
  }
  return res.redirect('/admin/pengurus?saved=1');
}

export async function update(req, res, next) {
  const id = Number(req.params.id);
  const existing = pengurusModel.findById(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Pengurus tidak ditemukan',
    message: 'Data pengurus yang diminta tidak tersedia.',
  });
  const errors = validationErrors(req);
  if (errors.length) {
    return renderList(res.status(422), { errors, values: req.body });
  }
  const person = { ...formPerson(req.body), foto: existing.foto };
  const image = await optimizePengurusPhoto(req.file);
  let newPhoto = null;
  try {
    if (image) {
      newPhoto = await persistPengurusPhoto(image, id, person.nama);
      person.foto = newPhoto;
    }
    pengurusModel.update(id, person);
  } catch (error) {
    await removePengurusPhoto(newPhoto);
    return next(error);
  }
  if (newPhoto && existing.foto) await removePengurusPhoto(existing.foto);
  return res.redirect('/admin/pengurus?saved=1');
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  const existing = pengurusModel.findById(id);
  if (!existing) return res.status(404).render('pages/error', {
    title: 'Pengurus tidak ditemukan',
    message: 'Data pengurus yang diminta tidak tersedia.',
  });
  pengurusModel.delete(id);
  await removePengurusPhoto(existing.foto);
  return res.redirect('/admin/pengurus?saved=1');
}

export function visibility(req, res) {
  pengurusModel.setVisible(Number(req.params.id), req.body.tampil === '1');
  return res.redirect('/admin/pengurus?saved=1');
}

export function order(req, res) {
  const direction = req.body.direction === 'up' ? -1 : req.body.direction === 'down' ? 1 : 0;
  if (!direction) return res.status(400).render('pages/error', {
    title: 'Urutan tidak valid',
    message: 'Arah perubahan urutan tidak valid.',
  });
  pengurusModel.move(Number(req.params.id), direction);
  return res.redirect('/admin/pengurus?saved=1');
}
