import test from 'node:test';
import assert from 'node:assert/strict';
import { getPrayerSchedule, getPrayerScheduleFromApi } from '../src/services/prayer.js';

test('prayer schedule follows the configured local calendar day on a UTC server', () => {
  const schedule = getPrayerSchedule({
    latitude: -6.2088,
    longitude: 106.8456,
    date: new Date('2026-11-25T18:00:00.000Z'),
    timeZone: 'Asia/Jakarta',
  });
  assert.equal(schedule.prayers[0].time, '2026-11-25T21:03:00.000Z');
  assert.equal(schedule.nextPrayer.name, 'Subuh');
});

test('prayer schedule validates coordinates and calculation method', () => {
  assert.throws(() => getPrayerSchedule({ latitude: 100, longitude: 0 }), RangeError);
  assert.throws(() => getPrayerSchedule({ latitude: 0, longitude: 0, method: 'UNKNOWN' }), RangeError);
});

test('prayer schedule uses Aladhan timings and caches the result for that local day', async () => {
  let requests = 0;
  const fetchImpl = async (url) => {
    requests += 1;
    assert.match(String(url), /api\.aladhan\.com\/v1\/timings\/26-11-2026/);
    return {
      ok: true,
      json: async () => ({
        code: 200,
        data: {
          timings: {
            Fajr: '04:03 (+07)',
            Sunrise: '05:30 (+07)',
            Dhuhr: '11:45 (+07)',
            Asr: '15:05 (+07)',
            Maghrib: '17:50 (+07)',
            Isha: '19:00 (+07)',
          },
        },
      }),
    };
  };
  const options = {
    latitude: -6.12345,
    longitude: 106.12345,
    date: new Date('2026-11-25T18:00:00.000Z'),
    timeZone: 'Asia/Jakarta',
    fetchImpl,
  };

  const schedule = await getPrayerScheduleFromApi(options);
  const cachedSchedule = await getPrayerScheduleFromApi({
    ...options,
    date: new Date('2026-11-25T22:00:00.000Z'),
  });
  assert.equal(schedule.source, 'API Aladhan');
  assert.equal(schedule.prayers[0].time, '2026-11-25T21:03:00.000Z');
  assert.equal(schedule.nextPrayer.name, 'Subuh');
  assert.equal(cachedSchedule.prayers[0].time, schedule.prayers[0].time);
  assert.equal(cachedSchedule.nextPrayer.name, 'Dzuhur');
  assert.equal(requests, 1);
});

test('prayer schedule falls back to local calculation when Aladhan is unavailable', async () => {
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    const schedule = await getPrayerScheduleFromApi({
      latitude: -6.23456,
      longitude: 106.23456,
      date: new Date('2026-11-25T18:00:00.000Z'),
      timeZone: 'Asia/Jakarta',
      fetchImpl: async () => { throw new Error('network unavailable'); },
    });
    const localSchedule = getPrayerSchedule({
      latitude: -6.23456,
      longitude: 106.23456,
      date: new Date('2026-11-25T18:00:00.000Z'),
      timeZone: 'Asia/Jakarta',
    });
    assert.equal(schedule.source, 'Perhitungan lokal (cadangan)');
    assert.deepEqual(schedule.prayers, localSchedule.prayers);
    assert.equal(schedule.nextPrayer.time, localSchedule.nextPrayer.time);
  } finally {
    console.warn = originalWarn;
  }
});
