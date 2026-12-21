// WealthWay server: serves the website (public/) and the API (/api/*).
// Start locally:  npm install  then  npm start   → http://localhost:3000
require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./src/db');
const { CATEGORIES, ITEMS, findItem } = require('./src/catalog');

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  console.warn('⚠  JWT_SECRET not set in .env — using a random one (everyone is logged out on restart).');
  return crypto.randomBytes(32).toString('hex');
})();
// Default settings come from .env; the admin can change them later in Admin → Settings.
const ENV_SETTINGS = {
  commissionRate: Number(process.env.COMMISSION_RATE || 0.10),          // referrer gets 10% of approved earnings
  minWithdraw: Number(process.env.MIN_WITHDRAW || 500),
  autoApprove: String(process.env.AUTO_APPROVE || 'false').toLowerCase() === 'true',          // true = credit tasks instantly
  requireAccountApproval: String(process.env.REQUIRE_ACCOUNT_APPROVAL || 'false').toLowerCase() === 'true', // new accounts wait for admin
};
const S = () => ({ ...ENV_SETTINGS, ...(db.data.settings || {}) });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb', verify: (req, res, buf) => { req.rawBody = Buffer.from(buf); } }));
app.use((req, res, next) => {             // basic security headers
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
  next();
});

/* ---------------- helpers ---------------- */
const D = () => db.data;
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });
const normPhone = (p) => {
  p = String(p || '').replace(/[\s-]/g, '');
  if (/^0[17]\d{8}$/.test(p)) return '254' + p.slice(1);
  if (/^\+?254[17]\d{8}$/.test(p)) return p.replace('+', '');
  return null;
};
const maskPhone = (p) => p ? p.slice(0, 5) + '***' + p.slice(-3) : '';
const publicUser = (u) => ({ id: u.id, username: u.username, phone: u.phone, activated: u.isAdmin || u.activated !== false, refCode: u.refCode, isAdmin: !!u.isAdmin, createdAt: u.createdAt });
const sign = (u) => jwt.sign({ sub: u.id }, JWT_SECRET, { expiresIn: '30d' });
const catByKey = (k) => CATEGORIES.find((c) => c.key === k);
// Catalogue items with the admin's edits applied (reward, on/off, video link)
const itemsOf = (key, all) => (ITEMS[key] || []).map((it) => ({ ...it, ...((D().overrides || {})[it.id] || {}) }))
  .filter((it) => all || it.active !== false);
const liveItem = (key, id) => itemsOf(key).find((i) => i.id === id) || null;

function audit(req, action, detail) {
  (D().audit = D().audit || []).unshift({ id: db.newId(), admin: req.user.username, action, detail, at: db.now() });
  if (D().audit.length > 1000) D().audit.length = 1000;
}

function notify(userId, title, body, icon = 'bell') {
  D().notifications.push({ id: db.newId(), userId, title, body, icon, read: false, createdAt: db.now() });
}

// Simple in-memory rate limiter (per IP + route)
const hits = new Map();
function limit(max, windowMs) {
  return (req, res, next) => {
    const key = req.ip + req.path, t = Date.now();
    const arr = (hits.get(key) || []).filter((x) => t - x < windowMs);
    if (arr.length >= max) return bad(res, 'Too many attempts. Please wait a few minutes.', 429);
    arr.push(t); hits.set(key, arr); next();
  };
}

function auth(req, res, next) {
  const h = req.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return bad(res, 'Please sign in.', 401);
  try {
    const { sub } = jwt.verify(token, JWT_SECRET);
    const u = D().users.find((x) => x.id === sub);
    if (!u) return bad(res, 'Account not found.', 401);
    if (u.blocked) return bad(res, 'This account is blocked.', 403);
    if (u.status === 'pending') return bad(res, 'Your account is waiting for admin approval.', 403);
    req.user = u;
    if (!u.isAdmin && u.activated === false && !req.path.startsWith('/api/payments') && req.path !== '/api/me') return res.status(403).json({ code: 'ACTIVATION_REQUIRED', error: 'Pay the KES 100 account activation fee to continue.' });
    next();
  } catch { return bad(res, 'Session expired. Please sign in again.', 401); }
}
const admin = (req, res, next) => req.user.isAdmin ? next() : bad(res, 'Admins only.', 403);

// Money for one user, worked out from the ledger and withdrawals
function money(userId) {
  const credits = D().ledger.filter((l) => l.userId === userId);
  const lifetime = credits.reduce((s, l) => s + l.amount, 0);
  const nairobiDate = (value) => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(value));
    const part = (type) => parts.find((x) => x.type === type).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  };
  const todayKey = nairobiDate(Date.now());
  const isToday = (iso) => nairobiDate(iso) === todayKey;
  const today = credits.filter((l) => isToday(l.createdAt)).reduce((s, l) => s + l.amount, 0);
  const wds = D().withdrawals.filter((w) => w.userId === userId);
  const withdrawn = wds.filter((w) => w.status === 'paid').reduce((s, w) => s + w.amount, 0);
  const held = wds.filter((w) => w.status === 'pending').reduce((s, w) => s + w.amount, 0);
  const byWallet = {}, byWalletToday = {}, pendingByWallet = {};
  credits.forEach((l) => {
    byWallet[l.wallet] = (byWallet[l.wallet] || 0) + l.amount;
    if (isToday(l.createdAt)) byWalletToday[l.wallet] = (byWalletToday[l.wallet] || 0) + l.amount;
  });
  // tasks submitted but not yet approved: your own, plus the commission you'd get from your team's
  let pendingTasks = 0, pendingToday = 0;
  const team = new Set(D().users.filter((u) => u.invitedBy === userId).map((u) => u.id));
  D().submissions.filter((s) => s.status === 'pending').forEach((s) => {
    let amt = 0, wallet = null;
    if (s.userId === userId) { amt = s.reward; wallet = s.category; }
    else if (team.has(s.userId)) { amt = Math.round(s.reward * S().commissionRate); wallet = 'team'; }
    if (!amt) return;
    pendingByWallet[wallet] = (pendingByWallet[wallet] || 0) + amt; pendingTasks += amt;
    if (isToday(s.createdAt)) pendingToday += amt;
  });
  return { lifetime, today, withdrawn, pending: held, available: lifetime - withdrawn - held, byWallet, byWalletToday, pendingByWallet,
           pendingTasks, pendingToday, payouts: wds.filter((w) => w.status === 'paid').length };
}

// Approve a submission: credit the user's wallet (+ commission to whoever invited them)
function approve(s) {
  s.status = 'approved'; s.reviewedAt = db.now();
  const cat = catByKey(s.category);
  D().ledger.push({ id: db.newId(), userId: s.userId, wallet: cat.key, amount: s.reward, ref: s.id, createdAt: db.now() });
  notify(s.userId, 'Task approved', `${s.itemName} approved. KES ${s.reward} added to your ${cat.wallet || 'balance'}.`, 'badge-check');
  const u = D().users.find((x) => x.id === s.userId);
  if (u && u.invitedBy && S().commissionRate > 0) {
    const c = Math.round(s.reward * S().commissionRate);
    D().ledger.push({ id: db.newId(), userId: u.invitedBy, wallet: 'team', amount: c, ref: s.id, createdAt: db.now() });
    notify(u.invitedBy, 'Referral commission', `You earned KES ${c} from ${u.username}'s ${cat.name} task.`, 'users');
  }
}

/* ---------------- auth ---------------- */
app.post('/api/auth/register', limit(10, 15 * 60e3), async (req, res) => {
  const { username, phone, password, ref } = req.body || {};
  const name = String(username || '').trim();
  const ph = normPhone(phone);
  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return bad(res, 'Username: 3–20 letters, numbers or _.');
  if (!ph) return bad(res, 'Enter a valid Kenyan phone number.');
  if (String(password || '').length < 6) return bad(res, 'Password must be at least 6 characters.');
  if (D().users.some((u) => u.username.toLowerCase() === name.toLowerCase())) return bad(res, 'That username is taken.');
  if (D().users.some((u) => u.phone === ph)) return bad(res, 'That phone is already registered.');
  const referral = String(ref || '').trim();
  const inviter = referral ? D().users.find((u) => u.refCode === referral.toUpperCase() || u.username.toLowerCase() === referral.toLowerCase()) : null;
  const u = {
    id: db.newId(), username: name, phone: ph, activated: false, passHash: await bcrypt.hash(password, 10),
    refCode: crypto.randomBytes(4).toString('hex').toUpperCase(), invitedBy: inviter ? inviter.id : null,
    isAdmin: false, createdAt: db.now(), status: S().requireAccountApproval ? 'pending' : 'active',
  };
  D().users.push(u);
  notify(u.id, 'Welcome to WealthWay', 'Complete the KES 100 account activation payment to access your dashboard.', 'party-popper');
  if (inviter) notify(inviter.id, 'New team member', `${u.username} joined with your invite link.`, 'users');
  db.save();
  if (u.status === 'pending') return res.json({ pending: true, message: 'Account created. An admin will approve it shortly, then you can sign in.' });
  res.json({ token: sign(u), user: publicUser(u), requiresActivation: true });
});

app.post('/api/auth/login', limit(10, 15 * 60e3), async (req, res) => {
  const { username, password } = req.body || {};
  const id = String(username || '').trim().toLowerCase(), ph = normPhone(username);
  const u = D().users.find((x) => x.username.toLowerCase() === id || (ph && x.phone === ph));
  if (!u || !(await bcrypt.compare(String(password || ''), u.passHash))) return bad(res, 'Incorrect username or password.', 401);
  if (u.blocked) return bad(res, 'This account is blocked.', 403);
  if (u.status === 'pending') return bad(res, 'Your account is waiting for admin approval.', 403);
  res.json({ token: sign(u), user: publicUser(u), requiresActivation: !u.isAdmin && u.activated === false });
});

app.get('/api/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.post('/api/me/password', auth, async (req, res) => {
  const { current, next } = req.body || {};
  if (!(await bcrypt.compare(String(current || ''), req.user.passHash))) return bad(res, 'Current password is wrong.');
  if (String(next || '').length < 6) return bad(res, 'New password must be at least 6 characters.');
  req.user.passHash = await bcrypt.hash(next, 10); db.save(); res.json({ ok: true });
});

/* ---------------- M-Pesa Daraja (STK Push) activation, task unlock and loan lock payments ---------------- */
const PAYMENT_FEE_KES = 100; // registration/task legacy fee; Connect and loan fees are calculated per request
const CONNECT_FEE_KES = 500;
const loanActivationFee = (amount) => Math.round(Number(amount) * 0.10);
const MPESA = {
  env: () => (String(process.env.MPESA_ENV || 'sandbox').toLowerCase() === 'production' ? 'production' : 'sandbox'),
  base: () => (MPESA.env() === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke'),
  key: () => String(process.env.MPESA_CONSUMER_KEY || '').trim(),
  secret: () => String(process.env.MPESA_CONSUMER_SECRET || '').trim(),
  shortcode: () => String(process.env.MPESA_SHORTCODE || '').trim(),          // Paybill number, or Head Office/Store number for a Till
  passkey: () => String(process.env.MPESA_PASSKEY || '').trim(),
  type: () => (String(process.env.MPESA_TRANSACTION_TYPE || 'CustomerPayBillOnline').trim()), // or CustomerBuyGoodsOnline for a Till
  partyB: () => String(process.env.MPESA_PARTY_B || process.env.MPESA_SHORTCODE || '').trim(), // Till number when using Buy Goods
  accountRef: () => String(process.env.MPESA_ACCOUNT_REFERENCE || 'WealthWay').slice(0, 12),
};
function mpesaConfigured() {
  const missing = ['MPESA_CONSUMER_KEY', 'MPESA_CONSUMER_SECRET', 'MPESA_SHORTCODE', 'MPESA_PASSKEY'].filter((k) => !String(process.env[k] || '').trim());
  if (missing.length) throw new Error('M-Pesa is not configured. Missing: ' + missing.join(', ') + ' (set them in .env or your host environment variables).');
}
let mpesaTokenCache = { token: '', expires: 0 };
async function mpesaToken() {
  mpesaConfigured();
  if (mpesaTokenCache.token && Date.now() < mpesaTokenCache.expires) return mpesaTokenCache.token;
  const auth = Buffer.from(MPESA.key() + ':' + MPESA.secret()).toString('base64');
  let response;
  try { response = await fetch(MPESA.base() + '/oauth/v1/generate?grant_type=client_credentials', { headers: { Authorization: 'Basic ' + auth } }); }
  catch (e) { throw new Error('Could not reach Safaricom Daraja (' + MPESA.base() + '): ' + ((e.cause && e.cause.code) || e.message)); }
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.access_token) throw new Error('Daraja auth failed (' + response.status + '). Check MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET and that MPESA_ENV matches the app (sandbox vs production).');
  mpesaTokenCache = { token: body.access_token, expires: Date.now() + (Number(body.expires_in || 3599) - 60) * 1000 };
  return mpesaTokenCache.token;
}
function mpesaPassword() {
  // Timestamp in Kenya time (EAT, UTC+3): YYYYMMDDHHmmss
  const timestamp = new Date(Date.now() + 3 * 3600e3).toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  return { timestamp, password: Buffer.from(MPESA.shortcode() + MPESA.passkey() + timestamp).toString('base64') };
}
async function mpesaRequest(endpoint, payload) {
  const token = await mpesaToken();
  let response;
  try { response = await fetch(MPESA.base() + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); }
  catch (e) { throw new Error('Could not reach Safaricom Daraja: ' + ((e.cause && e.cause.code) || e.message)); }
  const body = await response.json().catch(() => ({}));
  if (response.status === 401) mpesaTokenCache = { token: '', expires: 0 };
  return { ok: response.ok, status: response.status, body };
}
function mpesaCallbackUrl(req) {
  if (process.env.MPESA_CALLBACK_URL) return process.env.MPESA_CALLBACK_URL;
  return 'https://' + req.get('host') + '/api/payments/webhook';
}
// Ask Daraja for the final result of an STK Push. Returns 'success' | 'failed' | 'pending'.
async function mpesaQuery(payment) {
  const { timestamp, password } = mpesaPassword();
  const r = await mpesaRequest('/mpesa/stkpushquery/v1/query', { BusinessShortCode: MPESA.shortcode(), Password: password, Timestamp: timestamp, CheckoutRequestID: payment.checkoutRequestId });
  const b = r.body || {};
  if (b.ResultCode !== undefined && b.ResultCode !== null && b.ResultCode !== '') {
    if (String(b.ResultCode) === '0') return { state: 'success' };
    return { state: 'failed', reason: mpesaFailureText(b.ResultCode, b.ResultDesc) };
  }
  // "The transaction is being processed" (errorCode 500.001.1001) and rate limits mean: still waiting.
  return { state: 'pending', reason: b.errorMessage || '' };
}
function mpesaFailureText(code, desc) {
  const c = String(code);
  if (c === '1032') return 'You cancelled the M-Pesa prompt.';
  if (c === '1037') return 'The M-Pesa prompt timed out. Make sure your phone is on and try again.';
  if (c === '1') return 'Insufficient M-Pesa balance.';
  if (c === '2001') return 'Wrong M-Pesa PIN entered.';
  return desc || 'Payment was not completed.';
}
function paymentFor(ref) { return (D().payments || []).find((p) => p.reference === ref); }
function grantPayment(payment, info) {
  if (!payment || payment.status === 'success') return false;
  const d = info || {};
  if (d.amount !== undefined && Number(d.amount) !== Number(payment.amount)) { payment.status = 'failed'; payment.failureReason = 'Amount paid does not match KES ' + payment.amount + '.'; db.save(); return false; }
  payment.status = 'success'; payment.paidAt = db.now(); payment.channel = 'm-pesa'; payment.receipt = d.receipt || payment.receipt || '';
  const u = D().users.find((x) => x.id === payment.userId);
  if (u) {
    if (payment.kind === 'registration') {
      u.activated = true;
      notify(u.id, 'Account activated', 'Your KES 100 activation payment was confirmed. Your dashboard is now unlocked.', 'badge-check');
    } else if (payment.kind === 'task') {
      D().taskAccess = D().taskAccess || [];
      if (!D().taskAccess.some((x) => x.userId === u.id && x.itemId === payment.itemId)) D().taskAccess.push({ userId: u.id, itemId: payment.itemId, paidAt: db.now(), paymentRef: payment.reference });
      notify(u.id, 'Task unlocked', 'Your KES 100 payment was confirmed. You can now complete this task.', 'badge-check');
    } else if (payment.kind === 'loan') {
      D().loanAccess = D().loanAccess || [];
      const loanAmount = Number(payment.loanAmount || payment.itemId || 0);
      if (loanAmount && !D().loanAccess.some((x) => x.userId === u.id && Number(x.amount) === loanAmount)) D().loanAccess.push({ userId: u.id, amount: loanAmount, fee: payment.amount, paidAt: db.now(), paymentRef: payment.reference });
      notify(u.id, 'Loan amount unlocked', `Your KES ${loanAmount.toLocaleString('en-KE')} loan amount is unlocked. Your application still requires admin review.`, 'badge-check');
    } else if (payment.kind === 'connect') {
      D().connectAccess = D().connectAccess || [];
      if (!D().connectAccess.some((x) => x.userId === u.id)) D().connectAccess.push({ userId: u.id, paidAt: db.now(), paymentRef: payment.reference });
      notify(u.id, 'Connect & Earn unlocked', 'Your KES 500 community access payment was confirmed.', 'users');
    }
  }
  db.save(); return true;
}
async function verifyPayment(payment) {
  if (!payment.checkoutRequestId) return payment;
  // Daraja rate-limits the query API: wait ~10s after the push and at most one query every 10s per payment.
  const now = Date.now();
  if (now - new Date(payment.createdAt).getTime() < 10e3 || (payment.lastQueryAt && now - payment.lastQueryAt < 10e3)) return payment;
  payment.lastQueryAt = now;
  const result = await mpesaQuery(payment);
  if (result.state === 'success') grantPayment(payment, {});
  else if (result.state === 'failed') { payment.status = 'failed'; payment.failureReason = result.reason; db.save(); }
  else if (now - new Date(payment.createdAt).getTime() > 5 * 60e3) { payment.status = 'failed'; payment.failureReason = 'No response from M-Pesa. Please try again.'; db.save(); }
  return payment;
}
app.post('/api/payments/start', auth, limit(8, 60e3), async (req, res) => {
  let paymentRecord = null;
  try {
    const b = req.body || {}, kind = String(b.kind || '');
    if (!['registration', 'task', 'loan', 'connect'].includes(kind)) return bad(res, 'Unknown payment type.');
    mpesaConfigured();
    if (kind === 'registration' && (req.user.isAdmin || req.user.activated !== false)) return bad(res, 'Your account is already activated.');
    if ((kind === 'loan' || kind === 'connect') && req.user.activated === false) return bad(res, 'Activate your account before using this feature.', 403);
    let item = null, loanAmount = null, amount = PAYMENT_FEE_KES;
    if (kind === 'task') {
      if (req.user.activated === false) return bad(res, 'Activate your account before unlocking tasks.', 403);
      item = Object.keys(ITEMS).map((key) => liveItem(key, String(b.itemId || ''))).find(Boolean);
      if (!item) return bad(res, 'Task not found.', 404);
      if ((D().taskAccess || []).some((x) => x.userId === req.user.id && x.itemId === item.id)) return res.json({ alreadyPaid: true, unlocked: true });
    }
    if (kind === 'loan') {
      loanAmount = Math.round(Number(b.loanAmount));
      if (!Number.isFinite(loanAmount) || loanAmount < 5000 || loanAmount > 30000 || loanAmount % 1000) return bad(res, 'Choose a valid loan amount from KES 5,000 to KES 30,000.');
      if ((D().loanAccess || []).some((x) => x.userId === req.user.id && Number(x.amount) === loanAmount)) return res.json({ alreadyPaid: true, unlocked: true, loanAmount });
      amount = loanActivationFee(loanAmount);
    }
    if (kind === 'connect') {
      if ((D().connectAccess || []).some((x) => x.userId === req.user.id)) return res.json({ alreadyPaid: true, unlocked: true });
      amount = CONNECT_FEE_KES;
    }
    const phone = normPhone(b.phone || req.user.phone);
    if (!phone) return bad(res, 'Enter a valid Kenyan M-Pesa number.');
    const itemId = item ? item.id : (kind === 'loan' ? String(loanAmount) : null);
    const recent = (D().payments || []).find((x) => x.userId === req.user.id && x.kind === kind && x.itemId === itemId && ['initiating','pending','QUEUED'].includes(x.status) && Date.now() - new Date(x.createdAt).getTime() < 4 * 60 * 1000);
    if (recent) return res.json({ reference: recent.reference, status: recent.status, displayText: 'A payment request is already pending. Check your phone.', amount: recent.amount });
    const reference = 'WW' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(6).toString('hex').toUpperCase();
    const itemName = item ? (item.name || item.title) : kind === 'loan' ? `KES ${loanAmount} loan activation (10%)` : kind === 'connect' ? 'Connect & Earn lifetime access' : 'Account activation';
    const payment = { id: db.newId(), reference, userId: req.user.id, kind, itemId, loanAmount, itemName, amount, currency: 'KES', status: 'initiating', createdAt: db.now() };
    D().payments = D().payments || []; D().payments.push(payment); paymentRecord = payment; db.save();
    const { timestamp, password } = mpesaPassword();
    const r = await mpesaRequest('/mpesa/stkpush/v1/processrequest', {
      BusinessShortCode: MPESA.shortcode(), Password: password, Timestamp: timestamp,
      TransactionType: MPESA.type(), Amount: amount,
      PartyA: phone, PartyB: MPESA.partyB(), PhoneNumber: phone,
      CallBackURL: mpesaCallbackUrl(req),
      AccountReference: MPESA.accountRef(), TransactionDesc: kind === 'loan' ? 'Loan unlock' : (kind === 'connect' ? 'Connect fee' : 'WealthWay fee'),
    });
    const charge = r.body || {};
    if (!r.ok || String(charge.ResponseCode) !== '0' || !charge.CheckoutRequestID) throw new Error('M-Pesa rejected the request: ' + (charge.errorMessage || charge.ResponseDescription || ('HTTP ' + r.status)));
    payment.checkoutRequestId = charge.CheckoutRequestID; payment.merchantRequestId = charge.MerchantRequestID || ''; payment.phone = phone;
    payment.status = 'pending'; payment.displayText = charge.CustomerMessage || 'STK Push sent. Check your phone and enter your M-Pesa PIN.'; db.save();
    res.json({ reference, status: payment.status, displayText: payment.displayText, amount, loanAmount, kind });
  } catch (e) { if (paymentRecord) { paymentRecord.status = 'failed'; paymentRecord.failureReason = e.message || 'Could not start payment.'; db.save(); } console.error('M-Pesa payment error:', e.message); bad(res, e.message || 'Could not start payment.', 502); }
});
app.get('/api/payments/:reference', auth, async (req, res) => {
  const payment = paymentFor(req.params.reference);
  if (!payment || (payment.userId !== req.user.id && !req.user.isAdmin)) return bad(res, 'Payment not found.', 404);
  if (!['success','failed'].includes(payment.status)) { try { await verifyPayment(payment); } catch (e) { console.warn('M-Pesa verification pending:', e.message); } }
  res.json({ reference: payment.reference, status: payment.status, kind: payment.kind, itemId: payment.itemId, failureReason: payment.failureReason || null, activated: req.user.isAdmin || req.user.activated !== false });
});
// Daraja calls this URL with the STK Push result. It must be a public HTTPS address.
app.post('/api/payments/webhook', async (req, res) => {
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' }); // always acknowledge quickly so Safaricom does not retry
  try {
    const cb = ((req.body || {}).Body || {}).stkCallback || {};
    const payment = (D().payments || []).find((p) => p.checkoutRequestId && p.checkoutRequestId === cb.CheckoutRequestID);
    if (!payment || ['success', 'failed'].includes(payment.status)) return;
    const meta = {};
    (((cb.CallbackMetadata || {}).Item) || []).forEach((i) => { meta[i.Name] = i.Value; });
    if (meta.MpesaReceiptNumber) { payment.receipt = String(meta.MpesaReceiptNumber); db.save(); }
    if (String(cb.ResultCode) !== '0') { payment.status = 'failed'; payment.failureReason = mpesaFailureText(cb.ResultCode, cb.ResultDesc); db.save(); return; }
    // The callback URL is public, so confirm with Daraja before unlocking anything.
    const check = await mpesaQuery(payment);
    if (check.state === 'success') grantPayment(payment, { receipt: meta.MpesaReceiptNumber || '', amount: meta.Amount });
  } catch (e) { console.error('M-Pesa callback handling failed:', e.message); }
});

/* ---------------- loan access and admin-reviewed loan requests ---------------- */
app.get('/api/loans', auth, (req, res) => {
  const access = (D().loanAccess || []).filter((x) => x.userId === req.user.id);
  const requests = (D().loanRequests || []).filter((x) => x.userId === req.user.id).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ unlocked: access.length > 0, unlockedAmounts: access.map((x) => Number(x.amount)), requests });
});
app.post('/api/loans/request', auth, limit(3, 60 * 60e3), (req, res) => {
  const amount = Math.round(Number((req.body || {}).amount));
  const months = Math.round(Number((req.body || {}).months));
  const purpose = String((req.body || {}).purpose || '').trim().slice(0, 300);
  if (!Number.isFinite(amount) || amount < 5000 || amount > 30000 || amount % 1000) return bad(res, 'Choose a loan amount between KES 5,000 and KES 30,000 in KES 1,000 steps.');
  if (!(D().loanAccess || []).some((x) => x.userId === req.user.id && Number(x.amount) === amount)) return bad(res, 'Pay the 10% activation fee for this specific loan amount first.', 402);
  if (!Number.isFinite(months) || months < 1 || months > 24) return bad(res, 'Choose a repayment period from 1 to 24 months.');
  if (purpose.length < 5) return bad(res, 'Please describe why you need the loan.');
  D().loanRequests = D().loanRequests || [];
  if (D().loanRequests.some((x) => x.userId === req.user.id && x.status === 'pending')) return bad(res, 'You already have a loan request waiting for admin review.');
  const loan = { id: db.newId(), userId: req.user.id, amount, activationFee: loanActivationFee(amount), months, purpose, status: 'pending', createdAt: db.now() };
  D().loanRequests.push(loan); notify(req.user.id, 'Loan request submitted', 'Your loan request is waiting for admin approval.', 'clock'); db.save();
  res.json({ ok: true, request: loan });
});
app.get('/api/admin/loans', auth, admin, (req, res) => res.json({ requests: (D().loanRequests || []).slice().sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(x => ({ ...x, username: uname(x.userId), phone: (D().users.find(u => u.id === x.userId) || {}).phone || '' })) }));
app.post('/api/admin/loans/:id/:action', auth, admin, (req, res) => {
  const loan = (D().loanRequests || []).find(x => x.id === req.params.id);
  if (!loan || loan.status !== 'pending') return bad(res, 'Loan request not found or already reviewed.', 404);
  if (!['approve','reject'].includes(req.params.action)) return bad(res, 'Invalid action.');
  loan.status = req.params.action === 'approve' ? 'approved' : 'rejected'; loan.reviewedAt = db.now(); loan.reviewedBy = req.user.username;
  loan.reason = String((req.body || {}).reason || '').slice(0,300);
  notify(loan.userId, loan.status === 'approved' ? 'Loan request approved' : 'Loan request declined', loan.status === 'approved' ? `Your KES ${loan.amount.toLocaleString()} loan request was approved. Admin will contact you with the next steps.` : `Your loan request was declined.${loan.reason ? ' ' + loan.reason : ''}`, loan.status === 'approved' ? 'badge-check' : 'circle-x');
  audit(req, loan.status === 'approved' ? 'Approved loan request' : 'Rejected loan request', `${uname(loan.userId)} · KES ${loan.amount}`); db.save(); res.json({ ok: true });
});

/* ---------------- dashboard ---------------- */
app.get('/api/dashboard', auth, (req, res) => {
  const u = req.user, m = money(u.id);
  const team = D().users.filter((x) => x.invitedBy === u.id);
  const walletList = [{ name: 'Affiliate wallet', sub: `Referral commission · ${team.length} team member${team.length === 1 ? '' : 's'}`, key: 'team' }]
    .concat(CATEGORIES.filter((c) => c.wallet).map((c) => ({ name: c.wallet, sub: c.name, key: c.key, cat: c.key })));
  const activity = []
    .concat(D().submissions.filter((s) => s.userId === u.id).map((s) => ({
      title: `${s.itemName} · ${catByKey(s.category).name}`, status: s.status, amount: s.status === 'approved' ? s.reward : 0,
      reward: s.reward, at: s.createdAt, kind: 'task' })))
    .concat(D().withdrawals.filter((w) => w.userId === u.id).map((w) => ({
      title: 'Withdrawal to M-Pesa', status: w.status, amount: -w.amount, at: w.createdAt, kind: 'withdrawal' })))
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  const notes = D().notifications.filter((x) => x.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  res.json({
    user: publicUser(u),
    stats: { available: m.available, today: m.today, withdrawn: m.withdrawn, lifetime: m.lifetime, pending: m.pending, payouts: m.payouts,
             pendingTasks: m.pendingTasks, pendingToday: m.pendingToday, referral: m.byWallet.team || 0 },
    wallets: walletList.map((w) => ({ name: w.name, sub: w.sub, key: w.key, amount: m.byWallet[w.key] || 0,
      today: m.byWalletToday[w.key] || 0, pending: m.pendingByWallet[w.key] || 0 })),
    autoApprove: S().autoApprove,
    activity, notifications: notes, unread: notes.filter((x) => !x.read).length,
    team: { count: team.length }, minWithdraw: S().minWithdraw,
  });
});

app.post('/api/notifications/read', auth, (req, res) => {
  D().notifications.forEach((n) => { if (n.userId === req.user.id) n.read = true; });
  db.save(); res.json({ ok: true });
});

/* ---------------- ways to earn ---------------- */
app.get('/api/categories', auth, (req, res) => {
  res.json({ categories: CATEGORIES.map(({ key, name, group, icon, color, status, page }) =>
    ({ key, name, group, icon, color, status, page, count: itemsOf(key).length })) });
});

app.get('/api/tasks/:cat', auth, (req, res) => {
  const cat = catByKey(req.params.cat);
  if (!cat || !ITEMS[cat.key]) return bad(res, 'Unknown task type.', 404);
  const mine = D().submissions.filter((s) => s.userId === req.user.id && s.category === cat.key);
  const statusOf = (id) => { const s = mine.filter((x) => x.itemId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]; return s ? s.status : 'open'; };
  const items = itemsOf(cat.key).map((it) => {
    const { answer, ...safe } = it;                 // never send quiz answers to the browser
    const unlocked = (D().taskAccess || []).some((x) => x.userId === req.user.id && x.itemId === it.id);
    return { ...safe, status: statusOf(it.id), unlocked };
  });
  const done = items.filter((i) => i.status !== 'open' && i.status !== 'rejected');
  const earned = mine.filter((s) => s.status === 'approved').reduce((s, x) => s + x.reward, 0);
  const waiting = mine.filter((s) => s.status === 'pending').reduce((s, x) => s + x.reward, 0);
  const left = items.filter((i) => i.status === 'open' || i.status === 'rejected').reduce((s, i) => s + i.reward, 0);
  const rewards = items.map((i) => i.reward);
  res.json({
    category: { key: cat.key, name: cat.name, blurb: cat.blurb, unit: cat.unit, verb: cat.verb, icon: cat.icon, color: cat.color,
                payLabel: cat.payLabel, payNote: cat.payNote, payMin: Math.min(...rewards), payMax: Math.max(...rewards) },
    summary: { total: items.length, done: done.length, earned, waiting, left }, items,
  });
});

app.post('/api/tasks/:cat/:id/submit', auth, limit(40, 60e3), (req, res) => {
  const cat = catByKey(req.params.cat), item = cat && liveItem(cat.key, req.params.id);
  if (!item) return bad(res, 'Task not found.', 404);
  if (!(D().taskAccess || []).some((x) => x.userId === req.user.id && x.itemId === item.id)) return res.status(402).json({ code: 'TASK_PAYMENT_REQUIRED', error: 'Pay KES 100 to unlock this task before submitting.' });
  const prev = D().submissions.find((s) => s.userId === req.user.id && s.itemId === item.id && s.status !== 'rejected');
  if (prev) return bad(res, prev.status === 'approved' ? 'You already completed this task.' : 'This task is already waiting for review.');
  const b = req.body || {};
  const text = String(b.text || '').trim().slice(0, 4000);
  let answer = {};
  // validate per task type
  if (cat.key === 'apps' || cat.key === 'hotels') {
    const stars = Number(b.stars);
    if (!(stars >= 1 && stars <= 5)) return bad(res, 'Choose a star rating.');
    if (text.length < 20) return bad(res, 'Write at least 20 characters about your experience.');
    answer = { stars, text };
  } else if (cat.key === 'videos') {
    if (Number(b.watched) < item.seconds) return bad(res, 'Watch the video to the end first.');
    if (Number(b.choice) !== item.answer) return bad(res, 'That answer is not right. Watch again and retry.');
    answer = { choice: Number(b.choice) };
  } else if (cat.key === 'surveys') {
    const answers = Array.isArray(b.answers) ? b.answers.map((a) => String(a).trim().slice(0, 500)) : [];
    if (answers.length !== item.questions.length || answers.some((a) => a.length < 2)) return bad(res, 'Answer every question.');
    answer = { answers };
  } else if (cat.key === 'ai') {
    if (![0, 1].includes(Number(b.choice))) return bad(res, 'Pick one of the answers.');
    if (text.length < 15) return bad(res, 'Explain your choice in a sentence.');
    answer = { choice: Number(b.choice), text };
  } else if (cat.key === 'writing') {
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words < item.minWords) return bad(res, `Write at least ${item.minWords} words (you have ${words}).`);
    answer = { text, words };
  }
  const name = item.name || item.title;
  const s = { id: db.newId(), userId: req.user.id, category: cat.key, itemId: item.id, itemName: name, reward: item.reward,
              answer, status: 'pending', createdAt: db.now() };
  D().submissions.push(s);
  if (S().autoApprove) approve(s);
  else notify(req.user.id, 'Submitted for review', `${name} — KES ${item.reward} will be added once approved.`, 'clock');
  db.save();
  res.json({ ok: true, submission: { id: s.id, status: s.status } });
});

/* ---------------- feature progress (walk, lessons, spin, practice trading…) ---------------- */
const KV_KEYS = ['walk', 'y99', 'spin', 'forex', 'digital', 'aviator'];
app.get('/api/kv/:key', auth, (req, res) => {
  if (!KV_KEYS.includes(req.params.key)) return bad(res, 'Unknown key.', 404);
  const store = (D().kv = D().kv || {});
  res.json({ value: (store[req.user.id] || {})[req.params.key] || null });
});
app.put('/api/kv/:key', auth, limit(120, 60e3), (req, res) => {
  if (!KV_KEYS.includes(req.params.key)) return bad(res, 'Unknown key.', 404);
  const value = (req.body || {}).value;
  if (JSON.stringify(value || null).length > 20000) return bad(res, 'Too much data.');
  const store = (D().kv = D().kv || {}); (store[req.user.id] = store[req.user.id] || {})[req.params.key] = value;
  db.save(); res.json({ ok: true });
});

/* ---------------- Connect & Earn directory and presence ---------------- */
app.post('/api/connect/presence', auth, (req, res) => { req.user.lastSeen = db.now(); db.save(); res.json({ ok: true }); });
app.get('/api/connect/directory', auth, (req, res) => {
  const access = (D().connectAccess || []).some((x) => x.userId === req.user.id);
  // Keep the member directory private until the one-time KES 500 Connect payment is verified.
  const users = access ? D().users.filter((u) => !u.isAdmin && u.status !== 'pending' && !u.blocked) : [];
  const members = users.filter((u) => u.id !== req.user.id).map((u) => {
    const hash = String(u.id || '').split('').reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
    return { id: u.id, name: u.username, country: u.country || 'Kenya', gender: u.gender || '', online: !!u.lastSeen && Date.now() - new Date(u.lastSeen).getTime() < 5 * 60e3, avatar: '/images/connect/avatar-' + (hash % 4 + 1) + '.jpg', bio: 'WealthWay community member' };
  });
  const online = members.filter((m) => m.online).length;
  const ownEarned = D().ledger.filter((l) => l.userId === req.user.id).reduce((sum, l) => sum + Number(l.amount || 0), 0);
  const chatCount = new Set((D().community || []).filter((m) => m.userId === req.user.id).map((m) => m.userId)).size;
  res.json({ members, online, unlocked: access, unlockedCount: access ? members.length : 0, earned: ownEarned, chatCount });
});

/* ---------------- Connect & Earn private conversations ---------------- */
function hasConnectAccess(userId) { return (D().connectAccess || []).some((x) => x.userId === userId); }
function connectAvatar(u) { const hash = String(u.id || '').split('').reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7); return '/images/connect/avatar-' + (hash % 4 + 1) + '.jpg'; }
app.get('/api/connect/chats', auth, (req, res) => {
  if (!hasConnectAccess(req.user.id)) return bad(res, 'Unlock Connect & Earn with the KES 500 payment first.', 402);
  const all = D().directMessages || [], byOther = new Map();
  all.filter((m) => m.fromUserId === req.user.id || m.toUserId === req.user.id).forEach((m) => {
    const otherId = m.fromUserId === req.user.id ? m.toUserId : m.fromUserId;
    const prev = byOther.get(otherId); if (!prev || prev.createdAt < m.createdAt) byOther.set(otherId, m);
  });
  const chats = Array.from(byOther.entries()).map(([id, m]) => { const u = D().users.find((x) => x.id === id) || {}; return { user: { id, name: u.username || 'Member', avatar: connectAvatar(u) }, lastMessage: m.text, updatedAt: m.createdAt }; }).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
  res.json({ chats });
});
app.get('/api/connect/chats/:userId', auth, (req, res) => {
  if (!hasConnectAccess(req.user.id)) return bad(res, 'Unlock Connect & Earn with the KES 500 payment first.', 402);
  const other = D().users.find((u) => u.id === req.params.userId && !u.isAdmin && u.status !== 'pending');
  if (!other) return bad(res, 'Member not found.', 404);
  const messages = (D().directMessages || []).filter((m) => (m.fromUserId === req.user.id && m.toUserId === other.id) || (m.fromUserId === other.id && m.toUserId === req.user.id)).slice(-100).map((m) => ({ id: m.id, text: m.text, createdAt: m.createdAt, name: (D().users.find((u) => u.id === m.fromUserId) || {}).username || 'Member', me: m.fromUserId === req.user.id }));
  res.json({ messages });
});
app.post('/api/connect/chats/:userId', auth, limit(30, 60e3), (req, res) => {
  if (!hasConnectAccess(req.user.id)) return bad(res, 'Unlock Connect & Earn with the KES 500 payment first.', 402);
  const other = D().users.find((u) => u.id === req.params.userId && !u.isAdmin && u.status !== 'pending');
  if (!other || other.id === req.user.id) return bad(res, 'Member not found.', 404);
  const text = String((req.body || {}).text || '').trim().slice(0, 500); if (!text) return bad(res, 'Type a message.');
  D().directMessages = D().directMessages || []; D().directMessages.push({ id: db.newId(), fromUserId: req.user.id, toUserId: other.id, text, createdAt: db.now() });
  if (D().directMessages.length > 5000) D().directMessages.splice(0, D().directMessages.length - 5000);
  db.save(); res.json({ ok: true });
});

/* ---------------- community chat (Connect and Earn) ---------------- */
app.get('/api/community', auth, (req, res) => {
  if (!(D().connectAccess || []).some((x) => x.userId === req.user.id)) return bad(res, 'Unlock Connect & Earn with the KES 500 payment first.', 402);
  const after = req.query.after || '';
  const all = (D().community = D().community || []);
  const list = (after ? all.filter((m) => m.createdAt > after) : all.slice(-60)).map((m) => {
    const u = D().users.find((x) => x.id === m.userId) || {};
    return { id: m.id, text: m.text, createdAt: m.createdAt, name: u.username || 'member', me: m.userId === req.user.id, admin: !!u.isAdmin };
  });
  res.json({ messages: list, members: D().users.length });
});
app.post('/api/community', auth, limit(20, 60e3), (req, res) => {
  if (!(D().connectAccess || []).some((x) => x.userId === req.user.id)) return bad(res, 'Unlock Connect & Earn with the KES 500 payment first.', 402);
  const text = String((req.body || {}).text || '').trim().slice(0, 500);
  if (text.length < 1) return bad(res, 'Type a message.');
  const all = (D().community = D().community || []);
  all.push({ id: db.newId(), userId: req.user.id, text, createdAt: db.now() });
  if (all.length > 1000) all.splice(0, all.length - 1000);
  db.save(); res.json({ ok: true });
});
app.delete('/api/community/:id', auth, admin, (req, res) => {
  const m = (D().community || []).find((x) => x.id === req.params.id);
  D().community = (D().community || []).filter((x) => x.id !== req.params.id);
  if (m) audit(req, 'Deleted chat message', `${uname(m.userId)}: ${m.text.slice(0, 60)}`);
  db.save(); res.json({ ok: true });
});

/* ---------------- coming soon: notify me ---------------- */
app.get('/api/notify/:cat', auth, (req, res) => {
  const list = (D().waitlist = D().waitlist || {})[req.params.cat] || [];
  res.json({ count: list.length, subscribed: list.includes(req.user.id) });
});
app.post('/api/notify/:cat', auth, (req, res) => {
  const c = catByKey(req.params.cat); if (!c || c.status !== 'soon') return bad(res, 'Not a coming-soon feature.');
  const w = (D().waitlist = D().waitlist || {}); const list = (w[c.key] = w[c.key] || []);
  const i = list.indexOf(req.user.id); if (i > -1) list.splice(i, 1); else list.push(req.user.id);
  db.save(); res.json({ count: list.length, subscribed: i === -1 });
});

/* ---------------- withdrawals ---------------- */
app.post('/api/withdrawals', auth, limit(5, 60e3), (req, res) => {
  const amount = Math.floor(Number((req.body || {}).amount));
  const m = money(req.user.id);
  if (!(amount >= S().minWithdraw)) return bad(res, `Minimum withdrawal is KES ${S().minWithdraw}.`);
  if (amount > m.available) return bad(res, 'Amount is more than your available balance.');
  const w = { id: db.newId(), userId: req.user.id, amount, phone: req.user.phone, status: 'pending', createdAt: db.now() };
  D().withdrawals.push(w);
  notify(req.user.id, 'Withdrawal requested', `KES ${amount} to ${maskPhone(req.user.phone)} is being processed.`, 'wallet');
  db.save(); res.json({ ok: true, withdrawal: w });
});
app.get('/api/withdrawals', auth, (req, res) =>
  res.json({ withdrawals: D().withdrawals.filter((w) => w.userId === req.user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }));

/* ---------------- team & leaderboard ---------------- */
app.get('/api/team', auth, (req, res) => {
  const team = D().users.filter((x) => x.invitedBy === req.user.id).map((x) => ({
    username: x.username, joined: x.createdAt, active: D().submissions.some((s) => s.userId === x.id && s.status === 'approved') }));
  const commission = D().ledger.filter((l) => l.userId === req.user.id && l.wallet === 'team').reduce((s, l) => s + l.amount, 0);
  res.json({ refCode: req.user.refCode, rate: S().commissionRate, commission, team });
});
app.get('/api/leaderboard', auth, (req, res) => {
  const totals = {};
  D().ledger.forEach((l) => { totals[l.userId] = (totals[l.userId] || 0) + l.amount; });
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([uid, amt], i) => {
    const u = D().users.find((x) => x.id === uid);
    return { rank: i + 1, name: u ? u.username.slice(0, 2) + '***' : 'user', amount: amt, me: uid === req.user.id };
  });
  res.json({ rows });
});

/* ---------------- admin ---------------- */
const uname = (id) => (D().users.find((u) => u.id === id) || {}).username || 'deleted';
const dayKey = (iso) => iso.slice(0, 10);

app.get('/api/admin/overview', auth, admin, (req, res) => {
  const d = D(), today = new Date().toISOString().slice(0, 10);
  const days = [...Array(14)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() - 13 + i); return x.toISOString().slice(0, 10); });
  const series = days.map((k) => ({
    day: k,
    signups: d.users.filter((u) => dayKey(u.createdAt) === k).length,
    submissions: d.submissions.filter((s) => dayKey(s.createdAt) === k).length,
    approved: d.ledger.filter((l) => dayKey(l.createdAt) === k).reduce((s, l) => s + l.amount, 0),
    paid: d.withdrawals.filter((w) => w.status === 'paid' && dayKey(w.paidAt || w.createdAt) === k).reduce((s, w) => s + w.amount, 0),
  }));
  const users = d.users.filter((u) => !u.isAdmin);
  const owed = users.reduce((s, u) => s + money(u.id).available, 0);
  res.json({
    users: users.length, activeUsers: users.filter((u) => u.status !== 'pending' && !u.blocked).length,
    pendingUsers: users.filter((u) => u.status === 'pending').length, blockedUsers: users.filter((u) => u.blocked).length,
    pendingSubmissions: d.submissions.filter((s) => s.status === 'pending').length,
    pendingWithdrawals: d.withdrawals.filter((w) => w.status === 'pending').length,
    pendingLoans: (d.loanRequests || []).filter((x) => x.status === 'pending').length,
    pendingWithdrawalAmount: d.withdrawals.filter((w) => w.status === 'pending').reduce((s, w) => s + w.amount, 0),
    paidOut: d.withdrawals.filter((w) => w.status === 'paid').reduce((s, w) => s + w.amount, 0),
    approvedToday: d.ledger.filter((l) => dayKey(l.createdAt) === today).reduce((s, l) => s + l.amount, 0),
    owed, series, settings: S(),
    recent: (d.audit || []).slice(0, 6),
  });
});

// ----- task submissions
app.get('/api/admin/submissions', auth, admin, (req, res) => {
  const status = req.query.status || 'pending', cat = req.query.cat || '';
  const list = D().submissions.filter((s) => (status === 'all' || s.status === status) && (!cat || s.category === cat))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 300)
    .map((s) => ({ ...s, username: uname(s.userId), categoryName: catByKey(s.category).name }));
  res.json({ submissions: list });
});
function review(req, s, action, reason) {
  if (!s || s.status !== 'pending') return false;
  if (action === 'approve') { approve(s); s.reviewedBy = req.user.username; }
  else if (action === 'reject') {
    s.status = 'rejected'; s.reviewedAt = db.now(); s.reviewedBy = req.user.username; s.reason = String(reason || '').slice(0, 300);
    notify(s.userId, 'Task not approved', `${s.itemName}: ${s.reason || 'please try again with more detail.'}`, 'circle-x');
  } else return false;
  audit(req, action === 'approve' ? 'Approved task' : 'Rejected task', `${s.itemName} · ${uname(s.userId)} · KES ${s.reward}`);
  return true;
}
app.post('/api/admin/submissions/bulk', auth, admin, (req, res) => {
  const { ids, action, reason } = req.body || {};
  if (!Array.isArray(ids) || !ids.length) return bad(res, 'Select at least one submission.');
  let n = 0; ids.slice(0, 500).forEach((id) => { if (review(req, D().submissions.find((x) => x.id === id), action, reason)) n++; });
  db.save(); res.json({ ok: true, count: n });
});
app.post('/api/admin/submissions/:id/:action', auth, admin, (req, res) => {
  const s = D().submissions.find((x) => x.id === req.params.id);
  if (!s) return bad(res, 'Not found.', 404);
  if (!review(req, s, req.params.action, (req.body || {}).reason)) return bad(res, 'Already reviewed or unknown action.');
  db.save(); res.json({ ok: true });
});

// ----- withdrawals
app.get('/api/admin/withdrawals', auth, admin, (req, res) => {
  const status = req.query.status || 'pending';
  res.json({ withdrawals: D().withdrawals.filter((w) => status === 'all' || w.status === status).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 300)
    .map((w) => ({ ...w, username: uname(w.userId), available: money(w.userId).available })) });
});
app.post('/api/admin/withdrawals/:id/:action', auth, admin, (req, res) => {
  const w = D().withdrawals.find((x) => x.id === req.params.id);
  if (!w || w.status !== 'pending') return bad(res, 'Not found or already handled.');
  if (req.params.action === 'paid') {
    w.status = 'paid'; w.mpesaRef = String((req.body || {}).mpesaRef || '').slice(0, 30); w.paidAt = db.now(); w.paidBy = req.user.username;
    notify(w.userId, 'Withdrawal paid', `KES ${w.amount} was sent to your M-Pesa${w.mpesaRef ? ' (ref ' + w.mpesaRef + ')' : ''}.`, 'badge-check');
    audit(req, 'Paid withdrawal', `KES ${w.amount} → ${uname(w.userId)}${w.mpesaRef ? ' · ' + w.mpesaRef : ''}`);
  } else if (req.params.action === 'reject') {
    w.status = 'rejected'; w.reason = String((req.body || {}).reason || '').slice(0, 300);
    notify(w.userId, 'Withdrawal declined', `KES ${w.amount} was returned to your balance.${w.reason ? ' ' + w.reason : ''}`, 'circle-x');
    audit(req, 'Declined withdrawal', `KES ${w.amount} · ${uname(w.userId)}`);
  } else return bad(res, 'Unknown action.');
  db.save(); res.json({ ok: true });
});

// ----- users & account approval
app.get('/api/admin/users', auth, admin, (req, res) => {
  const q = String(req.query.q || '').toLowerCase(), status = req.query.status || 'all';
  const list = D().users.filter((u) => {
    const st = u.blocked ? 'blocked' : u.status === 'pending' ? 'pending' : 'active';
    return (status === 'all' || st === status) && (!q || u.username.toLowerCase().includes(q) || u.phone.includes(q));
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 300).map((u) => ({
    ...publicUser(u), status: u.blocked ? 'blocked' : u.status === 'pending' ? 'pending' : 'active',
    invitedBy: u.invitedBy ? uname(u.invitedBy) : null, team: D().users.filter((x) => x.invitedBy === u.id).length,
    tasks: D().submissions.filter((s) => s.userId === u.id && s.status === 'approved').length, ...money(u.id) }));
  res.json({ users: list });
});
app.post('/api/admin/users/:id/:action', auth, admin, async (req, res) => {
  const u = D().users.find((x) => x.id === req.params.id); if (!u) return bad(res, 'User not found.', 404);
  if (u.id === req.user.id) return bad(res, 'You cannot change your own admin account here.');
  const a = req.params.action; let extra = {};
  if (a === 'approve') { u.status = 'active'; notify(u.id, 'Account approved', 'Welcome to WealthWay! You can now start earning.', 'badge-check'); }
  else if (a === 'block') u.blocked = true;
  else if (a === 'unblock') u.blocked = false;
  else if (a === 'reset-password') { const temp = crypto.randomBytes(4).toString('hex'); u.passHash = await bcrypt.hash(temp, 10); extra.tempPassword = temp; }
  else return bad(res, 'Unknown action.');
  audit(req, { approve: 'Approved account', block: 'Blocked user', unblock: 'Unblocked user', 'reset-password': 'Reset password' }[a], u.username);
  db.save(); res.json({ ok: true, ...extra });
});

// ----- task catalogue (edit rewards, switch tasks on/off, video links)
app.get('/api/admin/catalog', auth, admin, (req, res) => {
  res.json({ categories: CATEGORIES.filter((c) => ITEMS[c.key]).map((c) => ({ key: c.key, name: c.name, icon: c.icon, color: c.color,
    items: itemsOf(c.key, true).map((it) => ({ id: it.id, name: it.name || it.title, reward: it.reward, active: it.active !== false, url: it.url, domain: it.domain,
      done: D().submissions.filter((s) => s.itemId === it.id && s.status === 'approved').length })) })) });
});
app.put('/api/admin/catalog/:id', auth, admin, (req, res) => {
  const it = Object.values(ITEMS).flat().find((x) => x.id === req.params.id); if (!it) return bad(res, 'Task not found.', 404);
  const b = req.body || {}, o = ((D().overrides = D().overrides || {})[it.id] = D().overrides[it.id] || {});
  if (b.reward != null) { const r = Math.round(Number(b.reward)); if (!(r >= 0 && r <= 100000)) return bad(res, 'Reward must be 0–100,000.'); o.reward = r; }
  if (b.active != null) o.active = !!b.active;
  if (b.url != null && 'url' in it) { const u = String(b.url).trim(); if (u && !/^https:\/\/(www\.)?(youtube(-nocookie)?\.com)\/embed\/[A-Za-z0-9_-]{11}/.test(u)) return bad(res, 'Use a YouTube embed link: https://www.youtube.com/embed/VIDEO_ID'); o.url = u; }
  audit(req, 'Edited task', `${it.name || it.title}${b.reward != null ? ' · KES ' + o.reward : ''}${b.active != null ? (o.active ? ' · on' : ' · off') : ''}`);
  db.save(); res.json({ ok: true });
});

// ----- community moderation
app.get('/api/admin/community', auth, admin, (req, res) => {
  res.json({ messages: (D().community || []).slice(-200).reverse().map((m) => ({ ...m, username: uname(m.userId) })) });
});

// ----- settings
app.get('/api/admin/settings', auth, admin, (req, res) => res.json({ settings: S() }));
app.put('/api/admin/settings', auth, admin, (req, res) => {
  const b = req.body || {}, cur = (D().settings = D().settings || {});
  if (b.commissionRate != null) { const v = Number(b.commissionRate); if (!(v >= 0 && v <= 0.5)) return bad(res, 'Commission must be 0–50%.'); cur.commissionRate = v; }
  if (b.minWithdraw != null) { const v = Math.round(Number(b.minWithdraw)); if (!(v >= 0)) return bad(res, 'Invalid minimum withdrawal.'); cur.minWithdraw = v; }
  if (b.autoApprove != null) cur.autoApprove = !!b.autoApprove;
  if (b.requireAccountApproval != null) cur.requireAccountApproval = !!b.requireAccountApproval;
  audit(req, 'Changed settings', JSON.stringify(b)); db.save(); res.json({ settings: S() });
});

// ----- activity log
app.get('/api/admin/audit', auth, admin, (req, res) => res.json({ audit: (D().audit || []).slice(0, 300) }));

/* ---------------- website ---------------- */
app.use('/api', (req, res) => bad(res, 'Not found.', 404));
// Keep old shared .html links working while sending visitors to clean URLs.
app.use((req, res, next) => {
  if (req.method !== 'GET' || !/^\/(?:login|register|activation|dashboard|earn|admin)\.html$/.test(req.path)) return next();
  res.redirect(301, req.path.slice(0, -5) + req.originalUrl.slice(req.path.length));
});
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use((err, req, res, next) => { console.error(err); bad(res, 'Something went wrong.', 500); });

/* ---------------- first admin ---------------- */
(async () => {
  const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PHONE } = process.env;
  if (ADMIN_USERNAME && ADMIN_PASSWORD && !D().users.some((u) => u.isAdmin)) {
    D().users.push({ id: db.newId(), username: ADMIN_USERNAME, phone: normPhone(ADMIN_PHONE) || '254700000000',
      passHash: await bcrypt.hash(ADMIN_PASSWORD, 10), refCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
      invitedBy: null, isAdmin: true, createdAt: db.now() });
    db.save(); console.log(`Admin account "${ADMIN_USERNAME}" created.`);
  }
  app.listen(PORT, () => console.log(`WealthWay running on http://localhost:${PORT}`));
})();
