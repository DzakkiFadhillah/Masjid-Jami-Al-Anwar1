import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('content model supports editing and removing posts and gallery items', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'masjid-content-'));
  process.env.DB_PATH = join(directory, 'test.sqlite');
  const [{ db }, { contentModel }] = await Promise.all([
    import('../src/db/database.js'),
    import('../src/models/content.js'),
  ]);
  try {
    db.exec(await readFile(new URL('../src/db/schema.sql', import.meta.url), 'utf8'));

    const postId = Number(contentModel.createPost({
      title: 'Berita pertama',
      slug: 'berita-pertama',
      excerpt: 'Ringkasan berita pertama.',
      body: 'Isi berita pertama untuk pengujian.',
      image: '/uploads/old.webp',
      published: 1,
    }).lastInsertRowid);
    assert.equal(contentModel.findPostById(postId).title, 'Berita pertama');
    contentModel.updatePost(postId, {
      title: 'Berita diperbarui',
      excerpt: 'Ringkasan berita yang diperbarui.',
      body: 'Isi berita yang diperbarui dan cukup panjang.',
      image: '/uploads/new.webp',
      published: 0,
    });
    const updatedPost = contentModel.findPostById(postId);
    assert.equal(updatedPost.title, 'Berita diperbarui');
    assert.equal(updatedPost.slug, 'berita-pertama');
    assert.equal(updatedPost.published, 0);
    contentModel.deletePost(postId);
    assert.equal(contentModel.findPostById(postId), undefined);

    const galleryId = Number(contentModel.createGalleryItem({
      title: 'Kegiatan jamaah',
      image: '/uploads/gallery.webp',
    }).lastInsertRowid);
    assert.equal(contentModel.findGalleryItem(galleryId).title, 'Kegiatan jamaah');
    contentModel.updateGalleryItem(galleryId, {
      title: 'Kajian jamaah',
      image: '/uploads/gallery-new.webp',
    });
    assert.deepEqual(contentModel.findGalleryItem(galleryId), {
      id: galleryId,
      title: 'Kajian jamaah',
      image: '/uploads/gallery-new.webp',
    });
    contentModel.deleteGalleryItem(galleryId);
    assert.equal(contentModel.findGalleryItem(galleryId), undefined);
  } finally {
    db.close();
    delete process.env.DB_PATH;
    await rm(directory, { recursive: true, force: true });
  }
});
