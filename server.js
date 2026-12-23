// Serves Daypurse and connects it to Stripe. No packages to install: Node 20 or later is enough.
// Stripe keeps the customers and plans, so this server needs no database.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const Core = require('./public/core.js');

const env = process.env, need = ['BASE_URL', 'STRIPE_SECRET_KEY', 'PRICE_MONTH', 'PRICE_YEAR', 'KEY_SECRET', 'SELLER_NAME', 'SUPPORT_EMAIL', 'SELLER_STATE'];
const missing = need.filter(k => !env[k]);
if (missing.length) { console.error('Set these before starting: ' + missing.join(', ') + '. See README.md.'); process.exit(1); }
if (env.KEY_SECRET.length < 32) { console.error('KEY_SECRET must be at least 32 characters.'); process.exit(1); }
const BASE = env.BASE_URL.replace(/\/+$/, ''), STRIPE = env.STRIPE_API || 'https://api.stripe.com', PUBLIC = path.join(__dirname, 'public');
const TAX = env.TAX_MODE || 'managed';            // managed | automatic | none
if (!['managed', 'automatic', 'none'].includes(TAX)) { console.error('TAX_MODE must be managed, automatic or none.'); process.exit(1); }

const flat = (o, pre, out = []) => { for (const [k, v] of Object.entries(o)) { const n = pre ? `${pre}[${k}]` : k; if (v && typeof v === 'object') flat(v, n, out); else if (v !== undefined) out.push([n, String(v)]); } return out; };
async function stripe(method, url, params) {
  const r = await fetch(STRIPE + '/v1/' + url, { method, signal: AbortSignal.timeout(15000), body: params && new URLSearchParams(flat(params)),
    headers: { authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'stripe-version': '2026-12-16.endive' } });
  const j = await r.json();
  if (!r.ok) throw Object.assign(Error(j.error?.message || 'Stripe error ' + r.status), { stripe: r.status });
  return j;
}
class Refused extends Error { constructor(status, msg) { super(msg); this.status = status; } }

// The plan key is the subscription's id plus a signature, so only keys made here are accepted.
const sign = id => crypto.createHmac('sha256', env.KEY_SECRET).update(id).digest('base64url').slice(0, 32);
const keyFor = id => `${id}.${sign(id)}`;
function idFrom(key) {
  const [id, sig = ''] = String(key || '').split('.'), given = Buffer.from(sig), good = Buffer.from(sign(id));
  if (!/^sub_\w+$/.test(id) || given.length !== good.length || !crypto.timingSafeEqual(given, good)) throw new Refused(403, "That plan key isn't right. Check that you copied all of it.");
  return id;
}
function describe(sub) {
  const item = sub.items.data[0], end = item.current_period_end ?? sub.current_period_end;
  return { active: ['active', 'trialing', 'past_due'].includes(sub.status), until: end * 1000, interval: item.price.recurring.interval, amount: item.price.unit_amount, currency: item.price.currency,
    cancels: !!(sub.cancel_at_period_end || sub.cancel_at) };
}

let prices;
const actions = {
  async checkout({ interval, agreed }) {
    if (!['month', 'year'].includes(interval)) throw new Refused(400, 'Choose monthly or yearly.');
    if (agreed !== true) throw new Refused(400, 'Agree to the renewal terms first.');
    const p = prices[interval], record = { app: 'daypurse', agreed_at: new Date().toISOString(), agreed_terms: Core.renewalTerms(interval, p.unit_amount, p.currency) };
    const s = await stripe('POST', 'checkout/sessions', {
      mode: 'subscription', line_items: [{ price: p.id, quantity: 1 }], metadata: record, subscription_data: { metadata: record },
      success_url: `${BASE}/?session={CHECKOUT_SESSION_ID}#plan`, cancel_url: `${BASE}/#plan`,
      ...(TAX === 'managed' && { managed_payments: { enabled: true } }), ...(TAX === 'automatic' && { automatic_tax: { enabled: true } }),
    });
    return { url: s.url };
  },
  async claim({ session }) {
    if (!/^cs_\w+$/.test(session || '')) throw new Refused(400, "That payment couldn't be found.");
    const s = await stripe('GET', 'checkout/sessions/' + session);
    if (s.metadata?.app !== 'daypurse' || !s.subscription) throw new Refused(404, "That payment couldn't be found.");
    if (s.status !== 'complete' || s.payment_status === 'unpaid') throw new Refused(409, 'Your payment is still being processed. Reload this page in a few minutes.');
    const id = typeof s.subscription === 'string' ? s.subscription : s.subscription.id;
    return { ...describe(await stripe('GET', 'subscriptions/' + id)), key: keyFor(id) };
  },
  async status({ key }) { return describe(await stripe('GET', 'subscriptions/' + idFrom(key))); },
  async portal({ key, flow }) {
    const id = idFrom(key), sub = await stripe('GET', 'subscriptions/' + id), back = `${BASE}/?back=1#plan`;
    const s = await stripe('POST', 'billing_portal/sessions', { customer: typeof sub.customer === 'string' ? sub.customer : sub.customer.id, return_url: back,
      ...(flow === 'cancel' && { flow_data: { type: 'subscription_cancel', subscription_cancel: { subscription: id }, after_completion: { type: 'redirect', redirect: { return_url: back } } } }) });
    return { url: s.url };
  },
};

// At most 30 payment calls a minute from one address.
const hits = new Map(); setInterval(() => hits.clear(), 60000).unref();
const addr = q => env.TRUST_PROXY === '1' ? (q.headers['x-forwarded-for'] || '').split(',').pop().trim() || q.socket.remoteAddress : q.socket.remoteAddress;
const body = q => new Promise((ok, no) => { let s = ''; q.on('data', d => { s += d; if (s.length > 4000) { no(new Refused(413, 'Too much was sent.')); q.destroy(); } }).on('end', () => { try { const j = JSON.parse(s); if (!j || typeof j !== 'object') throw 0; ok(j); } catch { no(new Refused(400, "That request couldn't be read.")); } }).on('error', no); });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };
const HEADERS = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'permissions-policy': 'geolocation=(), camera=(), microphone=()',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  ...(BASE.startsWith('https:') && { 'strict-transport-security': 'max-age=31536000' }) };
const files = new Map(); (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : files.set('/' + path.relative(PUBLIC, p).split(path.sep).join('/'), p); } })(PUBLIC);

async function handle(q, r) {
  const send = (code, type, data, extra) => { r.writeHead(code, { ...HEADERS, 'content-type': type, ...extra }); r.end(q.method === 'HEAD' ? undefined : data); };
  const json = (code, o) => send(code, 'application/json', JSON.stringify(o), { 'cache-control': 'no-store' });
  const url = new URL(q.url, 'http://x').pathname;
  if (url === '/health') return json(200, { ok: true });
  if (url.startsWith('/api/')) {
    try {
      const name = url.slice(5);
      if (!Object.hasOwn(actions, name)) throw new Refused(404, 'Not found.');
      if (q.method !== 'POST' || !/^application\/json/.test(q.headers['content-type'] || '')) throw new Refused(405, 'Not allowed.');
      if (q.headers.origin && q.headers.origin !== new URL(BASE).origin) throw new Refused(403, 'Not allowed.');
      const a = addr(q), c = (hits.get(a) || 0) + 1; hits.set(a, c); if (c > 30) throw new Refused(429, 'Too many tries. Wait a minute and try again.');
      return json(200, await actions[name](await body(q)));
    } catch (e) {
      if (e instanceof Refused) return json(e.status, { error: e.message });
      console.error(url, e.message);
      return json(502, { error: "The payment service didn't answer as expected. You haven't been charged by this step. Please try again." });
    }
  }
  if (!['GET', 'HEAD'].includes(q.method)) return send(405, 'text/plain', 'Not allowed');
  if (url === '/config.js') return send(200, TYPES['.js'], 'window.DAYPURSE = ' + JSON.stringify({ live: true, month: prices.month.unit_amount, year: prices.year.unit_amount, currency: prices.month.currency, seller: env.SELLER_NAME, email: env.SUPPORT_EMAIL, state: env.SELLER_STATE, refundDays: 14 }).replace(/</g, '\\u003c') + ';', { 'cache-control': 'no-cache' });
  const f = files.get(url === '/' ? '/index.html' : url);
  if (!f) return send(404, 'text/plain; charset=utf-8', 'Page not found');
  send(200, TYPES[path.extname(f)] || 'application/octet-stream', await fs.promises.readFile(f), { 'cache-control': f.endsWith('.woff2') ? 'public, max-age=31536000' : 'no-cache' });
}

(async () => {
  // The page shows the prices that Stripe will charge, so the two can't drift apart.
  const [month, year] = await Promise.all([env.PRICE_MONTH, env.PRICE_YEAR].map(id => stripe('GET', 'prices/' + encodeURIComponent(id))));
  for (const [p, i] of [[month, 'month'], [year, 'year']]) if (!p.active || p.recurring?.interval !== i || (p.recurring.interval_count || 1) !== 1 || !p.unit_amount) throw Error(`PRICE_${i.toUpperCase()} must be an active price charged every ${i}.`);
  if (month.currency !== year.currency) throw Error('Both prices must be in the same currency.');
  prices = { month, year };
  const s = http.createServer((q, r) => handle(q, r).catch(e => { console.error(e); if (!r.headersSent) r.writeHead(500); r.end(); }));
  s.listen(+env.PORT || 3000, () => console.log(`Daypurse is running on port ${s.address().port}, with ${env.STRIPE_SECRET_KEY.includes('_test_') ? 'TEST' : 'LIVE'} payments`));
})().catch(e => { console.error("Daypurse couldn't start: " + e.message); process.exit(1); });
