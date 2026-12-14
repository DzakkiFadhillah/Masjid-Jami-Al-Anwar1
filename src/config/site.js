import { env } from './env.js';

export const site = {
  ...env.site,
  navigation: [
    { label: 'Beranda', href: '/' },
    { label: 'Profile', href: '/profil' },
    { label: 'Jadwal Sholat', href: '/jadwal-sholat' },
    { label: 'Berita', href: '/berita' },
    { label: 'Galeri', href: '/galeri' },
    { label: 'Kontak', href: '/kontak' },
  ],
};
