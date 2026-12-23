// Builds the demo data. Only api.js uses this file.
//
// Full records are kept only for Ayesha, the bags that are still active and
// the drops inside them. Older campus activity is stored as daily totals, so
// localStorage stays small. All dates count back from "today", so the demo
// always looks fresh.
import { DEFAULT_ASSUMPTIONS, RULES } from '../config/business.js';
import { addDays, dayKey, karachiTime } from './time.js';

export const DEPARTMENTS = ['Computer Science', 'Business', 'Media', 'Engineering'];

export const BINS = [
  { id: 'main-canteen', name: 'Main Canteen', location: 'Food court, ground floor', active: true },
  { id: 'library', name: 'Library', location: 'Library entrance', active: true },
  { id: 'block-a-gate', name: 'Block A gate', location: 'Next to the Block A gate', active: true },
  { id: 'sports-ground', name: 'Sports ground', location: 'Beside the pavilion', active: true },
];

// Targets for the seeded month (the last 28 days, in four 7-day weeks).
export const MONTH_DAYS = 28;
const WEEK_TARGETS = [2900, 3150, 3300, 3650]; // adds up to 13,000
const LAST_WEEK_BY_DEPT = [1240, 980, 845, 585]; // adds up to 3,650
const MONTH_KG_COLLECTED = 260;
const MONTH_KG_RECYCLED = 210;
const MONTH_BAGS = 52;
const MONTH_ACTIVE_STUDENTS = 640;
const MONTH_VOUCHERS_USED = 980;

const OTHER_STUDENTS = [
  'Bilal', 'Sana', 'Hamza', 'Fatima', 'Usman', 'Zainab', 'Ali', 'Hira', 'Omar', 'Mariam',
  'Saad', 'Iqra', 'Taha', 'Noor', 'Fahad', 'Amna', 'Hassan', 'Laiba', 'Danish', 'Rabia',
  'Asad', 'Mahnoor', 'Faraz', 'Sidra', 'Junaid', 'Areeba', 'Kashif', 'Maham', 'Talha', 'Nida',
  'Shahzaib', 'Komal', 'Waleed', 'Anum', 'Imran', 'Sadia', 'Rehan', 'Hafsa', 'Owais',
];
const DEPT_PATTERN = [0, 1, 2, 0, 1, 3, 0, 2, 1, 3];

export const DEMO_ACCOUNTS = [
  { role: 'student', email: 'ayesha@demo.edu', label: 'Student (Ayesha)' },
  { role: 'collector', email: 'rashid@demo.edu', label: 'Collector (Rashid)' },
  { role: 'recycler', email: 'recycler@demo.edu', label: 'Recycler' },
  { role: 'admin', email: 'admin@demo.edu', label: 'Admin' },
];

export function buildSeed(now = Date.now()) {
  const rand = mulberry32(20261223);
  const today = dayKey(now);
  const at = (offsetDays, h, m = 0) => karachiTime(addDays(today, offsetDays), h, m);
  const latest = now - 60 * 1000;

  // ---------- People ----------
  const users = [
    { id: 'u-ayesha', name: 'Ayesha Khan', email: 'ayesha@demo.edu', role: 'student', department: 'Computer Science', createdAt: at(-60, 10) },
    { id: 'u-rashid', name: 'Rashid', email: 'rashid@demo.edu', role: 'collector', department: null, createdAt: at(-60, 10) },
    { id: 'u-recycler', name: 'Recycling partner', email: 'recycler@demo.edu', role: 'recycler', department: null, createdAt: at(-60, 10) },
    { id: 'u-admin', name: 'Admin', email: 'admin@demo.edu', role: 'admin', department: null, createdAt: at(-60, 10) },
    ...OTHER_STUDENTS.map((name, i) => ({
      id: `u-${name.toLowerCase()}`,
      name,
      email: `${name.toLowerCase()}@demo.edu`,
      role: 'student',
      department: DEPARTMENTS[DEPT_PATTERN[i % DEPT_PATTERN.length]],
      createdAt: at(-50, 9),
    })),
  ];
  const others = users.filter((u) => u.role === 'student' && u.id !== 'u-ayesha');
  const deptOf = Object.fromEntries(users.map((u) => [u.id, u.department]));

  // ---------- Bags, drops and logs ----------
  const batches = [];
  const logs = [];
  const drops = [];
  const usage = new Map(); // "userId|day" -> bottles, to respect the daily limit

  function addBatch(id, binId, openedAt, steps = {}) {
    const b = { id, binId, status: 'deposited', openedAt, collectedKg: null, acceptedKg: null, rejectedKg: null, rejectReason: null };
    if (steps.collected) {
      const [time, kg] = steps.collected;
      Object.assign(b, { status: 'collected', collectedKg: kg });
      logs.push({ batchId: id, status: 'collected', by: 'u-rashid', note: `Bag weighs ${kg} kg`, at: time });
    }
    if (steps.accepted) {
      const [time, kg] = steps.accepted;
      const rejected = round1(b.collectedKg - kg);
      Object.assign(b, { status: 'accepted', acceptedKg: kg, rejectedKg: rejected });
      logs.push({ batchId: id, status: 'accepted', by: 'u-recycler', note: `${kg} kg usable, ${rejected} kg not usable`, at: time });
    }
    if (steps.processed) {
      b.status = 'processed';
      logs.push({ batchId: id, status: 'processed', by: 'u-recycler', note: 'Recycled into new material', at: steps.processed });
    }
    batches.push(b);
    return b;
  }

  function addDrop(userId, batch, bottles, time) {
    const key = `${userId}|${dayKey(time)}`;
    usage.set(key, (usage.get(key) || 0) + bottles);
    drops.push({ userId, binId: batch.binId, batchId: batch.id, bottles, createdAt: Math.round(time) });
  }

  // Fills a bag with drops from other students until it holds `total` bottles.
  function fill(batch, total, from, to) {
    if (to <= from) from = to - 60 * 1000;
    let remaining = total - drops.filter((d) => d.batchId === batch.id).reduce((t, d) => t + d.bottles, 0);
    let guard = 0;
    while (remaining > 0 && guard++ < 10000) {
      const n = Math.min(remaining, 1 + Math.floor(rand() * 4));
      const time = from + rand() * (to - from);
      const who = others[Math.floor(rand() * others.length)];
      const key = `${who.id}|${dayKey(time)}`;
      if ((usage.get(key) || 0) + n > RULES.dailyBottleLimit) continue;
      addDrop(who.id, batch, n, time);
      remaining -= n;
    }
  }

  const A = 'u-ayesha';

  // Older bags, already recycled. Only Ayesha's drops are kept in full.
  const b02 = addBatch('IHYA-B-0002', 'main-canteen', at(-31, 9), { collected: [at(-29, 15), 2.6], accepted: [at(-27, 11), 2.5], processed: at(-24, 15) });
  const b05 = addBatch('IHYA-B-0005', 'library', at(-37, 9), { collected: [at(-34, 16), 2.3], accepted: [at(-32, 11), 2.2], processed: at(-28, 15) });
  const b09 = addBatch('IHYA-B-0009', 'block-a-gate', at(-25, 9), { collected: [at(-21, 16), 2.5], accepted: [at(-19, 11), 2.4], processed: at(-16, 15) });
  const b11 = addBatch('IHYA-B-0011', 'library', at(-25, 10), { collected: [at(-21, 15), 2.0], accepted: [at(-19, 12), 1.9], processed: at(-16, 16) });
  const b15 = addBatch('IHYA-B-0015', 'library', at(-17, 9), { collected: [at(-15, 17), 1.8], accepted: [at(-13, 11, 30), 1.7], processed: at(-10, 15) });
  addDrop(A, b05, 2, at(-36, 12, 5));
  addDrop(A, b02, 3, at(-30, 12, 30));
  addDrop(A, b09, 3, at(-23, 10, 0));
  addDrop(A, b11, 2, at(-23, 15, 30));
  addDrop(A, b15, 2, at(-15, 10, 15));

  // Accepted, waiting to be recycled.
  const b19 = addBatch('IHYA-B-0019', 'library', at(-15, 17, 5), { collected: [at(-12, 15), 2.0], accepted: [at(-10, 11), 1.9] });
  addDrop(A, b19, 2, at(-14, 12, 40));
  fill(b19, 100, at(-15, 17, 10), at(-12, 14));

  const b24 = addBatch('IHYA-B-0024', 'block-a-gate', at(-10, 9), { collected: [at(-4, 14), 3.0], accepted: [at(-3, 11), 2.9] });
  addDrop(A, b24, 2, at(-8, 13, 50));
  fill(b24, 150, at(-10, 9, 5), at(-4, 12));

  // Collected, waiting at the recycler.
  const b27 = addBatch('IHYA-B-0027', 'main-canteen', at(-7, 9), { collected: [at(-5, 12, 30), 2.1] });
  addDrop(A, b27, 2, at(-6, 11, 20));
  fill(b27, 105, at(-7, 9, 5), at(-5, 12));

  const b30 = addBatch('IHYA-B-0030', 'library', at(-12, 15, 5), { collected: [at(-2, 14, 30), 1.6] });
  fill(b30, 80, at(-12, 15, 10), at(-2, 12));

  // Today's Main Canteen bag: Ayesha dropped in the morning, Rashid collected it after lunch.
  const collected31 = Math.min(at(0, 13, 15), now - 20 * 60 * 1000);
  const ayeshaToday = Math.min(at(0, 9, 40), collected31 - 30 * 60 * 1000);
  const b31 = addBatch('IHYA-B-0031', 'main-canteen', at(-5, 12, 35), { collected: [collected31, 2.4] });
  addDrop(A, b31, 2, ayeshaToday);
  fill(b31, 118, at(-5, 13), collected31 - 5 * 60 * 1000);

  // Open bags, still in the bins. The Main Canteen one has a new ID.
  const b32 = addBatch('IHYA-B-0032', 'sports-ground', at(-6, 9));
  fill(b32, 20, at(-6, 9, 5), latest);
  const b33 = addBatch('IHYA-B-0033', 'block-a-gate', at(-4, 14, 5));
  fill(b33, 52, at(-4, 14, 10), latest);
  const b34 = addBatch('IHYA-B-0034', 'library', at(-2, 14, 35));
  addDrop(A, b34, 4, at(-1, 10, 5));
  fill(b34, 74, at(-2, 14, 40), latest);
  const b35 = addBatch('IHYA-B-0035', 'main-canteen', collected31 + 60 * 1000);
  fill(b35, 118, collected31 + 2 * 60 * 1000, latest);

  // Number the drops in time order. Ayesha's drop today is IHYA-D-0482.
  drops.sort((a, b) => a.createdAt - b.createdAt);
  const todayIndex = drops.findIndex((d) => d.userId === A && d.batchId === b31.id);
  const firstNumber = 482 - todayIndex;
  const statusOf = Object.fromEntries(batches.map((b) => [b.id, b.status]));
  drops.forEach((d, i) => {
    d.id = `IHYA-D-${String(firstNumber + i).padStart(4, '0')}`;
    d.points = d.bottles * RULES.pointsPerBottle;
    const s = statusOf[d.batchId];
    d.pointsStatus = s === 'accepted' || s === 'processed' ? 'confirmed' : 'pending';
  });

  // Ayesha used one voucher.
  const vouchers = [
    { code: 'IHYA-V-4T8K2P', userId: A, points: 100, valueRs: 10, status: 'used', createdAt: at(-11, 13), usedAt: at(-11, 13, 20) },
  ];

  // ---------- Daily totals for the rest of the month ----------
  const firstDay = addDays(today, -(MONTH_DAYS - 1));
  const days = Array.from({ length: MONTH_DAYS }, (_, i) => ({
    d: addDays(firstDay, i),
    b: [0, 0, 0, 0], // bottles per department, same order as DEPARTMENTS
    kg: 0, // kg collected, in tenths
    rkg: 0, // kg recycled, in tenths
    bags: 0, // bags recycled
    v: 0, // vouchers used
  }));
  const dayIndex = (time) => {
    const i = MONTH_DAYS - 1 - Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dayKey(time)}T00:00:00Z`)) / 86400000);
    return i >= 0 && i < MONTH_DAYS ? i : -1;
  };

  // Bottles: week and department targets, minus what the full records already hold.
  const weekDept = WEEK_TARGETS.map((total, w) =>
    w === 3 ? LAST_WEEK_BY_DEPT : splitByWeights(total, LAST_WEEK_BY_DEPT),
  );
  const fullWeekDept = WEEK_TARGETS.map(() => [0, 0, 0, 0]);
  for (const d of drops) {
    const i = dayIndex(d.createdAt);
    if (i >= 0) fullWeekDept[Math.floor(i / 7)][DEPARTMENTS.indexOf(deptOf[d.userId])] += d.bottles;
  }
  weekDept.forEach((depts, w) => {
    // In the last week, keep the totals off the last two days (those bottles are in the bins).
    const dayCount = w === 3 ? 5 : 7;
    depts.forEach((target, dept) => {
      const rest = target - fullWeekDept[w][dept];
      if (rest < 0) throw new Error('Seed: full records exceed the weekly target');
      spread(rest, dayCount, rand).forEach((n, k) => {
        days[w * 7 + k].b[dept] += n;
      });
    });
  });

  // Kg, bags and vouchers: month targets minus the full records.
  const inMonth = (time) => time != null && dayIndex(time) >= 0;
  const logAt = (id, status) => logs.find((l) => l.batchId === id && l.status === status)?.at;
  const countedBags = batches.filter((b) => b.status === 'deposited' || inMonth(logAt(b.id, 'collected')));
  const fullKg = batches.filter((b) => inMonth(logAt(b.id, 'collected'))).reduce((t, b) => t + b.collectedKg, 0);
  const fullRecycledKg = batches.filter((b) => inMonth(logAt(b.id, 'processed'))).reduce((t, b) => t + b.acceptedKg, 0);
  const fullVouchers = vouchers.filter((v) => v.status === 'used' && inMonth(v.usedAt)).length;
  const historyDays = MONTH_DAYS - 1; // leave today to the full records
  const fillDays = (field, total) =>
    spread(total, historyDays, rand).forEach((n, k) => {
      days[k][field] += n;
    });
  fillDays('kg', Math.round((MONTH_KG_COLLECTED - fullKg) * 10));
  fillDays('rkg', Math.round((MONTH_KG_RECYCLED - fullRecycledKg) * 10));
  fillDays('bags', MONTH_BAGS - countedBags.length);
  fillDays('v', MONTH_VOUCHERS_USED - fullVouchers);

  const activeInRecords = new Set(drops.filter((d) => inMonth(d.createdAt)).map((d) => d.userId)).size;

  return {
    version: 1,
    seededAt: now,
    users,
    bins: BINS.map((b) => ({ ...b })),
    batches,
    drops,
    logs,
    vouchers,
    messages: [],
    history: { days, extraActiveStudents: MONTH_ACTIVE_STUDENTS - activeInRecords },
    counters: { drop: firstNumber + drops.length - 1, batch: 35 },
    assumptions: { ...DEFAULT_ASSUMPTIONS },
  };
}

// ---------- Small helpers ----------

/** Splits a total into whole numbers that follow the weights and add up exactly. */
function splitByWeights(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => [r - Math.floor(r), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0) {
        out[i] += 1;
        left -= 1;
      }
    });
  return out;
}

/** Spreads a total over n days with a little variation. */
function spread(total, n, rand) {
  if (total <= 0) return Array(n).fill(0);
  return splitByWeights(total, Array.from({ length: n }, () => 0.75 + rand() * 0.5));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/** Small seeded random number generator, so the seed is the same every time. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
