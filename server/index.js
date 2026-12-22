// 正式環境入口（Firebase Cloud Functions）。還沒部署：要先把 Firebase 升級成用量計費
const { onRequest } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');
const app = initializeApp();
let run;
const setup = () => run || (run = require('./http')(require('./core')({ store: require('./fbstore')(getDatabase(app)), cfg: require('./config') }), async req => {
  const t = (req.get('authorization') || '').replace(/^Bearer /, ''); if (!t) return null;
  try { const d = await getAuth(app).verifyIdToken(t, true); return { uid: d.uid, google: !!(d.firebase && d.firebase.identities && d.firebase.identities['google.com']) } } catch (e) { return null }
}));
exports.api = onRequest({ region: 'asia-southeast1', cors: ['https://cardroom.live'], maxInstances: 5 }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ err: '只收 POST' });
  const [s, o] = await setup()(req.body, req); res.status(s).json(o);
});
