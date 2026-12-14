import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { db } from './database.js';

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const migrationDir = join(root, 'migrations');
db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
  name TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

const applied = new Set(db.prepare('SELECT name FROM schema_migrations').all().map((row) => row.name));
const files = (await readdir(migrationDir)).filter((name) => name.endsWith('.sql')).sort();

for (const name of files) {
  if (applied.has(name)) continue;
  const sql = await readFile(join(migrationDir, name), 'utf8');
  db.transaction(() => {
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(name);
  })();
  console.log(`Applied migration: ${name}`);
}

db.close();
