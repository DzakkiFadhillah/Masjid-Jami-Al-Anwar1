export function getHijriDate(date = new Date(), timeZone = 'Asia/Jakarta') {
  return new Intl.DateTimeFormat('id-ID-u-ca-islamic', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date);
}
