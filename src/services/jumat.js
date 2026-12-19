import { readFileSync } from 'node:fs';

const dataFile = new URL('../config/jumat.json', import.meta.url);

// Dibaca setiap kali halaman dibuka, jadi mengubah jumat.json tidak perlu restart server.
function loadJumat() {
  try {
    const data = JSON.parse(readFileSync(dataFile, 'utf8'));
    return {
      tahun: data.tahun || '',
      waktu: String(data.waktu || '').trim(),
      catatan: Array.isArray(data.catatan) ? data.catatan.map(String) : [],
      jadwal: Array.isArray(data.jadwal) ? data.jadwal : [],
    };
  } catch {
    return { tahun: '', waktu: '', catatan: [], jadwal: [] };
  }
}

function todayIso(timeZone, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function dateLabel(iso, options) {
  return new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`));
}

function toRow(item, defaultTime) {
  return {
    iso: item.tanggal,
    tanggal: dateLabel(item.tanggal, { day: 'numeric', month: 'long', year: 'numeric' }),
    bulan: dateLabel(item.tanggal, { month: 'long', year: 'numeric' }),
    waktu: String(item.waktu || defaultTime || '').trim(),
    khatib: String(item.khatib || '').trim(),
    muadzin: String(item.muadzin || '').trim(),
  };
}

// Dipakai di beranda: hanya terisi kalau HARI INI ada di daftar (jadi otomatis muncul tiap Jumat).
export function getJumatToday(timeZone, now = new Date()) {
  const { waktu, jadwal } = loadJumat();
  const today = todayIso(timeZone, now);
  const item = jadwal.find((entry) => entry.tanggal === today);
  return item ? toRow(item, waktu) : null;
}

// Dipakai di halaman daftar Jumat.
export function getJumatList(timeZone, now = new Date()) {
  const { tahun, waktu, catatan, jadwal } = loadJumat();
  const today = todayIso(timeZone, now);
  const rows = jadwal
    .filter((entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.tanggal || ''))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .map((entry) => toRow(entry, waktu));
  const next = rows.find((row) => row.iso >= today);
  rows.forEach((row) => {
    row.status = row.iso === today ? 'today' : row.iso < today ? 'past' : row === next ? 'next' : '';
  });
  const groups = [];
  rows.forEach((row) => {
    const last = groups[groups.length - 1];
    if (last && last.bulan === row.bulan) last.rows.push(row);
    else groups.push({ bulan: row.bulan, rows: [row] });
  });
  return { tahun, catatan, groups, total: rows.length };
}