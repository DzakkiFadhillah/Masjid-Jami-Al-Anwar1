import { CalculationMethod, Coordinates, Madhab, Prayer, PrayerTimes } from 'adhan';

const methods = {
  SINGAPORE: CalculationMethod.Singapore,
  MUSLIM_WORLD_LEAGUE: CalculationMethod.MuslimWorldLeague,
  EGYPTIAN: CalculationMethod.Egyptian,
  KARACHI: CalculationMethod.Karachi,
  UMM_AL_QURA: CalculationMethod.UmmAlQura,
};

const apiMethods = {
  SINGAPORE: 11,
  MUSLIM_WORLD_LEAGUE: 3,
  EGYPTIAN: 5,
  KARACHI: 1,
  UMM_AL_QURA: 4,
};

const labels = [
  ['Fajr', 'Subuh'],
  ['Sunrise', 'Terbit'],
  ['Dhuhr', 'Dzuhur'],
  ['Asr', 'Ashar'],
  ['Maghrib', 'Maghrib'],
  ['Isha', 'Isya'],
];

const apiCache = new Map();
const apiRequests = new Map();
const apiCacheDuration = 24 * 60 * 60 * 1000;
const fallbackCacheDuration = 5 * 60 * 1000;

export function getPrayerSchedule({
  latitude, longitude, method = 'SINGAPORE', date = new Date(), timeZone = 'Asia/Jakarta',
}) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new RangeError('Koordinat lokasi masjid tidak valid.');
  }
  const calculationMethod = methods[method];
  if (!calculationMethod) throw new RangeError(`Metode perhitungan sholat tidak dikenal: ${method}`);
  const params = calculationMethod();
  params.madhab = Madhab.Shafi;
  const localDate = prayerDateInTimeZone(date, timeZone);
  const times = new PrayerTimes(new Coordinates(latitude, longitude), localDate, params);
  const prayers = labels.map(([key, name]) => ({
    name,
    time: times[key.toLowerCase()].toISOString(),
  }));
  const tomorrowTimes = new PrayerTimes(
    new Coordinates(latitude, longitude), nextDay(localDate), params,
  );
  return createSchedule(prayers, date, timeZone, 'Perhitungan lokal', {
    name: 'Subuh',
    time: tomorrowTimes.fajr.toISOString(),
  });
}

export async function getPrayerScheduleFromApi(options) {
  const {
    latitude, longitude, method = 'SINGAPORE', date = new Date(), timeZone = 'Asia/Jakarta',
    fetchImpl = globalThis.fetch,
  } = options;
  const localSchedule = () => getPrayerSchedule({ latitude, longitude, method, date, timeZone });
  const methodId = apiMethods[method];
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new RangeError('Koordinat lokasi masjid tidak valid.');
  }
  if (methodId === undefined) throw new RangeError(`Metode perhitungan sholat tidak dikenal: ${method}`);
  if (typeof fetchImpl !== 'function') throw new TypeError('Fetch API tidak tersedia untuk mengambil jadwal sholat.');

  const localDate = prayerDateInTimeZone(date, timeZone);
  const dateKey = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
  const cacheKey = [latitude, longitude, method, timeZone, dateKey].join(':');
  for (const [key, entry] of apiCache) {
    if (entry.expiresAt <= Date.now()) apiCache.delete(key);
  }
  const cached = apiCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return createSchedule(
      cached.schedule.prayers, date, timeZone, cached.schedule.source, localSchedule().nextPrayer,
    );
  }
  if (apiRequests.has(cacheKey)) {
    return apiRequests.get(cacheKey).then((schedule) => createSchedule(
      schedule.prayers, date, timeZone, schedule.source, localSchedule().nextPrayer,
    ));
  }

  const request = fetchPrayerTimes({
    latitude,
    longitude,
    methodId,
    date,
    timeZone,
    localDate,
    fetchImpl,
    fallbackNextPrayer: localSchedule().nextPrayer,
  }).then((schedule) => {
    apiCache.set(cacheKey, { schedule, expiresAt: Date.now() + apiCacheDuration });
    return schedule;
  }).catch((error) => {
    console.warn('API jadwal sholat Aladhan tidak dapat digunakan; memakai perhitungan lokal.', error);
    const schedule = {
      ...localSchedule(),
      source: 'Perhitungan lokal (cadangan)',
    };
    apiCache.set(cacheKey, { schedule, expiresAt: Date.now() + fallbackCacheDuration });
    return schedule;
  }).finally(() => {
    apiRequests.delete(cacheKey);
  });
  apiRequests.set(cacheKey, request);
  return request;
}

async function fetchPrayerTimes({
  latitude, longitude, methodId, date, timeZone, localDate, fetchImpl, fallbackNextPrayer,
}) {
  const datePath = `${String(localDate.getDate()).padStart(2, '0')}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${localDate.getFullYear()}`;
  const url = new URL(`https://api.aladhan.com/v1/timings/${datePath}`);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('method', String(methodId));
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error(`API Aladhan mengembalikan status HTTP ${response.status}.`);
  const payload = await response.json();
  const timings = payload?.data?.timings;
  if (!payload || payload.code !== 200 || !timings) {
    throw new Error('Respons API Aladhan tidak berisi jadwal sholat yang valid.');
  }

  const prayers = labels.map(([key, name]) => {
    const time = String(timings[key] || '').match(/^(\d{1,2}):(\d{2})/);
    if (!time) throw new Error(`API Aladhan tidak memberikan waktu ${key} yang valid.`);
    const hours = Number(time[1]);
    const minutes = Number(time[2]);
    if (hours > 23 || minutes > 59) throw new Error(`API Aladhan memberikan waktu ${key} di luar rentang.`);
    return {
      name,
      time: localDateTimeToIso(localDate, hours, minutes, timeZone),
    };
  });
  return createSchedule(prayers, date, timeZone, 'API Aladhan', fallbackNextPrayer);
}

function createSchedule(prayers, date, timeZone, source, fallbackNextPrayer) {
  const now = date.getTime();
  const next = prayers.find((prayer) => prayer.name !== 'Terbit' && new Date(prayer.time).getTime() > now)
    || fallbackNextPrayer;
  return {
    prayers,
    nextPrayer: next,
    source,
    displayTimes: prayers.map(({ name, time }) => ({
      name,
      time: new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(time)),
    })),
  };
}

function localDateTimeToIso(date, hours, minutes, timeZone) {
  const targetTime = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
    timeZone,
  });
  let timestamp = targetTime;
  for (let iteration = 0; iteration < 3; iteration += 1) {
    const values = Object.fromEntries(formatter.formatToParts(new Date(timestamp))
      .map(({ type, value }) => [type, Number(value)]));
    const representedTime = Date.UTC(
      values.year, values.month - 1, values.day, values.hour, values.minute, values.second,
    );
    timestamp = targetTime - (representedTime - timestamp);
  }
  return new Date(timestamp).toISOString();
}

function prayerDateInTimeZone(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  return new Date(values.year, values.month - 1, values.day, 12);
}

function nextDay(date) {
  const result = new Date(date);
  result.setDate(result.getDate() + 1);
  return result;
}

export function getPrayerName(prayer) {
  const names = {
    [Prayer.Fajr]: 'Subuh',
    [Prayer.Dhuhr]: 'Dzuhur',
    [Prayer.Asr]: 'Ashar',
    [Prayer.Maghrib]: 'Maghrib',
    [Prayer.Isha]: 'Isya',
  };
  return names[prayer] || null;
}
