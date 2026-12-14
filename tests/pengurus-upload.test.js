import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { optimizePengurusPhoto } from '../src/middleware/pengurus-upload.js';

test('pengurus photos are center-cropped to 600 by 750 WebP', async () => {
  const input = await sharp(Buffer.alloc(800 * 400 * 3, 160), {
    raw: { width: 800, height: 400, channels: 3 },
  }).png().toBuffer();
  const optimized = await optimizePengurusPhoto({ buffer: input });
  const metadata = await sharp(optimized).metadata();

  assert.equal(metadata.format, 'webp');
  assert.equal(metadata.width, 600);
  assert.equal(metadata.height, 750);
});

test('pengurus photo processing rejects corrupt image data explicitly', async () => {
  await assert.rejects(
    optimizePengurusPhoto({ buffer: Buffer.from('not an image') }),
    { code: 'INVALID_IMAGE' },
  );
});
