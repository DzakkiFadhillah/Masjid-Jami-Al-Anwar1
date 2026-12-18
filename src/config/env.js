import 'dotenv/config';

function numberFromEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`${name} must be a valid number`);
  return parsed;
}

const isProduction = process.env.NODE_ENV === 'production';
const sessionSecret = process.env.SESSION_SECRET;
if (isProduction && (!sessionSecret || sessionSecret.length < 32)) {
  throw new Error('SESSION_SECRET must contain at least 32 characters in production');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: numberFromEnv('PORT', 3000),
  sessionSecret: sessionSecret || 'development-only-secret-change-before-deploy-please',
  dbPath: process.env.DB_PATH || './data/masjid.sqlite',
  site: {
    name: process.env.SITE_NAME || 'Masjid Jami Al Anwar',
    tagline: process.env.SITE_TAGLINE || 'Masjid yang memakmurkan umat',
    address: process.env.SITE_ADDRESS || 'Jalan Zamrud I Blok B No. 11, RT.06 / RW02, Cilandak, RT.6/RW.2, Cilandak Bar., Kec. Cilandak, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12430',
    phone: process.env.SITE_PHONE || '+62 21 555 0101',
    whatsapp: (process.env.SITE_WHATSAPP || '6287825994454').replace(/\D/g, ''),
    email: process.env.SITE_EMAIL || 'info@masjid-alanwar.example',
    timezone: process.env.SITE_TIMEZONE || 'Asia/Jakarta',
        jumat: {
      time: (process.env.JUMAT_TIME || '11.45').trim(),
      khatib: (process.env.JUMAT_KHATIB || '').trim(),
      imam: (process.env.JUMAT_IMAM || '').trim(),
    },
  },
  prayer: {
    latitude: numberFromEnv('PRAYER_LATITUDE', -6.2088),
    longitude: numberFromEnv('PRAYER_LONGITUDE', 106.8456),
    method: process.env.PRAYER_METHOD || 'SINGAPORE',
  },
  uploadMaxBytes: numberFromEnv('UPLOAD_MAX_SIZE_MB', 5) * 1024 * 1024,
};
