import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('pengurus model supports ordered CRUD and visibility filtering', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'masjid-pengurus-'));
  process.env.DB_PATH = join(directory, 'test.sqlite');
  const [{ db }, { pengurusModel }] = await Promise.all([
    import('../src/db/database.js'),
    import('../src/models/pengurus.js'),
  ]);
  try {
    db.exec(await readFile(new URL('../migrations/002_pengurus.sql', import.meta.url), 'utf8'));
    const first = Number(pengurusModel.create({
      nama: 'Bpk. Sekretaris', jabatan: 'Sekretaris', tingkat: 2, foto: '',
      whatsapp: '', urutan: 0, masa_bakti: '', tampil: 1,
    }).lastInsertRowid);
    const second = Number(pengurusModel.create({
      nama: 'Bpk. Bendahara', jabatan: 'Bendahara', tingkat: 2, foto: '',
      whatsapp: '', urutan: 1, masa_bakti: '', tampil: 1,
    }).lastInsertRowid);

    assert.deepEqual(pengurusModel.listVisible().map(({ nama }) => nama), ['Bpk. Sekretaris', 'Bpk. Bendahara']);
    assert.equal(pengurusModel.move(second, -1), true);
    assert.deepEqual(pengurusModel.listVisible().map(({ nama }) => nama), ['Bpk. Bendahara', 'Bpk. Sekretaris']);
    pengurusModel.setVisible(first, false);
    assert.deepEqual(pengurusModel.listVisible().map(({ nama }) => nama), ['Bpk. Bendahara']);
    pengurusModel.update(second, {
      nama: 'Bpk. Bendahara Baru', jabatan: 'Bendahara', tingkat: 2, foto: '',
      whatsapp: '', urutan: 0, masa_bakti: '2025–2028', tampil: 1,
    });
    assert.equal(pengurusModel.findById(second).nama, 'Bpk. Bendahara Baru');
    pengurusModel.delete(second);
    assert.equal(pengurusModel.findById(second), undefined);
  } finally {
    db.close();
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  }
});
