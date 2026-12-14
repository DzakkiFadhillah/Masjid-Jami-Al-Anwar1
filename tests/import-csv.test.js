import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEventsCsv } from '../src/services/import-csv.js';

test('CSV parser supports quoted commas, escaped quotes, and Windows line endings', () => {
  const csv = 'title,description,starts_at,location\r\n"Kajian, Pekanan","Tema ""Ikhlas""",2026-12-01T10:00:00+07:00,Masjid';
  assert.deepEqual(parseEventsCsv(csv), [{
    title: 'Kajian, Pekanan',
    description: 'Tema "Ikhlas"',
    starts_at: '2026-12-01T10:00:00+07:00',
    location: 'Masjid',
  }]);
});

test('CSV parser rejects missing headers and invalid event dates', () => {
  assert.throws(() => parseEventsCsv('title,description\nKegiatan,Contoh'), /Kolom CSV/);
  assert.throws(() => parseEventsCsv('title,description,starts_at,location\nJudul,Isi,besok,Masjid'), /ISO 8601/);
});

test('CSV parser rejects malformed quotes and oversized uploads', () => {
  assert.throws(() => parseEventsCsv('title,description,starts_at,location\n"Judul,Isi,2026-12-01T10:00:00Z,Masjid'), /tidak ditutup/);
  assert.throws(() => parseEventsCsv('a'.repeat(1024 * 1024 + 1)), /maksimal 1 MB/);
});
