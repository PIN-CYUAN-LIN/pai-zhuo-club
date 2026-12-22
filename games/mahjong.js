// ===== 台灣麻將（介面，核心在 mahjong-core.js）=====
(()=>{
const Hb=Hub,ME=0,KEY='mahjong';
let PN=['你','阿明','美玲','老王'];const POS=['','下家','對家','上家'];
const DEF={base:100,per:20,rounds:1,mmzm3:true,speed:1,hint:true};
const css=`
.g-mahjong{--man:#9a3a2d;--pin:#2c5a76;--sou:#3d6a3a;--tile:#f3ecdc;--tileS:#cfc2a6;--felt:#2f4c45}
.g-mahjong .t{--w:var(--tw,30px);display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:var(--w);height:calc(var(--w)*1.36);background:var(--tile);border-radius:calc(var(--w)*.14);box-shadow:inset 0 -3px 0 var(--tileS),0 1px 2px rgba(0,0,0,.3);font-family:"Noto Serif TC",serif;line-height:1;user-select:none;flex:none;position:relative;vertical-align:top}
.g-mahjong .t b{font-weight:900;font-size:calc(var(--w)*.5);color:#2b2622}
.g-mahjong .t i{font-style:normal;font-weight:900;font-size:calc(var(--w)*.44);margin-top:calc(var(--w)*.04)}
.g-mahjong .t.m i{color:var(--man)}.g-mahjong .t.p i,.g-mahjong .t.p b{color:var(--pin)}.g-mahjong .t.s i,.g-mahjong .t.s b{color:var(--sou)}
.g-mahjong .t.pic svg{width:88%;height:88%;display:block}.g-mahjong .t.h b{font-size:calc(var(--w)*.66)}.g-mahjong .t.zr b{color:var(--man)}.g-mahjong .t.zg b{color:var(--sou)}
.g-mahjong .t.zw::after{content:"";position:absolute;inset:22% 20% 26%;border:2px solid #6c7f8c;border-radius:3px}
.g-mahjong .t.back{background:linear-gradient(160deg,#3f6a5f,#2b4a42);box-shadow:inset 0 -3px 0 #1e332d,0 1px 2px rgba(0,0,0,.3)}
.g-mahjong .t.last{box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 2px var(--hi),0 0 10px rgba(224,182,90,.8)}
.g-mahjong .tiles{display:flex;flex-wrap:wrap;gap:2px}
.g-mahjong .meld{display:inline-flex;gap:1px;margin-right:5px;margin-bottom:3px}
.g-mahjong .st{font-size:13px;color:var(--mut);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.g-mahjong .st .row{flex-wrap:nowrap}
.g-mahjong .st b{color:var(--ink)}
.g-mahjong .opp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}
.g-mahjong .seat{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:7px 8px;position:relative}
.g-mahjong .seat.on{box-shadow:0 0 0 2px var(--hi)}
.g-mahjong .nm{display:flex;align-items:center;gap:5px;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden}.g-mahjong .nm .nn{overflow:hidden;text-overflow:ellipsis;min-width:0}.g-mahjong .nm .zh{flex:none}
.g-mahjong .wd{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:var(--felt);color:#dfe7df;font:900 13px "Noto Serif TC",serif;flex:none}
.g-mahjong .zh{font-size:11px;background:var(--man);color:#f6efe2;border-radius:5px;padding:1px 5px;font-weight:700}
.g-mahjong .sc{font-size:13px;font-variant-numeric:tabular-nums;color:var(--mut);white-space:nowrap}
.g-mahjong .hc{font-size:12px;color:var(--mut)}
.g-mahjong .ml{margin-top:4px;--tw:17px}
.g-mahjong .think{position:absolute;right:8px;top:9px;width:8px;height:8px;border-radius:50%;background:var(--hi);animation:mjp 1s infinite}
@keyframes mjp{50%{opacity:.25}}
.g-mahjong .felt{--f1:#2f4c45;--f2:#243b36;padding:10px;min-height:220px}
.g-mahjong .rv{min-height:46px}.g-mahjong .rv .lb{font-size:11px;color:#a9bcb3;margin-bottom:3px}
.g-mahjong .mid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;margin:8px 0}
.g-mahjong .center{display:grid;place-items:center;text-align:center;font-size:12px;color:#c4d3cb;line-height:1.35;min-width:60px}
.g-mahjong .center b{color:#f1ead9}
.g-mahjong .center{min-width:96px}
.g-mahjong .spot{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;color:#d5e1da;min-height:96px;justify-content:center}
.g-mahjong .spot .t.big{--tw:46px}
.g-mahjong .spot .pop{animation:mjpop .35s ease-out}
@keyframes mjpop{0%{transform:scale(1.6) translateY(-14px);opacity:0}100%{transform:none;opacity:1}}
.g-mahjong .spot.claim .t.big{box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 3px var(--hi),0 0 18px rgba(224,182,90,.9);animation:mjglow 1.1s infinite}
@keyframes mjglow{50%{box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 3px var(--hi),0 0 4px rgba(224,182,90,.3)}}
.g-mahjong .spot .ask{color:var(--hi);font-weight:700}
.g-mahjong .spot .you{font:900 20px "Noto Serif TC",serif;color:var(--hi)}
.g-mahjong .spot .prev{font-size:12px;color:#a9bcb3}
.g-mahjong .dots{display:flex;gap:5px;height:46px;align-items:center}.g-mahjong .dots i{width:9px;height:9px;border-radius:50%;background:#d5e1da;animation:mjd 1s infinite}
.g-mahjong .dots i:nth-child(2){animation-delay:.15s}.g-mahjong .dots i:nth-child(3){animation-delay:.3s}
@keyframes mjd{0%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-6px)}}
.g-mahjong .hand .t.newt{box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 2px #6fa58c}.g-mahjong .hand .t.newt.an{animation:mjnew .45s ease-out}
.g-mahjong .rv .t.same,.g-mahjong .mls .t.same,.g-mahjong .mymelds .t.same{box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 2px #e0b65a,0 0 8px rgba(224,182,90,.8);transform:translateY(-1px)}
.g-mahjong .hand .t.tp{position:relative}.g-mahjong .hand .t.tp::after{content:'';position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:#e0b65a;box-shadow:0 0 0 1.5px #fff8e6}
.g-mahjong .meld .t.got{transform:rotate(-90deg);margin:0 calc(var(--w)*.18);filter:brightness(.93)}
.g-mahjong .seatT.warn,.g-mahjong .seatS.warn{box-shadow:0 0 0 1.5px rgba(222,96,80,.85),0 0 16px rgba(222,96,80,.45)}
.g-mahjong .yt{background:#e0b65a;color:#2b2622;border-radius:999px;padding:1px 9px;font-weight:800;font-size:13px;animation:mjyt 1.6s ease-in-out infinite}@keyframes mjyt{50%{box-shadow:0 0 0 4px rgba(224,182,90,.3)}}
.g-mahjong .tbl .hand{row-gap:12px}
.g-mahjong .broke{display:flex;flex-direction:column;align-items:center;gap:6px;color:#f6eedf;font-size:13px}
@keyframes mjnew{from{transform:translateY(-22px);opacity:0}}
.g-mahjong .mini{--tw:19px}.g-mahjong .mini2{--tw:22px}
.g-mahjong .mehead{display:flex;align-items:center;gap:8px;font-size:14px;margin:8px 0 6px}
.g-mahjong .mehead .sc{margin-left:auto;font-weight:700}
.g-mahjong .mymelds{--tw:24px;margin-bottom:6px}
.g-mahjong .hand{display:flex;flex-wrap:wrap;gap:3px;--tw:min(9.6vw,40px);align-items:flex-end}
.g-mahjong .hand .t{transition:transform .12s}.g-mahjong .hand .t.can{cursor:pointer}
.g-mahjong .hand .t.sel{transform:translateY(-10px);box-shadow:inset 0 -3px 0 var(--tileS),0 0 0 2px var(--hi),0 6px 10px rgba(0,0,0,.25)}
.g-mahjong .hand .gap{width:10px;flex:none}
.g-mahjong .hint{min-height:22px;font-size:14px;color:var(--mut);margin-top:8px}.g-mahjong .hint b{color:var(--ink)}
.g-mahjong .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.g-mahjong .acts .chi{display:inline-flex;align-items:center;gap:6px;--tw:20px}
.g-mahjong .ting{display:flex;align-items:center;gap:6px;flex-wrap:wrap;--tw:20px}
.g-mahjong .mjwrap{display:flex;flex-direction:column;min-height:calc(100dvh - 86px)}
.g-mahjong .mjwrap .st{margin-bottom:6px;flex-wrap:nowrap;font-size:12px;line-height:1.3}
.g-mahjong .mjwrap .st>span:first-child{min-width:0}
.g-mahjong .mjwrap .st button{min-height:34px!important;padding:0 10px;font-size:13px;border-radius:10px}
.g-mahjong .mjwrap .acts{padding-right:58px}
.g-mahjong .tbl{flex:1;display:flex;flex-direction:column;padding:8px;border-radius:20px;min-height:0;
  background:radial-gradient(120% 90% at 50% 45%,#34574e,#24403a 70%,#1e3631);box-shadow:inset 0 0 0 5px #6b4a33,inset 0 0 0 7px #4a3222,inset 0 0 40px rgba(0,0,0,.35),0 8px 20px rgba(0,0,0,.3)}
.g-mahjong .seatT{display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 6px 2px;border-radius:12px}
.g-mahjong .seatT .topl{display:flex;gap:8px;align-items:center}
.g-mahjong .seatS{width:50px;flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 2px;border-radius:12px}
.g-mahjong .seatT.on,.g-mahjong .seatS.on{background:rgba(224,182,90,.14);box-shadow:0 0 0 1.5px rgba(224,182,90,.7)}
.g-mahjong .lab{display:flex;align-items:center;gap:4px;color:#eef3ee;font-weight:700;font-size:13px;position:relative}
.g-mahjong .seatS .lab{flex-direction:column;gap:2px}.g-mahjong .seatS .nn{writing-mode:vertical-rl;max-height:5.5em;overflow:hidden;letter-spacing:.05em}
.g-mahjong .lab .wd{background:#e9e0cc;color:#2b2622;width:20px;height:20px;font-size:12px}
.g-mahjong .lab .think{position:static;display:inline-block}
.g-mahjong .tbl .sc{font-size:11px;color:#c9d6cf}.g-mahjong .tbl .sc.pos{color:#a6d8a0}.g-mahjong .tbl .sc.neg{color:#f0a99c}
.g-mahjong .hs{display:flex;gap:1px}.g-mahjong .seatS .hs{flex-direction:column}
.g-mahjong .bk{display:block;width:14px;height:20px;border-radius:3px;background:linear-gradient(180deg,#e9e0cc 0 22%,#3f6a5f 22%,#2b4a42);box-shadow:0 1px 1px rgba(0,0,0,.4)}
.g-mahjong .seatS .bk{width:20px;height:12px;background:linear-gradient(90deg,#e9e0cc 0 22%,#3f6a5f 22%,#2b4a42)}
.g-mahjong .seatS #s1 .bk,.g-mahjong #s1 .bk{background:linear-gradient(270deg,#e9e0cc 0 22%,#3f6a5f 22%,#2b4a42)}
.g-mahjong .bk.drawn{margin-left:5px}.g-mahjong .seatS .bk.drawn{margin-left:0;margin-top:5px}
.g-mahjong .hs.thk .bk{animation:mjbob 1.4s ease-in-out infinite}.g-mahjong .hs.thk .bk:nth-child(3n){animation-delay:.2s}.g-mahjong .hs.thk .bk:nth-child(3n+1){animation-delay:.4s}
@keyframes mjbob{50%{transform:translateY(-2px)}}
.g-mahjong .seatS .hs.thk .bk{animation-name:mjbobx}@keyframes mjbobx{50%{transform:translateX(2px)}}
.g-mahjong .hs.open{--tw:15px;flex-wrap:wrap;justify-content:center;max-width:100%}.g-mahjong .seatS .hs.open{flex-direction:row;width:34px}
.g-mahjong .mls{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;--tw:12px}.g-mahjong .seatT .mls{--tw:14px}
.g-mahjong .mls .meld{margin:0}
.g-mahjong .midrow{flex:1;display:flex;gap:6px;align-items:stretch;min-height:250px;margin:4px 0}
.g-mahjong .core{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;background:rgba(0,0,0,.1);border-radius:14px;padding:6px}
.g-mahjong .rv{display:flex;flex-wrap:wrap;gap:1px;align-content:flex-start;min-height:0}
.g-mahjong .rvT,.g-mahjong .rvB{--tw:23px;min-height:42px;justify-content:center}.g-mahjong .rvT{align-content:flex-end}
.g-mahjong .crow{flex:1;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px;align-items:center}
.g-mahjong .rvS{--tw:21px;align-content:center;justify-content:center}
.g-mahjong .tbl .center{min-width:84px}
.g-mahjong .tbl .spot{min-height:84px}.g-mahjong .tbl .spot .t.big{--tw:38px}
.g-mahjong .mine{margin-top:2px}
.g-mahjong .tbl .mehead{color:#eef3ee;margin:2px 2px 4px}.g-mahjong .tbl .mehead .sc{color:#eef3ee}
.g-mahjong .tbl .mymelds{--tw:22px;margin-bottom:4px}
.g-mahjong .tbl .hand{--tw:min(calc((100vw - 50px)/9.25),50px);gap:2px;justify-content:center}
.g-mahjong .tbl{padding:6px!important}
.g-mahjong .tbl .hand{container-type:inline-size}.g-mahjong .tbl .hand .t{--w:min(calc((100cqw - 2px*9 - 14px)/9.15),50px)}
@media (orientation:landscape) and (min-width:640px){.g-mahjong .tbl .hand .t{--w:min(calc((100cqw - 2px*17 - 16px)/17.2),54px)}.g-mahjong .tbl .hand{flex-wrap:nowrap}.g-mahjong .rvT,.g-mahjong .rvB{--tw:26px}.g-mahjong .rvS{--tw:24px}}
@media (orientation:landscape) and (max-height:540px){.g-mahjong .mjwrap{min-height:0}.g-mahjong .midrow{min-height:110px;margin:2px 0}.g-mahjong .seatS .hs{display:none}.g-mahjong .seatS{width:38px}
  .g-mahjong .rvT,.g-mahjong .rvB{--tw:20px;min-height:24px}.g-mahjong .rvS{--tw:18px}.g-mahjong .tbl .spot{min-height:50px}.g-mahjong .tbl .spot .t.big{--tw:30px}.g-mahjong .seatT{padding:2px 6px 0}.g-mahjong .tbl .hand .t{--w:min(calc((100cqw - 2px*17 - 16px)/17.2),40px)}.g-mahjong .tbl .hand{padding:5px 4px 4px}.g-mahjong .mjwrap .acts{position:fixed;right:14px;bottom:calc(env(safe-area-inset-bottom) + 86px);z-index:30;padding:0!important;margin:0;min-height:0;justify-content:flex-end;max-width:72vw}.g-mahjong .mjwrap .acts .btn{min-height:40px}.g-mahjong .mjwrap .hint{display:none}.g-mahjong .tbl .mehead{margin:0 2px 2px}.g-mahjong .mjwrap .st{margin-bottom:3px}}
.g-mahjong .hand.manual .t{touch-action:none;cursor:grab}.g-mahjong .hand .t.drag{z-index:5;position:relative;box-shadow:0 10px 18px rgba(0,0,0,.45);transition:none}
.g-mahjong .mini3{min-height:30px;padding:0 10px;border-radius:999px;font-size:12px;background:rgba(255,255,255,.14);color:#f3ede1;border:1px solid rgba(255,255,255,.22)}
.g-mahjong .mehead .mini3:first-of-type{margin-left:6px}
.g-mahjong .zone{display:inline-block;padding:1px 8px;border-radius:999px;background:#b3261e;color:#fff;font-size:11px}.g-mahjong .zone.p{background:#17805a}
.g-mahjong .fx{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
.g-mahjong .fb{position:absolute;width:16px;height:22px;border-radius:3px;background:linear-gradient(180deg,#f3ecdc 0 20%,#2f7a5e 20%,#1f5a44);box-shadow:0 2px 3px rgba(0,0,0,.45)}
.g-mahjong .dice{position:absolute;display:flex;gap:10px;left:50%;top:50%;transform:translate(-50%,-50%)}
.g-mahjong .die{width:34px;height:34px;border-radius:8px;background:linear-gradient(145deg,#fffdf6,#e9dfc8);box-shadow:inset 0 -3px 0 #cbbd9c,0 6px 10px rgba(0,0,0,.45);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:5px}
.g-mahjong .die i{width:7px;height:7px;border-radius:50%;background:#2a1810;place-self:center;visibility:hidden}.g-mahjong .die i.on{visibility:visible}.g-mahjong .die i.r{background:#c0281d}
.g-mahjong .die.roll{animation:dieR .18s linear infinite}@keyframes dieR{0%{transform:rotate(0) translateY(0)}50%{transform:rotate(180deg) translateY(-8px)}100%{transform:rotate(360deg) translateY(0)}}
.g-mahjong .dtxt{position:absolute;left:50%;top:calc(50% + 34px);transform:translateX(-50%);white-space:nowrap;font-size:13px;color:#fff4df;background:rgba(0,0,0,.45);padding:2px 10px;border-radius:999px}
.g-mahjong .hand .t.flipin{animation:flipin .35s ease-out both}@keyframes flipin{from{transform:rotateY(90deg)}to{transform:none}}
.mj-end .tai{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.mj-end .tai span{background:#fff;border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:14px}
.mj-end .pay{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}.mj-end .pay div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px;text-align:center;font-size:13px}.mj-end .pay b{display:block;font-size:16px}
.g-mahjong .rack{height:9px;margin:3px 2px 0;border-radius:4px;background:linear-gradient(180deg,#8a5f40,#5d3f2a);box-shadow:0 2px 3px rgba(0,0,0,.35)}
.g-mahjong .mjwrap .hint{margin-top:6px;min-height:20px}.g-mahjong .mjwrap .acts{margin-top:6px;min-height:50px}
.mj-rows{width:100%;border-collapse:collapse;font-size:15px}.mj-rows td{padding:6px 2px;border-bottom:1px solid var(--line)}.mj-rows td:last-child{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.mj-w{--tw:22px;display:flex;flex-wrap:wrap;gap:2px;align-items:flex-end;margin:6px 0}`;
{const s=document.createElement('style');s.id='css-mj';s.textContent=css;document.head.appendChild(s)}
let root,G,H=null,alive=false,running=false;const U={};
// 個人偏好（存在這台裝置）：自動理牌、開局動畫
const pref=(k,d)=>{try{const v=localStorage.getItem('club.mj.'+k);return v==null?d:v==='1'}catch(e){return d}};
const setPref=(k,v)=>{try{localStorage.setItem('club.mj.'+k,v?'1':'0')}catch(e){}};
const sortOn=()=>pref('sort',true),animOn=()=>pref('anim',true);
// 提示只在練習場（單機）能開；比賽場（連線）一律不給
const hintOn=()=>!NET.on&&G.opt.hint;
const never=()=>new Promise(()=>{});
const spd=ms=>ms*[0.6,1,1.5,1][G.opt.speed??1];
function newGame(opt){return{round:0,dealer:Math.floor(Math.random()*4),lian:0,hand:0,handsPlayed:0,scores:[0,0,0,0],opt:{...DEF,...opt},over:false}}
// 筒子、條子畫成真牌的圖案（萬子和字牌本來就是寫字）
const MJB='#215375',MJR='#9f2c22',MJG='#28643a',MJI='#fbf6ea';
const pip=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${(r*.64).toFixed(2)}" fill="${MJI}"/><circle cx="${x}" cy="${y}" r="${(r*.34).toFixed(2)}" fill="${c}"/>`;
const PINL=[
  null,
  [[20,15,7.6,MJG],[20,39,7.6,MJB]],
  [[10,11,6.6,MJB],[20,27,6.6,MJR],[30,43,6.6,MJG]],
  [[12,15,7,MJB],[28,15,7,MJG],[12,39,7,MJG],[28,39,7,MJB]],
  [[11,12,6.4,MJB],[29,12,6.4,MJG],[20,27,6.4,MJR],[11,42,6.4,MJG],[29,42,6.4,MJB]],
  [[13,10,6.2,MJG],[27,10,6.2,MJG],[13,28,6.2,MJR],[27,28,6.2,MJR],[13,44,6.2,MJR],[27,44,6.2,MJR]],
  [[9,8,5,MJG],[20,14,5,MJG],[31,20,5,MJG],[13,32,5.6,MJR],[27,32,5.6,MJR],[13,45,5.6,MJR],[27,45,5.6,MJR]],
  [8,21,34,47].flatMap(y=>[[13,y,5.7,MJB],[27,y,5.7,MJB]]),
  [[12,MJB],[27,MJR],[42,MJG]].flatMap(([y,c])=>[8,20,32].map(x=>[x,y,5.5,c]))
];
const stick=(x,y,c,a=0,h=13)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-2.6" y="${-h/2}" width="5.2" height="${h}" rx="2.6" fill="${c}"/><rect x="-2.6" y="-.6" width="5.2" height="1.2" fill="${MJI}"/><rect x="-.5" y="${-h/2+1.6}" width="1" height="${h/2-2.6}" fill="${MJI}" opacity=".55"/><rect x="-.5" y="1.6" width="1" height="${h/2-2.6}" fill="${MJI}" opacity=".55"/></g>`;
const SOUL=[
  null,
  [[20,15,MJG,0,21],[20,40,MJG,0,21]],
  [[20,15,MJG,0,21],[12,40,MJG,0,21],[28,40,MJG,0,21]],
  [[12,15,MJG,0,21],[28,15,MJG,0,21],[12,40,MJG,0,21],[28,40,MJG,0,21]],
  [[10,14,MJG,0,19],[30,14,MJG,0,19],[20,27,MJR,0,19],[10,40,MJG,0,19],[30,40,MJG,0,19]],
  [15,40].flatMap(y=>[10,20,30].map(x=>[x,y,MJG,0,21])),
  [[20,9,MJR,0,12],...[26,44].flatMap(y=>[10,20,30].map(x=>[x,y,MJG,0,12]))],
  [[8,16,MJG,16],[16,16,MJG,-16],[24,16,MJG,16],[32,16,MJG,-16],[8,38,MJG,-16],[16,38,MJG,16],[24,38,MJG,-16],[32,38,MJG,16]],
  [9,27,45].flatMap(y=>[9,20,31].map(x=>[x,y,x===20?MJR:MJG]))
];
// 一條：一隻鳥
const BIRD=`<g><path d="M20 33 C11 37 7 46 9 51 C13 46 16 44 20 43 C24 44 27 46 31 51 C33 46 29 37 20 33Z" fill="${MJG}"/><path d="M20 35 L20 50 M14 40 L11 49 M26 40 L29 49" stroke="${MJI}" stroke-width="1" opacity=".7"/><ellipse cx="20" cy="26" rx="7.5" ry="9" fill="${MJG}"/><path d="M14 24 C17 30 22 32 26 30 C24 26 19 23 14 24Z" fill="${MJB}"/><circle cx="23" cy="14" r="5" fill="${MJR}"/><path d="M27.5 13 L32 14.5 L27.5 16Z" fill="#c8892c"/><circle cx="24" cy="13" r="1.2" fill="${MJI}"/><path d="M21 9.5 C21 6 23 4 25 5 C24 6.5 23.5 8 23.5 9.5Z" fill="${MJR}"/><path d="M18 34 L16 37 M22 34 L24 37" stroke="#c8892c" stroke-width="1.2"/></g>`;
const ONEPIN=`<circle cx="20" cy="27" r="15" fill="${MJG}"/><circle cx="20" cy="27" r="12.4" fill="${MJI}"/><circle cx="20" cy="27" r="10.6" fill="${MJR}"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return`<circle cx="${(20+8.2*Math.cos(a)).toFixed(2)}" cy="${(27+8.2*Math.sin(a)).toFixed(2)}" r="1.5" fill="${MJI}"/>`}).join('')}<circle cx="20" cy="27" r="5.4" fill="${MJB}"/><circle cx="20" cy="27" r="2.6" fill="${MJI}"/><circle cx="20" cy="27" r="1.2" fill="${MJR}"/>`;
const ARTC={};
function tileArt(k){
  if(ARTC[k])return ARTC[k];
  const n=k%9,p=k<18;
  const body=p?(n===0?ONEPIN:PINL[n].map(a=>pip(...a)).join('')):(n===0?BIRD:SOUL[n].map(a=>stick(...a)).join(''));
  return ARTC[k]=`<svg class="art" viewBox="0 0 40 54" aria-hidden="true">${body}</svg>`;
}
function T(k,cls=''){
  if(k==null)return `<span class="t back ${cls}"></span>`;
  if(k>=9&&k<27){const s='mps'[(k/9)|0];return `<span class="t ${s} pic ${cls}" title="${NUMS[k%9]+SUITS[(k/9)|0]}">${tileArt(k)}</span>`}
  if(k<27){const s='mps'[(k/9)|0];return `<span class="t ${s} ${cls}"><b>${NUMS[k%9]}</b><i>${SUITS[(k/9)|0]}</i></span>`}
  const h=k-27,c=h===4?'zr':h===5?'zg':h===6?'zw':'';return `<span class="t h ${c} ${cls}"><b>${h===6?'':HONS[h]}</b></span>`}
const meldHTML=(m,hid)=>m.t==='akan'?`<span class="meld">${T(null)}${T(m.tiles[0],'" data-k="'+m.tiles[0])}${T(m.tiles[0],'" data-k="'+m.tiles[0])}${T(null)}</span>`:`<span class="meld">${(()=>{const gi=m.t==='chi'&&m.got!=null?m.tiles.indexOf(m.got):m.from!=null?0:-1;return m.tiles.map((k,i)=>T(k,(i===gi?'got':'')+'" data-k="'+k)).join('')})()}</span>`;
const $=id=>root.querySelector('#'+id);

function shell(){root.innerHTML=`<div class="mjwrap"><div class="st" id="mst"></div>
  <div class="felt tbl"><div class="seatT" id="s2"></div>
    <div class="midrow"><div class="seatS" id="s3"></div>
      <div class="core"><div class="rv rvT" id="rv2"></div><div class="crow"><div class="rv rvS" id="rv3"></div><div class="center" id="cen"></div><div class="rv rvS" id="rv1"></div></div><div class="rv rvB" id="rv0"></div></div>
      <div class="seatS" id="s1"></div></div>
    <div class="mine"><div class="mehead" id="mehead"></div><div class="mymelds tiles" id="mym"></div><div class="hand" id="hand"></div><div class="rack"></div></div>
    <div class="bigban"></div></div>
  <div class="hint" id="hint"></div><div class="acts" id="acts"></div></div>`;
  root.querySelector('.felt').onclick=e=>{if(e.target.closest('[data-act=addc]')){Hb.needChips(Infinity);return}if(U.stepRes){const r=U.stepRes;U.stepRes=null;r()}else if(U.skipEnd){const r=U.skipEnd;U.skipEnd=null;r()}};
  // 不自動理牌時可以拖曳手牌換位置
  let drag=null;
  $('hand').onpointerdown=e=>{const el=e.target.closest('.t');if(!el||sortOn()||!el.dataset.id)return;drag={el,x:e.clientX,y:e.clientY,on:false}};
  $('hand').onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.on&&Math.hypot(dx,dy)>10){drag.on=true;drag.el.classList.add('drag');try{drag.el.setPointerCapture(e.pointerId)}catch(_){}}
    if(drag.on){drag.el.style.transform=`translate(${dx}px,${dy-10}px) scale(1.08)`;e.preventDefault()}};
  const endDrag=e=>{if(!drag)return;const d=drag;drag=null;if(!d.on)return;U.justDragged=Date.now();
    const tiles=[...$('hand').querySelectorAll('.t[data-id]')],v=myView(),list=v.hand.concat(v.drawn!=null?[v.drawn]:[]);
    const from=tiles.indexOf(d.el);let best=-1,bd=1e9;tiles.forEach((t,i)=>{if(t===d.el)return;const r=t.getBoundingClientRect(),dd=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(dd<bd){bd=dd;best=i}});
    if(best>=0&&from>=0){const r=tiles[best].getBoundingClientRect();let to=best+(e.clientX>r.left+r.width/2?1:0);const k=list.splice(from,1)[0];if(to>from)to--;list.splice(to,0,k);
      U.order=list;if(v.drawn!=null)U.placedFor=U.pending}
    d.el.style.transform='';renderHand()};
  $('hand').onpointerup=endDrag;$('hand').onpointercancel=endDrag;
  $('hand').onclick=e=>{if(U.justDragged&&Date.now()-U.justDragged<300)return;const el=e.target.closest('.t');if(!el||!U.pending||U.pending.kind!=='self')return;const id=el.dataset.id;
    if(U.sel===id){resolve({type:'discard',k:+el.dataset.k});return}U.sel=id;renderHand();renderActs()};
  $('acts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,pd=U.pending;
    if(a==='set'){settings();return}if(a==='rules'){rules();return}if(!pd)return;
    if(a==='tsumo')resolve({type:'tsumo'});else if(a==='kong')resolve({type:'kong',k:+b.dataset.k,kind:b.dataset.kind});
    else if(a==='discard')resolve({type:'discard',k:selKind()});
    else if(a==='sug'){const k=bestDiscard(H,ME).k;const v=myView();U.sel=v.drawn===k?'d':'h'+v.hand.indexOf(k);renderHand();renderActs()}
    else if(a==='ron')resolve({type:'ron'});else if(a==='pon')resolve({type:'pon'});else if(a==='mkan')resolve({type:'mkan'});
    else if(a==='chi')resolve({type:'chi',seq:pd.o.chi[+b.dataset.i]});else if(a==='pass')resolve(null)};
}
function render(){
  if(!alive||!$('mst'))return;const g=G;
  $('mst').innerHTML=`<span><b>${WINDS[Math.min(g.round,3)]}風圈 ${WINDS[g.hand]}局</b>${g.lian?` 連${g.lian}`:''}<br>底 ${g.opt.base}／${g.opt.per}${H?` · 剩 <b>${Math.max(0,H.wall.length-H.reserve)}</b> 張`:''}</span><span class="row" style="gap:6px"><button class="b3" data-act="rules" style="min-height:36px">台數</button>${NET.on?`<button class="b3" data-act="leave" style="min-height:36px">離開房間</button>`:`<button class="b3" data-act="hintT" style="min-height:36px">提示：${G.opt.hint?'開':'關'}</button><button class="b3" data-act="set" style="min-height:36px">設定</button><button class="btn b4" data-act="online" style="min-height:36px">連線</button>`}</span>`;
  $('mst').firstElementChild.insertAdjacentHTML('afterbegin',NET.on?`<b class="zone">比賽場</b> <b>房號 ${NET.code}</b>${NET.seat<0?'（觀戰）':''} · `:`<b class="zone p">練習場</b> `);
  $('mst').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;if(a==='set')settings();else if(a==='hintT'){G.opt.hint=!G.opt.hint;Hb.store(KEY,G);render()}else if(a==='rules')rules();else if(a==='online')onlineEntry();else if(a==='leave')leaveOnline()};
  for(const j of[1,2,3])$('s'+j).innerHTML=seatHTML(j);const wn=j=>H&&H.P[j]&&H.P[j].melds.length>=3?' warn':'';$('s2').className='seatT'+(U.cur===2?' on':'')+wn(2);$('s1').className='seatS'+(U.cur===1?' on':'')+wn(1);$('s3').className='seatS'+(U.cur===3?' on':'')+wn(3);
  for(let j=0;j<4;j++){const p=H&&H.P[j];const isLast=U.lastLive&&H&&H.last&&H.last.from===j;
    $('rv'+j).innerHTML=p&&!U.intro?p.discards.map((k,i)=>T(k,(isLast&&i===p.discards.length-1?'last':'')+'" data-k="'+k)).join(''):''}
  $('cen').innerHTML=centerHTML();
  const me=H&&H.P[ME],sw=(ME-g.dealer+4)%4,sc=g.scores[ME];
  $('mehead').innerHTML=`<span class="wd">${WINDS[sw]}</span><b>你</b>${ME===g.dealer?'<span class="zh">莊</span>':''}${U.pending?'<span class="yt">輪到你</span>':''}<span class="sc ${sc>0?'pos':sc<0?'neg':''}">這將 ${Hb.sgn(sc)}</span>`;
  $('mym').innerHTML=me?me.melds.map(m=>meldHTML(m,false)).join(''):'';
  $('mehead').insertAdjacentHTML('beforeend',`<button class="mini3" data-act="sortT">${sortOn()?'自動理牌：開':'自動理牌：關'}</button>${sortOn()?'':'<button class="mini3" data-act="sortOnce">理牌</button>'}`);
  $('mehead').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.act==='sortT'){setPref('sort',!sortOn());if(!sortOn()){const v=myView();U.order=v.hand.slice()}render()}
    else if(b.dataset.act==='sortOnce'){U.order=(U.order||[]).slice().sort((a,b)=>a-b);U.placedFor=null;render()}};
  renderHand();renderActs();
}
// 對手座位：名牌＋立著的牌背（攤牌時翻開）＋副露
function seatHTML(j){
  const g=G,p=H&&H.P[j],sw=(j-g.dealer+4)%4,sc=g.scores[j],side=j!==2;
  const lab=`<div class="lab"><span class="wd">${WINDS[sw]}</span><span class="nn">${esc(PN[j])}</span>${j===g.dealer?'<span class="zh">莊</span>':''}${U.think===j?'<span class="think"></span>':''}</div><div class="sc ${sc>0?'pos':sc<0?'neg':''}">${Hb.sgn(sc)}${p&&p.melds.length>=3?' <b style="color:#f0a99c">小心</b>':''}</div>`;
  if(!p)return lab;
  const n=U.intro?U.intro.n[j]:p.hand.length,drew=!U.intro&&n%3===2;
  if(!U.intro&&U.prevN&&U.prevN[j]!=null&&n===U.prevN[j]+1&&drew&&!window.__mjFast)setTimeout(()=>flyBack(j),0);(U.prevN=U.prevN||[])[j]=n;
  let tiles;
  if(U.reveal){const h=p.hand.slice().sort((a,b)=>a-b);tiles=`<div class="hs open">${h.map(k=>T(k)).join('')}</div>`}
  else tiles=`<div class="hs${U.think===j?' thk':''}">${Array.from({length:n},(_,i)=>`<i class="bk${drew&&i===n-1?' drawn':''}"></i>`).join('')}</div>`;
  const ml=`<div class="mls">${p.melds.map(m=>meldHTML(m,!U.reveal)).join('')}</div>`;
  return side?lab+tiles+ml:`<div class="topl">${lab}</div>${tiles}${ml}`}
function centerHTML(){
  if(U.broke)return `<div class="spot broke"><b>籌碼用完了</b><span>補一點籌碼就能繼續打</span><button class="btn b1" data-act="addc" style="min-height:36px;padding:0 14px">補籌碼</button></div>`;
  if(!H)return '';const nm=j=>j===ME?'你':PN[j];
  if(U.pending&&U.pending.kind==='claim')return `<div class="spot claim">${T(U.pending.t,'big')}<span><b>${nm(U.pending.f)}</b> 打出</span><span class="ask">你要嗎？</span></div>`;
  if(U.think!=null)return `<div class="spot"><span class="dots"><i></i><i></i><i></i></span><span><b>${nm(U.think)}</b> 思考中 ${Hb.tsec(U.thinkStart||Date.now())} 秒</span>${U.lastK!=null?`<span class="prev">上一張 ${tName(U.lastK)}</span>`:''}</div>`;
  if(U.lastLive&&H.last)return `<div class="spot">${T(H.last.k,'big'+(Date.now()-(U.lastAt||0)<450?' pop':''))}<span><b>${nm(H.last.from)}</b> 打出</span>${U.step?'<span class="ask">點牌桌繼續</span>':''}</div>`;
  if(U.pending)return `<div class="spot"><span class="you">輪到你</span>${U.lastK!=null?`<span class="prev">上一張 ${tName(U.lastK)}</span>`:''}</div>`;
  return `<div class="spot"><span class="prev">剩 ${Math.max(0,H.wall.length-H.reserve)} 張</span></div>`}
function myView(){const p=H.P[ME],pd=U.pending;let hand=p.hand.slice(),drawn=null;
  if(pd&&pd.kind==='self'&&pd.o.drawn!=null&&U.placedFor!==pd){hand.splice(hand.lastIndexOf(pd.o.drawn),1);drawn=pd.o.drawn}
  if(sortOn())hand.sort((a,b)=>a-b);
  else{// 不自動理牌：照你排的順序，新進的牌排在最後
    const pool=hand.slice(),out=[];for(const k of U.order||[]){const i=pool.indexOf(k);if(i>=0){out.push(k);pool.splice(i,1)}}out.push(...pool);hand=out;U.order=out.slice()}
  return{hand,drawn}}
function renderHand(){
  if(!H){$('hand').innerHTML='';$('hint').innerHTML='';return}
  const {hand,drawn}=myView(),can=U.pending&&U.pending.kind==='self';
  let tp=null;if(can&&hintOn()){const p=H.P[ME],c=cnt(p.hand),need=5-p.melds.length;tp=new Set();for(let k=0;k<34;k++){if(!c[k])continue;c[k]--;if(shanten(c,need)===0)tp.add(k);c[k]++}}
  const cell=(k,id)=>T(k,`${can?'can':''} ${U.sel===id?'sel':''} ${tp&&tp.has(k)?'tp':''}" data-id="${id}" data-k="${k}`);
  const an=drawn!=null&&U.newtFor!==U.pending;if(an)U.newtFor=U.pending;
  $('hand').classList.toggle('manual',!sortOn());
  if(U.intro){$('hand').innerHTML=U.intro.mine?Array.from({length:U.intro.mine},()=>'<span class="t back"></span>').join(''):'';$('hint').innerHTML='';return}
  $('hand').innerHTML=hand.map((k,i)=>cell(k,'h'+i)).join('')+(drawn!=null?'<span class="gap"></span>'+cell(drawn,'d').replace('class="t ','class="t newt '+(an?'an ':'')):'');
  // 拿牌：新摸的牌從牌桌中間飛進手裡
  if(an&&!window.__mjFast){const el=$('hand').querySelector('[data-id="d"]'),c=$('cen');if(el&&c&&el.animate){const a=el.getBoundingClientRect(),b=c.getBoundingClientRect();
    el.animate([{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.6) rotate(-8deg)`,opacity:.5},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.25,1)'})}}
  {const sk=U.sel!=null?selKind():null;root.querySelectorAll('.rv .t,.mls .t,#mym .t').forEach(el=>el.classList.toggle('same',sk!=null&&el.dataset.k!=null&&+el.dataset.k===sk))}
  let hint='';
  if(can&&U.sel!=null&&hintOn())hint=discardHint(selKind());
  else if(can)hint='點一下選牌，再點一次打出'+(NET.on&&U.deadline?`　·　剩 <span class="tleft" data-t1="${U.deadline}">${Math.ceil((U.deadline-Date.now())/1000)}</span> 秒`:'');
  else if(U.pending&&U.pending.kind==='claim')hint=`${PN[U.pending.f]}打出 <b>${tName(U.pending.t)}</b>，要不要？`+(NET.on&&U.deadline?`　剩 <span class="tleft" data-t1="${U.deadline}">${Math.ceil((U.deadline-Date.now())/1000)}</span> 秒`:'');
  else hint=tingLine();
  $('hint').innerHTML=hint;
}
function selKind(){const el=root.querySelector(`#hand [data-id="${U.sel}"]`);return el?+el.dataset.k:null}
function discardHint(k){const p=H.P[ME],c=cnt(p.hand),need=5-p.melds.length;c[k]--;const s=shanten(c,need),u=unseen(H,ME);
  if(s===0){const w=waits(c,need);const n=w.reduce((a,x)=>a+u[x],0);return `打<b>${tName(k)}</b>就聽：<b>${w.map(tName).join('、')}</b>（還有 ${n} 張${n<=2?'，很難等':''}）`}
  let uk=0;for(let x=0;x<34;x++){if(!u[x])continue;c[x]++;if(shanten(c,need)<s)uk+=u[x];c[x]--}
  const safe=[1,2,3].some(j=>H.P[j].discards.includes(k));return `打<b>${tName(k)}</b>：還差 <b>${s}</b> 步聽牌，有效進張 ${uk} 張${safe?'<br><span style="color:var(--grn)">別家打過這張，比較安全</span>':''}`}
function tingLine(){if(!hintOn())return '';const p=H.P[ME],c=cnt(p.hand),need=5-p.melds.length;if(p.hand.length!==3*need+1||shanten(c,need)!==0)return '';
  const u=unseen(H,ME);return `<div class="ting">聽牌：${waits(c,need).map(k=>T(k)+`<span>×${u[k]}</span>`).join('')}</div>`}
function renderActs(){const pd=U.pending;let h='';
  if(pd&&pd.kind==='self'){if(pd.o.tsumo)h+=`<button class="btn b1" data-act="tsumo">自摸</button>`;
    for(const g of pd.o.kongs||[])h+=`<button class="btn b2" data-act="kong" data-k="${g.k}" data-kind="${g.kind}">槓 ${tName(g.k)}</button>`;
    if(U.sel!=null)h+=`<button class="btn b2" data-act="discard">打出 ${tName(selKind())}</button>`;
    if(hintOn())h+=`<button class="btn b3" data-act="sug">提示</button>`}
  else if(pd&&pd.kind==='claim'){const o=pd.o;
    if(o.ron)h+=`<button class="btn b1" data-act="ron">胡 ${tName(pd.t)}</button>`;if(o.mkan)h+=`<button class="btn b2" data-act="mkan">槓</button>`;if(o.pon)h+=`<button class="btn b2" data-act="pon">碰</button>`;
    (o.chi||[]).forEach((q,i)=>h+=`<button class="btn b2 chi" data-act="chi" data-i="${i}">吃 ${q.map(k=>T(k)).join('')}</button>`);h+=`<button class="btn b3" data-act="pass">過</button>`}
  $('acts').innerHTML=h}
function resolve(v){const pd=U.pending;U.pending=null;U.sel=null;pd.res(v)}
const CALLN={pon:'碰',chi:'吃',mkan:'槓',akan:'暗槓',kakan:'加槓'};
function mk(tok){const dead=()=>!alive||tok!==gen;
const Human={ai:false,
  self:(h,i,o)=>new Promise(res=>{U.pending={kind:'self',o,res};U.sel=null;U.cur=ME;U.think=null;render();Hb.sfx('turn')}),
  claim:(h,i,t,f,o)=>new Promise(res=>{U.pending={kind:'claim',o,t,f,res};U.sel=null;render();Hb.buzz(40);Hb.sfx('turn')})};
// 電腦思考：每家個性不同（阿明快、美玲中、老王慢），每輪隨機浮動，牌越關鍵想越久；最少 5 秒、最多 20 秒
const BASE=[0,6500,9000,12000];
function thinkMs(h,i,claim){
  const P=h.P[i];let t=BASE[i]*(0.6+Math.random()*0.8);
  const sh=shanten(cnt(P.hand),5-P.melds.length);
  if(sh<=0)t*=1.3;else if(sh===1)t*=1.12;
  if(P.discards.length<3)t*=0.8;
  if(Math.random()<0.15)t*=1.5; // 偶爾卡住長考
  if(claim)t*=0.75;
  t*=[0.75,1,1.3,1][G.opt.speed??1]*Hb.pace;
  if(window.__mjFast)return 150;
  return Math.round(Math.min(20000,Math.max(5000,t)));
}
async function think(h,i,claim){U.think=i;U.thinkStart=Date.now();render();
  await Hb.sleep(thinkMs(h,i,claim));if(dead())await never();U.think=null}
const Bot={ai:true,self:async(h,i,o)=>{if(dead())await never();await think(h,i,false);return aiSelf(h,i,o)},
  claim:async(h,i,t,f,o)=>{const a=aiClaim(h,i,t,o);if(a){if(dead())await never();await think(h,i,true)}return a}};
const ui={ev:async(type,h,d)=>{if(dead())await never();H=h;
  if(type==='start'){U.cur=h.dealer;U.lastLive=false;U.lastK=null;U.reveal=false;U.endRes=null;U.order=null;U.placedFor=null;
    if(animOn()&&!window.__mjFast){await intro(h,dead);if(dead())await never()}else{render();Hb.banner(root,WINDS[G.hand]+'局',(h.dealer===ME?'你':PN[h.dealer])+'當莊',spd(1100));await Hb.sleep(spd(1200))}}
  else if(type==='draw'){U.cur=d.i;U.lastLive=false;if(d.i!==ME)render()}
  else if(type==='discard'){U.cur=d.i;U.lastLive=true;U.lastK=d.k;U.lastAt=Date.now();render();Hb.sfx('clack');
      if(d.i!==ME&&G.opt.speed===3){U.step=true;render();await new Promise(r=>U.stepRes=r);U.step=false;if(dead())await never()}
      else await Hb.sleep(spd(d.i===ME?300:1150))}
  else if(type==='call'){U.cur=d.i;U.lastLive=false;render();Hb.banner(root,CALLN[d.type],(d.i===ME?'你':PN[d.i])+' '+tName(d.k),spd(950));Hb.sfx('call');await Hb.sleep(spd(1300))}
  else if(type==='end'){U.lastLive=false;U.reveal=true;render();
    if(d.type==='win'){Hb.banner(root,d.tsumo?'自摸':'胡',d.winner===ME?'你':PN[d.winner]);Hb.result(d.pay[ME],G.opt.base+G.opt.per*3,{big:d.winner===ME&&d.tsumo,jackpot:d.winner===ME&&d.tai>=8})}else Hb.banner(root,'流局','莊家連莊');
    // 這局輸贏直接進出錢包
    Hb.played&&Hb.played('mahjong',d.pay[ME]);if(d.pay[ME])Hb.wallet.add(d.pay[ME],'mahjong',d.type==='win'?(d.winner===ME?(d.tsumo?'自摸':'胡牌'):d.tsumo?'被自摸':d.loser===ME?'放槍':''):'');
    await Promise.race([Hb.sleep(spd(2600)),new Promise(r=>U.skipEnd=r)]);U.skipEnd=null;if(dead())await never();showEnd(d);await new Promise(r=>U.endRes=r)}}};
return{agents:[Human,Bot,Bot,Bot],ui}}
// 開局：搓牌 → 擲骰 → 四家輪流拿牌，最後翻開自己的手牌。點牌桌可以跳過
const renderAll=()=>render();
async function intro(h,dead){
  const tbl=root.querySelector('.tbl');const fx=document.createElement('div');fx.className='fx';tbl.appendChild(fx);
  let skip=false;const sk=()=>{skip=true};tbl.addEventListener('click',sk);
  const wait=ms=>(skip||dead())?Promise.resolve():Hb.sleep(ms);const render=()=>{if(!dead())renderAll()};
  const rel=el=>{const a=el.getBoundingClientRect(),b=tbl.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2}};
  if(dead())return;U.intro={n:[0,0,0,0],mine:0};render();
  const c=rel($('cen'));
  try{
    // 搓牌：一堆牌背在桌子中間亂轉
    Hb.sfx('clack');const bs=[];
    for(let i=0;i<30;i++){const b=document.createElement('i');b.className='fb';b.style.left=(c.x-8)+'px';b.style.top=(c.y-11)+'px';fx.appendChild(b);bs.push(b);
      const r=36+Math.random()*44,a0=Math.random()*6.28,kf=[];for(let k=0;k<=6;k++){const a=a0+k*1.1*(i%2?1:-1),rr=r*(.6+.4*Math.sin(k+i));kf.push({transform:`translate(${Math.cos(a)*rr}px,${Math.sin(a)*rr*.7}px) rotate(${k*60+i*13}deg)`})}
      b.animate(kf,{duration:1300,easing:'ease-in-out',fill:'forwards'})}
    for(let k=0;k<4&&!skip;k++){await wait(300);Hb.sfx('clack')}
    // 疊成四道牌牆
    bs.forEach((b,i)=>{const side=i%4,p=Math.floor(i/4)-3;const pos=[[p*15,-58],[62,p*12],[p*15,58],[-62,p*12]][side];
      b.animate([{transform:getComputedStyle(b).transform},{transform:`translate(${pos[0]}px,${pos[1]}px) rotate(${side%2?90:0}deg)`}],{duration:skip?1:380,easing:'ease-out',fill:'forwards'})});
    await wait(500);
    // 擲骰
    const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
    const dice=document.createElement('div');dice.className='dice';dice.innerHTML='<span class="die roll"></span><span class="die roll"></span><span class="die roll"></span>';
    dice.style.left=c.x+'px';dice.style.top=c.y+'px';fx.appendChild(dice);
    const face=(el,v)=>{el.innerHTML=Array.from({length:9},(_,i)=>`<i class="${PIPS[v].includes(i)?'on':''}${v===1||v===4?' r':''}"></i>`).join('')};
    const vals=[1,2,3].map(()=>1+Math.floor(Math.random()*6));const ds=[...dice.children];
    for(let t=0;t<10&&!skip;t++){ds.forEach(d=>face(d,1+Math.floor(Math.random()*6)));Hb.sfx('chip');await wait(90)}
    ds.forEach((d,i)=>{d.classList.remove('roll');face(d,vals[i])});const sum=vals[0]+vals[1]+vals[2];
    const from=(h.dealer+(sum-1))%4;const tx=document.createElement('span');tx.className='dtxt';tx.style.left=c.x+'px';tx.style.top=(c.y+30)+'px';
    tx.textContent=`擲出 ${sum} 點，從${from===ME?'你':PN[from]}的牌牆開門`;fx.appendChild(tx);
    Hb.banner(root,WINDS[G.hand]+'局',(h.dealer===ME?'你':PN[h.dealer])+'當莊',900);await wait(1100);
    dice.remove();tx.remove();bs.forEach(b=>b.remove());
    // 發牌：從莊家開始，一次拿四張，拿四輪
    const tgt=j=>j===ME?$('hand'):$('s'+j);
    for(let r=0;r<4;r++){for(let q=0;q<4;q++){const j=(h.dealer+q)%4;const t=rel(tgt(j));
        for(let k=0;k<4;k++){const b=document.createElement('i');b.className='fb';b.style.left=(c.x-8)+'px';b.style.top=(c.y-11)+'px';fx.appendChild(b);
          b.animate([{transform:'none'},{transform:`translate(${t.x-c.x+(k-1.5)*14}px,${t.y-c.y}px) rotate(${j%2?90:0}deg)`,opacity:.2}],{duration:skip?1:300,delay:k*25,easing:'ease-in',fill:'forwards'}).onfinish=()=>b.remove()}
        U.intro.n[j]+=4;if(j===ME)U.intro.mine+=4;render();Hb.sfx('card');await wait(110)}}
    U.intro.n[h.dealer]++;if(h.dealer===ME)U.intro.mine++;render();await wait(300);
  }catch(e){}
  tbl.removeEventListener('click',sk);fx.remove();U.intro=null;if(dead())return;render();
  // 翻開自己的手牌
  if(!skip)$('hand').querySelectorAll('.t').forEach((t,i)=>{t.classList.add('flipin');t.style.animationDelay=(i*22)+'ms'});
  await Hb.sleep(skip?100:500)}
function flyBack(j){const tbl=root&&root.querySelector('.tbl'),c=$('cen'),s=$('s'+j);if(!tbl||!c||!s)return;const a=c.getBoundingClientRect(),b=s.getBoundingClientRect(),t=tbl.getBoundingClientRect();
  const el=document.createElement('i');el.className='fb';el.style.cssText=`position:absolute;left:${a.left-t.left+a.width/2-8}px;top:${a.top-t.top+a.height/2-11}px;z-index:6;pointer-events:none`;tbl.appendChild(el);
  el.animate([{transform:'none'},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.8)`,opacity:.3}],{duration:380,easing:'ease-in'}).onfinish=()=>el.remove()}
function showEnd(r){
  let h='';const nm=j=>j===ME?'你':PN[j];
  if(r.type==='draw')h=`<h3>流局</h3><p>牌摸完沒人胡，${nm(G.dealer)}繼續當莊。</p>`;
  else{const w=r.winner,P=r.H.P[w];const hand=P.hand.slice();if(r.tsumo)hand.splice(hand.lastIndexOf(r.tile),1);hand.sort((a,b)=>a-b);
    h=`<h3>${nm(w)} ${r.tsumo?'自摸':'胡牌'}</h3><p class="mut" style="margin:0">${r.tsumo?'三家付錢':nm(r.loser)+'放槍'} · 胡 ${tName(r.tile)}</p>
    <div class="mj-w g-mahjong" style="background:none">${P.melds.map(m=>meldHTML(m,false)).join('')}${hand.map(k=>T(k)).join('')}<span style="width:8px"></span>${T(r.tile,'last')}</div>
    <div class="tai">${r.items.map(([n,t])=>`<span>${n} <b>${t}</b></span>`).join('')}<span style="background:#ffc23a;border-color:#c98a10">合計 <b>${r.tai} 台</b></span></div>
    ${(w===G.dealer||r.loser===G.dealer||r.tsumo)?`<p class="mut" style="font-size:14px">莊家相關另加 ${r.dealerTai} 台（莊 1${G.lian?`＋連${G.lian}拉${G.lian}`:''}）</p>`:''}`}
  h=`<div class="mj-end">`+h+`<div class="pay">${[0,1,2,3].map(j=>`<div>${nm(j)}<b class="${r.pay[j]>0?'pos':r.pay[j]<0?'neg':''}">${Hb.sgn(r.pay[j])}</b></div>`).join('')}</div></div>
    <p class="mut" style="font-size:13px">你的輸贏已經算進右上角籌碼。</p><div class="btnrow"><button class="btn b2 full" id="mjNext">下一局</button></div>`;
  const m=Hb.modal(h,b=>{if(b.id==='mjNext'){Hb.closeModal();U.endRes&&U.endRes()}});m.dataset.lock=1;
}
function showFinal(){const rank=[0,1,2,3].sort((a,b)=>G.scores[b]-G.scores[a]);
  const m=Hb.modal(`<h3>${rank[0]===ME?'這將你贏最多':'這將結束'}</h3><p class="mut" style="margin:0">共打 ${G.handsPlayed} 局</p>
    <table class="mj-rows">${rank.map((j,i)=>`<tr><td>第 ${i+1} 名　${j===ME?'<b>你</b>':PN[j]}</td><td class="${G.scores[j]>0?'pos':G.scores[j]<0?'neg':''}">${Hb.sgn(G.scores[j])}</td></tr>`).join('')}</table>
    <div class="btnrow"><button class="btn b2 full" id="mjAgain">再來一將</button></div>`,b=>{if(b.id==='mjAgain'){Hb.closeModal();G=newGame(G.opt);Hb.store(KEY,G);loop()}});m.dataset.lock=1}
function settings(){const o=G.opt;
  const seg=(key,list)=>`<div class="seg">${list.map(([v,l])=>`<button class="${JSON.stringify(key==='stake'?[o.base,o.per]:o[key])===JSON.stringify(v)?'on':''}" data-key="${key}" data-v='${JSON.stringify(v)}'>${l}</button>`).join('')}</div>`;
  const html=`<h3>麻將設定</h3>
    <p class="mut" style="margin:4px 0">底／台（下一局生效）</p>${seg('stake',[[[50,20],'50／20'],[[100,20],'100／20'],[[100,50],'100／50'],[[300,100],'300／100']])}
    <p class="mut" style="margin:12px 0 4px">門清自摸</p>${seg('mmzm3',[[true,'一摸三（3 台）'],[false,'分開算（2 台）']])}
    <p class="mut" style="margin:12px 0 4px">一將幾圈（下一將生效）</p>${seg('rounds',[[1,'東風一圈'],[2,'兩圈'],[4,'四圈']])}
    <p class="mut" style="margin:12px 0 4px">電腦速度</p>${seg('speed',[[0,'快'],[1,'標準'],[2,'慢'],[3,'逐張（點一下才繼續）']])}
    <p class="mut" style="margin:12px 0 4px">提示（練習場才有，比賽場不給）</p>${seg('hint',[[true,'開'],[false,'關']])}
    <p class="mut" style="margin:12px 0 4px">自動理牌</p><div class="seg"><button class="${sortOn()?'on':''}" data-pref="sort" data-v="1">開</button><button class="${sortOn()?'':'on'}" data-pref="sort" data-v="0">關（自己拖曳排）</button></div>
    <p class="mut" style="margin:12px 0 4px">開局動畫（洗牌、擲骰、發牌）</p><div class="seg"><button class="${animOn()?'on':''}" data-pref="anim" data-v="1">開</button><button class="${animOn()?'':'on'}" data-pref="anim" data-v="0">關</button></div>
    <div class="btnrow"><button class="b3" id="mjNew">重開一將</button><button class="btn b2" data-close>完成</button></div>`;
  Hb.modal(html,(b)=>{if(b.dataset.pref){setPref(b.dataset.pref,b.dataset.v==='1');if(b.dataset.pref==='sort'&&!sortOn())U.order=myView().hand.slice();settings();render();return}if(b.dataset.key){const v=JSON.parse(b.dataset.v);if(b.dataset.key==='stake'){o.base=v[0];o.per=v[1]}else o[b.dataset.key]=v;Hb.store(KEY,G);settings();render()}
    else if(b.id==='mjNew'){if(!b.dataset.c){b.dataset.c=1;b.textContent='再按一次確認（這局不算）';return}G=newGame(G.opt);Hb.store(KEY,G);Hb.closeModal();restart()}});
}
const TT=[['莊家',1],['連莊（連 n 拉 n）','2n'],['門清',1],['自摸',1],['門清一摸三（設定可改）',3],['圈風刻、門風刻','各 1'],['三元牌刻','各 1'],['獨聽',1],['槓上開花',1],['海底撈月',1],['河底撈魚',1],['搶槓',1],['平胡',2],['全求人',2],['三暗刻',2],['碰碰胡',4],['混一色',4],['小三元',4],['四暗刻',5],['清一色',8],['大三元',8],['小四喜',8],['五暗刻',8],['大四喜',16],['字一色',16],['天胡、地胡',16]];
function rules(){Hb.modal(`<h3>規則與台數</h3><p>台灣十六張、不用花牌，共 136 張。五組加一對眼就胡。吃只能吃上家；同一張牌多家能胡，照順序最近的截胡。牌牆留 16 張，每槓多留一張，流局莊家連莊。</p>
  <p>胡家拿「底＋台數×每台」。放槍只有放槍的人付，自摸三家付。莊家相關另加莊 1 台，連莊再加連 n 拉 n。每局你的輸贏直接進出右上角籌碼。出過牌後中途離開，算你放槍一次（底＋5 台），單人、連線都一樣。</p>
  <table class="mj-rows">${TT.map(([a,b])=>`<tr><td>${a}</td><td>${b} 台</td></tr>`).join('')}</table><div class="btnrow"><button class="btn b2 full" data-close>知道了</button></div>`)}
let gen=0;
async function loop(){const my=++gen;running=true;
  while(alive&&my===gen){
    if(G.over){render();showFinal();running=false;return}
    if(Hb.wallet.get()<=0){U.broke=true;render();Hb.needChips(1);await new Promise(r=>{const t=setInterval(()=>{if(!alive||Hb.wallet.get()>0){clearInterval(t);r()}},500)});U.broke=false;if(!alive)return}
    const A=mk(my);const res=await runHand(G,A.agents,A.ui);if(!alive||my!==gen)return;
    for(let i=0;i<4;i++)G.scores[i]+=res.pay[i];nextState(G,res);Hb.store(KEY,G);H=null}
}
function restart(){U.pending=null;H=null;loop()}
// ===== 連線對戰（Claude 頁面的 room：房主主持牌局，其他人送出動作）=====
// 只用 presence 傳資料：每個人都能設定自己的 presence，不需要額外的分享權限。
// 房主的 presence 放整桌狀態 S；玩家的 presence 放 {act} 回應房主的提問。
const NET={on:false,seat:-1};
const enc=a=>a.map(k=>String.fromCharCode(65+k)).join(''),dec=s=>[...(s||'')].map(c=>c.charCodeAt(0)-65);
const BOTNM=['電腦阿明','電腦美玲','電腦老王','電腦阿珠'];
const clip=x=>String(x||'').replace(/[\u0000-\u001f<>&"'`]/g,'').slice(0,10)||'玩家';
const nick=()=>{try{return localStorage.getItem('club.nick')||''}catch(e){return''}};
async function getRoom(){try{if(window.__mockRoom)return window.__mockRoom;if(!window.claude||!window.claude.use)return null;return await window.claude.use('room')}catch(e){return null}}
function stopSingle(){gen++;U.pending=null;U.endRes=null;Hb.closeModal()}
// 單人牌局打到一半：自己出過牌或吃碰槓過才算，剛進來還沒動就離開不罰
const midHand=()=>{const P=!NET.on&&H&&!U.endRes&&!U.reveal&&H.P[ME];return !!P&&P.discards.length+P.taken.length+P.melds.length>0};
async function onlineEntry(){
  if(midHand()){const amt=G.opt.base+5*G.opt.per;Hb.wallet.add(-amt,'mahjong','中途離開');Hb.played&&Hb.played('mahjong',-amt);Hb.toast(`中途離開，算放槍 ${Hb.fmt(amt)}`)}
  stopSingle();NET.on=true;NET.mm=false;NET.phase='entry';NET.code='';NET.seat=-1;
  root.innerHTML=`<div class="panel"><p class="mut" style="margin:0">連線中…</p></div>`;
  const room=await getRoom();if(!alive||!NET.on)return;
  if(!room){root.innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 6px">這裡沒辦法連線</h3>
    <p>現在連不上連線伺服器。確認網路正常後重新整理，或先玩單人。</p>
    <button class="btn b2" id="olBack">回到單人</button></div>`;root.querySelector('#olBack').onclick=()=>backToSingle();return}
  NET.room=room;
  if(NET.lobbySub)NET.lobbySub();NET.lobbySub=room.onPeers(()=>{if(!NET.on||NET.phase!=='entry')return;if(root.querySelector('#olNick'))mjTablesOnly();else renderEntry()});
  renderEntry();
}
function mjTables(){return(NET.room.peers()||[]).filter(p=>!p.sameTab&&p.presence&&p.presence.mjt&&/^\d{4}$/.test(String(p.presence.mjt.c))).map(p=>p.presence.mjt)}
function mjTablesHTML(tables){return tables.length?`<h4 style="margin:14px 0 6px">現在開著的桌</h4>${tables.map(t=>`<button class="b3" data-code="${esc(t.c)}" style="width:100%;text-align:left;margin-bottom:6px">房號 <b>${esc(t.c)}</b>　${esc(clip(t.nm))} 開的　${+t.n||1}/4 人${t.s==='play'?'（打牌中，可觀戰）':''}</button>`).join('')}`:''}
function mjTablesOnly(){const box=root.querySelector('#olTables');if(!box)return;box.innerHTML=mjTablesHTML(mjTables());box.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{const v=clip(root.querySelector('#olNick').value.trim());try{localStorage.setItem('club.nick',v)}catch(e){}joinRoom(v,b.dataset.code)})}
function renderEntry(){
  const iv=Hb.takeInvite('mahjong');if(iv){const n=nick();if(n){joinRoom(clip(n),iv);return}
    NET.phase='invite';Hb.inviteAsk(root,'mahjong','麻將',iv,v=>joinRoom(v,iv),()=>{NET.phase='entry';renderEntry()});return}
  const keepN=root.querySelector('#olNick'),keepC=root.querySelector('#olCode');const vN=keepN?keepN.value:nick(),vC=keepC?keepC.value:'';
  const tables=(NET.room.peers()||[]).filter(p=>!p.sameTab&&p.presence&&p.presence.mjt&&/^\d{4}$/.test(String(p.presence.mjt.c))).map(p=>p.presence.mjt);
  root.innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 4px">麻將連線對戰</h3>
    <p class="mut" style="margin:0 0 10px;font-size:14px">快速配對會幫你找其他正在線上的玩家；想跟朋友打就開房，把房號給他們。空位由電腦補，輸贏進各自的籌碼。</p>
    <label class="mut" style="font-size:14px">你的暱稱</label>
    <input id="olNick" maxlength="10" value="${esc(vN)}" placeholder="例如：品全" style="width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px;margin:4px 0 12px">
    <button class="btn b1" id="olMatch" style="width:100%">快速配對</button>
    <button class="btn b2" id="olHost" style="width:100%;margin-top:10px">開新房間（跟朋友）</button>
    <div style="display:flex;gap:8px;margin-top:10px"><input id="olCode" inputmode="numeric" maxlength="4" value="${esc(vC)}" placeholder="四位數房號" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px"><button class="btn b2" id="olJoin">加入</button></div>
    <div id="olTables">${mjTablesHTML(tables)}</div>
    <button class="b3" id="olBack" style="margin-top:12px">回到單人</button>
    <p class="mut" style="font-size:12px;margin:10px 0 0">開房後按「邀請朋友」傳連結，朋友點開、登入就直接入座。</p></div>`;
  const nk=()=>{const raw=root.querySelector('#olNick').value.trim();if(!raw)return '';const v=clip(raw);try{localStorage.setItem('club.nick',v)}catch(e){}return v};
  root.querySelector('#olMatch').onclick=()=>{const n=nk();if(!n){Hb.toast('先填暱稱');return}match(n)};
  root.querySelector('#olHost').onclick=()=>{const n=nk();if(!n){Hb.toast('先填暱稱');return}hostRoom(n)};
  root.querySelector('#olJoin').onclick=()=>{const n=nk(),c=root.querySelector('#olCode').value.trim();if(!/^\d{4}$/.test(c)){Hb.toast('房號是四位數字');return}joinRoom(n,c)};
  root.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>joinRoom(nk(),b.dataset.code));
  root.querySelector('#olBack').onclick=()=>backToSingle();
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 快速配對：規則在 net.js 的 Hub.matcher
function match(nm){
  NET.mm=true;NET.phase='match';NET.goAt=null;root.innerHTML=Hb.seekHTML;
  Hb.matcher({seats:4,on:()=>alive&&NET.on&&NET.mm,tables:mjTables,
    info:()=>({idle:!NET.R,host:NET.isHost,st:NET.isHost?NET.st:NET.S&&NET.S.st,n:NET.isHost?NET.seats.filter(s=>s.k==='h'||s.k==='p').length:0,seat:NET.seat,S:NET.S,code:NET.code}),
    host:()=>hostRoom(nm),join:c=>joinRoom(nm,c),drop:mmDrop,start:mmStart,go:t=>{NET.goAt=t;publish()}});
}
function mmStart(){NET.goAt=null;shell();hostStart()}
function mmDrop(){dropRoom();NET.phase='match';root.innerHTML=Hb.seekHTML}
function dropRoom(){try{NET.R&&NET.R.leave()}catch(e){}try{NET.unsub&&NET.unsub()}catch(e){}try{NET.room&&NET.room.presence({mjt:null})}catch(e){}
  Object.assign(NET,{R:null,isHost:false,S:null,seat:-1,code:'',lastS:null})}
async function joinNamed(code){try{return await NET.room.join('mj-'+code)}catch(e){Hb.toast('連不上房間，等一下再試');return null}}
// ---------- 房主 ----------
async function hostRoom(nm){
  const used=mjTables().map(t=>String(t.c));let code;do code=String(1000+Math.floor(Math.random()*9000));while(used.includes(code));const R=await joinNamed(code);if(!R)return;if(!NET.on){R.leave();return}
  Object.assign(NET,{answered:new Set(),thnSeen:null,evSeen:null,resSeen:null,overSeen:false,lastS:null});
  Object.assign(NET,{R,code,isHost:true,phase:'room',nm,seat:0,rn:Math.random().toString(36).slice(2,8),acted:false,payT:0,lockOpt:null,newOpt:null,pid:0,evn:0,thn:0,rid:0,acks:{},waiter:null,
    seats:[{k:'h',nm},{k:'o'},{k:'o'},{k:'o'}],st:'lobby',opt:NET.mm?{base:DEF.base,per:DEF.per,rounds:1,mmzm3:DEF.mmzm3}:{base:G.opt.base,per:G.opt.per,rounds:1,mmzm3:G.opt.mmzm3},G:null,H:null,pd:null,th:null,ev:null,res:null});
  NET.unsub=R.onPeers(hostPeers);publish();
}
function hostPeers(ch){
  if(!NET.isHost)return;let changed=false;
  for(const p of ch.peers){if(p.sameTab)continue;const pr=p.presence||{};if(pr.app!=='mj')continue;
    let seat=NET.seats.findIndex(s=>s.peer===p.peer);
    if(seat<0&&pr.want){let idx=-1;
      if(NET.st==='lobby')idx=NET.seats.findIndex(s=>s.k==='o');
      else idx=NET.seats.findIndex(s=>s.k==='b'&&s.left&&s.was===clip(pr.nm));
      if(idx>=0){NET.seats[idx]={k:'p',peer:p.peer,nm:clip(pr.nm)};seat=idx;changed=true;if(NET.st!=='lobby')Hb.toast(`${clip(pr.nm)} 回到座位`)}}
    if(seat>=0&&pr.act)handleAct(seat,pr.act);
  }
  for(const p of ch.left){const i=NET.seats.findIndex(s=>s.peer===p.peer);if(i<0)continue;const was=NET.seats[i].nm;
    NET.seats[i]=NET.st==='lobby'?{k:'o'}:{k:'b',nm:was+'（電腦代打）',left:true,was};changed=true;
    if(NET.waiter&&NET.waiter.s===i)autoResolve();}
  if(changed)publish();
}
function snap(){
  const G2=NET.G,H2=NET.H;
  return{v:1,rn:NET.rn,rid:NET.rid,st:NET.st,mm:NET.mm?1:undefined,go:NET.mm&&NET.goAt?Math.max(0,NET.goAt-Date.now()):undefined,seats:NET.seats.map(s=>({k:s.k,nm:s.k==='o'?'':s.nm,peer:s.k==='p'?s.peer:undefined})),opt:NET.opt,
    g:G2?{r:G2.round,h:G2.hand,d:G2.dealer,l:G2.lian,sc:G2.scores,hp:G2.handsPlayed}:null,
    h:H2?{P:H2.P.map(p=>({h:enc(p.hand),d:enc(p.discards),m:p.melds.map(m=>[m.t,enc(m.tiles)])})),wl:H2.wall.length,rs:H2.reserve,last:H2.last?[H2.last.k,H2.last.from]:null}:null,
    ev:NET.ev,th:NET.th,pd:NET.pd?{...NET.pd,rem:Math.max(0,NET.pd.until-Date.now())}:null,res:NET.res};
}
function publish(){
  if(!NET.on||!NET.isHost)return;const S=snap();
  NET.R.presence({app:'mj',host:1,nm:NET.nm,S}).catch(()=>{});
  NET.room.presence({mjt:{c:NET.code,nm:NET.nm,n:NET.seats.filter(s=>s.k==='h'||s.k==='p').length,s:NET.st,mm:NET.mm?1:undefined}}).catch(()=>{});
  applyS(S);
}
const isBotSeat=i=>NET.seats[i].k==='b';
function handleAct(seat,a){
  if(!a||typeof a!=='object')return;
  if(a.nx!=null){NET.acks[seat]=a.nx;return}
  const w=NET.waiter;if(!w||w.s!==seat||a.id!==w.id)return;
  const v=a.v,o=w.o;let ok=false;
  if(w.kind==='self'){const P=NET.H.P[seat];
    if(v&&v.type==='discard'&&P.hand.includes(v.k))ok=true;
    else if(v&&v.type==='tsumo'&&o.tsumo)ok=true;
    else if(v&&v.type==='kong'&&(o.kongs||[]).some(g=>g.k===v.k&&g.kind===v.kind))ok=true;}
  else{if(v==null)ok=true;else if(['ron','pon','mkan'].includes(v.type)&&o[v.type])ok=true;
    else if(v.type==='chi'&&Array.isArray(v.seq)&&(o.chi||[]).some(q=>q.join()===v.seq.join()))ok=true;}
  if(!ok)return;finishWait(v);
}
function finishWait(v){const w=NET.waiter;if(!w)return;clearTimeout(w.tm);NET.waiter=null;NET.pd=null;w.res(v)}
function autoResolve(){const w=NET.waiter;if(!w)return;finishWait(w.kind==='self'?aiSelf(NET.H,w.s,w.o):null)}
function ask(i,kind,o,t,f){
  const id=++NET.pid,lim=kind==='self'?45000:20000;
  return new Promise(res=>{NET.waiter={id,s:i,kind,o,res,tm:setTimeout(()=>{if(NET.waiter&&NET.waiter.id===id){autoResolve();publish()}},lim)};
    NET.pd={id,s:i,ki:kind,o,t,f,until:Date.now()+lim};publish()}).then(v=>{publish();return v});
}
function hostAgents(my){
  const dead=()=>!alive||!NET.on||my!==gen;
  const think=async(h,i,claim)=>{NET.th={s:i,n:++NET.thn};publish();
    const P=h.P[i];let t=[6500,9000,12000,8000][i%4]*(0.6+Math.random()*0.8);const sh=shanten(cnt(P.hand),5-P.melds.length);
    if(sh<=0)t*=1.3;if(claim)t*=0.75;if(Math.random()<0.15)t*=1.5;t*=Hb.pace;
    await Hb.sleep(window.__mjFast?300:Math.round(Math.min(20000,Math.max(5000,t))));if(dead())await never();NET.th=null};
  return[0,1,2,3].map(i=>({get ai(){return isBotSeat(i)},
    self:async(h,s,o)=>{if(dead())await never();if(isBotSeat(s)){await think(h,s,false);return aiSelf(h,s,o)}const v=await ask(s,'self',o);if(dead())await never();return v},
    claim:async(h,s,t,f,o)=>{if(dead())await never();if(isBotSeat(s)){const a=aiClaim(h,s,t,o);if(a)await think(h,s,true);return a}const v=await ask(s,'claim',o,t,f);if(dead())await never();return v}}));
}
function hostUI(my){const dead=()=>!alive||!NET.on||my!==gen;
  return{ev:async(type,h,d)=>{if(dead())await never();NET.H=h;if(type==='end')return;
    NET.ev={n:++NET.evn,ty:type,i:d?d.i:h.dealer,k:d?d.k:null,c:d?d.type:null};publish();
    const human=d&&!isBotSeat(d.i);
    await Hb.sleep((window.__mjFast?0.2:1)*(type==='start'?1600:type==='discard'?(human?500:1100):type==='call'?1300:0));if(dead())await never()}}}
async function hostStart(){
  const w=Hb.optWait(NET),R=NET.R;if(w){Hb.toast('底台剛改過，等大家看一下就開打');await Hb.sleep(w);if(NET.R!==R||!NET.isHost||NET.st!=='lobby')return}
  for(let i=0;i<4;i++)if(NET.seats[i].k==='o')NET.seats[i]={k:'b',nm:BOTNM[i]};
  NET.G=newGame({...DEF,...NET.opt});NET.st='play';NET.res=null;publish();
  const my=++gen;
  while(alive&&NET.on&&my===gen){
    if(NET.G.over){NET.st='over';NET.H=null;publish();return}
    const res=await runHand(NET.G,hostAgents(my),hostUI(my));if(!alive||!NET.on||my!==gen)return;
    for(let i=0;i<4;i++)NET.G.scores[i]+=res.pay[i];
    const r={id:++NET.rid,ty:res.type,pay:res.pay};
    if(res.type==='win'){const P=res.H.P[res.winner];const hand=P.hand.slice();if(res.tsumo)hand.splice(hand.lastIndexOf(res.tile),1);
      Object.assign(r,{w:res.winner,l:res.loser,ts:res.tsumo,tile:res.tile,tai:res.tai,items:res.items,dt:res.dealerTai,wh:enc(hand.sort((a,b)=>a-b)),wm:P.melds.map(m=>[m.t,enc(m.tiles)])})}
    NET.res=r;NET.st='end';NET.acks={};NET.ev={n:++NET.evn,ty:'end'};publish();
    const t0=Date.now();
    while(Date.now()-t0<30000){const hs=NET.seats.map((s,i)=>s.k==='h'||s.k==='p'?i:-1).filter(i=>i>=0);
      if(hs.every(i=>NET.acks[i]===r.id))break;await Hb.sleep(400);if(!alive||!NET.on||my!==gen)return}
    nextState(NET.G,res);NET.res=null;NET.H=null;NET.st=NET.G.over?'over':'play';publish();
  }
}
// ---------- 玩家 ----------
async function joinRoom(nm,code){
  const R=await joinNamed(code);if(!R)return;if(!NET.on){R.leave();return}
  Object.assign(NET,{R,code,isHost:false,phase:'room',nm,seat:-1,S:null,me:null,answered:new Set(),thnSeen:null,evSeen:null,resSeen:null,overSeen:false,lastS:null});
  R.presence({app:'mj',nm,want:1}).catch(()=>{});
  root.innerHTML=`<div class="panel"><p class="mut" style="margin:0">找房主中…（房號 ${esc(code)}）</p></div>`;
  Object.assign(NET,{hostPeer:null,acted:false,payT:0,lockOpt:null,newOpt:null});const onCh=ch=>{if(!NET.on||NET.isHost||NET.R!==R)return;
    const meP=ch.peers.find(p=>p.sameTab);if(meP)NET.me=meP.peer;
    const host=Hb.pickHost(NET,'mj',ch.peers,code);
    if(!host){if(NET.S){const was=NET.S;NET.S=null;if(NET.mm&&was.st==='lobby')mmDrop();else{NET.mm=false;hostGone()}}return}
    if(host.presence.S!==NET.lastS){NET.lastS=host.presence.S;applyS(host.presence.S)}};
  const o1=R.onPeers(onCh),o2=NET.room.onPeers(()=>{if(!NET.hostPeer)onCh({peers:R.peers()})});NET.unsub=()=>{o1();o2()};
  setTimeout(()=>{if(NET.on&&!NET.mm&&!NET.isHost&&!NET.S&&NET.code===code){root.innerHTML=`<div class="panel"><p>找不到房號 ${esc(code)} 的房間。確認房號，或請房主開著頁面。</p><button class="btn b2" id="olRe">重新輸入</button></div>`;
    root.querySelector('#olRe').onclick=()=>{try{NET.R.leave()}catch(e){}if(NET.unsub)NET.unsub();onlineEntry()}}},8000);
}
function hostGone(){U.pending=null;Hb.closeModal();root.innerHTML=`<div class="panel"><h3 style="margin:0 0 6px">房主離開了</h3><p>這桌結束，已經結算的輸贏都算進你的籌碼。</p><button class="btn b2" id="olBack">回大廳選單</button></div>`;
  root.querySelector('#olBack').onclick=()=>{leaveOnline(true);onlineEntry()}}
function sendAct(a){NET.acted=true;if(a.id!=null)(NET.answered||(NET.answered=new Set())).add(a.id);if(NET.isHost)handleAct(0,a);else NET.R.presence({act:{...a,z:Date.now()}}).catch(()=>{})}
// 把房主的整桌狀態，轉成「我坐在下面」的視角，沿用單人版的畫面
function applyS(S){
  if(!NET.on||!alive)return;NET.S=S;Hb.seeOpt(NET,S);
 
  const m=NET.isHost?0:S.seats.findIndex(s=>s.peer&&s.peer===NET.me);NET.seat=m;const me=m<0?0:m;const rot=j=>(me+j)%4,back=a=>(a-me+4)%4;
  if(S.st==='lobby'){Hb.closeModal();NET.overSeen=false;NET.resSeen=null;renderLobby(S);return}
  if(!root.querySelector('#mst')){shell()}
  PN=[0,1,2,3].map(j=>j===0&&m>=0?'你':(S.seats[rot(j)].nm||'電腦'));
  const g=S.g;
  G={round:g.r,hand:g.h,dealer:back(g.d),lian:g.l,scores:[0,1,2,3].map(j=>g.sc[rot(j)]),handsPlayed:g.hp,over:S.st==='over',opt:{...DEF,...S.opt,hint:false,speed:1}};
  H=S.h?{P:[0,1,2,3].map(j=>{const p=S.h.P[rot(j)];return{hand:dec(p.h),discards:dec(p.d),melds:p.m.map(([t,x])=>({t,tiles:dec(x)}))}}),
    wall:{length:S.h.wl},reserve:S.h.rs,last:S.h.last?{k:S.h.last[0],from:back(S.h.last[1])}:null,round:g.r,dealer:back(g.d)}:null;
  if(H)H.seatWind=i=>(i-H.dealer+4)%4;
  if(H&&m<0)H.P[0].hand=[];
  // 輪到我
  const pd=S.pd;
  if(pd&&pd.s===m&&!(NET.answered||(NET.answered=new Set())).has(pd.id)){if(!U.pending||U.pending.id!==pd.id){U.pending={id:pd.id,kind:pd.ki,o:pd.o,t:pd.t,f:pd.f!=null?back(pd.f):null,res:v=>sendAct({id:pd.id,v})};U.sel=null;U.deadline=Date.now()+pd.rem;Hb.sfx('turn');if(pd.ki==='claim')Hb.buzz(40)}}
  else U.pending=null;
  if(S.th){if(NET.thnSeen!==S.th.n){U.thinkStart=Date.now();NET.thnSeen=S.th.n}U.think=back(S.th.s)}else U.think=null;
  if(pd)U.cur=back(pd.s);
  const ev=S.ev;
  if(ev&&ev.n!==NET.evSeen){NET.evSeen=ev.n;const who=ev.i!=null?back(ev.i):null;
    if(ev.ty==='start'){U.lastLive=false;U.lastK=null;U.reveal=false;U.cur=who;Hb.banner(root,WINDS[g.h]+'局',(who===0&&m>=0?'你':PN[who])+'當莊',1300)}
    else if(ev.ty==='draw'){U.lastLive=false;U.cur=who}
    else if(ev.ty==='discard'){U.lastLive=true;U.lastK=ev.k;U.lastAt=Date.now();U.cur=who;Hb.sfx('clack')}
    else if(ev.ty==='call'){U.lastLive=false;U.cur=who;Hb.banner(root,CALLN[ev.c],(who===0&&m>=0?'你':PN[who])+' '+tName(ev.k),1100);Hb.sfx('call')}}
  render();
  // 一局結束
  if(S.st==='end'&&S.res&&NET.resSeen!==S.res.id){NET.resSeen=S.res.id;const r=S.res;U.reveal=true;render();
    const key=mjKey(S,r.id);let done=false;try{done=!!sessionStorage.getItem(key);sessionStorage.setItem(key,'1')}catch(e){}
    // 房主送來的輸贏超過這桌可能的金額就截掉；配對桌一律用標準底台算
    const L=NET.lockOpt,worst=top(L.base,300,DEF.base)+200*top(L.per,100,DEF.per),got=m>=0&&!done?Hb.fairLoss(NET,Hb.clampPay(r.pay[m],{lose:worst,win:3*worst})):0;
    if(!done&&got)Hb.wallet.add(got,'mahjong',`連線 ${NET.code}`);if(m>=0&&!done)Hb.played&&Hb.played('mahjong',got);
    const view={type:r.ty==='win'?'win':'draw',pay:[0,1,2,3].map(j=>r.pay[rot(j)])};
    if(r.ty==='win'){const w=back(r.w);Object.assign(view,{winner:w,loser:r.l!=null?back(r.l):null,tsumo:r.ts,tile:r.tile,tai:r.tai,items:r.items,dealerTai:r.dt});
      const P=[{},{},{},{}];P[w]={hand:dec(r.wh).concat(r.ts?[r.tile]:[]),melds:r.wm.map(([t,x])=>({t,tiles:dec(x)}))};view.H={P};
      Hb.banner(root,r.ts?'自摸':'胡',w===0&&m>=0?'你':PN[w]);Hb.result(m>=0?r.pay[m]:0,(G.opt.base||100)+(G.opt.per||20)*3,{big:w===0&&r.ts,jackpot:w===0&&r.tai>=8})}
    else Hb.banner(root,'流局','莊家連莊');
    U.endRes=()=>sendAct({nx:r.id});
    setTimeout(()=>{if(NET.on&&NET.S&&NET.S.res&&NET.S.res.id===r.id)showEnd(view)},2600)}
  if(S.st!=='end'&&NET.S&&document.getElementById('mjNext'))Hb.closeModal();
  if(S.st==='over'&&!NET.overSeen){NET.overSeen=true;showFinalNet()}
}
function renderLobby(S){
  const m=NET.isHost?0:S.seats.findIndex(s=>s.peer&&s.peer===NET.me);NET.seat=m;
  const W=['東','南','西','北'];
  if(S.mm){root.innerHTML=Hb.matchHTML(S,m,{labels:W,host:NET.isHost,goAt:NET.isHost?NET.goAt:S.go!=null?Date.now()+S.go:null,note:`底 ${S.opt.base}／台 ${S.opt.per} · 東風一圈`});
    root.querySelector('[data-mno]').onclick=()=>{dropRoom();onlineEntry()};const g=root.querySelector('[data-mgo]');if(g)g.onclick=mmStart;return}
  root.innerHTML=`<div class="panel"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0">房號 <span style="letter-spacing:.08em">${esc(NET.code)}</span></h3><span class="mut" style="font-size:13px">把房號告訴朋友</span></div>
    <div style="display:grid;gap:6px;margin:12px 0">${S.seats.map((s,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--line)"><span class="wd" style="display:inline-grid;place-items:center;width:26px;height:26px;border-radius:7px;background:#2f4c45;color:#dfe7df;font-weight:900">${W[i]}</span>
      <b>${s.k==='o'?'<span class="mut" style="font-weight:400">等人加入（開始時由電腦補）</span>':esc(s.nm)}</b>${s.k==='h'?'<span class="mut" style="font-size:12px">房主</span>':''}${i===m?'<span style="color:var(--red);font-size:12px;font-weight:700">你</span>':''}</div>`).join('')}</div>
    <p class="mut" style="margin:0 0 6px;font-size:14px">底 ${S.opt.base}／台 ${S.opt.per} · ${['','東風一圈','兩圈','','四圈'][S.opt.rounds]} · 門清自摸${S.opt.mmzm3?' 3 台':'分開算'}</p>
    ${NET.isHost?`<div class="seg" id="olStake">${[[50,20],[100,20],[100,50],[300,100]].map(([a,b])=>`<button data-a="${a}" data-b="${b}" class="${S.opt.base===a&&S.opt.per===b?'on':''}">${a}／${b}</button>`).join('')}</div>
      <div class="seg" id="olRd" style="margin-top:6px">${[[1,'一圈'],[2,'兩圈'],[4,'四圈']].map(([v,l])=>`<button data-v="${v}" class="${S.opt.rounds===v?'on':''}">${l}</button>`).join('')}</div>
      <button class="btn b1" id="olStart" style="width:100%;margin-top:12px">開始（${S.seats.filter(s=>s.k==='h'||s.k==='p').length} 人＋電腦）</button>`
      :`<p style="margin:8px 0">${m>=0?'已入座，等房主開始…':'座位滿了，開始後你可以觀戰。'}</p>`}
    ${Hb.inviteBtn}<button class="b3" id="olLeave" style="margin-top:10px">離開房間</button></div>`;
  root.querySelector('#olLeave').onclick=()=>leaveOnline();root.querySelector('[data-share]').onclick=()=>Hb.shareRoom('mahjong','麻將',NET.code);
  if(NET.isHost){
    root.querySelector('#olStake').onclick=e=>{const b=e.target.closest('button');if(!b)return;NET.opt.base=+b.dataset.a;NET.opt.per=+b.dataset.b;publish()};
    root.querySelector('#olRd').onclick=e=>{const b=e.target.closest('button');if(!b)return;NET.opt.rounds=+b.dataset.v;publish()};
    root.querySelector('#olStart').onclick=()=>{shell();hostStart()};
  }
}
function showFinalNet(){const rank=[0,1,2,3].sort((a,b)=>G.scores[b]-G.scores[a]);
  const m=Hb.modal(`<h3>這將結束</h3><table class="mj-rows">${rank.map((j,i)=>`<tr><td>第 ${i+1} 名　${esc(PN[j])}</td><td class="${G.scores[j]>0?'pos':G.scores[j]<0?'neg':''}">${Hb.sgn(G.scores[j])}</td></tr>`).join('')}</table>
    <div class="btnrow">${NET.isHost?'<button class="btn b2" id="olAgain">再來一將</button>':''}<button class="b3 ${NET.isHost?'':'full'}" id="olOut">離開房間</button></div>`,b=>{
    if(b.id==='olAgain'){Hb.closeModal();NET.overSeen=false;NET.seats=NET.seats.map(s=>s.left?{k:'o'}:s.k==='b'?{k:'o'}:s);NET.st='lobby';NET.G=null;publish()}
    if(b.id==='olOut'){Hb.closeModal();leaveOnline()}});m.dataset.lock=1}
// 連線打到一半離開：跟單人局一樣，出過牌（或吃碰槓過）就算放槍一次（底＋5 台）
const top=(v,mx,d)=>NET.mm?d:Math.min(+v>0?+v:d,mx);
const mjKey=(S,id)=>'club.mjnet.'+NET.code+'.'+(S.rn||'')+'.'+id;
function quitAmt(){const S=NET.S,L=NET.lockOpt;if(!NET.R||!S||NET.seat<0||S.st!=='play'||!S.h||!L)return 0;
  try{if(S.rid!=null&&sessionStorage.getItem(mjKey(S,S.rid+1)))return 0}catch(e){}
  const p=S.h.P[NET.seat];return p&&p.d.length+p.m.length>0?top(L.base,300,DEF.base)+5*top(L.per,100,DEF.per):0}
function payQuit(){const a=quitAmt(),S=NET.S;if(!a)return;try{if(S.rid!=null)sessionStorage.setItem(mjKey(S,S.rid+1),'1')}catch(e){}
  Hb.wallet.add(-a,'mahjong','連線中途離開');Hb.played&&Hb.played('mahjong',-a);Hb.toast(`中途離開，算放槍 ${Hb.fmt(a)}`)}
async function leaveOnline(silent){
  if(!silent){const R=NET.R;let asked=null;for(let a;(a=quitAmt())&&asked!==(NET.S.rid||0);){asked=NET.S.rid||0;if(!(await Hb.askQuit(a,'算你放槍一次（底＋5 台）')&&NET.R===R))return}}
  payQuit();
  if(NET.isHost&&NET.waiter){clearTimeout(NET.waiter.tm);NET.waiter=null}
  gen++;try{NET.R&&NET.R.leave()}catch(e){}try{NET.unsub&&NET.unsub()}catch(e){}
  try{NET.room&&NET.room.presence({mjt:null})}catch(e){}if(NET.lobbySub){try{NET.lobbySub()}catch(e){}NET.lobbySub=null}
  Object.assign(NET,{on:false,mm:false,R:null,isHost:false,S:null,seat:-1,code:'',evSeen:null,resSeen:null,overSeen:false,lastS:null,answered:new Set(),thnSeen:null});
  U.pending=null;Hb.closeModal();if(!silent)backToSingle();
}
function backToSingle(){NET.on=false;PN=['你','阿明','美玲','老王'];const g=Hb.store(KEY);G=g&&g.scores?{...g,opt:{...DEF,...g.opt}}:newGame();H=null;
  Object.assign(U,{pending:null,sel:null,cur:null,think:null,lastLive:false});shell();render();loop()}

Hb.register({id:'mahjong',name:'台灣麻將',sub:'十六張無花，對電腦或開房',felt:['#35564e','#22382f'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:3px" class="g-mahjong">${[0,1,2].map(k=>T(k)).join('')}<span style="width:6px"></span>${T(31)}${T(31)}</div>`,
  mount(el){root=el;alive=true;NET.on=false;setTimeout(()=>{try{if(innerWidth<600&&innerHeight>innerWidth&&!localStorage.getItem('club.mj.tip')){localStorage.setItem('club.mj.tip','1');Hb.toast('小提示：手機橫放，牌會大很多')}}catch(e){}},1500);PN=['你','阿明','美玲','老王'];
    const g=Hb.store(KEY);G=g&&g.scores?{...g,opt:{...DEF,...g.opt}}:newGame();Object.assign(U,{pending:null,sel:null,cur:null,think:null,lastLive:false});H=null;
    shell();render();if(!g&&!Hb.invite)rules();loop()},
  online(){onlineEntry()},
  unmount(){
    // 單人一局打到一半離開：算你放槍一次（底＋5 台），避免爛牌直接重開
    if(midHand()){const amt=G.opt.base+5*G.opt.per;Hb.wallet.add(-amt,'mahjong','中途離開');Hb.played&&Hb.played('mahjong',-amt);Hb.toast(`中途離開，算放槍 ${Hb.fmt(amt)}`)}
    alive=false;gen++;if(NET.on)leaveOnline(true);else Hb.store(KEY,G)}
});
})();
