import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import bcrypt from 'bcrypt';
import { db } from './database.js';

const terminal = readline.createInterface({ input: stdin, output: stdout });
try {
  const username = (await terminal.question('Admin username: ')).trim();
  const password = await terminal.question('Admin password (minimum 12 characters): ');
  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
    throw new Error('Username must be 3-40 characters using letters, numbers, dot, underscore, or hyphen.');
  }
  if (password.length < 12) throw new Error('Password must contain at least 12 characters.');
  const passwordHash = await bcrypt.hash(password, 12);
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, passwordHash);
  console.log(`Admin "${username}" created.`);
} catch (error) {
  console.error(`Could not create admin: ${error.message}`);
  process.exitCode = 1;
} finally {
  terminal.close();
  db.close();
}
