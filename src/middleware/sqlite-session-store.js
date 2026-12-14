import session from 'express-session';
import { db } from '../db/database.js';

const selectSession = db.prepare('SELECT sess, expires_at FROM sessions WHERE sid = ?');
const saveSession = db.prepare(`INSERT INTO sessions (sid, sess, expires_at) VALUES (?, ?, ?)
  ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expires_at = excluded.expires_at`);
const deleteSession = db.prepare('DELETE FROM sessions WHERE sid = ?');
const cleanSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

export class SQLiteSessionStore extends session.Store {
  get(sid, callback) {
    try {
      cleanSessions.run(Date.now());
      const row = selectSession.get(sid);
      if (!row) return callback(null, null);
      if (row.expires_at <= Date.now()) {
        deleteSession.run(sid);
        return callback(null, null);
      }
      return callback(null, JSON.parse(row.sess));
    } catch (error) {
      return callback(error);
    }
  }

  set(sid, sess, callback = () => {}) {
    try {
      const expiresAt = sess.cookie?.expires ? new Date(sess.cookie.expires).getTime() : Date.now() + 86400000;
      saveSession.run(sid, JSON.stringify(sess), expiresAt);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  touch(sid, sess, callback = () => {}) {
    this.set(sid, sess, callback);
  }

  destroy(sid, callback = () => {}) {
    try {
      deleteSession.run(sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }
}
