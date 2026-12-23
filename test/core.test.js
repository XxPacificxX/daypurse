const test = require('node:test'), assert = require('node:assert/strict');
require('../public/cities.js'); const K = require('../public/core.js');
const NY = 'new-york-new-york', near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not within ${t} of ${b}`);
const open = (day = '2026-12-01', city = NY) => K.newAccount({ city, today: day });

test('daylight matches published sunrise and sunset times', () => {
  near(K.sun(K.cityById(NY), '2026-12-21').min, 555, 1); near(K.sun(K.cityById(NY), '2026-06-21').min, 906, 1);
  near(K.sun(K.cityById('london-united-kingdom'), '2026-12-21').min, 470, 1);
});
test('polar days and nights pay 1,440 and 0', () => {
  assert.equal(K.sun(K.cityById('utqiagvik-alaska'), '2026-12-22').min, 0); assert.equal(K.sun(K.cityById('utqiagvik-alaska'), '2026-06-21').min, 1440);
});
test('every city has sensible daylight on every day of a year', () => {
  for (const c of CITIES) { let total = 0; for (let d = '2027-01-01'; d < '2028'; d = K.addDays(d, 1)) { const s = K.sun(c, d); assert.ok(s.min >= 0 && s.min <= 1440); if (s.rise && s.min < 1200) assert.equal(K.dateIn(c.tz, (s.rise + s.set) / 2), d, c.label + d); total += s.min; } assert.ok(total > 260000 && total < 290000, c.label + total); }
});
test('deposits grow after the winter solstice in the north and shrink in the south', () => {
  const d = (id, x) => K.sun(K.cityById(id), x).secs; assert.ok(d(NY, '2026-12-23') > d(NY, '2026-12-22')); assert.ok(d('sydney-australia', '2026-12-24') < d('sydney-australia', '2026-12-22'));
});
test('the balance is deposits less spending, and pots hold part of it', () => {
  const a = open(), t = '2026-12-03', dep = ['01', '02', '03'].reduce((s, d) => s + K.sun(K.cityById(NY), '2026-12-' + d).min, 0);
  a.spends.push({ id: '1', date: t, min: 60, cat: 'walk', pot: '' }); a.pots.push({ id: 'p', name: 'Beach', goal: 0 }); a.moves.push({ id: 'm', date: t, pot: 'p', min: 100 });
  assert.deepEqual(K.balance(a, t), { deposited: dep, spent: 60, inPots: 100, total: dep - 60, available: dep - 160 });
  a.spends.push({ id: '2', date: t, min: 40, cat: 'walk', pot: 'p' }); assert.equal(K.potBalance(a, 'p'), 60); assert.equal(K.balance(a, t).available, dep - 160);
});
test('spending is limited by the day, the balance and the dates', () => {
  const a = open(), t = '2026-12-02', s = (min, date = t, pot = '') => K.checkSpend(a, t, { min, date, pot }), cap = K.deposit(a, t);
  assert.equal(s(cap), ''); assert.match(s(cap + 1), /left to spend/); assert.match(s(0), /whole number/); assert.match(s(1.5), /whole number/); assert.match(s(5, '2026-12-03'), /hasn't happened/); assert.match(s(5, '2026-11-30'), /before you opened/); assert.match(s(5, 'x'), /Choose a date/);
  a.spends.push({ id: '1', date: t, min: cap, cat: 'walk', pot: '' }); assert.match(s(1), /already spent/); assert.equal(K.checkSpend(a, t, { min: 10, date: t, pot: '' }, '1'), '');
  a.pots.push({ id: 'p', name: 'B' }); a.moves.push({ pot: 'p', min: K.balance(a, t).available, date: t }); assert.match(s(5, '2026-12-01'), /Move some back/); assert.equal(s(5, '2026-12-01', 'p'), '');
});
test('pots cannot be overfilled, overdrawn, or exceed two on the free account', () => {
  const a = open(), t = '2026-12-01', all = K.balance(a, t).available; a.pots.push({ id: 'p', name: 'A' });
  assert.equal(K.checkMove(a, t, 'p', all), ''); assert.match(K.checkMove(a, t, 'p', all + 1), /available/); assert.match(K.checkMove(a, t, 'p', -1), /holds 0/);
  assert.equal(K.checkNewPot(a, false), ''); a.pots.push({ id: 'q', name: 'B' }); assert.match(K.checkNewPot(a, false), /2 pots/); assert.equal(K.checkNewPot(a, true), ''); a.pots[0].closed = t; assert.equal(K.checkNewPot(a, false), '');
});
test('a new city starts on its date and leaves old deposits alone', () => {
  const a = open(), before = K.deposit(a, '2026-12-05'); a.cities.push({ from: '2026-12-06', id: 'miami-florida' });
  assert.equal(K.deposit(a, '2026-12-05'), before); assert.equal(K.deposit(a, '2026-12-06'), K.sun(K.cityById('miami-florida'), '2026-12-06').min);
});
test('the day follows the account\'s city, not the device', () => {
  const at = Date.UTC(2026, 11, 23, 1, 0); assert.equal(K.today(open('2026-12-01'), at), '2026-12-22'); assert.equal(K.today(open('2026-12-01', 'tokyo-japan'), at), '2026-12-23');
});
test('a year adds up across its months and into the next year', () => {
  const a = open('2026-11-20'); a.spends.push({ id: '1', date: '2026-12-10', min: 45, cat: 'walk', pot: '' });
  const y = K.yearOf(a, 2026, '2027-02-01'), z = K.yearOf(a, 2027, '2027-02-01');
  assert.equal(y.months.reduce((s, m) => s + m.deposited, 0), y.deposited); assert.equal(y.days, 42); assert.equal(y.closing, y.deposited - 45); assert.equal(z.opening, y.closing); assert.equal(y.shortest.date, '2026-12-21');
  const g = K.giftYear(K.cityById(NY), 2024, '2024-02-29'); assert.equal(g.days, 366); assert.equal(g.special.date, '2024-02-29');
});
test('backups come back the same, and bad ones are refused', () => {
  const a = open(); a.name = 'A <b>'; a.pots.push({ id: 'p', name: 'B', goal: 5 }); a.moves.push({ id: 'm', date: '2026-12-01', pot: 'p', min: 9 }); a.spends.push({ id: 's', date: '2026-12-01', min: 5, cat: 'walk', note: '', pot: 'p' });
  assert.deepEqual(K.restore(JSON.stringify(a)), a);
  for (const bad of ['', '{}', 'null', '[]', '{"v":1,"opened":"2026-12-01","cities":[]}']) assert.throws(() => K.restore(bad));
  assert.throws(() => K.restore(JSON.stringify({ ...a, moves: [{ id: 'm', date: '2026-12-01', pot: 'p', min: 1e9 }] })), /add up/);
});
test('the paid plan runs until its period ends, with three days to spare for failed checks', () => {
  const now = 1e12; assert.ok(K.isPaid({ active: true, until: now }, now)); assert.ok(!K.isPaid({ active: true, until: now - 4 * K.DAY }, now)); assert.ok(!K.isPaid({ active: false, until: now + 1 }, now)); assert.ok(!K.isPaid(null));
});
