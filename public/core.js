// Daypurse rules: daylight, balances, pots, summaries and statements.
// No page code in here, so the browser and the tests run the same file.
(function (root) {
  const DAY = 864e5, MIN = 6e4, RAD = Math.PI / 180;
  const FREE_POTS = 2;
  const CATEGORIES = [
    ['walk', 'Walking'], ['sport', 'Sport'], ['garden', 'Gardening'], ['play', 'Playing'],
    ['meal', 'Eating outside'], ['travel', 'Getting around'], ['work', 'Working outside'], ['other', 'Something else'],
  ];
  const catName = id => (CATEGORIES.find(c => c[0] === id) || ['', 'Something else'])[1];

  // Dates are 'YYYY-MM-DD' strings in the account's own city.
  const dayNo = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / DAY;
  const fromNo = n => new Date(n * DAY).toISOString().slice(0, 10);
  const addDays = (d, n) => fromNo(dayNo(d) + n);
  const isDate = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(dayNo(d)) && fromNo(dayNo(d)) === d;
  const fmtCache = {};
  function dateIn(tz, ms = Date.now()) {
    const f = fmtCache[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
    const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }

  // ---- Daylight (NOAA solar equations, sun's upper edge on the horizon) ----
  function solar(ms) {
    const T = (ms / DAY + 2440587.5 - 2451545) / 36525;
    const L = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
    const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const C = Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T))
      + Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * RAD) * 0.000289;
    const om = 125.04 - 1934.136 * T;
    const lam = L + C - 0.00569 - 0.00478 * Math.sin(om * RAD);
    const eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * RAD);
    const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(lam * RAD));
    const y = Math.tan(eps / 2 * RAD) ** 2;
    const eqt = 4 / RAD * (y * Math.sin(2 * L * RAD) - 2 * e * Math.sin(M * RAD)
      + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L * RAD)
      - 0.5 * y * y * Math.sin(4 * L * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD));
    return { decl, eqt };
  }
  const halfDay = (lat, decl) => {
    const c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(decl)) / (Math.cos(lat * RAD) * Math.cos(decl));
    return c <= -1 ? Infinity : c >= 1 ? 0 : Math.acos(c) / RAD * 4 * MIN;
  };
  const sunCache = new Map();
  // {rise, set} in ms (null when the sun doesn't cross the horizon), secs and min of daylight.
  function sun(city, date) {
    const key = city.id + date;
    if (sunCache.has(key)) return sunCache.get(key);
    let noon = dayNo(date) * DAY + 12 * 60 * MIN - city.lon * 4 * MIN;
    const off = dayNo(date) - dayNo(dateIn(city.tz, noon));   // cities near the date line
    noon += off * DAY;
    noon -= solar(noon).eqt * MIN;
    const h = halfDay(city.lat, solar(noon).decl);
    let r;
    if (h === Infinity) r = { rise: null, set: null, secs: 86400, min: 1440 };
    else if (h === 0) r = { rise: null, set: null, secs: 0, min: 0 };
    else {
      const edge = s => {
        let t = noon + s * h;
        for (let i = 0; i < 2; i++) { const x = halfDay(city.lat, solar(t).decl); if (isFinite(x) && x) t = noon + s * x; }
        return t;
      };
      const rise = edge(-1), set = edge(1), secs = Math.min(86400, Math.round((set - rise) / 1000));
      r = { rise, set, secs, min: Math.round(secs / 60) };
    }
    sunCache.set(key, r);
    return r;
  }

  // ---- The account ----
  const cityById = id => root.CITIES.find(c => c.id === id);
  function newAccount({ name = '', city, today }) {
    return { v: 1, name, opened: today, cities: [{ from: today, id: city }], spends: [], pots: [], moves: [],
      notice: true, cover: { color: 'sunrise', art: 'plain' } };
  }
  function cityOn(a, date) {
    let id = a.cities[0].id;
    for (const c of a.cities) if (c.from <= date) id = c.id;
    return cityById(id);
  }
  // The account's date follows its own city, wherever the device is.
  function today(a, ms = Date.now()) {
    let d = dateIn(cityById(a.cities[0].id).tz, ms);
    for (const c of a.cities) { const t = dateIn(cityById(c.id).tz, ms); if (c.from <= t) d = t; }
    return d < a.opened ? a.opened : d;
  }
  const deposit = (a, date) => sun(cityOn(a, date), date).min;
  function deposits(a, from, to) {
    const out = [];
    for (let n = Math.max(dayNo(a.opened), dayNo(from)); n <= dayNo(to); n++) { const d = fromNo(n); out.push({ date: d, min: deposit(a, d) }); }
    return out;
  }
  const sum = (xs, f) => xs.reduce((t, x) => t + f(x), 0);
  const potBalance = (a, id) => sum(a.moves.filter(m => m.pot === id), m => m.min) - sum(a.spends.filter(s => s.pot === id), s => s.min);
  const openPots = a => a.pots.filter(p => !p.closed);
  function balance(a, day) {
    const deposited = sum(deposits(a, a.opened, day), d => d.min), spent = sum(a.spends, s => s.min);
    const inPots = sum(a.pots, p => potBalance(a, p.id));
    return { deposited, spent, inPots, total: deposited - spent, available: deposited - spent - inPots };
  }
  const whole = n => Number.isInteger(n) && n > 0;
  const fmt = n => n.toLocaleString('en-US');

  // Each check returns '' when the action is allowed, or the reason it isn't.
  function checkSpend(a, day, s, replacing) {
    const b = { ...a, spends: a.spends.filter(x => x.id !== replacing) };
    if (!whole(s.min)) return 'Enter a whole number of minutes, 1 or more.';
    if (!isDate(s.date)) return 'Choose a date.';
    if (s.date > day) return "That date hasn't happened yet.";
    if (s.date < a.opened) return 'That date is before you opened the account.';
    const left = deposit(b, s.date) - sum(b.spends.filter(x => x.date === s.date), x => x.min);
    if (s.min > left) return left > 0
      ? `That day has ${fmt(left)} minutes of daylight left to spend.`
      : 'All of that day\'s daylight is already spent.';
    const have = s.pot ? potBalance(b, s.pot) : balance(b, day).available;
    if (s.min > have) return s.pot
      ? `That pot holds ${fmt(have)} minutes.`
      : `You have ${fmt(have)} minutes available. Move some back from a pot first.`;
    return '';
  }
  function checkMove(a, day, pot, min) {
    if (!Number.isInteger(min) || !min) return 'Enter a whole number of minutes, 1 or more.';
    if (min > 0) { const have = balance(a, day).available; if (min > have) return `You have ${fmt(have)} minutes available.`; }
    else { const have = potBalance(a, pot); if (-min > have) return `That pot holds ${fmt(have)} minutes.`; }
    return '';
  }
  const checkNewPot = (a, paid) => paid || openPots(a).length < FREE_POTS ? '' : `The free account has ${FREE_POTS} pots. The paid plan has as many as you like.`;

  function byCategory(spends) {
    return CATEGORIES.map(([id, name]) => ({ id, name, min: sum(spends.filter(s => s.cat === id), s => s.min) }))
      .filter(c => c.min).sort((x, y) => y.min - x.min);
  }
  const monthEnd = ym => fromNo(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0) / DAY);
  function month(a, ym, day) {
    const end = monthEnd(ym) < day ? monthEnd(ym) : day;
    const spends = a.spends.filter(s => s.date.startsWith(ym));
    const days = deposits(a, ym + '-01', end).map(d => ({ ...d, spent: sum(spends.filter(s => s.date === d.date), s => s.min) }));
    return { days, deposited: sum(days, d => d.min), spent: sum(spends, s => s.min), cats: byCategory(spends) };
  }
  const extreme = (days, f) => days.reduce((b, d) => !b || f(d.secs ?? d.min, b.secs ?? b.min) ? d : b, null);
  function yearOf(a, year, day) {
    const y = String(year), end = y + '-12-31' < day ? y + '-12-31' : day;
    const days = deposits(a, y + '-01-01', end).map(d => ({ ...d, secs: sun(cityOn(a, d.date), d.date).secs }));
    const spends = a.spends.filter(s => s.date.startsWith(y));
    const upTo = d => sum(deposits(a, a.opened, d), x => x.min) - sum(a.spends.filter(s => s.date <= d), s => s.min);
    const before = addDays(y + '-01-01', -1);
    return {
      from: days[0]?.date, to: end, days: days.length,
      months: months(y, days, spends), deposited: sum(days, d => d.min), spent: sum(spends, s => s.min),
      opening: before >= a.opened ? upTo(before) : 0, closing: upTo(end),
      longest: extreme(days, (p, q) => p > q), shortest: extreme(days, (p, q) => p < q), cats: byCategory(spends),
    };
  }
  function giftYear(city, year, special) {
    const days = [];
    for (let d = year + '-01-01'; d.startsWith(String(year)); d = addDays(d, 1)) days.push({ date: d, min: sun(city, d).min, secs: sun(city, d).secs });
    return { months: months(String(year), days, []), deposited: sum(days, d => d.min), days: days.length,
      longest: extreme(days, (p, q) => p > q), shortest: extreme(days, (p, q) => p < q),
      special: special ? { date: special, ...sun(city, special) } : null };
  }
  const months = (y, days, spends) => Array.from({ length: 12 }, (_, i) => {
    const k = `${y}-${String(i + 1).padStart(2, '0')}`;
    return { ym: k, deposited: sum(days.filter(d => d.date.startsWith(k)), d => d.min), spent: sum(spends.filter(s => s.date.startsWith(k)), s => s.min) };
  });

  // Reads a backup, keeping only well-formed records. Throws when it isn't one.
  function restore(text) {
    let a; try { a = JSON.parse(text); } catch { throw Error("That isn't a Daypurse backup."); }
    const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
    if (!a || a.v !== 1 || !isDate(a.opened) || !Array.isArray(a.cities)) throw Error("That isn't a Daypurse backup.");
    const cities = a.cities.filter(c => c && isDate(c.from) && cityById(c.id)).map(c => ({ from: c.from, id: c.id })).sort((x, y) => x.from < y.from ? -1 : 1);
    if (!cities.length) throw Error('That backup has no city in it.');
    const list = x => Array.isArray(x) ? x.filter(Boolean) : [];
    const pots = list(a.pots).filter(p => p.id && p.name).map(p => ({ id: str(p.id, 40), name: str(p.name, 40), goal: whole(p.goal) ? p.goal : 0, ...(isDate(p.closed) && { closed: p.closed }) }));
    const known = id => pots.some(p => p.id === id);
    const out = {
      v: 1, name: str(a.name, 60), opened: a.opened, cities, pots, notice: a.notice !== false,
      spends: list(a.spends).filter(s => whole(s.min) && isDate(s.date) && s.date >= a.opened).map(s => ({
        id: str(s.id, 40), date: s.date, min: s.min, cat: CATEGORIES.some(c => c[0] === s.cat) ? s.cat : 'other', note: str(s.note, 80), pot: known(s.pot) ? s.pot : '' })),
      moves: list(a.moves).filter(m => Number.isInteger(m.min) && isDate(m.date) && known(m.pot)).map(m => ({ id: str(m.id, 40), date: m.date, pot: m.pot, min: m.min })),
      cover: { color: str(a.cover?.color, 20) || 'sunrise', art: str(a.cover?.art, 20) || 'plain' },
    };
    const day = today(out), b = balance(out, day);
    if (b.available < 0 || pots.some(p => potBalance(out, p.id) < 0)) throw Error("The minutes in that backup don't add up, so it wasn't loaded.");
    return out;
  }

  // ---- Paid plan ----
  const money = (cents, cur = 'usd') => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(cents / 100);
  // Shown beside the consent box, and stored with the subscription as the record of what was agreed.
  const renewalTerms = (interval, cents, cur) =>
    `I agree to pay ${money(cents, cur)} now, and ${money(cents, cur)} every ${interval} after that until I cancel. The plan renews automatically. I can cancel online at any time from the Plan page and keep the paid features until the end of the period I've paid for.`;
  const isPaid = (plan, ms = Date.now()) => !!plan && plan.active === true && ms < plan.until + 3 * DAY;

  const api = { DAY, FREE_POTS, CATEGORIES, catName, dayNo, addDays, isDate, dateIn, sun, cityById, cityOn, newAccount, today, deposit, deposits,
    potBalance, openPots, balance, checkSpend, checkMove, checkNewPot, month, monthEnd, yearOf, giftYear, restore, money, renewalTerms, isPaid, fmt };
  root.Core = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
