// Runs the real server against a stand-in for Stripe.
const test = require('node:test'), assert = require('node:assert/strict'), http = require('node:http'), { spawn } = require('node:child_process'), path = require('node:path');
const calls = []; let sub = { id: 'sub_1', status: 'active', customer: 'cus_1', cancel_at_period_end: false, items: { data: [{ current_period_end: 2e9, price: { unit_amount: 1999, currency: 'usd', recurring: { interval: 'year' } } }] } };
let session = { status: 'complete', payment_status: 'paid', subscription: 'sub_1', metadata: { app: 'daypurse' } };
const fake = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d).on('end', () => {
  calls.push({ url: q.url, method: q.method, body: Object.fromEntries(new URLSearchParams(b)), auth: q.headers.authorization });
  const u = q.url, out = u === '/v1/prices/price_m' ? { id: 'price_m', active: true, unit_amount: 299, currency: 'usd', recurring: { interval: 'month', interval_count: 1 } } : u === '/v1/prices/price_y' ? { id: 'price_y', active: true, unit_amount: 1999, currency: 'usd', recurring: { interval: 'year', interval_count: 1 } }
    : u === '/v1/checkout/sessions' ? { url: 'https://checkout.stripe.com/x' } : u === '/v1/checkout/sessions/cs_1' ? session : u === '/v1/subscriptions/sub_1' ? sub : u === '/v1/billing_portal/sessions' ? { url: 'https://billing.stripe.com/x' } : null;
  r.writeHead(out ? 200 : 404, { 'content-type': 'application/json' }); r.end(JSON.stringify(out || { error: { message: 'secret detail' } })); }); });
let child, base;
const post = async (p, body, headers = {}) => { const r = await fetch(`${base}/api/${p}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }); return { code: r.status, ...(await r.json()) }; };
const start = extra => new Promise((ok, no) => { const c = spawn('node', [path.join(__dirname, '../server.js')], { env: { PATH: process.env.PATH, PORT: '0', BASE_URL: 'https://daypurse.test', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_API: `http://127.0.0.1:${fake.address().port}`, PRICE_MONTH: 'price_m', PRICE_YEAR: 'price_y', KEY_SECRET: 'k'.repeat(40), SELLER_NAME: 'A </script> Co', SUPPORT_EMAIL: 'help@daypurse.test', SELLER_STATE: 'New York', ...extra } });
  c.stdout.on('data', d => { const m = /port (\d+)/.exec(d); if (m) ok([c, `http://127.0.0.1:${m[1]}`]); }); let e = ''; c.stderr.on('data', d => e += d); c.on('exit', () => no(Error(e))); });
test.before(async () => { await new Promise(r => fake.listen(0, '127.0.0.1', r)); [child, base] = await start(); });
test.after(() => { child.kill(); fake.close(); });

test('it will not start with settings missing or prices swapped', async () => { await assert.rejects(start({ SUPPORT_EMAIL: '' }), /SUPPORT_EMAIL/); await assert.rejects(start({ PRICE_MONTH: 'price_y' }), /charged every month/); await assert.rejects(start({ KEY_SECRET: 'short' }), /32/); });
test('the page gets Stripe\'s prices, the seller, and strict headers', async () => {
  const r = await fetch(base + '/config.js'), t = await r.text(); assert.match(t, /"live":true,"month":299,"year":1999/); assert.ok(!t.includes('</script>')); assert.ok(!t.includes('sk_test'));
  const h = await fetch(base + '/'); assert.equal(h.status, 200); assert.match(h.headers.get('content-security-policy'), /script-src 'self'/);
});
test('only public files are served', async () => { for (const p of ['/server.js', '/..%2fserver.js', '/%2e%2e/server.js', '/.env', '/package.json']) assert.equal((await fetch(base + p)).status, 404); });
test('checkout needs consent, and records what was agreed', async () => {
  assert.equal((await post('checkout', { interval: 'year' })).code, 400); assert.equal((await post('checkout', { interval: 'week', agreed: true })).code, 400);
  assert.equal((await post('checkout', { interval: 'year', agreed: true })).url, 'https://checkout.stripe.com/x'); const b = calls.at(-1).body;
  assert.equal(b.mode, 'subscription'); assert.equal(b['line_items[0][price]'], 'price_y'); assert.equal(b['managed_payments[enabled]'], 'true'); assert.match(b['subscription_data[metadata][agreed_terms]'], /\$19\.99 every year/); assert.ok(b['subscription_data[metadata][agreed_terms]'].length <= 500); assert.ok(b['subscription_data[metadata][agreed_at]']); assert.equal(b.success_url, 'https://daypurse.test/?session={CHECKOUT_SESSION_ID}#plan');
});
test('a finished payment gives a key that works, and nothing else does', async () => {
  const c = await post('claim', { session: 'cs_1' }); assert.equal(c.active, true); assert.equal(c.until, 2e12); assert.match(c.key, /^sub_1\./);
  assert.equal((await post('status', { key: c.key })).interval, 'year');
  for (const k of ['', 'sub_1', 'sub_1.' + 'x'.repeat(32), c.key.slice(0, -1), c.key.replace('sub_1', 'sub_2'), 'sub_1.' + 'é'.repeat(32), null, {}]) assert.equal((await post('status', { key: k })).code, 403);
  session = { ...session, payment_status: 'unpaid' }; assert.equal((await post('claim', { session: 'cs_1' })).code, 409); session = { ...session, payment_status: 'paid', metadata: {} }; assert.equal((await post('claim', { session: 'cs_1' })).code, 404); session.metadata = { app: 'daypurse' }; assert.equal((await post('claim', { session: '../prices' })).code, 400);
  await post('portal', { key: c.key, flow: 'cancel' }); assert.equal(calls.at(-1).body['flow_data[subscription_cancel][subscription]'], 'sub_1'); assert.equal(calls.at(-1).body.customer, 'cus_1');
  sub = { ...sub, status: 'canceled' }; assert.equal((await post('status', { key: c.key })).active, false);
});
test('other sites, wrong methods and bad requests are refused, and Stripe details stay private', async () => {
  assert.equal((await post('checkout', { interval: 'year', agreed: true }, { origin: 'https://evil.test' })).code, 403); assert.equal((await fetch(base + '/api/checkout')).status, 405); assert.equal((await post('nothing', {})).code, 404); assert.equal((await post('constructor', {})).code, 404); assert.equal((await post('status', 'nope')).code, 400);
  const r = await post('claim', { session: 'cs_unknown' }); assert.equal(r.code, 502); assert.ok(!r.error.includes('secret'));
});
test('too many tries are slowed down', async () => { let c; for (let i = 0; i < 31; i++) c = await post('status', { key: 'x' }); assert.equal(c.code, 429); });
