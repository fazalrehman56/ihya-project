// Date helpers. Pakistan has no daylight saving, so Karachi is always UTC+5.
const OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const TZ = 'Asia/Karachi';

/** "2026-12-23" for the Karachi calendar day of a timestamp. */
export function dayKey(ms = Date.now()) {
  return new Date(ms + OFFSET_MS).toISOString().slice(0, 10);
}

/** Moves a day key by n days. */
export function addDays(key, n) {
  return dayKey(Date.parse(`${key}T12:00:00Z`) - OFFSET_MS + n * DAY_MS);
}

/** Timestamp for a Karachi day and time. */
export function karachiTime(key, hours = 0, minutes = 0) {
  return Date.parse(`${key}T00:00:00Z`) - OFFSET_MS + (hours * 60 + minutes) * 60000;
}

/** Whole days between two day keys (b - a). */
export function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS);
}

/** Monday of the Karachi week that contains the day key. */
export function mondayOf(key) {
  const weekday = new Date(`${key}T00:00:00Z`).getUTCDay(); // 0 Sunday
  return addDays(key, -((weekday + 6) % 7));
}

const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short', day: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
const monthFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'long' });

/** "Dec 23" */
export function formatDate(ms) {
  return dateFmt.format(ms);
}

/** "9:40 am" */
export function formatTime(ms) {
  return timeFmt.format(ms).replace(' AM', ' am').replace(' PM', ' pm');
}

/** "Dec 23, 9:40 am" */
export function formatDateTime(ms) {
  return `${formatDate(ms)}, ${formatTime(ms)}`;
}

/** "December" */
export function formatMonth(ms) {
  return monthFmt.format(ms);
}

/** "today", "yesterday" or "Dec 17" */
export function relativeDay(ms, now = Date.now()) {
  const diff = daysBetween(dayKey(ms), dayKey(now));
  if (diff === 0) return 'today';
  if (diff === 1) return 'yesterday';
  return formatDate(ms);
}
