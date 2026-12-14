CREATE TABLE pengurus (
  id INTEGER PRIMARY KEY,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  tingkat INTEGER NOT NULL CHECK (tingkat IN (1, 2, 3)),
  foto TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  urutan INTEGER NOT NULL DEFAULT 0,
  masa_bakti TEXT NOT NULL DEFAULT '',
  tampil INTEGER NOT NULL DEFAULT 1 CHECK (tampil IN (0, 1))
);

CREATE INDEX pengurus_public_order_idx ON pengurus(tampil, tingkat, urutan, id);
