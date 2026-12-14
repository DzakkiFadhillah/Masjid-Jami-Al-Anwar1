import test from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import { contactValidators, donationValidators } from '../src/validation/forms.js';

async function validate(validators, body) {
  const request = { body, params: {}, query: {} };
  await Promise.all(validators.map((validator) => validator.run(request)));
  return validationResult(request).array();
}

test('contact form accepts valid details and rejects malformed email', async () => {
  assert.equal((await validate(contactValidators, {
    name: 'Jamaah Contoh',
    email: 'jamaah@example.org',
    message: 'Mohon informasi jadwal kajian pekanan.',
  })).length, 0);
  assert.ok((await validate(contactValidators, {
    name: 'A',
    email: 'bukan-email',
    message: 'Pendek',
  })).length >= 2);
});

test('donation form restricts category and requires positive amount', async () => {
  const errors = await validate(donationValidators, { name: 'Jamaah Contoh', category: 'lainnya', amount: '0' });
  assert.equal(errors.length, 2);
});
