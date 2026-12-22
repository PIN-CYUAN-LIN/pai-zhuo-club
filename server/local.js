// 本機測試：node server/local.js [--pay] [--ecpay]（--ecpay 會跳到綠界的測試付款頁，但通知進不來本機），打開 http://127.0.0.1:8797
// 只聽本機。資料放記憶體，關掉就沒了。身分直接相信瀏覽器給的編號，所以絕對不能拿去上線。
const http = require('http'), fs = require('fs'), path = require('path');
const cfg = structuredClone(require('./config')); if (process.argv.includes('--pay') || process.argv.includes('--ecpay')) cfg.pay.on = true;
const core = require('./core')({ store: require('./memstore')(), cfg });
const run = require('./http')(core, req => { const [uid, g] = (req.headers['x-dev-user'] || '').split(':'); return uid ? { uid, google: g === '1' } : null },
  process.argv.includes('--ecpay') ? o => require('./ecpay').form(o, { ...require('./ecpay').TEST, notify: 'https://example.com/notify', back: 'http://127.0.0.1:8797/#skins' }) : null);
const ROOT = path.join(__dirname, '..'), MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', txt: 'text/plain' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), json = (s, o) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)) };
  if (q.method === 'POST') { let b = ''; q.on('data', d => { b += d; if (b.length > 1e5) q.destroy() }); q.on('end', async () => { let j; try { j = JSON.parse(b || '{}') } catch (e) { return json(400, { err: '格式不對' }) }
    if (u.pathname === '/api') return json(...await run(j, q));
    // 模擬金流：付款成功、站長送鑽石
    try { if (u.pathname === '/dev/pay') return json(200, { ok: await core.admin.paid(j.id, j.ntd, 'dev') }); if (u.pathname === '/dev/gift') return json(200, { ok: await core.admin.gift(j.uid, j.dia, j.gid) }) } catch (e) { return json(400, { err: e.message }) } json(404, {}) }); return }
  const f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
  if (!f.startsWith(ROOT + path.sep) || /[\\/](server|\.git)([\\/]|$)/.test(f.slice(ROOT.length)) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end() }
  let d = fs.readFileSync(f); if (f.endsWith('index.html')) d = String(d).replace('window.GEM_API = null', "window.GEM_API = '/api';window.GEM_DEV = true");
  r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d);
}).listen(8797, '127.0.0.1', () => console.log('http://127.0.0.1:8797 儲值' + (cfg.pay.on ? '開' : '關')));
