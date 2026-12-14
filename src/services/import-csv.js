import { db } from '../db/database.js';

const requiredColumns = ['title', 'description', 'starts_at', 'location'];

export function parseEventsCsv(input) {
  if (typeof input !== 'string') throw new TypeError('CSV harus berupa teks.');
  if (Buffer.byteLength(input, 'utf8') > 1024 * 1024) throw new RangeError('Ukuran CSV maksimal 1 MB.');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let closedQuote = false;

  for (let index = input.charCodeAt(0) === 0xFEFF ? 1 : 0; index < input.length; index += 1) {
    const character = input[index];
    if (quoted) {
      if (character === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }
    if (closedQuote && character !== ',' && character !== '\r' && character !== '\n') {
      throw new Error('CSV memiliki karakter setelah tanda kutip penutup.');
    }
    if (character === '"' && field.length === 0 && !closedQuote) {
      quoted = true;
    } else if (character === ',' || character === '\n' || character === '\r') {
      row.push(field);
      field = '';
      closedQuote = false;
      if (character === ',' ) continue;
      if (character === '\r' && input[index + 1] === '\n') index += 1;
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
    } else if (character === '"') {
      throw new Error('CSV memiliki tanda kutip yang tidak valid.');
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error('CSV memiliki nilai dengan tanda kutip yang tidak ditutup.');
  if (field.length || row.length) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  }
  if (!rows.length) return [];

  const headers = rows.shift().map((header) => header.trim().toLowerCase());
  if (headers.length !== requiredColumns.length
    || requiredColumns.some((column) => !headers.includes(column))) {
    throw new Error(`Kolom CSV harus berisi: ${requiredColumns.join(', ')}.`);
  }
  if (rows.length > 1000) throw new RangeError('CSV maksimal berisi 1.000 kegiatan.');

  return rows.map((cells, index) => {
    if (cells.length !== headers.length) throw new Error(`Jumlah kolom tidak sesuai pada baris ${index + 2}.`);
    const event = Object.fromEntries(headers.map((header, column) => [header, cells[column].trim()]));
    if (!event.title || event.title.length > 150) throw new Error(`Judul tidak valid pada baris ${index + 2}.`);
    if (event.description.length > 3000 || event.location.length > 200) {
      throw new Error(`Deskripsi atau lokasi terlalu panjang pada baris ${index + 2}.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.test(event.starts_at)
      || Number.isNaN(Date.parse(event.starts_at))) {
      throw new Error(`Waktu mulai harus berupa tanggal ISO 8601 pada baris ${index + 2}.`);
    }
    return event;
  });
}

export function importEventsCsv(input) {
  const events = parseEventsCsv(input);
  const insert = db.prepare(`INSERT INTO events (title, description, starts_at, location)
    VALUES (@title, @description, @starts_at, @location)`);
  db.transaction((items) => items.forEach((event) => insert.run(event)))(events);
  return events.length;
}
