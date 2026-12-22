const test = require('node:test'), assert = require('node:assert'), P = require('../ecpay'), make = require('../core'), mem = require('../memstore'), base = require('../config');
const sh = { ...P.TEST, notify: 'https://example.com/n', back: 'https://example.com/' };
test('檢查碼跟綠界文件的範例一致', () => assert.equal(P.mac({ TradeDesc: '促銷方案', PaymentType: 'aio', MerchantTradeDate: '2023/03/12 15:30:23', MerchantTradeNo: 'ecpay20230312153023', MerchantID: '3002607', ReturnURL: 'https://www.ecpay.com.tw/receive.php', ItemName: 'Apple iphone 15', TotalAmount: '30000', ChoosePayment: 'ALL', EncryptType: '1' }, sh), '6C51C9E6888DE861FD62FB1DD17029FC742634498FD813DC43D4243B5685B840'));
test('付款通知：簽章、金額、重送、模擬付款、失敗', async () => {
  const cfg = { ...structuredClone(base), pay: { on: true } }, core = make({ store: mem(), cfg }), u = { uid: 'goog1', google: true }, o = await core.order(u, { pack: 'p150' });
  const f = P.form(o, sh).fields; assert.ok(/^[a-z0-9]{1,20}$/.test(f.MerchantTradeNo)); assert.equal(f.TotalAmount, '150'); assert.ok(P.valid(f, sh));
  const n = (x, s = sh) => { const p = { MerchantID: sh.id, MerchantTradeNo: o.id, RtnCode: '1', TradeAmt: '150', TradeNo: 'T1', SimulatePaid: '0', RtnMsg: '交易成功', ...x }; p.CheckMacValue = P.mac(p, s); return p }, dia = async () => (await core.call(u, 'me', {})).me.dia;
  assert.match(await P.notify(core, sh, { ...n(), TradeAmt: '1' }), /^0/); assert.match(await P.notify(core, sh, { ...n(), CheckMacValue: '' }), /^0/); assert.match(await P.notify(core, sh, n({}, { key: 'x', iv: 'y' })), /^0/); assert.match(await P.notify(core, sh, null), /^0/);
  assert.match(await P.notify(core, sh, n({ TradeAmt: '60' })), /^0/); assert.match(await P.notify(core, sh, n({ MerchantTradeNo: 'nosuchorder1' })), /^0/); assert.equal(await P.notify(core, sh, n({ RtnCode: '10300066' })), '1|OK');
  const live = { ...sh, mode: 'live' }; assert.equal(await P.notify(core, live, n({ SimulatePaid: '1' })), '1|OK'); assert.equal(await dia(), 0); assert.equal((await core.status(u, { id: o.id })).st, 'new');
  assert.deepEqual(await Promise.all([1, 2, 3].map(() => P.notify(core, live, n()))), ['1|OK', '1|OK', '1|OK']); assert.equal(await dia(), 165); assert.equal((await core.status(u, { id: o.id })).st, 'paid'); await assert.rejects(core.status({ uid: 'x' }, { id: o.id }));
});
