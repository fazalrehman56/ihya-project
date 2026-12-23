// IHYA demo API.
//
// Screens only call the async functions in this file. For the demo, data is
// kept in localStorage. To use a real backend later, replace the inside of
// these functions with fetch calls and keep their names and return shapes.
//
// Every rule from the spec is enforced here, not in the screens:
// points per bottle, the daily limit, pending -> confirmed points, status
// order, rejected bags and vouchers.
import { DEFAULT_ASSUMPTIONS, RULES, projectMonth } from '../config/business.js';
import { BINS, DEMO_ACCOUNTS, DEPARTMENTS, MONTH_DAYS, buildSeed } from './seed.js';
import { addDays, dayKey, formatMonth, mondayOf } from './time.js';

const STORE_KEY = 'ihya-demo-v1';
const SESSION_KEY = 'ihya-session'; // per tab, so each tab can be a different role
const SEEN_KEY = 'ihya-seen';

export const STATUS_ORDER = ['deposited', 'collected', 'accepted', 'processed'];
export const STATUS_LABELS = {
  deposited: 'Deposited',
  collected: 'Collected',
  accepted: 'Accepted',
  processed: 'Recycled', // only "processed" may be called recycled
  rejected: 'Rejected',
};
export const REJECT_REASONS = [
  'Food or liquid inside',
  'Too many non-PET items',
  'Too dirty to recycle',
];
export { RULES, DEPARTMENTS };

/** Error with a message that is safe to show to people. */
export class ApiError extends Error {
  constructor(message, code = 'BAD_REQUEST') {
    super(message);
    this.code = code;
  }
}

/** Where each role starts after signing in. */
export function homeFor(role) {
  return { student: '/app', collector: '/collector', recycler: '/recycler', admin: '/admin' }[role] || '/';
}

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------

const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const state = JSON.parse(raw);
      if (state.version === 1) return state;
    }
  } catch {
    // Broken data: start again below.
  }
  const fresh = buildSeed();
  localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
  return fresh;
}

function save(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  emit(); // other tabs hear it through the "storage" event
}

function emit() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORE_KEY || e.key === null) emit();
  });
}

/** Calls fn whenever demo data changes, in this tab or another. Returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** A short pause so the demo feels like a real network call. */
function pause(min = 250, max = 550) {
  return new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));
}

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

function sessionUser(state) {
  const id = sessionStorage.getItem(SESSION_KEY);
  return id ? state.users.find((u) => u.id === id) || null : null;
}

function requireRole(state, ...roles) {
  const user = sessionUser(state);
  if (!user) throw new ApiError('Please sign in first.', 'AUTH');
  if (!roles.includes(user.role)) throw new ApiError('This page is not for your account.', 'FORBIDDEN');
  return user;
}

function publicUser(u) {
  return u && { id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, home: homeFor(u.role) };
}

/** The signed-in user in this tab, or null. */
export async function getSession() {
  return publicUser(sessionUser(load()));
}

/** Same as getSession, but without the pause. For route guards. */
export function getSessionNow() {
  return publicUser(sessionUser(load()));
}

export async function getDemoAccounts() {
  return DEMO_ACCOUNTS;
}

export async function getDepartments() {
  return DEPARTMENTS;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Passwords are checked for length only. They are never stored anywhere.
export async function signIn({ email, password }) {
  await pause();
  const mail = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(mail)) throw new ApiError('Enter a valid email address.');
  if (!password) throw new ApiError('Enter your password.');
  const state = load();
  const user = state.users.find((u) => u.email === mail);
  if (!user) throw new ApiError('No account uses this email. Check it, or sign up.');
  sessionStorage.setItem(SESSION_KEY, user.id);
  emit();
  return publicUser(user);
}

export async function signUp({ name, email, password, department }) {
  await pause();
  const cleanName = String(name || '').trim();
  const mail = String(email || '').trim().toLowerCase();
  if (cleanName.length < 2) throw new ApiError('Enter your name.');
  if (!EMAIL_RE.test(mail)) throw new ApiError('Enter a valid email address.');
  if (String(password || '').length < 6) throw new ApiError('Use at least 6 characters for the password.');
  if (!DEPARTMENTS.includes(department)) throw new ApiError('Choose your department.');
  const state = load();
  if (state.users.some((u) => u.email === mail)) throw new ApiError('An account already uses this email. Sign in instead.');
  // Public sign up always creates a student. No role is ever taken from the form.
  const user = {
    id: `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: mail,
    role: 'student',
    department,
    createdAt: Date.now(),
  };
  state.users.push(user);
  save(state);
  sessionStorage.setItem(SESSION_KEY, user.id);
  emit();
  return publicUser(user);
}

export async function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
  emit();
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const round1 = (n) => Math.round(n * 10) / 10;
const binName = (state, id) => state.bins.find((b) => b.id === id)?.name || 'Unknown bin';
const batchOf = (state, id) => state.batches.find((b) => b.id === id);
const logAt = (state, batchId, status) => state.logs.find((l) => l.batchId === batchId && l.status === status);
const bottlesIn = (state, batchId) =>
  state.drops.filter((d) => d.batchId === batchId).reduce((t, d) => t + d.bottles, 0);
const openBatch = (state, binId) => state.batches.find((b) => b.binId === binId && b.status === 'deposited');
const expectedKg = (bottles) => round1((bottles * RULES.gramsPerBottle) / 1000);

function balances(state, userId) {
  const mine = state.drops.filter((d) => d.userId === userId);
  const earned = mine.filter((d) => d.pointsStatus === 'confirmed').reduce((t, d) => t + d.points, 0);
  const spent = state.vouchers.filter((v) => v.userId === userId).reduce((t, v) => t + v.points, 0);
  return {
    ready: Math.max(0, earned - spent),
    pending: mine.filter((d) => d.pointsStatus === 'pending').reduce((t, d) => t + d.points, 0),
    totalBottles: mine.reduce((t, d) => t + d.bottles, 0),
  };
}

function bottlesToday(state, userId) {
  const today = dayKey();
  return state.drops
    .filter((d) => d.userId === userId && dayKey(d.createdAt) === today)
    .reduce((t, d) => t + d.bottles, 0);
}

function dropView(state, d) {
  const batch = batchOf(state, d.batchId);
  return {
    id: d.id,
    bottles: d.bottles,
    points: d.points,
    pointsStatus: d.pointsStatus,
    createdAt: d.createdAt,
    binId: d.binId,
    binName: binName(state, d.binId),
    batchId: d.batchId,
    status: batch.status, // a drop takes its status from its bag
    statusLabel: STATUS_LABELS[batch.status],
    rejectReason: batch.rejectReason,
  };
}

function nextId(state, kind) {
  state.counters[kind] += 1;
  const prefix = kind === 'drop' ? 'IHYA-D-' : 'IHYA-B-';
  return prefix + String(state.counters[kind]).padStart(4, '0');
}

function openNewBatch(state, binId) {
  const batch = { id: nextId(state, 'batch'), binId, status: 'deposited', openedAt: Date.now(), collectedKg: null, acceptedKg: null, rejectedKg: null, rejectReason: null };
  state.batches.push(batch);
  return batch;
}

function voucherCode(state) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = 'IHYA-V-' + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (state.vouchers.some((v) => v.code === code));
  return code;
}

// ---------------------------------------------------------------------------
// Campus totals (homepage, admin, leaderboard)
// ---------------------------------------------------------------------------

function monthStats(state) {
  const today = dayKey();
  const first = addDays(today, -(MONTH_DAYS - 1));
  const weekOf = (key) => {
    const diff = Math.round((Date.parse(`${key}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / 86400000);
    return diff >= 0 && diff < MONTH_DAYS ? Math.floor(diff / 7) : -1;
  };
  const inMonth = (ms) => ms != null && weekOf(dayKey(ms)) >= 0;
  const deptIndex = Object.fromEntries(state.users.map((u) => [u.id, DEPARTMENTS.indexOf(u.department)]));

  const weeks = [0, 0, 0, 0];
  const lastWeekByDept = [0, 0, 0, 0];
  let kgTenths = 0;
  let recycledTenths = 0;
  let historyBags = 0;
  let vouchersUsed = 0;

  for (const day of state.history.days) {
    const w = weekOf(day.d);
    if (w < 0) continue;
    const bottles = day.b.reduce((a, b) => a + b, 0);
    weeks[w] += bottles;
    if (w === 3) day.b.forEach((n, i) => (lastWeekByDept[i] += n));
    kgTenths += day.kg;
    recycledTenths += day.rkg;
    historyBags += day.bags;
    vouchersUsed += day.v;
  }

  const students = new Set();
  let pointsGiven = 0;
  for (const d of state.drops) {
    const w = weekOf(dayKey(d.createdAt));
    if (w < 0) continue;
    weeks[w] += d.bottles;
    if (w === 3 && deptIndex[d.userId] >= 0) lastWeekByDept[deptIndex[d.userId]] += d.bottles;
    if (d.pointsStatus !== 'cancelled') pointsGiven += d.points;
    students.add(d.userId);
  }

  const bags = { processed: historyBags, accepted: 0, collected: 0, deposited: 0, rejected: 0 };
  for (const b of state.batches) {
    const collected = logAt(state, b.id, 'collected');
    // An empty bag that is waiting in a bin is not counted.
    const waiting = b.status === 'deposited' && bottlesIn(state, b.id) > 0;
    if (waiting || inMonth(collected?.at)) bags[b.status] += 1;
    if (collected && inMonth(collected.at)) kgTenths += Math.round(b.collectedKg * 10);
    const processed = logAt(state, b.id, 'processed');
    if (processed && inMonth(processed.at)) recycledTenths += Math.round(b.acceptedKg * 10);
  }
  vouchersUsed += state.vouchers.filter((v) => inMonth(v.createdAt)).length;

  const bottles = weeks.reduce((a, b) => a + b, 0);
  const historyBottles = state.history.days.filter((d) => weekOf(d.d) >= 0).reduce((t, d) => t + d.b.reduce((a, b) => a + b, 0), 0);

  return {
    bottles,
    kgCollected: kgTenths / 10,
    kgRecycled: recycledTenths / 10,
    activeStudents: students.size + state.history.extraActiveStudents,
    pointsGiven: pointsGiven + historyBottles * RULES.pointsPerBottle,
    pointsUsed: vouchersUsed * RULES.pointsPerVoucher,
    weeks: weeks.map((n, i) => ({ label: `Week ${i + 1}`, bottles: n })),
    bags,
    bagTotal: Object.values(bags).reduce((a, b) => a + b, 0),
    leaderboard: DEPARTMENTS.map((name, i) => ({ name, bottles: lastWeekByDept[i] })).sort((a, b) => b.bottles - a.bottles),
  };
}

/** Numbers for the public homepage. No sign in needed. */
export async function getPublicStats() {
  await pause(150, 300);
  const s = monthStats(load());
  return {
    bottles: s.bottles,
    kg: s.kgCollected,
    bagsOf5kg: Math.round(s.kgCollected / RULES.kgPerBag),
    leaderboard: s.leaderboard,
  };
}

// ---------------------------------------------------------------------------
// Bins (public)
// ---------------------------------------------------------------------------

export async function getBins() {
  await pause(150, 300);
  const state = load();
  return state.bins
    .filter((b) => b.active)
    .map((b) => {
      const open = openBatch(state, b.id);
      return { ...b, bottlesNow: open ? bottlesIn(state, open.id) : 0 };
    });
}

export async function getBin(binId) {
  await pause(150, 300);
  const bin = load().bins.find((b) => b.id === binId && b.active);
  if (!bin) throw new ApiError('We could not find this bin. Scan the QR code again or choose a bin.', 'NOT_FOUND');
  return bin;
}

// ---------------------------------------------------------------------------
// Student
// ---------------------------------------------------------------------------

export async function getStudentHome() {
  await pause();
  const state = load();
  const user = requireRole(state, 'student');
  const b = balances(state, user.id);
  const mine = state.drops.filter((d) => d.userId === user.id).sort((x, y) => y.createdAt - x.createdAt);
  const towardNext = Math.min(b.ready, RULES.pointsPerVoucher);
  return {
    user: publicUser(user),
    ...b,
    towardNext,
    bottlesToGo: Math.ceil((RULES.pointsPerVoucher - towardNext) / RULES.pointsPerBottle),
    canRedeem: b.ready >= RULES.pointsPerVoucher,
    latestDrop: mine[0] ? dropView(state, mine[0]) : null,
    leftToday: RULES.dailyBottleLimit - bottlesToday(state, user.id),
  };
}

/** How many bottles the student can still drop today. */
export async function getDropAllowance() {
  await pause(100, 200);
  const state = load();
  const user = requireRole(state, 'student');
  const used = bottlesToday(state, user.id);
  return { usedToday: used, leftToday: Math.max(0, RULES.dailyBottleLimit - used), limit: RULES.dailyBottleLimit };
}

export async function createDrop({ binId, bottles }) {
  await pause(400, 700);
  const state = load();
  const user = requireRole(state, 'student');
  const n = Number(bottles);
  if (!Number.isInteger(n) || n < 1 || n > RULES.dailyBottleLimit) {
    throw new ApiError(`Choose between 1 and ${RULES.dailyBottleLimit} bottles.`);
  }
  const bin = state.bins.find((b) => b.id === binId && b.active);
  if (!bin) throw new ApiError('Choose a bin first.');
  const left = RULES.dailyBottleLimit - bottlesToday(state, user.id);
  if (left <= 0) throw new ApiError(`You have dropped ${RULES.dailyBottleLimit} bottles today. That is the daily limit. Come back tomorrow.`, 'LIMIT');
  if (n > left) throw new ApiError(`You can drop only ${left} more bottle${left === 1 ? '' : 's'} today.`, 'LIMIT');

  // Each bin has one open bag. Normally it already exists; start one if not.
  const batch = openBatch(state, bin.id) || openNewBatch(state, bin.id);
  const drop = {
    id: nextId(state, 'drop'),
    userId: user.id,
    binId: bin.id,
    batchId: batch.id,
    bottles: n,
    points: n * RULES.pointsPerBottle,
    pointsStatus: 'pending',
    createdAt: Date.now(),
  };
  state.drops.push(drop);
  save(state);
  return { ...dropView(state, drop), leftToday: left - n };
}

export async function getMyDrops() {
  await pause();
  const state = load();
  const user = requireRole(state, 'student');
  const drops = state.drops
    .filter((d) => d.userId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((d) => dropView(state, d));
  return { drops, totalBottles: drops.reduce((t, d) => t + d.bottles, 0) };
}

export async function getMyImpact() {
  await pause();
  const state = load();
  const user = requireRole(state, 'student');
  const drops = state.drops.filter((d) => d.userId === user.id).map((d) => dropView(state, d));
  const counts = { processed: 0, accepted: 0, collected: 0, deposited: 0, rejected: 0 };
  drops.forEach((d) => (counts[d.status] += d.bottles));
  const total = drops.reduce((t, d) => t + d.bottles, 0);
  // The last six weeks, Monday to Sunday.
  const thisMonday = mondayOf(dayKey());
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const start = addDays(thisMonday, -7 * (5 - i));
    const end = addDays(start, 7);
    const bottles = drops.filter((d) => {
      const k = dayKey(d.createdAt);
      return k >= start && k < end;
    }).reduce((t, d) => t + d.bottles, 0);
    return { start, bottles };
  });
  return { totalBottles: total, grams: total * RULES.gramsPerBottle, counts, weeks };
}

export async function getRewards() {
  await pause();
  const state = load();
  const user = requireRole(state, 'student');
  const b = balances(state, user.id);
  const month = dayKey().slice(0, 7);
  const entries = state.drops
    .filter((d) => d.userId === user.id && d.pointsStatus === 'confirmed' && dayKey(d.createdAt).startsWith(month))
    .reduce((t, d) => t + d.bottles, 0);
  return {
    ready: b.ready,
    pending: b.pending,
    pointsPerVoucher: RULES.pointsPerVoucher,
    voucherValueRs: RULES.voucherValueRs,
    needed: Math.max(0, RULES.pointsPerVoucher - b.ready),
    vouchers: state.vouchers.filter((v) => v.userId === user.id).sort((a, b2) => b2.createdAt - a.createdAt),
    luckyDraw: { month: formatMonth(Date.now()), entries, prize: RULES.luckyDrawPrize },
    leaderboard: monthStats(state).leaderboard,
  };
}

let redeeming = false;

/** Spends 100 points on a one-time Rs 10 voucher. Safe if clicked twice. */
export async function redeemVoucher() {
  if (redeeming) throw new ApiError('Your voucher is already on its way.', 'BUSY');
  redeeming = true;
  try {
    await pause(400, 700);
    const state = load(); // read fresh data, so a second tab cannot spend the same points
    const user = requireRole(state, 'student');
    const { ready } = balances(state, user.id);
    if (ready < RULES.pointsPerVoucher) {
      throw new ApiError(`You need ${RULES.pointsPerVoucher - ready} more points for a voucher.`);
    }
    const voucher = {
      code: voucherCode(state),
      userId: user.id,
      points: RULES.pointsPerVoucher,
      valueRs: RULES.voucherValueRs,
      status: 'active',
      createdAt: Date.now(),
      usedAt: null,
    };
    state.vouchers.push(voucher);
    save(state);
    return { voucher, ready: ready - RULES.pointsPerVoucher };
  } finally {
    redeeming = false;
  }
}

/** The canteen marks a voucher as used. In the demo, the student taps "Used at the canteen". */
export async function markVoucherUsed(code) {
  await pause();
  const state = load();
  const user = requireRole(state, 'student');
  const v = state.vouchers.find((x) => x.code === code && x.userId === user.id);
  if (!v) throw new ApiError('We could not find this voucher.', 'NOT_FOUND');
  if (v.status === 'used') throw new ApiError('This voucher was already used.');
  v.status = 'used';
  v.usedAt = Date.now();
  save(state);
  return v;
}

/** Updates about the student's bags, newest first. */
export async function getNotifications() {
  await pause(150, 300);
  const state = load();
  const user = requireRole(state, 'student');
  const seen = Number(localStorage.getItem(`${SEEN_KEY}-${user.id}`) || 0);
  const items = [];
  for (const d of state.drops.filter((x) => x.userId === user.id)) {
    const where = binName(state, d.binId);
    const what = `${d.bottles} bottle${d.bottles === 1 ? '' : 's'} from ${where}`;
    for (const l of state.logs.filter((x) => x.batchId === d.batchId && x.at >= d.createdAt)) {
      const text = {
        collected: `Your ${what} were collected.`,
        accepted: `Your ${what} were accepted. ${d.points} points are confirmed.`,
        processed: `Your ${what} were recycled.`,
        rejected: `The bag with your ${what} was rejected: ${l.note}. ${d.points} points were cancelled.`,
      }[l.status];
      if (text) items.push({ id: `${d.id}-${l.status}`, dropId: d.id, status: l.status, text, at: l.at, unread: l.at > seen });
    }
  }
  items.sort((a, b) => b.at - a.at);
  return items.slice(0, 12);
}

export async function markNotificationsSeen() {
  const user = sessionUser(load());
  if (user) localStorage.setItem(`${SEEN_KEY}-${user.id}`, String(Date.now()));
  emit();
}

// ---------------------------------------------------------------------------
// Public tracking: works for a drop ID or a bag ID. Never shows a name.
// ---------------------------------------------------------------------------

export async function getTrail(rawId) {
  await pause();
  const state = load();
  const id = String(rawId || '').trim().toUpperCase();
  const drop = state.drops.find((d) => d.id === id);
  const batch = drop ? batchOf(state, drop.batchId) : state.batches.find((b) => b.id === id);
  if (!batch) throw new ApiError('No drop or bag has this ID. Check it and try again.', 'NOT_FOUND');

  const depositedAt = drop ? drop.createdAt : batch.openedAt;
  const path = batch.status === 'rejected' ? ['deposited', 'collected', 'rejected'] : STATUS_ORDER;
  const steps = path.map((status) => {
    const log = status === 'deposited' ? { at: depositedAt, note: null } : logAt(state, batch.id, status);
    return { status, label: STATUS_LABELS[status], done: Boolean(log), at: log?.at ?? null, note: log?.note ?? null };
  });
  return {
    kind: drop ? 'drop' : 'batch',
    id,
    batchId: batch.id,
    binName: binName(state, batch.binId),
    bottles: drop ? drop.bottles : bottlesIn(state, batch.id),
    points: drop ? drop.points : null,
    pointsStatus: drop ? drop.pointsStatus : null,
    status: batch.status,
    statusLabel: STATUS_LABELS[batch.status],
    collectedKg: batch.collectedKg,
    rejectReason: batch.rejectReason,
    steps,
  };
}

// ---------------------------------------------------------------------------
// Collector
// ---------------------------------------------------------------------------

export async function getPickups() {
  await pause();
  const state = load();
  const user = requireRole(state, 'collector', 'admin');
  const bins = state.bins
    .filter((b) => b.active)
    .map((b) => {
      const open = openBatch(state, b.id);
      const bottles = open ? bottlesIn(state, open.id) : 0;
      return { binId: b.id, binName: b.name, batchId: open?.id || null, bottles, expectedKg: expectedKg(bottles) };
    })
    .sort((a, b) => b.bottles - a.bottles);
  return { collectorName: user.name, bins };
}

export async function getPickup(binId) {
  await pause();
  const state = load();
  requireRole(state, 'collector', 'admin');
  const bin = state.bins.find((b) => b.id === binId);
  if (!bin) throw new ApiError('We could not find this bin.', 'NOT_FOUND');
  const open = openBatch(state, bin.id);
  const bottles = open ? bottlesIn(state, open.id) : 0;
  return { binId: bin.id, binName: bin.name, batchId: open?.id || null, bottles, expectedKg: expectedKg(bottles) };
}

/** Picks up a bag: deposited -> collected. Weight is required and must be more than 0. */
export async function collectBatch({ batchId, kg }) {
  await pause(400, 700);
  const state = load();
  const user = requireRole(state, 'collector');
  const weight = round1(Number(kg));
  if (!Number.isFinite(weight) || weight <= 0) throw new ApiError('Enter the weight in kg. It must be more than 0.');
  if (weight > 50) throw new ApiError('That is too heavy for one bag. Check the weight.');
  const batch = batchOf(state, batchId);
  if (!batch) throw new ApiError('We could not find this bag.', 'NOT_FOUND');
  if (batch.status !== 'deposited') throw new ApiError('This bag was already picked up.', 'CONFLICT');
  const bottles = bottlesIn(state, batch.id);
  if (bottles === 0) throw new ApiError('This bin is empty. There is nothing to pick up yet.');
  batch.status = 'collected';
  batch.collectedKg = weight;
  state.logs.push({ batchId: batch.id, status: 'collected', by: user.id, note: `Bag weighs ${weight} kg`, at: Date.now() });
  // The bin gets a new, empty bag with a new ID straight away.
  const fresh = openNewBatch(state, batch.binId);
  save(state);
  return { batchId: batch.id, binName: binName(state, batch.binId), kg: weight, bottles, expectedKg: expectedKg(bottles), newBatchId: fresh.id };
}

// ---------------------------------------------------------------------------
// Recycler
// ---------------------------------------------------------------------------

function bagView(state, b) {
  const drops = state.drops.filter((d) => d.batchId === b.id);
  return {
    batchId: b.id,
    binName: binName(state, b.binId),
    status: b.status,
    statusLabel: STATUS_LABELS[b.status],
    collectedKg: b.collectedKg,
    acceptedKg: b.acceptedKg,
    rejectedKg: b.rejectedKg,
    rejectReason: b.rejectReason,
    bottles: drops.reduce((t, d) => t + d.bottles, 0),
    pendingPoints: drops.filter((d) => d.pointsStatus === 'pending').reduce((t, d) => t + d.points, 0),
    students: new Set(drops.map((d) => d.userId)).size,
    collectedAt: logAt(state, b.id, 'collected')?.at || null,
  };
}

export async function getBagsToCheck() {
  await pause();
  const state = load();
  requireRole(state, 'recycler', 'admin');
  const byNewest = (a, b) => (b.collectedAt || 0) - (a.collectedAt || 0);
  const waiting = state.batches.filter((b) => b.status === 'collected').map((b) => bagView(state, b)).sort(byNewest);
  const accepted = state.batches.filter((b) => b.status === 'accepted').map((b) => bagView(state, b)).sort(byNewest);
  return { waiting, accepted, waitingKg: round1(waiting.reduce((t, b) => t + b.collectedKg, 0)) };
}

export async function getBag(batchId) {
  await pause();
  const state = load();
  requireRole(state, 'recycler', 'admin');
  const b = batchOf(state, batchId);
  if (!b) throw new ApiError('We could not find this bag.', 'NOT_FOUND');
  return bagView(state, b);
}

/** collected -> accepted. Confirms every pending point in the bag. Safe if clicked twice. */
export async function acceptBatch({ batchId, acceptedKg }) {
  await pause(400, 700);
  const state = load();
  const user = requireRole(state, 'recycler');
  const b = batchOf(state, batchId);
  if (!b) throw new ApiError('We could not find this bag.', 'NOT_FOUND');
  if (b.status !== 'collected') throw new ApiError('This bag was already checked.', 'CONFLICT');
  const ok = round1(Number(acceptedKg));
  if (!Number.isFinite(ok) || ok <= 0) throw new ApiError('Usable weight must be more than 0. To refuse the bag, reject it.');
  if (ok > b.collectedKg) throw new ApiError(`Usable weight cannot be more than ${b.collectedKg} kg.`);
  b.status = 'accepted';
  b.acceptedKg = ok;
  b.rejectedKg = round1(b.collectedKg - ok);
  let confirmed = 0;
  for (const d of state.drops.filter((x) => x.batchId === b.id && x.pointsStatus === 'pending')) {
    d.pointsStatus = 'confirmed';
    confirmed += d.points;
  }
  state.logs.push({ batchId: b.id, status: 'accepted', by: user.id, note: `${ok} kg usable, ${b.rejectedKg} kg not usable`, at: Date.now() });
  save(state);
  return { ...bagView(state, b), pointsConfirmed: confirmed };
}

/** collected -> rejected. A reason is required. Pending points are cancelled. */
export async function rejectBatch({ batchId, reason }) {
  await pause(400, 700);
  const state = load();
  const user = requireRole(state, 'recycler');
  const why = String(reason || '').trim();
  if (why.length < 3) throw new ApiError('Give a reason. Students will see it.');
  const b = batchOf(state, batchId);
  if (!b) throw new ApiError('We could not find this bag.', 'NOT_FOUND');
  if (b.status !== 'collected') throw new ApiError('This bag was already checked.', 'CONFLICT');
  b.status = 'rejected';
  b.rejectReason = why;
  b.acceptedKg = 0;
  b.rejectedKg = b.collectedKg;
  let cancelled = 0;
  for (const d of state.drops.filter((x) => x.batchId === b.id && x.pointsStatus === 'pending')) {
    d.pointsStatus = 'cancelled';
    cancelled += d.points;
  }
  state.logs.push({ batchId: b.id, status: 'rejected', by: user.id, note: why, at: Date.now() });
  save(state);
  return { ...bagView(state, b), pointsCancelled: cancelled };
}

/** accepted -> processed. Only now may the bag be called recycled. */
export async function markProcessed({ batchId }) {
  await pause(400, 700);
  const state = load();
  const user = requireRole(state, 'recycler');
  const b = batchOf(state, batchId);
  if (!b) throw new ApiError('We could not find this bag.', 'NOT_FOUND');
  if (b.status !== 'accepted') {
    throw new ApiError(b.status === 'processed' ? 'This bag is already marked recycled.' : 'Accept the bag before marking it recycled.', 'CONFLICT');
  }
  b.status = 'processed';
  state.logs.push({ batchId: b.id, status: 'processed', by: user.id, note: 'Recycled into new material', at: Date.now() });
  save(state);
  return bagView(state, b);
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function getAdminStats() {
  await pause();
  const state = load();
  requireRole(state, 'admin');
  const stats = monthStats(state);
  const bins = state.bins.map((b) => {
    const open = openBatch(state, b.id);
    return { ...b, bottlesNow: open ? bottlesIn(state, open.id) : 0 };
  });
  return { ...stats, bins, assumptions: state.assumptions };
}

/** Saves the calculator numbers. Returns the new projection. */
export async function saveAssumptions(values) {
  const state = load();
  requireRole(state, 'admin');
  const clean = {};
  for (const key of Object.keys(DEFAULT_ASSUMPTIONS)) {
    const n = Number(values[key]);
    clean[key] = Number.isFinite(n) && n >= 0 ? n : DEFAULT_ASSUMPTIONS[key];
  }
  state.assumptions = clean;
  save(state);
  return { assumptions: clean, projection: projectMonth(clean) };
}

export function getProjection(assumptions) {
  return projectMonth(assumptions);
}

/** Clears every change and loads the starting demo data again. */
export async function resetDemo() {
  await pause(500, 800);
  const state = load();
  requireRole(state, 'admin');
  const fresh = buildSeed();
  localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
  Object.keys(localStorage)
    .filter((k) => k.startsWith(SEEN_KEY))
    .forEach((k) => localStorage.removeItem(k));
  emit();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Contact form (public). In the demo, messages are only saved here.
// ---------------------------------------------------------------------------

export async function sendMessage({ name, email, message }) {
  await pause(500, 800);
  const errors = {};
  if (String(name || '').trim().length < 2) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(String(email || '').trim())) errors.email = 'Enter a valid email address.';
  if (String(message || '').trim().length < 10) errors.message = 'Write at least 10 characters.';
  if (Object.keys(errors).length) {
    const err = new ApiError('Please fix the fields marked below.', 'VALIDATION');
    err.fields = errors;
    throw err;
  }
  const state = load();
  state.messages.push({ name: name.trim(), email: email.trim().toLowerCase(), message: message.trim(), createdAt: Date.now() });
  save(state);
  return { ok: true };
}

/** For QR codes: the drop page link for a bin, on whatever address the site runs. */
export function dropLinkFor(binId) {
  return `${window.location.origin}/drop/${encodeURIComponent(binId)}`;
}

export { BINS };
