{
const C = window.DAYPURSE, K = window.Core, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n = K.fmt, uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const hm = m => { const h = Math.floor(m / 60), r = m % 60; return [h && `${n(h)} h`, (r || !h) && `${r} min`].filter(Boolean).join(' '); };
const mins = m => `${n(m)} ${m === 1 ? 'minute' : 'minutes'}`;
const day = (d, o = { month: 'long', day: 'numeric' }) => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const fullDay = d => day(d, { month: 'long', day: 'numeric', year: 'numeric' });
const price = i => K.money(C[i], C.currency);
const saving = Math.round((1 - C.year / (C.month * 12)) * 100);

// ---- Saved state ----
const KEY = 'daypurse.v1', PLAN = 'daypurse.plan', PREVIEW_PAID = 'daypurse.previewPaid';
let canSave = true;
const read = k => { try { return localStorage.getItem(k); } catch { canSave = false; return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { canSave = false; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
let acct = parse(read(KEY)), plan = parse(read(PLAN)), previewPaid = read(PREVIEW_PAID) === '1', undo = null;
if (acct && acct.v !== 1) acct = null;
const paid = () => C.live ? K.isPaid(plan) : previewPaid;
const save = () => write(KEY, JSON.stringify(acct));
function change(fn, said) {               // every account change goes through here, so each one can be undone
  undo = JSON.stringify(acct); fn(acct); save(); render(); if (said) toast(said, true);
}
let toastTimer;
function toast(text, canUndo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(text)}</span>${canUndo ? '<button class="text" data-do="undo">Undo</button>' : '<span></span>'}`;
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 7000);
}

// ---- Drawings ----
const LOGO = '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M15 31a17 17 0 0 1 34 0z" fill="var(--c-dot)"/><path d="M11 30h42c10 10 11 28-7 28H18C0 58 1 40 11 30z" fill="var(--c-ink)"/><path d="M9 30h46" stroke="var(--c-bg)" stroke-width="7"/><path d="M8 30h48" stroke="var(--c-ink)" stroke-width="3.5" stroke-linecap="round"/></svg>';
function purse(min) {
  const cy = 262 - min / 1440 * 200, rays = Array.from({ length: 15 }, (_, i) => {
    const a = (-168 + i * 156 / 14) * Math.PI / 180, r = i % 2 ? 178 : 200, x = Math.cos(a), y = Math.sin(a);
    return `M${(280 + x * 136).toFixed(1)} ${(cy + y * 136).toFixed(1)}L${(280 + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`;
  }).join('');
  return `<svg viewBox="0 -40 560 520" role="img" aria-label="A purse with the sun rising out of it. The sun sits higher on longer days.">
  <defs><clipPath id="above"><path d="M0 -80H560V262H0z"/></clipPath><clipPath id="body"><path d="M88 258C30 330 24 480 118 480H442C536 480 530 330 472 258Z"/></clipPath></defs>
  <path d="M92 262C100 150 190 118 280 118S460 150 468 262Z" fill="#6e2a62"/><path d="M116 262C124 172 200 142 280 142S436 172 444 262Z" fill="#8f3a63"/>
  <g clip-path="url(#above)"><g class="rise"><path d="${rays}" stroke="#ff5436" stroke-width="12" stroke-linecap="round"/><circle cx="280" cy="${cy}" r="112" fill="#ff5436"/><path d="M280 ${cy - 112}a112 112 0 0 0-104 153a126 126 0 0 1 150-143a112 112 0 0 0-46-10z" fill="#ff8a5c"/></g></g>
  <path d="M92 262C100 150 190 118 280 118S460 150 468 262" fill="none" stroke="#fff" stroke-width="0"/>
  <g clip-path="url(#body)"><path d="M0 240H560V480H0z" fill="#3b1238"/><path d="M360 240C420 330 420 420 350 480H560V240z" fill="#2a0b28"/><path d="M96 290C64 350 62 410 84 450" fill="none" stroke="#6e2a62" stroke-width="12" stroke-linecap="round"/>
  <path d="M150 300C130 360 132 430 150 480M215 304C204 360 204 430 214 480M280 306V480M345 304C356 360 356 430 346 480M410 300C430 360 428 430 410 480" fill="none" stroke="#54204e" stroke-width="5"/></g>
  <path d="M82 262H478" stroke="#fff" stroke-width="24" stroke-linecap="round"/><path d="M82 270H478" stroke="#e9cfe2" stroke-width="7" stroke-linecap="round"/>
  <circle cx="262" cy="252" r="19" fill="#fff"/><circle cx="298" cy="252" r="19" fill="#ffe08a"/><path d="M250 258a14 14 0 0 0 22 4M286 258a14 14 0 0 0 22 4" stroke="#2d0d2b55" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
// Six months either side of a date, so today is always in the middle.
function curve(city, date) {
  const pts = []; for (let i = -182; i <= 182; i += 2) pts.push(K.sun(city, K.addDays(date, i)).min);
  const top = Math.max(...pts, 60) * 1.32, x = i => i / (pts.length - 1) * 1000, y = m => 190 - m / top * 190;
  const now = K.sun(city, date).min, ticks = [];
  for (let i = -160; i <= 170; i++) { const d = K.addDays(date, i); if (d.endsWith('-01') && Math.abs(i) > 22) ticks.push([(i + 182) / 364 * 100, day(d, { month: 'short' })]); }
  return `<div class="curve" role="img" aria-label="Daylight in ${esc(city.label)} from six months ago to six months ahead. Today is ${hm(now)}.">
  <svg viewBox="0 0 1000 190" preserveAspectRatio="none" aria-hidden="true"><path d="M0 190L${pts.map((m, i) => `${x(i).toFixed(1)} ${y(m).toFixed(1)}`).join('L')}L1000 190Z" fill="var(--c-hill)"/></svg>
  <i style="top:${y(now) / 1.9}%"></i><b style="top:${y(now) / 1.9}%">Today, ${hm(now)}</b>${ticks.map(([p, l]) => `<span style="left:${p}%">${l}</span>`).join('')}</div>`;
}
const COVERS = { sunrise: ['Sunrise', '#ffc629', '#2d0d2b', '#ff9d1c', '#ff5436'], noon: ['Noon', '#86d3f7', '#0e2b40', '#4fb0e0', '#fff27a'], dusk: ['Dusk', '#ff9d8c', '#2d0d2b', '#f4715f', '#fff0b8'],
  night: ['Night', '#3b1238', '#ffe9b8', '#64285c', '#ffc629'], meadow: ['Meadow', '#bfe07a', '#1b3312', '#8fc746', '#ff5436'], snow: ['Snow', '#f1f4fb', '#23234a', '#cfd8f0', '#ff5436'] };
const ART = { plain: ['Plain', ''],
  rays: ['Rays', Array.from({ length: 18 }, (_, i) => { const a = i * 20 * Math.PI / 180, b = a + .17; return `<path d="M700 60L${700 + 1400 * Math.cos(a)} ${60 + 1400 * Math.sin(a)}L${700 + 1400 * Math.cos(b)} ${60 + 1400 * Math.sin(b)}Z"/>`; }).join('')],
  waves: ['Waves', Array.from({ length: 9 }, (_, i) => `<path d="M-20 ${i * 55}${'q50 -40 100 0t100 0'.repeat(6)}" fill="none" stroke="currentColor" stroke-width="13"/>`).join('')],
  dots: ['Dots', Array.from({ length: 96 }, (_, i) => `<circle cx="${(i % 16) * 68 + (Math.floor(i / 16) % 2) * 34}" cy="${Math.floor(i / 16) * 74 + 20}" r="13"/>`).join('')] };
const art = id => ART[id]?.[1] ? `<svg class="cover" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" fill="currentColor" aria-hidden="true">${ART[id][1]}</svg>` : '';
const coverOf = () => paid() && acct && COVERS[acct.cover?.color] ? acct.cover : { color: 'sunrise', art: 'plain' };
function paint(cover) {
  const [, bg, ink, hill, dot] = COVERS[cover.color], r = document.documentElement.style;
  r.setProperty('--c-bg', bg); r.setProperty('--c-ink', ink); r.setProperty('--c-hill', hill); r.setProperty('--c-dot', dot);
}
function jar(p, bal) {
  const f = p.goal ? Math.min(1, bal / p.goal) : bal ? .5 : 0, y = 138 - f * 104;
  return `<svg viewBox="0 0 240 150" role="img" aria-label="${p.goal ? Math.round(bal / p.goal * 100) + ' percent of the goal' : mins(bal)}"><defs><clipPath id="j${esc(p.id)}"><path d="M66 30h108c14 14 18 28 18 46 0 34-14 66-40 66H88c-26 0-40-32-40-66 0-18 4-32 18-46z"/></clipPath></defs>
  <g clip-path="url(#j${esc(p.id)})"><path d="M0 0h240v150H0z" fill="light-dark(#fff,#4a2147)"/><path d="M0 ${y}q30 -9 60 0t60 0t60 0t60 0V150H0z" fill="#ffc629"/><path d="M160 0q34 70 -14 150h90V0z" fill="#2d0d2b" opacity=".08"/></g>
  <path d="M66 30h108c14 14 18 28 18 46 0 34-14 66-40 66H88c-26 0-40-32-40-66 0-18 4-32 18-46z" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M58 24h124" stroke="var(--ink)" stroke-width="13" stroke-linecap="round"/></svg>`;
}

// ---- Shared pieces ----
const US = c => c.lat && /^(America|Pacific\/Honolulu)/.test(c.tz) && !/Canada|Mexico|Peru|Chile|Brazil|Argentina|Colombia|Ecuador/.test(c.region);
const cityOptions = sel => [['United States', US], ['Everywhere else', c => !US(c)]].map(([l, f]) => `<optgroup label="${l}">${CITIES.filter(f).map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}</optgroup>`).join('');
const guessCity = () => {                 // from the browser's time zone only
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '', same = CITIES.filter(c => c.tz === tz), name = tz.split('/').pop().replace(/_/g, ' ');
  return (same.find(c => c.name === name) || same[0] || CITIES.find(c => c.id === 'new-york-new-york')).id;
};
const versus = (city, date, was = city) => {
  const d = K.sun(city, date).secs - K.sun(was, K.addDays(date, -1)).secs, a = Math.abs(d);
  if (!a) return "the same as yesterday's";
  const t = a < 60 ? `${a} second${a === 1 ? '' : 's'}` : `${Math.floor(a / 60)} min${a % 60 ? ` ${a % 60} s` : ''}`;
  return `${t} ${d > 0 ? 'more' : 'less'} than yesterday's`;
};
const planTable = cta => `<div class="plans"><div><h3>Free</h3><p class="price">$0</p><ul><li>A deposit every day</li><li>Your outdoor log and balance</li><li>This month's summary</li><li>${K.FREE_POTS} pots</li><li>Backup and restore</li></ul></div>
  <div><h3>Paid plan</h3><p class="price">${price('month')} a month</p><p>or ${price('year')} a year, which is ${saving}% less over 12 months</p><ul><li>Everything in the free account</li><li>As many pots as you like</li><li>Summaries for every month</li><li>Colors and patterns for your account</li><li>Yearly statements to print, for you or as gifts</li></ul>${cta}</div></div>
  <p class="small soft" style="margin-top:16px">The paid plan renews automatically until you cancel, which you can do online at any time.${C.live ? '' : ' Prices are provisional.'}</p>`;

// ---- Views ----
let pickCity = guessCity();
const landingBits = () => { const c = K.cityById(pickCity), d = K.dateIn(c.tz); return { c, d, s: K.sun(c, d) }; };
const feed = (c, d) => Array.from({ length: 5 }, (_, i) => K.addDays(d, -i)).map((x, i) => `<li class="item in"><div>${i ? day(x, { weekday: 'long' }) : 'Today'} <span class="soft small">${versus(c, x).replace("yesterday's", 'the day before')}</span></div><b>+${n(K.sun(c, x).min)}</b></li>`).join('');
function home() {
  const { c, d, s } = landingBits();
  return `<section class="hero"><div class="band landing"><div class="copy"><h1>An account that fills with daylight</h1>
  <p>Every day, the minutes between sunrise and sunset in your city are paid in. You spend them on time outdoors, or save them for something good.</p>
  <form id="open"><label for="city">Your city, or the nearest one<select id="city">${cityOptions(pickCity)}</select></label>
  <p style="margin:0" id="first" aria-live="polite">Today's deposit would be <strong>${mins(s.min)}</strong>, ${versus(c, d)}.</p>
  <div class="row"><button>Open a free account</button>${acct ? '<a class="btn line" href="#account" style="background:none;color:inherit">Go to my account</a>' : '<button type="button" class="line" data-do="sample">Look around a sample</button>'}</div>
  <p class="small" style="margin:0">For adults 18 and over. By opening an account you agree to the <a href="#terms">terms</a>. There's no sign-up, and your account stays on your device.</p></form></div><div id="pic">${purse(s.min)}</div></div></section>
  <section class="band two"><div><h2>The balance follows the seasons</h2><p>Deposits shrink toward the winter solstice and grow again after it. Cloudy days still count in full.</p><p>Unspent minutes carry over and never expire. There is no interest, and no way to go overdrawn.</p></div><ul class="log" id="feed" aria-label="Recent deposits">${feed(c, d)}</ul></section>
  <section class="band tint"><div class="steps"><div><p class="n">Spend</p><p>Log a walk, an hour in the garden or lunch outside. A day's spending can't be more than that day's daylight.</p></div><div><p class="n">Save</p><p>Put minutes in a pot for a picnic or a beach day, and take them back whenever you like.</p></div><div><p class="n">Look back</p><p>See where your outdoor time went each month, and print the whole year as a statement.</p></div></div></section>
  <section class="band"><h2>Free every day, with a paid plan for extras</h2>${planTable('<a class="btn" href="#plan">See the paid plan</a>')}</section>
  <section class="band two" style="padding-top:0"><div><h2>A year of daylight, on paper</h2><p>The paid plan makes a yearly statement of your own account. You can also make one for somebody else, with their city, their year and a date that matters to them.</p><p><a href="#statement">See a sample statement</a></p></div>
  <div><h2>Questions</h2><details><summary>Is this a real bank?</summary><p>No. Minutes have no cash value and no real money is held. The only payment is for the optional paid plan.</p></details>
  <details><summary>Where is my account kept?</summary><p>In this browser, on this device. We can't see it. Save a backup from Account details if you want to move it or keep it safe.</p></details>
  <details><summary>Do you track my location?</summary><p>No. You pick a city from a list, and the daylight is worked out from that.</p></details>
  <details><summary>How do I cancel the paid plan?</summary><p>Press Cancel plan on the Plan page. You keep the paid features until the end of the period you've paid for, and your account stays open.</p></details></div></section>`;
}

const form = { min: '', cat: 'walk', date: '', pot: '', note: '', editing: '', err: '' };
let shown = 7, filter = '';
function account() {
  const t = K.today(acct), b = K.balance(acct, t), c = K.cityOn(acct, t), s = K.sun(c, t), fresh = acct.opened === t, was = fresh ? c : K.cityOn(acct, K.addDays(t, -1));
  const notice = acct.notice && acct.seen !== t;
  return `<section class="hero balance band">${art(coverOf().art)}
  ${acct.sample ? '<div class="note"><p>This is a sample account. Change anything you like.</p><button class="text" data-do="own">Open your own</button></div>' : ''}
  ${notice ? `<div class="note" role="status"><p>${fresh ? `Welcome. Your first deposit is in: ${mins(s.min)} of daylight.` : `Today's deposit is in: ${mins(s.min)}. That's ${versus(c, t, was)}.`}</p><button class="text" data-do="seen">Dismiss</button></div>` : ''}
  <div class="top"><div><h1 style="font-size:20px">${acct.name ? esc(acct.name) + "'s available minutes" : 'Available minutes'}</h1><div class="big">${n(b.available)}<small>min</small></div></div>
  <dl class="facts"><div><dt>That's about</dt><dd>${hm(b.available)}</dd></div><div><dt>In pots</dt><dd>${n(b.inPots)}</dd></div><div><dt>Paid in today</dt><dd>+${n(s.min)}</dd></div><div><dt>${esc(c.name)} sun</dt><dd>${s.rise ? `${clock(s.rise, c)} to ${clock(s.set, c)}` : s.min ? 'Up all day' : 'Down all day'}</dd></div></dl></div>
  ${curve(c, t)}</section>
  <section class="band two"><div class="stay">${spendForm(t)}</div><div><h2>Activity</h2>${activity(t)}</div></section>`;
}
const clock = (ms, c) => new Date(ms).toLocaleTimeString('en-US', { timeZone: c.tz, hour: 'numeric', minute: '2-digit' });
function spendForm(t) {
  const pots = K.openPots(acct), date = form.date || t;
  return `<h2>${form.editing ? 'Change this entry' : 'Spend minutes outdoors'}</h2><form id="spend" novalidate>
  <div><label for="s-min">Minutes</label><div class="row" style="margin-top:6px"><input id="s-min" type="number" inputmode="numeric" min="1" max="1440" value="${esc(form.min)}" style="flex:1 1 110px;width:110px"><div class="chips">${[15, 30, 60, 90].map(m => `<button type="button" data-do="preset" data-v="${m}">${m}</button>`).join('')}</div></div></div>
  <fieldset><legend style="font:600 16px Figtree,sans-serif;margin-bottom:8px">What was it?</legend><div class="chips">${K.CATEGORIES.map(([id, l]) => `<label><input type="radio" name="cat" id="s-${id}" value="${id}"${form.cat === id ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
  <div class="row"><label for="s-date">Day<input id="s-date" type="date" min="${acct.opened}" max="${t}" value="${date}"></label>
  ${pots.length ? `<label for="s-pot">Take it from<select id="s-pot"><option value="">Available (${n(K.balance(acct, t).available)})</option>${pots.map(p => `<option value="${esc(p.id)}"${form.pot === p.id ? ' selected' : ''}>${esc(p.name)} (${n(K.potBalance(acct, p.id))})</option>`).join('')}</select></label>` : ''}</div>
  <label for="s-note">Note, if you want one<input id="s-note" maxlength="80" value="${esc(form.note)}" autocomplete="off"></label>
  <p class="err" role="alert">${esc(form.err)}</p><div class="row"><button>${form.editing ? 'Save the change' : 'Spend minutes'}</button>${form.editing ? '<button type="button" class="line" data-do="stop-edit">Keep it as it was</button>' : ''}</div></form>`;
}
function activity(t) {
  const used = K.CATEGORIES.filter(([id]) => acct.spends.some(s => s.cat === id)), days = K.deposits(acct, acct.opened, t).reverse();
  const rows = days.filter(d => !filter || acct.spends.some(s => s.date === d.date && s.cat === filter));
  const pot = id => acct.pots.find(p => p.id === id)?.name;
  return `${used.length > 1 ? `<label for="filter" class="small">Show<select id="filter"><option value="">Everything</option>${used.map(([id, l]) => `<option value="${id}"${filter === id ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
  <ul class="log">${rows.slice(0, shown).map(d => {
    const out = acct.spends.filter(s => s.date === d.date && (!filter || s.cat === filter)).reverse(), mv = filter ? [] : acct.moves.filter(m => m.date === d.date).reverse();
    return `<li class="day">${d.date === t ? 'Today' : d.date === K.addDays(t, -1) ? 'Yesterday' : day(d.date, { weekday: 'short', month: 'long', day: 'numeric' })}</li>`
    + out.map(s => `<li class="item"><div>${K.catName(s.cat)}${s.note ? ` <span class="soft">${esc(s.note)}</span>` : ''}${s.pot ? ` <span class="soft small">from ${esc(pot(s.pot))}</span>` : ''}</div><b>−${n(s.min)}</b><div class="acts"><button class="text" data-do="edit" data-id="${esc(s.id)}" aria-label="Change ${K.catName(s.cat)}, ${mins(s.min)}">Change</button><button class="text" data-do="remove" data-id="${esc(s.id)}" aria-label="Remove ${K.catName(s.cat)}, ${mins(s.min)}">Remove</button></div></li>`).join('')
    + mv.map(m => `<li class="item"><div>${m.min > 0 ? 'Moved into' : 'Moved back from'} ${esc(pot(m.pot))}</div><b class="soft">${n(Math.abs(m.min))}</b></li>`).join('')
    + (filter ? '' : `<li class="item in"><div>Daylight in ${esc(K.cityOn(acct, d.date).name)}</div><b>+${n(d.min)}</b></li>`);
  }).join('')}</ul>${rows.length > shown ? '<p style="margin-top:16px"><button class="line" data-do="more">Show older days</button></p>' : ''}`;
}

let potErr = {};
function pots() {
  const t = K.today(acct), b = K.balance(acct, t), open = K.openPots(acct), stop = K.checkNewPot(acct, paid()), extra = !paid() ? open.slice(K.FREE_POTS).map(p => p.id) : [];
  return `<section class="band"><div class="month"><h1>Pots</h1><p style="margin:0">${mins(b.available)} available to save</p></div>
  <div class="pots">${open.map(p => { const v = K.potBalance(acct, p.id), lock = extra.includes(p.id); return `<article class="pot"><h2 style="font-size:24px;margin:0">${esc(p.name)}</h2>${jar(p, v)}<div><span class="amt">${n(v)}</span> min${p.goal ? ` of ${n(p.goal)}` : ''}${p.goal && v >= p.goal ? ', goal reached' : ''}</div>
  <form data-pot="${esc(p.id)}" novalidate><div class="row"><input type="number" inputmode="numeric" min="1" id="m-${esc(p.id)}" aria-label="Minutes to move for ${esc(p.name)}" placeholder="Minutes"></div><div class="row"><button name="way" value="in"${lock ? ' disabled' : ''}>Add</button><button name="way" value="out" class="line">Take out</button></div><p class="err" role="alert">${esc(potErr[p.id] || '')}</p></form>
  ${lock ? '<p class="small soft" style="margin:0">On the free account you can take minutes out of this pot, but not add more.</p>' : ''}<button class="text" style="justify-self:start;padding:0" data-do="close-pot" data-id="${esc(p.id)}">Close pot</button></article>`; }).join('')}
  <article class="pot" style="background:none;border:2px dashed var(--line)"><h2 style="font-size:24px;margin:0">New pot</h2>${stop ? `<p>${stop}</p><a class="btn" href="#plan" style="justify-self:start">See the paid plan</a>` : `<form id="new-pot" novalidate><label for="p-name">What are you saving for?<input id="p-name" maxlength="40" autocomplete="off" placeholder="Beach day"></label><label for="p-goal">Goal in minutes, if you want one<input id="p-goal" type="number" inputmode="numeric" min="1" placeholder="240"></label><p class="err" role="alert">${esc(potErr.new || '')}</p><button style="justify-self:start">Create pot</button></form>`}</article></div>
  ${open.length ? '' : '<p style="margin-top:20px">Pots set minutes aside from your available balance. You can take them back whenever you like.</p>'}</section>`;
}

let ym = '';
function summary() {
  const t = K.today(acct), now = t.slice(0, 7), first = acct.opened.slice(0, 7); ym ||= now; if (!paid()) ym = now;
  const m = K.month(acct, ym, t), top = Math.max(...m.days.map(d => d.min), 60), max = m.cats[0]?.min || 1, all = +K.monthEnd(ym).slice(8);
  const cols = Array.from({ length: all }, (_, i) => m.days.find(d => +d.date.slice(8) === i + 1));
  return `<section class="band"><div class="month"><h1>${day(ym + '-01', { month: 'long', year: 'numeric' })}</h1><button class="line" data-do="month" data-v="-1"${ym <= first ? ' disabled' : ''}>Earlier month</button><button class="line" data-do="month" data-v="1"${ym >= now ? ' disabled' : ''}>Later month</button></div>
  <dl class="kpis"><div><dt>Spent outdoors</dt><dd>${hm(m.spent)}</dd></div><div><dt>Paid in</dt><dd>${hm(m.deposited)}</dd></div><div><dt>Days with time logged</dt><dd>${m.days.filter(d => d.spent).length} of ${m.days.length}</dd></div></dl>
  <div class="two"><div><h2>Where it went</h2>${m.cats.length ? `<div class="bars">${m.cats.map(c => `<div class="bar"><div><span>${c.name}</span><span>${hm(c.min)}</span></div><i style="width:${c.min / max * 100}%"></i></div>`).join('')}</div>` : '<p>Nothing logged this month yet. Time you spend outdoors will show up here.</p>'}</div>
  <div><h2>Day by day</h2><div class="cols" role="img" aria-label="Daylight paid in and minutes spent for each day of the month">${cols.map(d => d ? `<span style="height:${d.min / top * 100}%"><i style="height:${d.min ? d.spent / d.min * 100 : 0}%"></i></span>` : '<span style="height:0"></span>').join('')}</div><div class="axis"><span>1</span><span>${Math.round(all / 2)}</span><span>${all}</span></div>
  <p class="small" style="margin-top:12px"><i class="key" style="background:var(--sun)"></i>Paid in &nbsp; <i class="key" style="background:var(--coral)"></i>Spent</p></div></div>
  ${!paid() && first < now ? '<p class="box" style="margin-top:32px;max-width:none">The free account shows this month. The paid plan opens every month since you started. <a href="#plan">See the paid plan</a></p>' : ''}</section>`;
}

const st = { kind: 'mine', year: '', to: '', city: '', date: '', msg: '', from: '' };
function statement() {
  const ok = paid() && acct, gift = st.kind === 'gift', t = acct ? K.today(acct) : K.dateIn(K.cityById(pickCity).tz), y = +t.slice(0, 4);
  st.year ||= String(y); st.city ||= acct ? K.cityOn(acct, t).id : pickCity;
  const years = []; for (let i = y; i >= +(acct?.opened || t).slice(0, 4); i--) years.push(i);
  return `<section class="band two"><div class="noprint"><h1 style="margin-bottom:18px">Yearly statement</h1><form id="st" novalidate><div class="chips" role="radiogroup" aria-label="Who is it for?">${[['mine', 'My account'], ['gift', 'A gift']].map(([v, l]) => `<label><input type="radio" name="kind" id="st-${v}" value="${v}"${st.kind === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>
  ${!ok ? `<p>${gift ? 'A gift statement shows a year of daylight in any city, with a name, a message and a date that matters.' : 'Your statement adds up the year: what was paid in, what you spent, and where it went.'}</p><p>Statements come with the paid plan. The one here uses made-up details.</p><a class="btn" href="#plan" style="justify-self:start">See the paid plan</a>`
    : gift ? `<label for="st-to">Who is it for?<input id="st-to" maxlength="60" value="${esc(st.to)}" autocomplete="off"></label><label for="st-city">Their city, or the nearest one<select id="st-city">${cityOptions(st.city)}</select></label><div class="row"><label for="st-year">Year<input id="st-year" type="number" inputmode="numeric" min="1900" max="2100" value="${esc(st.year)}"></label><label for="st-date">A date that matters<input id="st-date" type="date" value="${esc(st.date)}"></label></div><label for="st-msg">Message<textarea id="st-msg" maxlength="180" rows="3">${esc(st.msg)}</textarea></label><label for="st-from">From<input id="st-from" maxlength="60" value="${esc(st.from)}" autocomplete="off"></label>`
    : `<label for="st-name">Name on the statement<input id="st-name" maxlength="60" value="${esc(acct.name)}" autocomplete="off"></label><label for="st-year">Year<select id="st-year">${years.map(v => `<option${String(v) === st.year ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`}
  ${ok ? `<button type="button" data-do="print" style="justify-self:start">Print or save as PDF</button>${C.live ? '' : '<p class="small soft">Printing is switched off in this preview. It works on the live site.</p>'}` : ''}</form></div><div id="paper">${paper(ok)}</div></section>`;
}
function paper(ok) {
  const gift = st.kind === 'gift', a = ok ? acct : sampleAccount(), t = K.today(a);
  let who, city, year, r, msg = '', extra = '';
  if (gift) {
    const g = ok ? st : { to: 'Robin', city: 'chicago-illinois', year: '2026', date: '2026-06-06', msg: 'For the year you moved to the city.', from: 'Alex' };
    year = /^(19|20)\d\d$|^2100$/.test(g.year) ? g.year : t.slice(0, 4); city = K.cityById(g.city);
    r = K.giftYear(city, year, K.isDate(g.date) ? g.date : ''); who = g.to || 'Someone who likes the sun';
    msg = (g.msg || g.from) ? `<p class="msg">${esc(g.msg)}</p>${g.from ? `<p>From ${esc(g.from)}</p>` : ''}` : '';
    if (r.special) extra = `<div><dt>${fullDay(r.special.date)}</dt><dd>${r.special.rise ? `Sun from ${clock(r.special.rise, city)} to ${clock(r.special.set, city)}` : hm(r.special.min) + ' of daylight'}</dd></div>`;
  } else {
    year = ok ? st.year : t.slice(0, 4); r = K.yearOf(a, year, t); city = K.cityOn(a, r.to); who = ok ? a.name || 'Account holder' : 'Sample account';
    extra = `<div><dt>Spent outdoors</dt><dd>${hm(r.spent)}</dd></div>${r.cats[0] ? `<div><dt>Mostly on</dt><dd>${r.cats[0].name}</dd></div>` : ''}<div><dt>Balance at the start</dt><dd>${mins(r.opening)}</dd></div><div><dt>Balance at the end</dt><dd>${mins(r.closing)}</dd></div>`;
  }
  const max = Math.max(...r.months.map(m => m.deposited), 1), pts = []; for (let d = `${year}-01-01`, i = 0; i < 365; i += 4) pts.push(K.sun(city, K.addDays(d, i)).min);
  const top = Math.max(...pts, 60) * 1.1;
  return `<article class="paper">${ok ? '' : '<span class="stamp">Sample</span>'}<header>${art(coverOf().art)}<span>Daypurse yearly statement</span><h2>${esc(who)}</h2><span>${esc(city.label)}, ${gift ? year : r.days ? `${day(r.from)} to ${fullDay(r.to)}` : year}</span>
  <svg viewBox="0 0 1000 96" preserveAspectRatio="none" aria-hidden="true"><path d="M0 96L${pts.map((m, i) => `${(i / (pts.length - 1) * 1000).toFixed(1)} ${(96 - m / top * 90).toFixed(1)}`).join('L')}V96Z" fill="var(--c-hill)"/></svg></header>
  <div class="in">${msg}<p class="total">${n(r.deposited)}</p><p>minutes of daylight ${gift ? `in ${year}` : 'paid in'}, or about ${n(Math.round(r.deposited / 60))} hours</p>
  <dl>${extra}${r.longest ? `<div><dt>Longest day</dt><dd>${day(r.longest.date)}, ${hm(r.longest.min)}</dd></div><div><dt>Shortest day</dt><dd>${day(r.shortest.date)}, ${hm(r.shortest.min)}</dd></div>` : ''}</dl>
  ${r.months.filter(m => m.deposited).map(m => `<div class="m"><span>${day(m.ym + '-01', { month: 'long' })}</span><i style="width:${m.deposited / max * 100}%"><b style="width:${m.spent / m.deposited * 100}%"></b></i><span>${n(m.deposited)}</span></div>`).join('')}
  <p class="small" style="margin:18px 0 0;color:#6d5069">${gift ? '' : 'The orange part of each bar is what was spent outdoors. '}This is not a bank. Minutes have no cash value.</p></div></article>`;
}

let interval = 'year', planErr = '', busy = false;
function planView() {
  const p = plan, on = paid();
  const head = `<section class="band stack"><h1>Plan</h1>`;
  if (on && !C.live) return head + `<div class="box"><h2>Paid features are on in this preview</h2><p>Nothing was charged. On the live site this page shows the plan, its next payment and the cancel button.</p><button class="line" data-do="preview-off">Go back to the free account</button></div></section>`;
  if (on) return head + `<div class="box"><h2>You're on the paid plan</h2><p>${p.cancels ? `It's cancelled and won't renew. The paid features stay on until ${fullDay(K.dateIn('UTC', p.until))}.` : `${K.money(p.amount ?? C[p.interval], p.currency || C.currency)} a ${p.interval}. It renews automatically on ${fullDay(K.dateIn('UTC', p.until))}.`}</p>
  <p class="err" role="alert">${esc(planErr)}</p><div class="row">${p.cancels ? '' : '<button data-do="portal" data-v="cancel">Cancel plan</button>'}<button class="line" data-do="portal" data-v="">Payment details and receipts</button></div></div>
  <div><h2>Your plan key</h2><p>Use this key to switch the paid features on in another browser. Keep it private, because it also opens your payment page.</p><p class="keyline">${esc(p.key)}</p><button class="line" data-do="copy-key">Copy key</button></div></section>`;
  return head + `${p?.key && C.live ? '<p class="box">Your paid plan has ended. Your minutes, log and pots are all still here.</p>' : ''}${planTable('')}
  <form id="buy" novalidate style="max-width:760px"><h2 style="margin:0">Choose how to pay</h2><div class="pick">${[['year', 'a year', `${saving}% less than paying monthly for 12 months`], ['month', 'a month', 'The lower price to start']].map(([v, l, s]) => `<label><input type="radio" name="interval" id="i-${v}" value="${v}"${interval === v ? ' checked' : ''}><span><strong>${price(v)}</strong> ${l}<br><span class="small soft">${s}</span></span></label>`).join('')}</div>
  <label class="tick"><input type="checkbox" id="agree"><span id="agree-text">${K.renewalTerms(interval, C[interval], C.currency)}</span></label>
  <p class="small soft" style="margin:0">Any tax is added at checkout. See the <a href="#terms">terms</a>, <a href="#privacy">privacy policy</a> and <a href="#refunds">refund policy</a>. You can ask for a full refund within ${C.refundDays} days of your first payment.</p>
  <p class="err" role="alert">${esc(planErr)}</p><button style="justify-self:start"${busy ? ' disabled' : ''}>${busy ? 'Opening checkout…' : 'Continue to payment'}</button>
  ${C.live ? '' : '<p class="box" style="max-width:none">This is a preview, so no payment is taken. <button type="button" class="text" data-do="preview-on">Try the paid features</button></p>'}</form>
  ${C.live ? `<details><summary>Already paying on another device?</summary><form id="key" novalidate><label for="k">Plan key<input id="k" autocomplete="off" spellcheck="false"></label><button style="justify-self:start">Switch on</button><p class="small">Lost the key? Write to <a href="mailto:${esc(C.email)}">${esc(C.email)}</a> from the address on your receipt.</p></form></details>` : ''}</section>`;
}

let sure = false, bkErr = '';
function details() {
  const t = K.today(acct), c = acct.cities.at(-1), later = c.from > t, cov = acct.cover || {}, lock = !paid();
  return `<section class="band stack" style="max-width:none"><h1>Account details</h1><div class="two"><div class="stack">
  <form id="det" novalidate><h2 style="margin:0">You</h2><label for="d-name">Name on the account<input id="d-name" maxlength="60" value="${esc(acct.name)}" autocomplete="off"></label><label for="d-city">City<select id="d-city">${cityOptions(c.id)}</select></label><p class="small soft" style="margin:0">${later ? `You move to ${esc(K.cityById(c.id).name)} on ${day(c.from)}.` : 'A new city starts tomorrow. Past deposits stay as they were.'}</p>
  <label class="tick"><input type="checkbox" id="d-notice"${acct.notice ? ' checked' : ''}><span>Tell me about each day's deposit when I open Daypurse</span></label><button style="justify-self:start">Save details</button></form>
  <form id="cov"><h2 style="margin:0">Look</h2>${lock ? '<p style="margin:0">Colors and patterns come with the paid plan. <a href="#plan">See the paid plan</a></p>' : ''}<div class="swatches" role="radiogroup" aria-label="Color">${Object.entries(COVERS).map(([id, [l, bg, ink]]) => `<label><input type="radio" name="color" id="c-${id}" value="${id}"${coverOf().color === id ? ' checked' : ''}${lock ? ' disabled' : ''}><span style="background:${bg};color:${ink};border-color:var(--line)"><b>${l}</b></span></label>`).join('')}</div>
  <div class="swatches" role="radiogroup" aria-label="Pattern">${Object.entries(ART).map(([id, [l, g]]) => `<label><input type="radio" name="art" id="a-${id}" value="${id}"${coverOf().art === id ? ' checked' : ''}${lock ? ' disabled' : ''}><span style="background:var(--c-bg);color:var(--c-ink)">${g ? `<svg viewBox="300 0 600 400" preserveAspectRatio="xMidYMid slice" fill="currentColor">${g}</svg>` : ''}<b>${l}</b></span></label>`).join('')}</div></form></div>
  <div class="stack"><div><h2>Backup</h2><p>Your account lives in this browser only. A backup lets you move it or get it back.</p><div class="row">${C.live ? '<button data-do="download">Download a backup</button>' : ''}<button class="line" data-do="copy-backup">Copy a backup</button></div>
  <form id="restore" novalidate style="margin-top:20px"><label for="r-text">Restore from a backup<textarea id="r-text" rows="3" placeholder="Paste the backup here"></textarea></label><label for="r-file" class="small">Or choose a backup file<input id="r-file" type="file" accept=".json,application/json"></label><p class="err" role="alert">${esc(bkErr)}</p><button class="line" style="justify-self:start">Replace this account with the backup</button></form></div>
  <div><h2>Delete the account</h2><p>This removes everything from this browser.${paid() && C.live ? ' It does not cancel your paid plan, so do that from the Plan page first.' : ''}</p>${sure ? '<div class="row"><button data-do="wipe">Yes, delete everything</button><button class="line" data-do="unsure">Keep it</button></div>' : '<button class="line" data-do="sure">Delete the account</button>'}</div></div></div></section>`;
}

// ---- Sample account, always the same for a given day ----
function sampleAccount() {
  const city = 'new-york-new-york', t = K.dateIn(K.cityById(city).tz), a = K.newAccount({ name: '', city, today: K.addDays(t, -96) });
  const what = [['walk', 35, 'To the river and back'], ['garden', 50, ''], ['walk', 25, ''], ['meal', 40, 'Lunch on the steps'], ['sport', 55, 'Tennis'], ['walk', 70, 'Long way home'], ['travel', 20, ''], ['play', 45, 'Playground'], ['walk', 30, ''], ['work', 90, 'Fixed the fence']];
  for (let i = 0; i <= 96; i++) if (i % 7 !== 3 && i % 5 !== 4) { const w = what[(i * 7 + Math.floor(i / 9)) % 10]; a.spends.push({ id: 's' + i, date: K.addDays(a.opened, i), cat: w[0], min: w[1] + (i * 13 % 4) * 5, note: i % 3 ? '' : w[2], pot: '' }); }
  a.pots = [{ id: 'beach', name: 'Beach day', goal: 600 }, { id: 'picnic', name: 'Spring picnic', goal: 240 }];
  a.moves = [{ id: 'm1', date: K.addDays(t, -30), pot: 'beach', min: 300 }, { id: 'm2', date: K.addDays(t, -9), pot: 'beach', min: 120 }, { id: 'm3', date: K.addDays(t, -2), pot: 'picnic', min: 75 }];
  a.sample = true; return a;
}

// ---- Routing and drawing the page ----
const VIEWS = { home, account, pots, summary, statement, plan: planView, details };
const TABS = [['account', 'Account'], ['pots', 'Pots'], ['summary', 'Summary'], ['statement', 'Statement'], ['plan', 'Plan']];
const TITLES = { home: 'Daypurse', details: 'Account details', terms: 'Terms of use', privacy: 'Privacy policy', refunds: 'Refund policy' };
const legal = LEGAL(C, esc, K.money);
let last = '';
function route() {
  const h = location.hash.slice(1), v = VIEWS[h] || legal[h] ? h : acct ? 'account' : 'home';
  return !acct && ['account', 'pots', 'summary', 'details'].includes(v) ? 'home' : v;
}
function render() {
  const v = route(), inApp = !!acct && v !== 'home', focus = document.activeElement?.id;
  paint(coverOf()); document.body.classList.toggle('app', inApp);
  const link = ([id, l]) => `<a href="#${id}"${v === id ? ' aria-current="page"' : ''}>${l}</a>`;
  $('#top').innerHTML = `<a class="brand" href="#home">${LOGO}Daypurse</a>${inApp ? `<a href="#details" class="small" style="font-weight:600;padding:12px 0"${v === 'details' ? ' aria-current="page"' : ''}>Account details</a>` : ''}<nav aria-label="Main">${(inApp ? TABS : [...(acct ? [['account', 'My account']] : []), ['statement', 'Statements'], ['plan', 'Plans']]).map(link).join('')}</nav>`;
  $('#main').innerHTML = (canSave ? '' : '<p class="band err" style="padding-block:14px">This browser isn\'t letting Daypurse save, so changes will be lost when you close the page.</p>') + (legal[v] ? `<section class="band"><div class="legal">${legal[v]}</div></section>` : VIEWS[v]());
  $('#foot').innerHTML = `<p>Daypurse is not a bank. Minutes have no cash value.</p><nav aria-label="Legal">${[['terms', 'Terms'], ['privacy', 'Privacy'], ['refunds', 'Refunds']].map(link).join('')}</nav>${C.live ? `<p class="soft" style="margin:8px 0 0">${esc(C.seller)}, <a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>` : ''}`;
  document.title = v === 'home' ? 'Daypurse' : `${TITLES[v] || TABS.find(t => t[0] === v)?.[1]} | Daypurse`;
  if (last && last !== v) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } else if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  last = v;
}
const go = v => { if (location.hash.slice(1) === v) render(); else location.hash = v; };
const resetForm = () => Object.assign(form, { min: '', cat: 'walk', date: '', pot: '', note: '', editing: '', err: '' });
const readForm = () => Object.assign(form, { min: $('#s-min').value, cat: $('[name=cat]:checked').value, date: $('#s-date').value, pot: $('#s-pot')?.value || '', note: $('#s-note').value.trim() });
function openWith(a) { acct = a; undo = null; resetForm(); ym = ''; filter = ''; st.year = st.city = ''; save(); go('account'); }
const copy = async (text, said) => { try { await navigator.clipboard.writeText(text); toast(said); } catch { toast("Copying didn't work in this browser."); } };

// ---- Paid plan, on the live site ----
async function api(path, body) {
  let r; try { r = await fetch('/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw Error("We couldn't reach the payment service. Check your connection and try again."); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'Something went wrong. Please try again.'); return j;
}
const keep = p => { plan = { ...plan, ...p, checked: Date.now() }; write(PLAN, JSON.stringify(plan)); };
async function bootPlan() {
  const q = new URLSearchParams(location.search), session = q.get('session');
  if (session) {
    history.replaceState(null, '', location.pathname + '#plan');
    try { keep(await api('claim', { session })); toast('Thank you. The paid features are on.'); } catch (e) { planErr = e.message; }
    render();
  } else if (plan?.key && (q.has('back') || Date.now() - (plan.checked || 0) > 12 * 36e5)) {
    if (q.has('back')) history.replaceState(null, '', location.pathname + '#plan');
    try { keep(await api('status', { key: plan.key })); render(); } catch { /* offline: the last known plan stands until it runs out */ }
  }
}

const DO = {
  undo() { if (undo) { acct = JSON.parse(undo); undo = null; save(); render(); toast('Undone.'); } },
  sample() { openWith(sampleAccount()); }, own() { acct = null; write(KEY, null); go('home'); },
  seen() { acct.seen = K.today(acct); save(); render(); },
  preset(b) { $('#s-min').value = b.dataset.v; }, more() { shown += 30; render(); },
  edit(b) { const s = acct.spends.find(x => x.id === b.dataset.id); Object.assign(form, s, { editing: s.id, err: '' }); render(); $('#spend').scrollIntoView({ block: 'center' }); $('#s-min').focus({ preventScroll: true }); },
  'stop-edit'() { resetForm(); render(); },
  remove(b) { if (form.editing === b.dataset.id) resetForm(); change(a => { a.spends = a.spends.filter(s => s.id !== b.dataset.id); }, 'Entry removed.'); },
  'close-pot'(b) { change(a => { const p = a.pots.find(x => x.id === b.dataset.id), v = K.potBalance(a, p.id), t = K.today(a); if (v) a.moves.push({ id: uid(), date: t, pot: p.id, min: -v }); p.closed = t; }, 'Pot closed. Its minutes are back in your balance.'); },
  month(b) { const d = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5) - 1 + +b.dataset.v, 1)).toISOString().slice(0, 7); if (paid()) { ym = d; render(); } else toast('Other months come with the paid plan.'); },
  print() { if (C.live) print(); else toast('Printing works on the live site, not in this preview.'); },
  'preview-on'() { previewPaid = true; write(PREVIEW_PAID, '1'); planErr = ''; render(); toast('Paid features are on. Nothing was charged.'); },
  'preview-off'() { previewPaid = false; write(PREVIEW_PAID, null); render(); },
  async portal(b) { b.disabled = true; try { location.href = (await api('portal', { key: plan.key, flow: b.dataset.v })).url; } catch (e) { planErr = e.message; render(); } },
  'copy-key'() { copy(plan.key, 'Key copied.'); }, 'copy-backup'() { copy(JSON.stringify(acct), 'Backup copied. Paste it somewhere safe.'); },
  download() { const u = URL.createObjectURL(new Blob([JSON.stringify(acct)], { type: 'application/json' })), l = Object.assign(document.createElement('a'), { href: u, download: `daypurse-${K.today(acct)}.json` }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 1e3); },
  sure() { sure = true; render(); }, unsure() { sure = false; render(); },
  wipe() { sure = false; acct = null; write(KEY, null); go('home'); toast('Your account was deleted.'); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do](b); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, t = acct && K.today(acct);
  if (f.id === 'open') {
    if (acct && !acct.sample) return go('account');
    openWith(K.newAccount({ city: $('#city').value, today: K.dateIn(K.cityById($('#city').value).tz) }));
  } else if (f.id === 'spend') {
    readForm(); const s = { date: form.date, min: Number(form.min), cat: form.cat, note: form.note, pot: form.pot }, id = form.editing;
    form.err = K.checkSpend(acct, t, s, id); if (form.err) return render();
    resetForm(); change(a => { if (id) Object.assign(a.spends.find(x => x.id === id), s); else a.spends.push({ id: uid(), ...s }); }, id ? 'Entry changed.' : `${mins(s.min)} spent.`);
  } else if (f.dataset.pot) {
    const id = f.dataset.pot, v = Number($('input', f).value) * (e.submitter?.value === 'out' ? -1 : 1), err = K.checkMove(acct, t, id, v) || (Number($('input', f).value) < 0 ? 'Enter 1 minute or more.' : '');
    potErr = err ? { [id]: err } : {}; if (err) return render();
    change(a => a.moves.push({ id: uid(), date: t, pot: id, min: v }), v > 0 ? `${mins(v)} added.` : `${mins(-v)} taken out.`);
  } else if (f.id === 'new-pot') {
    const name = $('#p-name').value.trim(), g = $('#p-goal').value; potErr = {};
    if (!name) potErr.new = 'Give the pot a name.'; else if (g && !(Number.isInteger(+g) && +g > 0)) potErr.new = 'Enter the goal as a whole number of minutes.'; else potErr.new = K.checkNewPot(acct, paid());
    if (potErr.new) { const keepName = name; render(); if ($('#p-name')) { $('#p-name').value = keepName; $('#p-goal').value = g; } return; }
    change(a => a.pots.push({ id: uid(), name, goal: +g || 0 }), `${name} is ready.`);
  } else if (f.id === 'det') {
    const name = $('#d-name').value.trim(), city = $('#d-city').value, notice = $('#d-notice').checked;
    change(a => { a.name = name; a.notice = notice; a.cities = a.cities.filter(c => c.from <= t); if (a.cities.at(-1).id !== city) a.cities.push({ from: K.addDays(t, 1), id: city }); }, 'Details saved.');
  } else if (f.id === 'restore') {
    try { const file = $('#r-file').files[0], a = K.restore(file ? await file.text() : $('#r-text').value); undo = JSON.stringify(acct); acct = a; bkErr = ''; save(); go('account'); toast('Backup restored.', true); } catch (x) { bkErr = x.message; render(); }
  } else if (f.id === 'buy') {
    if (!$('#agree').checked) { planErr = 'Tick the box to agree to the renewal terms first.'; return render(); }
    if (!C.live) { planErr = ''; render(); return toast('Checkout opens here on the live site. Nothing was charged.'); }
    busy = true; planErr = ''; render();
    try { location.href = (await api('checkout', { interval, agreed: true })).url; } catch (x) { busy = false; planErr = x.message; render(); }
  } else if (f.id === 'key') {
    const key = $('#k').value.trim(); try { const p = await api('status', { key }); if (!p.active) throw Error('That plan has ended.'); keep({ ...p, key }); planErr = ''; render(); toast('The paid features are on.'); } catch (x) { planErr = x.message; render(); }
  }
});
document.addEventListener('input', e => {
  const i = e.target.id, map = { 'st-to': 'to', 'st-msg': 'msg', 'st-from': 'from', 'st-year': 'year', 'st-date': 'date', 'st-city': 'city' };
  if (map[i]) { st[map[i]] = e.target.value; $('#paper').innerHTML = paper(paid() && acct); }
  if (i === 'st-name') { acct.name = e.target.value; save(); $('#paper').innerHTML = paper(true); }
});
document.addEventListener('change', e => {
  const { id, name, value } = e.target;
  if (id === 'city') { pickCity = value; const { c, d, s } = landingBits(); $('#first').innerHTML = `Today's deposit would be <strong>${mins(s.min)}</strong>, ${versus(c, d)}.`; $('#pic').innerHTML = purse(s.min); $('#feed').innerHTML = feed(c, d); }
  if (id === 'filter') { readForm(); filter = value; render(); }
  if (name === 'kind') { st.kind = value; render(); }
  if (name === 'interval') { interval = value; planErr = ''; render(); }        // redrawing clears the consent box, because the terms changed
  if (name === 'color' || name === 'art') { acct.cover = { ...coverOf(), [name]: value }; save(); render(); }
});
addEventListener('hashchange', () => { planErr = bkErr = ''; potErr = {}; sure = false; render(); });
addEventListener('storage', e => { if (e.key === KEY) { acct = parse(e.newValue); render(); } });
// A page left open overnight picks up the new day's deposit when it's looked at again.
let drawn = acct && K.today(acct);
document.addEventListener('visibilitychange', () => { if (!document.hidden && acct && K.today(acct) !== drawn && !form.min) { drawn = K.today(acct); render(); } });
render();
if (C.live) bootPlan();
}
