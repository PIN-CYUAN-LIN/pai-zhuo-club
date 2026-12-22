// 正式環境入口（Firebase Cloud Functions）。還沒部署：要先把 Firebase 升級成用量計費
const { onRequest } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');
const { defineSecret } = require('firebase-functions/params');
const cfg = require('./config'), ecpay = require('./ecpay');
const app = initializeApp();
// 收款打開後才需要這三個金鑰：firebase functions:secrets:set ECPAY_ID（還有 ECPAY_KEY、ECPAY_IV）
const SEC = cfg.pay.on ? ['ECPAY_ID', 'ECPAY_KEY', 'ECPAY_IV'].map(defineSecret) : [];
const shop = () => ({ id: SEC[0].value(), key: SEC[1].value(), iv: SEC[2].value(), mode: cfg.pay.stage ? 'stage' : 'live', method: cfg.pay.method, back: cfg.pay.back, notify: cfg.pay.notify });
let core, run;
const getCore = () => core || (core = require('./core')({ store: require('./fbstore')(getDatabase(app)), cfg }));
const setup = () => run || (run = require('./http')(getCore(), async req => {
  const t = (req.get('authorization') || '').replace(/^Bearer /, ''); if (!t) return null;
  try { const d = await getAuth(app).verifyIdToken(t, true); return { uid: d.uid, google: !!(d.firebase && d.firebase.identities && d.firebase.identities['google.com']) } } catch (e) { return null }
}, cfg.pay.on ? o => ecpay.form(o, shop()) : null));
exports.api = onRequest({ region: 'asia-southeast1', cors: ['https://cardroom.live'], maxInstances: 5, secrets: SEC }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ err: '只收 POST' });
  const [s, o] = await setup()(req.body, req); res.status(s).json(o);
});
// 綠界付款結果通知（伺服器對伺服器）。檢查碼不對一律不理
if (cfg.pay.on) exports.notify = onRequest({ region: 'asia-southeast1', maxInstances: 2, secrets: SEC }, async (req, res) => {
  res.type('text/plain').send(req.method === 'POST' ? await ecpay.notify(getCore(), shop(), { ...req.body }) : '0|POST only');
});
