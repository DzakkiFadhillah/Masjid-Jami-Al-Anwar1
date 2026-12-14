import { db } from '../db/database.js';

const columns = 'id, nama, jabatan, tingkat, foto, whatsapp, urutan, masa_bakti, tampil';

export const pengurusModel = {
  listVisible() {
    return db.prepare(`SELECT ${columns} FROM pengurus WHERE tampil = 1 ORDER BY tingkat, urutan, id`).all();
  },
  listAll() {
    return db.prepare(`SELECT ${columns} FROM pengurus ORDER BY tingkat, urutan, id`).all();
  },
  findById(id) {
    return db.prepare(`SELECT ${columns} FROM pengurus WHERE id = ?`).get(id);
  },
  create(person) {
    return db.prepare(`INSERT INTO pengurus
      (nama, jabatan, tingkat, foto, whatsapp, urutan, masa_bakti, tampil)
      VALUES (@nama, @jabatan, @tingkat, @foto, @whatsapp, @urutan, @masa_bakti, @tampil)`).run(person);
  },
  update(id, person) {
    return db.prepare(`UPDATE pengurus SET
      nama = @nama, jabatan = @jabatan, tingkat = @tingkat, foto = @foto,
      whatsapp = @whatsapp, urutan = @urutan, masa_bakti = @masa_bakti, tampil = @tampil
      WHERE id = @id`).run({ ...person, id });
  },
  delete(id) {
    return db.prepare('DELETE FROM pengurus WHERE id = ?').run(id);
  },
  setVisible(id, visible) {
    return db.prepare('UPDATE pengurus SET tampil = ? WHERE id = ?').run(visible ? 1 : 0, id);
  },
  move(id, direction) {
    const current = this.findById(id);
    if (!current) return false;
    const scoped = db.prepare(`SELECT id FROM pengurus WHERE tingkat = ? ORDER BY urutan, id`).all(current.tingkat);
    const from = scoped.findIndex((person) => person.id === Number(id));
    const to = from + direction;
    if (from < 0 || to < 0 || to >= scoped.length) return false;
    [scoped[from], scoped[to]] = [scoped[to], scoped[from]];
    const updateOrder = db.prepare('UPDATE pengurus SET urutan = ? WHERE id = ?');
    db.transaction(() => scoped.forEach((person, index) => updateOrder.run(index, person.id)))();
    return true;
  },
};
