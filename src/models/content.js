import { db } from '../db/database.js';

export const contentModel = {
  latestPosts(limit = 3) {
    return db.prepare('SELECT id, title, slug, excerpt, image, created_at FROM posts WHERE published = 1 ORDER BY created_at DESC LIMIT ?').all(limit);
  },
  listPosts() {
    return db.prepare('SELECT id, title, slug, excerpt, body, image, published, created_at FROM posts WHERE published = 1 ORDER BY created_at DESC').all();
  },
  findPost(slug) {
    return db.prepare('SELECT title, slug, excerpt, body, image, created_at FROM posts WHERE slug = ? AND published = 1').get(slug);
  },
  listAllPosts() {
    return db.prepare('SELECT id, title, slug, excerpt, body, image, published, created_at FROM posts ORDER BY created_at DESC').all();
  },
  findPostById(id) {
    return db.prepare('SELECT id, title, slug, excerpt, body, image, published FROM posts WHERE id = ?').get(id);
  },
  listGallery() {
    return db.prepare('SELECT id, title, image FROM gallery ORDER BY created_at DESC').all();
  },
  findGalleryItem(id) {
    return db.prepare('SELECT id, title, image FROM gallery WHERE id = ?').get(id);
  },
  createPost(post) {
    return db.prepare(`INSERT INTO posts (title, slug, excerpt, body, image, published)
      VALUES (@title, @slug, @excerpt, @body, @image, @published)`).run(post);
  },
  updatePost(id, post) {
    return db.prepare(`UPDATE posts
      SET title = @title, excerpt = @excerpt, body = @body, image = @image,
        published = @published, updated_at = CURRENT_TIMESTAMP
      WHERE id = @id`).run({ ...post, id });
  },
  deletePost(id) {
    return db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  },
  createGalleryItem(item) {
    return db.prepare('INSERT INTO gallery (title, image) VALUES (@title, @image)').run(item);
  },
  updateGalleryItem(id, item) {
    return db.prepare('UPDATE gallery SET title = @title, image = @image WHERE id = @id')
      .run({ ...item, id });
  },
  deleteGalleryItem(id) {
    return db.prepare('DELETE FROM gallery WHERE id = ?').run(id);
  },
  createMessage(message) {
    return db.prepare('INSERT INTO messages (name, email, message) VALUES (?, ?, ?)').run(
      message.name, message.email, message.message,
    );
  },
  createDonation(donation) {
    return db.prepare('INSERT INTO donations (donor_name, category, amount, note) VALUES (?, ?, ?, ?)').run(
      donation.name, donation.category, donation.amount, donation.note || '',
    );
  },
};
