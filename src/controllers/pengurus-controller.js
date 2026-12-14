import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pengurusModel } from '../models/pengurus.js';

const projectRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

function presentPerson(person) {
  const photoFile = person.foto ? person.foto.replace(/^\/img\/pengurus\//, '') : '';
  const photoPath = join(projectRoot, 'public', 'img', 'pengurus', photoFile);
  const rawWhatsapp = person.whatsapp.replace(/\D/g, '');
  const whatsapp = rawWhatsapp
    ? rawWhatsapp.startsWith('0') ? `62${rawWhatsapp.slice(1)}`
      : rawWhatsapp.startsWith('62') ? rawWhatsapp : `62${rawWhatsapp}`
    : '';
  const message = `Assalamualaikum ${person.nama}, saya ingin bertanya tentang Masjid Jami' Al Anwar.`;
  return {
    ...person,
    photoUrl: photoFile && existsSync(photoPath) ? person.foto : '',
    whatsappUrl: whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` : '',
    initials: person.nama.split(/\s+/).slice(0, 3).map((part) => part[0]).join('').toUpperCase(),
    tugas: `Mendukung amanah sebagai ${person.jabatan.toLowerCase()} dan pelayanan jamaah Masjid Jami' Al Anwar.`,
  };
}

export function getVisiblePengurus() {
  return pengurusModel.listVisible().map(presentPerson);
}

export function profile(_req, res) {
  const members = getVisiblePengurus();
  res.render('pages/dkm-profile', {
    title: 'Profile DKM',
    members,
    chairman: members.find((person) => person.tingkat === 1),
  });
}
