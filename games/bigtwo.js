// ===== 大老二（台灣規則）=====
(()=>{
const H=Hub;
// 牌值：3 最小、2 最大；花色 ♣<♦<♥<♠
const ri=r=>r===2?12:r-3;
const cv=c=>ri(c.r)*4+c.s;
const TYPES={1:'單張',2:'對子',5:'五張'};
const FN=['順子','同花','葫蘆','鐵支','同花順'];
function analyze(cs){
  const n=cs.length;if(![1,2,5].includes(n))return null;
  const s=cs.slice().sort((a,b)=>cv(a)-cv(b)),hi=cv(s[n-1]);
  if(n===1)return{n,k:0,v:hi,cs:s};
  if(n===2)return s[0].r===s[1].r?{n,k:0,v:hi,cs:s}:null;
  const rk=s.map(c=>ri(c.r)),cnt={};rk.forEach(r=>cnt[r]=(cnt[r]||0)+1);const g=Object.entries(cnt).map(([r,c])=>[+r,c]).sort((a,b)=>b[1]-a[1]);
  const fl=s.every(c=>c.s===s[0].s);const st=g.length===5&&rk[4]-rk[0]===4&&rk[4]<=11; // 不含 2 的順子（3 到 A）
  if(st&&fl)return{n,k:4,v:hi,cs:s,name:FN[4]};
  if(g[0][1]===4)return{n,k:3,v:g[0][0],cs:s,name:FN[3]};
  if(g[0][1]===3&&g[1][1]===2)return{n,k:2,v:g[0][0],cs:s,name:FN[2]};
  if(fl)return{n,k:1,v:hi,cs:s,name:FN[1]};
  if(st)return{n,k:0,v:hi,cs:s,name:FN[0]};
  return null;
}
const isBomb=a=>a&&a.n===5&&a.k>=3;
function beats(a,b){ // a 能不能壓 b
  if(!b)return true;
  if(a.n===b.n){if(a.n===5&&a.k!==b.k)return a.k>b.k;return a.v>b.v}
  return isBomb(a)&&b.n<5; // 鐵支、同花順可以壓單張和對子
}
function combos(hand){
  const out=[];const s=hand.slice().sort((a,b)=>cv(a)-cv(b));
  for(const c of s)out.push(analyze([c]));
  for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)if(s[i].r===s[j].r)out.push(analyze([s[i],s[j]]));
  const n=s.length;if(n>=5)for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++)for(let e=d+1;e<n;e++){const x=analyze([s[a],s[b],s[c],s[d],s[e]]);if(x)out.push(x)}
  return out;
}
const has=(cs,c)=>cs.some(x=>x.r===c.r&&x.s===c.s);
const C3={r:3,s:0};
function legal(hand,table,first){return combos(hand).filter(x=>beats(x,table)&&(!first||has(x.cs,C3)))}
function aiPlay(hand,table,first,minOpp){
  const L=legal(hand,table,first);if(!L.length)return null;
  const twos=x=>x.cs.filter(c=>c.r===2).length;
  const cost=x=>x.v+(x.n===5?x.k*20:0)+twos(x)*30-(x.n===5?25:0)-(x.n===2?6:0);
  if(!table){
    // 領牌：先丟多張、小的；對手快沒牌時改打大
    let pool=L;if(minOpp<=2){pool=L.filter(x=>x.n>minOpp);if(!pool.length)pool=L.slice().sort((a,b)=>b.v-a.v)}
    return pool.slice().sort((a,b)=>cost(a)-cost(b))[0];
  }
  let pool=L.filter(x=>!isBomb(x)||minOpp<=3||table.n===5);
  if(!pool.length)return null;
  pool.sort((a,b)=>(a.n===table.n?0:1)-(b.n===table.n?0:1)||cost(a)-cost(b));
  const pick=pool[0];
  // 不輕易拆 2；對手手牌多時偶爾不跟
  if(twos(pick)&&minOpp>5&&hand.length>6&&Math.random()<.6)return null;
  if(pick.n===1){const same=hand.filter(c=>c.r===pick.cs[0].r).length;if(same>=2&&minOpp>4&&Math.random()<.5)return null}
  return pick;
}
const css=`
.g-bigtwo .b2wrap{display:flex;flex-direction:column;min-height:calc(100dvh - 86px)}
.g-bigtwo .tbl2{flex:1;display:flex;flex-direction:column;padding:8px;border-radius:20px;background:radial-gradient(120% 90% at 50% 45%,#454867,#2f3149 70%,#272940);box-shadow:inset 0 0 0 5px #6b4a33,inset 0 0 0 7px #4a3222,inset 0 0 40px rgba(0,0,0,.35),0 8px 20px rgba(0,0,0,.3);color:#eceaf5}
.g-bigtwo .b2s{display:flex;flex-direction:column;align-items:center;gap:4px;padding:5px 4px;border-radius:12px;transition:background .2s}
.g-bigtwo .b2s.on{background:rgba(224,182,90,.15);box-shadow:0 0 0 1.5px rgba(224,182,90,.75)}
.g-bigtwo .b2s .lab{display:flex;align-items:center;gap:6px;font-size:13px}
.g-bigtwo .b2s.side{width:58px;flex:none}.g-bigtwo .b2s.side .lab{flex-direction:column;gap:3px}.g-bigtwo .b2s.side .nn{writing-mode:vertical-rl;max-height:5em;overflow:hidden}
.g-bigtwo .k{display:inline-grid;place-items:center;min-width:24px;height:22px;border-radius:6px;background:#f3ecdc;color:#2b2622;font:900 13px "Noto Serif TC";padding:0 4px}
.g-bigtwo .b2s.low .k{background:#e0b65a;animation:b2low 1s infinite}@keyframes b2low{50%{box-shadow:0 0 0 4px rgba(224,182,90,.35)}}
.g-bigtwo .bks{display:flex}.g-bigtwo .bks i{display:block;width:18px;height:26px;border-radius:3px;margin-left:-9px;background:repeating-linear-gradient(45deg,#7c3a31 0 3px,#6d322a 3px 6px);box-shadow:inset 0 0 0 1.5px #f3ecdc,0 1px 2px rgba(0,0,0,.4)}
.g-bigtwo .bks i:first-child{margin-left:0}
.g-bigtwo .b2s.side .bks{flex-direction:column}.g-bigtwo .b2s.side .bks i{width:26px;height:18px;margin-left:0;margin-top:-10px}.g-bigtwo .b2s.side .bks i:first-child{margin-top:0}
.g-bigtwo .b2s.on .bks i{animation:b2bob 1.4s ease-in-out infinite}.g-bigtwo .b2s.on .bks i:nth-child(2n){animation-delay:.3s}@keyframes b2bob{50%{transform:translateY(-2px)}}
.g-bigtwo .tg{min-height:22px;display:flex;justify-content:center}
.g-bigtwo .said{font-size:12px;border-radius:999px;padding:1px 8px;background:#f3ecdc;color:#2b2622;font-weight:700;white-space:nowrap}.g-bigtwo .said.ps{background:rgba(255,255,255,.14);color:#cdd0e6}
.g-bigtwo .b2s.side .thinking,.g-bigtwo .b2s.side .said{font-size:11px;padding:1px 5px}
.g-bigtwo .mid2{flex:1;display:flex;gap:6px;align-items:center;min-height:230px}
.g-bigtwo .core2{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;background:rgba(0,0,0,.12);border-radius:14px;padding:8px 4px}
.g-bigtwo .core2 .trick .who{margin-bottom:6px}.g-bigtwo .core2 .trick{margin:0;min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.g-bigtwo .core2 .trick .cs{--cw:min(11vw,48px)}
.g-bigtwo .lead{font:900 18px "Noto Serif TC",serif;color:#e0b65a;text-align:center}.g-bigtwo .lead small{font:400 12px "Noto Sans TC";color:#cdd0e6}
.g-bigtwo .core2 .ann{font-size:13px}.g-bigtwo .cnt{text-align:center;font-size:11px;color:#b9bcd6;margin-top:4px}
.g-bigtwo .mine2{margin-top:4px}
.g-bigtwo .me2{display:flex;align-items:center;gap:8px;font-size:14px;padding:0 4px}.g-bigtwo .me2 .yt{color:#e0b65a;font-weight:700}
.g-bigtwo .tbl2 .hand{padding-top:16px;margin-top:0}
.g-bigtwo .rack{height:9px;margin:2px;border-radius:4px;background:linear-gradient(180deg,#8a5f40,#5d3f2a);box-shadow:0 2px 3px rgba(0,0,0,.35)}
.g-bigtwo .b2wrap .msg{margin-top:6px}.g-bigtwo .b2wrap .acts{margin-top:6px}.g-bigtwo .b2wrap .row{padding-right:52px}
.g-bigtwo .felt{--f1:#3d3f5c;--f2:#282a40;padding:10px;min-height:260px}
.g-bigtwo .trick{text-align:center;margin:16px 0 8px;min-height:110px}
.g-bigtwo .trick .who{font-size:13px;color:#cdd0e6;margin-bottom:6px}
.g-bigtwo .trick .cs{display:flex;justify-content:center;gap:3px;--cw:min(13vw,54px)}
.g-bigtwo .hand{display:flex;justify-content:center;padding-top:16px;--cw:min(calc((100vw - 60px)/7.3),60px);margin-top:8px}
.g-bigtwo .hand .pc{margin-left:calc(var(--cw)*var(--ov,-.48));cursor:pointer;transition:transform .12s}
.g-bigtwo .hand .pc:first-child{margin-left:0}
.g-bigtwo .acts{display:grid;grid-template-columns:.8fr 1fr 1fr 1.5fr;gap:8px;margin-top:10px}
.g-bigtwo .core2 .trick .cs .pc{transform:rotate(var(--rt,0deg))}
.g-bigtwo .tbl2.boom{animation:b2boom .5s}@keyframes b2boom{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
.g-bigtwo .tbl2.boom .core2{box-shadow:0 0 0 2px #e0b65a,0 0 30px rgba(224,182,90,.55)}
.g-bigtwo .tdl{display:inline-block;font-size:11px;color:#cdd0e6;margin-top:3px}
.g-bigtwo .msg{min-height:22px;font-size:14px;color:var(--mut);margin-top:8px;text-align:center}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
let PN=['你','阿宏','小美','老李'];let lastTk='';const POS=['','下家','對家','上家'];let NET=null;
let root,st,alive=false,tok=0;
const never=()=>new Promise(()=>{});
function settings(){return H.store('bigtwo')||{unit:10,sortBy:'rank'}}
function counter(){const out=r=>4-st.played.filter(c=>c.r===r).length-st.hands[0].filter(c=>c.r===r).length;
  return `記牌：外面還有 2 ×${out(2)}、A ×${out(14)}、K ×${out(13)}`}
function render(){
  if(!alive)return;const s=st,me=s.hands[0];const sel=s.sel;
  const selC=me.filter((c,i)=>sel.has(i));const a=analyze(selC);
  const can=s.turn===0&&!s.over&&!s.spect&&(!NET||!NET.on||NET.myTurn());
  let msg=s.msg||'';if(can&&!selC.length&&!msg){const n=legal(me,s.table,s.first).length;msg=n?`輪到你，有 ${n} 種出法${s.table?'壓得過':''}`:'沒有牌壓得過，只能過'}
  if(can&&selC.length){if(!a)msg='這幾張不成牌型';else if(s.first&&!has(a.cs,C3))msg='第一手要包含梅花 3';else if(!beats(a,s.table))msg=s.table?`要壓過${s.table.n===5?s.table.name:TYPES[s.table.n]}`:'';else msg=`${a.name||TYPES[a.n]}，可以出`}
  const sorted=me.map((c,i)=>({c,i})).sort((x,y)=>st.sortBy==='suit'?(x.c.s-y.c.s||cv(x.c)-cv(y.c)):cv(x.c)-cv(y.c));
  const seat=j=>{const n=s.hands[j].length,th=s.think&&s.think.i===j,lp=s.last[j],side=j!==2;
    const backs=`<div class="bks">${Array.from({length:Math.min(n,8)},()=>'<i></i>').join('')}</div>`;
    const tag=th?`<span class="thinking">思考中 ${H.tsec(s.think.t0)} 秒</span>`:lp?`<span class="said ${lp==='過'?'ps':''}">${lp}</span>`:'';
    return `<div class="b2s ${side?'side':'tp'} ${s.turn===j&&!s.over?'on':''} ${n<=2&&!s.over?'low':''}"><div class="lab"><b class="nn">${H.esc(PN[j])}</b><span class="k">${n}</span></div>${backs}<div class="tg">${tag}</div></div>`};
  const tk=s.table?s.tableBy+':'+s.table.cs.map(c=>c.r+'.'+c.s).join(','):'';setTimeout(()=>{lastTk=tk},0);
  const showAnn=/過|領牌權|剩/.test(s.ann||'');
  const lead=!s.table&&!s.over?`<div class="lead">${s.turn===0&&!s.spect?'你拿到領牌權<br><small>出什麼都可以</small>':H.esc(PN[s.turn]||'')+' 領牌'}</div>`:'';
  root.innerHTML=`<div class="b2wrap"><div class="felt tbl2 ${s.boom&&Date.now()-s.boom<600?'boom':''}">${seat(2)}
    <div class="mid2">${seat(3)}<div class="core2">
      <div class="trick">${s.table?`<div class="who"><b>${s.tableBy===0&&!s.spect?'你':H.esc(PN[s.tableBy])}</b> 出 ${s.table.name||TYPES[s.table.n]}</div><div class="cs">${s.table.cs.map(c=>H.card(c,tk!==lastTk?'deal':'').replace('<span class="pc','<span style="--rt:'+(((c.r*7+c.s*13)%9)-4)+'deg" class="pc')).join('')}</div>`:lead}</div>
      <div class="ann">${showAnn?s.ann:''}</div><div class="cnt">${counter()}</div></div>${seat(1)}</div>
    <div class="mine2"><div class="me2 ${can?'on':''}"><b>你</b><span class="k">${me.length}</span>${can?'<span class="yt">輪到你</span>':''}</div>
      <div class="hand" style="--ov:${me.length<=6?-.12:me.length<=9?-.3:-.48}">${sorted.map(({c,i})=>H.card(c,sel.has(i)?'sel':'').replace('<span class="pc','<span data-i="'+i+'" class="pc')).join('')}</div><div class="rack"></div></div>
    <div class="bigban"></div></div>
    <div class="msg">${msg}${can&&NET&&NET.on?NET.countdown():''}</div>
    <div class="acts"><button class="btn b3" data-a="clr" ${sel.size?'':'disabled'}>清除</button><button class="btn b3" data-a="pass" ${can&&s.table?'':'disabled'}>過</button><button class="btn b3" data-a="hint" ${can?'':'disabled'}>提示</button><button class="btn b1" data-a="play" ${can&&a&&beats(a,s.table)&&(!s.first||has(a.cs,C3))?'':'disabled'}>出牌</button></div>
    <div class="row" style="margin-top:8px"><button class="b3" data-a="sort">排序：${st.sortBy==='suit'?'花色':'大小'}</button>${NET&&NET.on?`<span class="mut" style="align-self:center;font-size:14px">房號 <b>${H.esc(NET.code)}</b> · 每張 ${st.unit}${s.spect?' · 觀戰中':''}</span><button class="b3" data-a="nleave">離開房間</button>`:`<button class="b3" data-a="unit">每張 ${st.unit}</button>${s.over?'<button class="btn b2" data-a="new">再來一局</button>':''}<button class="btn b4" data-a="online">連線對戰</button>`}</div>
    </div><p class="mut" style="font-size:13px">本版規則：梅花 3 先出；可出單張、對子、五張牌型（順子＜同花＜葫蘆＜鐵支＜同花順），順子只算 3 到 A（不含 A2345、23456 這類帶 2 的順子），同花算一種牌型。鐵支、同花順可以壓單張和對子。有人出完牌就結束，其他人按剩牌付錢：1–7 張 ×1、8–12 張 ×2、13 張沒出 ×3。出過牌後中途離開，照你手上剩的牌算輸，單人、連線都一樣。</p>`;
}
function newRound(){
  const d=H.deck();const hands=[[],[],[],[]];for(let i=0;i<52;i++)hands[i%4].push(d[i]);
  const start=hands.findIndex(h=>has(h,C3));const cfg=settings();
  st={played:[],ann:`${start===0?'你':PN[start]}有梅花 3，先出`,think:null,hands,turn:start,table:null,tableBy:-1,passes:0,first:true,sel:new Set(),last:['','','',''],over:false,msg:'',unit:cfg.unit,sortBy:cfg.sortBy};
  run();
}
async function run(){
  const my=++tok;const live=()=>alive&&my===tok;
  render();
  while(live()&&!st.over){
    const i=st.turn;
    if(i===0){if(st.table&&!legal(st.hands[0],st.table,st.first).length){st.msg='沒有牌壓得過，自動過';render();await H.sleep(1200);if(!live())return;st.msg='';st.sel.clear();apply(0,null);continue}
      await new Promise(r=>st.wait=r);st.wait=null;if(!live())return}
    else{const minOpp=Math.min(...[0,1,2,3].filter(j=>j!==i).map(j=>st.hands[j].length));
      const p=aiPlay(st.hands[i],st.table,st.first,minOpp);
      let f=!st.table?1.2:p?1:0.7;if(p&&(isBomb(p)||p.cs.some(c=>c.r===2)))f*=1.4;if(minOpp<=2)f*=1.3;
      const fin=p&&p.cs.length===st.hands[i].length,forced=!p&&st.table&&!legal(st.hands[i],st.table,st.first).length;
      st.think={i,t0:Date.now()};render();await H.sleep(fin?1500+Math.random()*1500:forced?900+Math.random()*900:H.thinkMs([0,5000,6500,8500][i],f,3000,15000));if(!live())return;st.think=null;apply(i,p)}
  }
}
function apply(i,p){
  if(!p){st.last[i]='過';st.passes++;H.sfx('turn');st.ann=`<b>${i===0?'你':PN[i]}</b> 過`}
  else{st.hands[i]=st.hands[i].filter(c=>!has(p.cs,c));st.table=p;st.tableBy=i;st.passes=0;st.first=false;st.last[i]=p.name||TYPES[p.n];H.sfx('card');p.cs.forEach(c=>st.played.push(c));st.ann=`<b>${i===0?'你':PN[i]}</b> 出 ${p.name||TYPES[p.n]}${st.hands[i].length&&st.hands[i].length<=3?`，<span style="color:var(--hi)">剩 ${st.hands[i].length} 張！</span>`:''}`;
    if(isBomb(p)){st.boom=Date.now();H.banner(root,p.name+'！',(i===0?'你':PN[i])+' 炸下去',1300,true);H.sfx('big')}}
  if(st.hands[i].length===0){finish(i);return}
  st.turn=(i+1)%4;
  if(st.passes>=3){st.table=null;st.passes=0;st.last=['','','',''];st.ann+=`，${st.turn===0?'你':PN[st.turn]}拿到領牌權`}
  render();
}
function mult(n){return n>=13?3:n>=8?2:1}
// 單人打到一半離開：照你手上剩的牌算輸給先走的人，避免爛牌直接重開。自己一張都還沒出（手上 13 張）就不罰
function escapePenalty(){if(NET&&NET.on)return;if(!st||st.net||st.over||st.first)return;const n=st.hands[0].length;if(n>=13)return;const amt=n*mult(n)*st.unit;
  st.over=true;H.wallet.add(-amt,'bigtwo','中途離開');H.played&&H.played('bigtwo',-amt);H.toast(`中途離開，照剩 ${n} 張算輸 ${H.fmt(amt)}`)}
function finish(w){
  st.over=true;st.turn=-1;const pay=[0,0,0,0];
  for(let j=0;j<4;j++)if(j!==w){const n=st.hands[j].length,amt=n*mult(n)*st.unit;pay[j]-=amt;pay[w]+=amt}
  if(pay[0])H.wallet.add(pay[0],'bigtwo',w===0?'出完牌':`${PN[w]}先出完`);H.played&&H.played('bigtwo',pay[0]);
  render();H.banner(root,w===0?'你贏了':PN[w]+'出完',H.sgn(pay[0]),1500);H.result(pay[0],st.unit*8,{big:pay[0]>=st.unit*30});
  const myT=tok;setTimeout(()=>{if(!alive||myT!==tok||(NET&&NET.on))return;H.modal(`<h3>${w===0?'你先出完！':PN[w]+' 先出完'}</h3><table class="mj-rows">${[0,1,2,3].map(j=>`<tr><td>${j===0?'你':PN[j]}　<span class="mut">剩 ${st.hands[j].length} 張</span></td><td class="${pay[j]>0?'pos':pay[j]<0?'neg':''}">${H.sgn(pay[j])}</td></tr>`).join('')}</table>
    <div style="display:flex;flex-wrap:wrap;gap:2px;margin-top:10px;--cw:30px">${[1,2,3].map(j=>st.hands[j].map(c=>H.card(c)).join('')).join('<span style="width:10px"></span>')}</div>
    <div class="btnrow"><button class="btn b2 full" id="b2n">再來一局</button></div>`,b=>{if(b.id==='b2n'){H.closeModal();newRound()}})},1300);
}
// ---------- 連線 ----------
const encC=cs=>cs.map(c=>String.fromCharCode(65+(c.r-2)*4+c.s)).join('');
const decC=x=>[...(x||'')].map(ch=>{const v=ch.charCodeAt(0)-65;return{r:Math.floor(v/4)+2,s:v%4}});
function netTable(){return H.netTable({game:'bigtwo',title:'大老二',seats:4,seatLabels:['1','2','3','4'],botNames:['電腦阿宏','電腦小美','電腦老李','電腦阿珠'],
  defaultOpt:{unit:settings().unit},matchOpt:{unit:10},optMax:{unit:500},lim:o=>({lose:13*mult(13)*o.unit,win:39*mult(13)*o.unit}),
  quit:(g,N)=>{const n=(g.h[N.seat]||'').length;return g.over||!n||n>=13?0:n*mult(n)*N.agreed('unit')},quitWhy:'照你手上剩的牌算輸',root:()=>root,
  optsHTML:(o,host)=>host?`<p class="mut" style="margin:0 0 6px;font-size:14px">每張牌多少籌碼</p><div class="seg">${[10,50,100,500].map(u=>`<button data-u="${u}" class="${o.unit===u?'on':''}">${u}</button>`).join('')}</div>`:`<p class="mut" style="margin:0;font-size:14px">每張 ${o.unit}</p>`,
  optsBind:(el,N)=>{el.onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;N.opt.unit=+b.dataset.u;N.publish()}},
  start:hostRun,render:netRender,back:()=>{PN=['你','阿宏','小美','老李'];newRound()}})}
async function hostRun(N,t){
  const nm=i=>N.seats[i].nm;let thn=0;
  while(!N.dead(t)){
    const d=H.deck();const hands=[[],[],[],[]];for(let i=0;i<52;i++)hands[i%4].push(d[i]);
    const start=hands.findIndex(h=>has(h,C3));
    const A={hands,turn:start,table:null,by:-1,passes:0,first:true,last:['','','',''],played:[],ann:`${nm(start)} 有梅花 3，先出`,th:null,over:false,unit:N.opt.unit};
    const pub=()=>{N.gs={h:A.hands.map(encC),turn:A.turn,tb:A.table?encC(A.table.cs):null,by:A.by,ps:A.passes,first:A.first,last:A.last,pl:encC(A.played),ann:A.ann,th:A.th,over:A.over,unit:A.unit};N.publish()};
    pub();if(!await N.sleep(1200,t))return;
    while(!A.over){
      const i=A.turn,minOpp=Math.min(...[0,1,2,3].filter(j=>j!==i).map(j=>A.hands[j].length));let p;
      if(N.isBot(i)){p=aiPlay(A.hands[i],A.table,A.first,minOpp);let f=!A.table?1.2:p?1:0.7;if(p&&(isBomb(p)||p.cs.some(c=>c.r===2)))f*=1.4;
        const fin=p&&p.cs.length===A.hands[i].length;A.th={s:i,n:++thn};pub();if(!await N.sleep(fin?1500+Math.random()*1500:H.thinkMs(6000,f,3000,15000),t))return;A.th=null}
      else{const auto=()=>{const q=aiPlay(A.hands[i],A.table,A.first,minOpp);return q?encC(q.cs):null};
        const v=await N.ask(i,'play',{},40000,v=>{if(v==null)return !!A.table;const cs=decC(String(v));if(!cs.every(c=>has(A.hands[i],c))||new Set(String(v)).size!==cs.length)return false;
          const a=analyze(cs);return !!a&&beats(a,A.table)&&(!A.first||has(a.cs,C3))},auto);
        if(N.dead(t))return;p=v==null?null:analyze(decC(String(v)))}
      if(!p){A.last[i]='過';A.passes++;A.ann=`${nm(i)} 過`}
      else{A.hands[i]=A.hands[i].filter(c=>!has(p.cs,c));A.table=p;A.by=i;A.passes=0;A.first=false;A.last[i]=p.name||TYPES[p.n];p.cs.forEach(c=>A.played.push(c));
        A.ann=`${nm(i)} 出 ${p.name||TYPES[p.n]}${A.hands[i].length&&A.hands[i].length<=3?`，剩 ${A.hands[i].length} 張！`:''}`}
      if(A.hands[i].length===0){A.over=true;A.turn=-1;
        const pay=[0,0,0,0];for(let j=0;j<4;j++)if(j!==i){const n=A.hands[j].length,amt=n*mult(n)*A.unit;pay[j]-=amt;pay[i]+=amt}
        pub();N.res={id:++N.rid,w:i,pay,left:A.hands.map(encC)};N.st='end';N.publish();
        await N.waitAcks(N.rid,30000,t);if(N.dead(t))return;N.res=null;N.st='play';break}
      A.turn=(i+1)%4;if(A.passes>=3){A.table=null;A.passes=0;A.last=['','','',''];A.ann+=`，${nm(A.turn)}拿到領牌權`}
      pub();if(!await N.sleep(500,t))return;
    }
  }
}
function netRender(S,N){
  if(!alive)return;const g=S.gs;if(!g){root.innerHTML='<div class="panel">發牌中…</div>';return}
  const m=N.seat<0?0:N.seat,rot=j=>(m+j)%4,back=a=>a<0?a:(a-m+4)%4;
  PN=[0,1,2,3].map(j=>j===0&&N.seat>=0?'你':(S.seats[rot(j)].nm||'電腦'));
  const hands=[0,1,2,3].map(j=>decC(g.h[rot(j)]));
  if(N.seat<0)hands[0]=[];
  if(!st||!st.net||st.hands[0].length!==hands[0].length)st={net:true,sel:new Set(),sortBy:(st&&st.sortBy)||settings().sortBy};
  if(g.th&&N.thSeen!==g.th.n){N.thSeen=g.th.n;N.thT0=Date.now()}
  Object.assign(st,{hands,turn:back(g.turn),table:g.tb?analyze(decC(g.tb)):null,tableBy:back(g.by),passes:g.ps,first:g.first,last:[0,1,2,3].map(j=>g.last[rot(j)]),
    played:decC(g.pl),ann:H.esc(g.ann),think:g.th?{i:back(g.th.s),t0:N.thT0}:null,over:g.over,unit:g.unit,spect:N.seat<0,msg:''});
  if(N.myTurn()&&N.lastAsk!==S.pd.id){N.lastAsk=S.pd.id;H.sfx('turn');H.buzz(30)}
  if(g.ann!==N.lastAnn){N.lastAnn=g.ann;if(g.ann&&!/過/.test(g.ann))H.sfx('card')}
  render();
  const r=S.res;
  if(S.st==='end'&&r&&N.resSeen!==r.id){N.resSeen=r.id;const w=back(r.w),pay=[0,1,2,3].map(j=>r.pay[rot(j)]),left=[0,1,2,3].map(j=>decC(r.left[rot(j)]));
    N.paySeen(r.id,N.seat>=0?r.pay[N.seat]:0,w===0?'大老二連線 出完牌':'大老二連線');
    H.banner(root,w===0&&N.seat>=0?'你贏了':PN[w]+'出完',N.seat>=0?H.sgn(pay[0]):'',1500);H.result(N.seat>=0?pay[0]:0,(st.unit||10)*8,{big:pay[0]>=(st.unit||10)*30});
    setTimeout(()=>{if(!alive||!N.on)return;H.modal(`<h3>${w===0&&N.seat>=0?'你先出完！':H.esc(PN[w])+' 先出完'}</h3><table class="mj-rows">${[0,1,2,3].map(j=>`<tr><td>${H.esc(PN[j])}　<span class="mut">剩 ${left[j].length} 張</span></td><td class="${pay[j]>0?'pos':pay[j]<0?'neg':''}">${H.sgn(pay[j])}</td></tr>`).join('')}</table>
      <p class="mut" style="font-size:13px">輸贏已算進你自己的籌碼。等大家按好就發下一局。</p><div class="btnrow"><button class="btn b2 full" id="b2nx">準備下一局</button></div>`,b=>{if(b.id==='b2nx'){H.closeModal();N.ack(r.id)}}).dataset.lock=1},1100)}
  if(S.st!=='end'&&document.getElementById('b2nx'))H.closeModal();
}

H.register({id:'bigtwo',name:'大老二',sub:'梅花 3 先出，先出完的贏',felt:['#3d3f5c','#282a40'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;--cw:34px"><span style="display:flex">${[{r:2,s:3},{r:2,s:2},{r:2,s:1}].map((c,i)=>`<span style="margin-left:${i?-16:0}px">${H.card(c)}</span>`).join('')}</span></div>`,
  key(e){const k=e.key.toLowerCase(),c=s=>{const b=root.querySelector(s);if(b&&!b.disabled){b.click();return true}};
    if(k==='enter')return c('[data-a=play]');if(k==='escape')return c('[data-a=clr]');if(k==='p'||k===' ')return c('[data-a=pass]');if(k==='h')return c('[data-a=hint]')},
  mount(el){root=el;alive=true;PN=['你','阿宏','小美','老李'];NET=netTable();
    root.onclick=e=>{const pc=e.target.closest('.hand .pc');
      if(pc&&st.turn===0&&!st.over){const i=+pc.dataset.i;st.sel.has(i)?st.sel.delete(i):st.sel.add(i);st.msg='';render();return}
      const b=e.target.closest('button');if(!b){if(st.sel.size&&e.target.closest('.tbl2')){st.sel.clear();st.msg='';render()}return}const a=b.dataset.a;
      if(a==='clr'){st.sel.clear();st.msg='';render();return}
      if(a==='new'){newRound();return}
      if(a==='online'){escapePenalty();tok++;NET.open();return}
      if(a==='nleave'){NET.leave();return}
      if(a==='sort'){st.sortBy=st.sortBy==='suit'?'rank':'suit';H.store('bigtwo',{unit:st.unit,sortBy:st.sortBy});render();return}
      if(a==='unit'){if(!st.over&&!st.first){H.toast('這局打完才能改');return}const u=[10,50,100,500];st.unit=u[(u.indexOf(st.unit)+1)%u.length];H.store('bigtwo',{unit:st.unit,sortBy:st.sortBy});render();return}
      if(st.turn!==0||st.over||st.spect)return;
      const online=NET&&NET.on;if(online&&!NET.myTurn())return;
      if(a==='pass'){st.sel.clear();if(online){NET.act(null);render();return}apply(0,null);st.wait&&st.wait();return}
      if(a==='hint'){const minOpp=Math.min(st.hands[1].length,st.hands[2].length,st.hands[3].length);const p=aiPlay(st.hands[0],st.table,st.first,minOpp)||legal(st.hands[0],st.table,st.first)[0];
        st.sel=new Set();if(p)st.hands[0].forEach((c,i)=>{if(has(p.cs,c))st.sel.add(i)});st.msg=p?'':'沒有牌壓得過，只能過';render();return}
      if(a==='play'){const a2=analyze(st.hands[0].filter((c,i)=>st.sel.has(i)));st.sel=new Set();if(online){NET.act(encC(a2.cs));render();return}apply(0,a2);st.wait&&st.wait()}};
    newRound()},
  online(){tok++;NET.open()},
  unmount(){escapePenalty();alive=false;tok++;if(NET&&NET.on)NET.leave(true)}
});
if(typeof module!=='undefined')module.exports={analyze,beats,combos,legal,aiPlay,cv};
})();
