import { app } from './app.js';
import { env } from './config/env.js';
import { db } from './db/database.js';

const server = app.listen(env.port, () => {
  server.ref();
  console.log(`${env.site.name} berjalan di http://localhost:${env.port}`);
});

server.on('error', (error) => {
  console.error('Gagal menjalankan server:', error);
  process.exitCode = 1;
});

let closing = false;
function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(`${signal} diterima, menutup server...`);
  server.close((error) => {
    if (error) {
      console.error('Gagal menutup server dengan bersih:', error);
      process.exitCode = 1;
    }
    try {
      db.close();
    } catch (closeError) {
      console.error('Gagal menutup database dengan bersih:', closeError);
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
