import { validationResult } from 'express-validator';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../config/site.js';
import { env } from '../config/env.js';
import { contentModel } from '../models/content.js';
import { getHijriDate } from '../services/hijri.js';
import { getPrayerScheduleFromApi } from '../services/prayer.js';
import { getVisiblePengurus } from './pengurus-controller.js';
import { getJumatList, getJumatToday } from '../services/jumat.js';

const projectRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const masjidPhotoDirectory = join(projectRoot, 'public', 'img', 'masjid');
const photoExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);
function getMasjidPhotos() {
  return readdirSync(masjidPhotoDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && photoExtensions.has(entry.name.slice(entry.name.lastIndexOf('.')).toLowerCase()))
    .sort((left, right) => left.name.localeCompare(right.name, 'id'))
    .slice(0, 1)
    .map((entry, index) => ({
      src: `/img/masjid/${encodeURIComponent(entry.name)}`,
      alt: `Foto Masjid Jami' Al Anwar, ${index + 1}`,
    }));
}

function prayerData(date = new Date()) {
  return getPrayerScheduleFromApi({
    ...env.prayer,
    date,
    timeZone: site.timezone,
  });
}

export async function home(_req, res) {
  const prayers = await prayerData();
  return res.render('pages/home', {
    title: 'Beranda',
    posts: contentModel.latestPosts(),
    prayerData: prayers,
    hijriDate: getHijriDate(new Date(), site.timezone),
    bannerPhotos: getMasjidPhotos(),
    dkmMembers: getVisiblePengurus(),
    jumatToday: getJumatToday(site.timezone),
  });
}

export function profile(_req, res) {
  const members = getVisiblePengurus();
  res.render('pages/profile', {
    title: 'Profile Masjid',
    members,
    chairman: members.find((person) => person.tingkat === 1),
  });
}

export async function prayerSchedule(_req, res) {
  const prayers = await prayerData();
  return res.render('pages/prayer', {
    title: 'Jadwal Sholat',
    prayerData: prayers,
    hijriDate: getHijriDate(new Date(), site.timezone),
  });
}

export function jumatSchedule(_req, res) {
  const jumat = getJumatList(site.timezone);
  return res.render('pages/jumat', {
    title: `Jadwal Sholat Jumat${jumat.tahun ? ' ' + jumat.tahun : ''}`,
    jumat,
  });
}

export function news(_req, res) {
  res.render('pages/news', { title: 'Berita & Kegiatan', posts: contentModel.listPosts() });
}

export function article(req, res) {
  const post = contentModel.findPost(req.params.slug);
  if (!post) return res.status(404).render('pages/error', {
    title: 'Berita tidak ditemukan',
    message: 'Berita yang Anda cari tidak tersedia.',
  });
  return res.render('pages/article', { title: post.title, post });
}

export function gallery(_req, res) {
  res.render('pages/gallery', { title: 'Galeri', items: contentModel.listGallery() });
}

export function contact(req, res) {
  res.render('pages/contact', {
    title: 'Kontak',
    errors: [],
    values: {},
    success: req.session.notice || '',
  });
  delete req.session.notice;
}

export function submitContact(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('pages/contact', {
      title: 'Kontak',
      errors: errors.array(),
      values: req.body,
      success: '',
    });
  }
  contentModel.createMessage(req.body);
  req.session.notice = 'Terima kasih. Pesan Anda telah dikirim kepada pengurus masjid.';
  return res.redirect('/kontak');
}

export function donation(req, res) {
  res.render('pages/donation', {
    title: 'Infaq & Donasi',
    errors: [],
    values: {},
    success: req.session.notice || '',
  });
  delete req.session.notice;
}

export function submitDonation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('pages/donation', {
      title: 'Infaq & Donasi',
      errors: errors.array(),
      values: req.body,
      success: '',
    });
  }
  contentModel.createDonation(req.body);
  req.session.notice = 'Terima kasih atas niat baik Anda. Pengurus masjid akan menghubungi Anda untuk informasi penyaluran.';
  return res.redirect('/donasi');
}
