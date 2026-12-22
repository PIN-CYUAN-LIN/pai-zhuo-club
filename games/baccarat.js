// ===== 百家樂 =====
(()=>{
const H=Hub;
const css=`
.g-baccarat .felt{--f1:#5c3038;--f2:#3d1f25;padding:12px}
.g-baccarat .sides{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g-baccarat .side{text-align:center;border-radius:14px;padding:8px 4px 10px;background:rgba(0,0,0,.14)}
.g-baccarat .side h3{margin:0;font:900 18px "Noto Serif TC",serif;display:flex;justify-content:center;align-items:center;gap:8px}
.g-baccarat .side h3 .pt{display:inline-grid;place-items:center;min-width:34px;height:30px;border-radius:8px;background:#f3ecdc;color:#2b2622;font-size:19px;padding:0 6px}
.g-baccarat .side.p h3{color:#b9cde0}.g-baccarat .side.b h3{color:#efc2b6}
.g-baccarat .side.win{box-shadow:0 0 0 2px var(--hi),0 0 16px rgba(224,182,90,.35)}
.g-baccarat .cards{display:flex;justify-content:center;gap:4px;margin-top:8px;min-height:calc(var(--cw)*1.4);--cw:min(11vw,48px)}
.g-baccarat .cards .pc.third{transform:rotate(90deg);margin:0 calc(var(--cw)*.2)}
.g-baccarat .spot{box-shadow:inset 0 0 0 1.5px rgba(224,182,90,.45)!important}.g-baccarat .spot.hit{box-shadow:inset 0 0 0 2.5px var(--hi),0 0 14px rgba(224,182,90,.5)!important}
.g-baccarat .stk{display:flex;flex-direction:column-reverse;align-items:center;margin-top:3px}.g-baccarat .stk i{display:block;width:26px;height:8px;border-radius:50%;margin-top:-5px;background:var(--c);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75),0 1px 1px rgba(0,0,0,.4)}
.g-baccarat .stk span{font-size:11px;font-weight:700;color:#f6eedf;margin-top:2px}
.g-baccarat .roads{background:transparent;border:1px solid var(--line);border-radius:12px;margin-top:10px;padding:6px}
.g-baccarat .bigrd{display:grid;grid-auto-flow:column;grid-template-rows:repeat(6,16px);grid-auto-columns:16px;overflow-x:auto;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:16px 16px;border:1px solid var(--line)}
.g-baccarat .bigrd i{width:16px;height:16px;display:grid;place-items:center;position:relative;font-style:normal}.g-baccarat .bigrd i::before{content:'';width:11px;height:11px;border-radius:50%;border:2.5px solid currentColor;box-sizing:border-box}
.g-baccarat .bigrd i.B{color:#b4473a}.g-baccarat .bigrd i.P{color:#3f6b8f}.g-baccarat .bigrd i.t::after{content:'';position:absolute;width:14px;height:2px;background:#3d8a4a;transform:rotate(-45deg)}
.g-baccarat .bigrd i.e::before{display:none}.g-baccarat .rlab{font-size:11px;color:var(--mut);margin:4px 2px 2px}
.g-baccarat .spots{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:12px}
.g-baccarat .spot{grid-column:span 2}.g-baccarat .spot.big{grid-column:span 3}
.g-baccarat .spot{position:relative;border-radius:14px;min-height:64px;padding:6px 4px;text-align:center;color:#f3ead8;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1.5px rgba(243,234,216,.3);display:flex;flex-direction:column;align-items:center;justify-content:center}
.g-baccarat .spot b{font:900 18px "Noto Serif TC",serif}.g-baccarat .spot small{font-size:12px;opacity:.75}
.g-baccarat .spot.big{min-height:86px}.g-baccarat .spot.big b{font-size:26px}
.g-baccarat .spot.P{background:rgba(70,110,150,.35)}.g-baccarat .spot.B{background:rgba(160,60,50,.4)}.g-baccarat .spot.T{background:rgba(70,120,80,.35)}
.g-baccarat .spot .amt{position:absolute;right:6px;top:5px;background:var(--gold);color:#2b2216;border-radius:999px;font-size:12px;font-weight:700;padding:1px 7px}
.g-baccarat .pc.sqz{cursor:pointer;animation:sqz 1.2s infinite}@keyframes sqz{50%{box-shadow:inset 0 0 0 3px var(--card),inset 0 0 0 4px var(--gold),0 0 12px rgba(224,182,90,.9)}}
.g-baccarat .spot.hit{box-shadow:inset 0 0 0 2px var(--hi)}
.g-baccarat .chips{display:flex;gap:8px;justify-content:space-between;margin-top:10px;flex-wrap:wrap}
.g-baccarat .chipbtn.on{outline:3px solid var(--hi);outline-offset:2px}
.g-baccarat .road{margin-top:4px;min-height:0!important;height:auto!important;border:0!important;padding:4px!important;display:grid;grid-auto-flow:column;grid-template-rows:repeat(6,18px);grid-auto-columns:18px;gap:3px;overflow-x:auto;padding:8px;background:transparent;border:1px solid var(--line);border-radius:12px;margin-top:10px}
.g-baccarat .road i{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font:700 10px "Noto Sans TC";color:#fff;font-style:normal}
.g-baccarat .road .B{background:#a3473b}.g-baccarat .road .P{background:#3f6b8f}.g-baccarat .road .T{background:#4d7a4f}
.g-baccarat .stat{display:flex;gap:12px;font-size:13px;color:var(--mut);margin-top:6px;flex-wrap:wrap}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
let root,st,busy=false,alive=false;
const SP=[['PP','閒對','11 賠 1'],['T','和','8 賠 1'],['BP','莊對','11 賠 1'],['P','閒','1 賠 1'],['B','莊','1 賠 0.95']];
const pv=c=>c.r>=10&&c.r<=13?0:c.r===14?1:c.r;
const tot=h=>h.reduce((a,c)=>a+pv(c),0)%10;
function fresh(){return{shoe:H.deck(8),bets:{},last:{},chip:100,road:[],p:[],b:[],res:null}}
function save(){H.store('baccarat',{...st,p:[],b:[],res:null})}
function draw(){if(st.shoe.length<14){st.shoe=H.deck(8);H.toast('換新牌靴')}return st.shoe.pop()}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const pts=h=>!h.length?'–':h.some(c=>c._h)?'?':tot(h);
function cardH(side,c,i){const cls=(i===2?'third ':'')+(c._n?'deal':'');
  if(c._h)return H.card(null,cls+' sqz').replace('<span class="pc',`<span data-flip="${side}${i}" class="pc`);return H.card(c,cls)}
const CH=[[5000,'#3b3b3b'],[1000,'#8a6a2e'],[500,'#5d4a7a'],[100,'#2f4c45'],[50,'#9a3a2d'],[10,'#6b7d8a']];
function stack(v){const out=[];let x=v;for(const [d,c] of CH){while(x>=d&&out.length<5){out.push(c);x-=d}}return `<div class="stk">${out.map(c=>`<i style="--c:${c}"></i>`).join('')}<span>${H.fmt(v)}</span></div>`}
function bigRoad(){const cols=[];for(const r of st.road){if(r==='T'){const c=cols[cols.length-1];if(c)c.items[c.items.length-1].t++;continue}
  const c=cols[cols.length-1];if(c&&c.w===r&&c.items.length<6)c.items.push({t:0});else cols.push({w:r,items:[{t:0}]})}
  return cols.slice(-40).map(c=>Array.from({length:6},(_,i)=>{const it=c.items[i];return it?`<i class="${c.w}${it.t?' t':''}"></i>`:'<i class="e"></i>'}).join('')).join('')}
function render(){setTimeout(()=>{if(alive)scrollRoads()},0);
  const r=st.res,bt=st.bets;
  const cnts={B:0,P:0,T:0};st.road.forEach(x=>cnts[x]++);
  const sc3=window.Hub3D&&Hub3D.get('baccarat',{felt:'#5c3038',w:7.2,d:4.6,label:'閒 PLAYER　·　莊 BANKER　·　和 8 賠 1',onPick:id=>{if(flipWait&&id[0]===st.mine)reveal(id[0],+id.slice(1))}},()=>{if(alive&&ready2())render()});
  root.innerHTML=`<div class="felt${sc3?' t3':''}">${sc3?`<div class="sides3"><span class="${r&&r.w==='P'?'win':''}">閒 <b>${pts(st.p)}</b></span><span class="${r&&r.w==='B'?'win':''}">莊 <b>${pts(st.b)}</b></span></div><div class="d3" id="d3"></div>`:`<div class="sides">
    <div class="side p ${r&&r.w==='P'?'win':''}"><h3>閒 <span class="pt">${pts(st.p)}</span></h3><div class="cards">${st.p.map((c,i)=>cardH('p',c,i)).join('')}</div></div>
    <div class="side b ${r&&r.w==='B'?'win':''}"><h3>莊 <span class="pt">${pts(st.b)}</span></h3><div class="cards">${st.b.map((c,i)=>cardH('b',c,i)).join('')}</div></div></div>`}
    <div class="ann">${st.ann||''}</div>
    <div class="spots">${SP.map(([k,n,o],i)=>`<button class="spot ${k[0]==='P'&&k.length===1?'P':''}${k==='B'?'B':''}${k==='T'?'T':''} ${i>=3?'big':''} ${r&&r.hits.includes(k)?'hit':''}" data-spot="${k}">${bt[k]?`<span class="amt" style="display:none">${H.fmt(bt[k])}</span>`:''}<b>${n}</b><small>${o}</small>${bt[k]?stack(bt[k]):''}</button>`).join('')}</div>
    <div class="bigban"></div></div>
    <div class="chips">${[[10,'#6b7d8a'],[50,'#9a3a2d'],[100,'#2f4c45'],[500,'#5d4a7a'],[1000,'#8a6a2e'],[5000,'#3b3b3b']].map(([v,c])=>`<button class="chipbtn ${st.chip===v?'on':''}" style="--c:${c}" data-c="${v}">${v>=1000?v/1000+'K':v}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr 1fr 1.4fr;gap:8px">
      <button class="btn b3" id="clr" ${busy?'disabled':''}>清除</button><button class="btn b3" id="undo" ${busy||!(st.hist&&st.hist.length)?'disabled':''}>撤銷</button><button class="btn b3" id="re" ${busy||!sum(st.last)?'disabled':''}>重下 ${sum(st.last)?H.fmt(sum(st.last)):''}</button>
      <button class="btn b1" id="go" ${busy||!sum(bt)?'disabled':''}>發牌${sum(bt)?' · '+H.fmt(sum(bt)):''}</button></div>
    <button class="b3" id="online" style="width:100%;margin-top:8px" ${busy?'disabled':''}>連線對戰（配對或開房）</button>
    <div class="roads"><div class="rlab">大路</div><div class="bigrd" id="bigR">${bigRoad()}</div><div class="rlab">珠盤路</div><div class="road" id="beadR">${st.road.slice(-72).map(x=>`<i class="${x}">${{B:'莊',P:'閒',T:'和'}[x]}</i>`).join('')}</div></div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px;color:var(--mut)"><input type="checkbox" id="sqT" ${st.sq!==false?'checked':''} style="width:20px;height:20px"> 自己咪牌（押哪邊就由你翻哪邊的牌）</label>
    ${window.Hub3D?`<div class="row" style="margin-top:8px">${Hub3D.toggleHTML()}</div>`:''}<div class="stat"><span>莊 ${cnts.B}</span><span>閒 ${cnts.P}</span><span>和 ${cnts.T}</span>${srv()?(shoeN==null?'':`<span>牌靴剩 ${shoeN} 張</span>`):`<span>牌靴剩 ${st.shoe.length} 張</span>`}</div>
    <p class="mut" style="font-size:13px">點下方籌碼選面額，再點桌上的位置下注。押莊贏抽 5% 佣金，只抽整數（押 10 不抽、押 50 抽 2）。開和時押莊、閒的錢退回。補牌照標準百家樂規則自動進行。</p>`;
  if(sc3){sc3.attach(root.querySelector('#d3'));
    // 閒在左、莊在右；第三張補牌橫放；蓋著的牌等你點開
    const L=[];st.p.forEach((c,i)=>L.push({id:'p'+i,card:c._h?null:c,up:!c._h,x:i===2?-1.92:-2.55+i*1.25,z:i===2?1.05:-.35,ry:i===2?Math.PI/2:0,order:i*2}));
    st.b.forEach((c,i)=>L.push({id:'b'+i,card:c._h?null:c,up:!c._h,x:i===2?1.92:1.3+i*1.25,z:i===2?1.05:-.35,ry:i===2?Math.PI/2:0,order:i*2+1}));
    sc3.syncCards(L);sc3.band(!!(r&&r.w!=='T'),r&&r.w==='P'?-1.92:1.92,2.8,.2,3.4)}
}
let pend=null,flipWait=null;
// ---- 伺服器發牌（Gem.on）：整局結果由伺服器給，這裡只負責翻牌 ----
const srv=()=>window.Gem&&Gem.on,most=()=>srv()&&Gem.me?Math.min(Gem.me.tables.baccarat.max,H.wallet.get()):Math.max(0,H.wallet.get());let shoeN=null;
async function boot(){const my=st;Gem.gate(root,'',boot);const err=await Gem.ready();if(!alive||st!==my||(NET&&NET.on))return;err?Gem.gate(root,err,boot):render()}
const ready2=()=>!(NET&&NET.on)&&!root.querySelector('.gemw');
// 押不下去時：是籌碼不夠還是超過這桌上限
const over=n=>{if(n>H.wallet.get())H.needChips(n);else H.toast(`這桌一局最多下 ${H.fmt(most())}`)};
function settle(){if(!pend)return;const p=pend;pend=null;
  if(p.back)H.wallet.add(p.back,'baccarat',{P:'閒贏',B:'莊贏',T:'和局'}[p.w],srv()?Gem.opt():null);if(srv())Gem.release();H.played&&H.played('baccarat',p.net);
  st.road.push(p.w);st.road=st.road.slice(-120);st.bets={};busy=false;save();return p}
function reveal(side,i){if(i==null)st[side].forEach(c=>c._h=false);else if(st[side][i])st[side][i]._h=false;
  H.sfx('card');H.buzz(15);render();if(!st[side].some(c=>c._h)&&flipWait)flipWait()}
async function scrollRoads(){for(const id of['bigR','beadR']){const e=root.querySelector('#'+id);if(e)e.scrollLeft=e.scrollWidth}}
async function deal(){
  const total=sum(st.bets);if(!total||busy)return;if(!H.needChips(total))return;
  let got=null;const my=st;
  if(srv()){if(total>most()){over(total);return}busy=true;st.p=[];st.b=[];st.res=null;st.ann='';render();
    try{got=await Gem.table('deal',{game:'baccarat',bets:{...st.bets},rec:0})}catch(e){if(alive&&st===my){busy=false;H.toast(e.message);['net','server'].includes(e.code)?boot():render()}return}
    shoeN=got.round.n;if(!alive||st!==my){H.wallet.add(got.net,'baccarat','離開後結算',{done:1});H.played('baccarat',got.net);Gem.release();return}}
  busy=true;st.hist=[];H.wallet.add(-total,'baccarat','下注',got?Gem.opt(true):{open:true});st.last={...st.bets};
  // 先把整局算完，再慢慢翻牌；中途離開也會照結果結算
  const G=got&&got.round,P=G?[G.p[0],null,G.p[1]]:[draw(),null,draw()],B=G?[G.b[0],null,G.b[1]]:[draw(),null,draw()];const ph=[P[0],P[2]],bh=[B[0],B[2]];
  const third=side=>G?G[side][2]:draw();
  const seq=[['p',P[0]],['b',B[0]],['p',P[2]],['b',B[2]]];
  let pt=tot(ph),bt=tot(bh),p3=null;
  if(pt<8&&bt<8){
    if(pt<=5){const c=third('p');ph.push(c);seq.push(['p',c]);p3=pv(c)}
    bt=tot(bh);let bd;if(p3===null)bd=bt<=5;else bd=bt<=2||(bt===3&&p3!==8)||(bt===4&&p3>=2&&p3<=7)||(bt===5&&p3>=4&&p3<=7)||(bt===6&&(p3===6||p3===7));
    if(bd){const c=third('b');bh.push(c);seq.push(['b',c])}
  }
  const Pt=tot(ph),Bt=tot(bh),w=Pt>Bt?'P':Bt>Pt?'B':'T';
  const hits=[w];if(ph[0].r===ph[1].r)hits.push('PP');if(bh[0].r===bh[1].r)hits.push('BP');
  let back=0;const b=st.bets;
  if(w==='P')back+=(b.P||0)*2;if(w==='B')back+=(b.B||0)*2-Math.floor((b.B||0)*0.05);if(w==='T')back+=(b.T||0)*9+(b.P||0)+(b.B||0);
  if(hits.includes('PP'))back+=(b.PP||0)*12;if(hits.includes('BP'))back+=(b.BP||0)*12;
  back=G?got.net+total:Math.floor(back);pend={w,back,net:back-total,hits,Pt,Bt};
  const sq=st.sq!==false&&!!(b.P||b.B),mine=st.mine=(b.B||0)>(b.P||0)?'b':'p',other=mine==='p'?'b':'p',NM={p:'閒',b:'莊'};
  st.p=[];st.b=[];st.res=null;st.ann='發牌';render();
  const put=async(side,c)=>{c._n=1;c._h=true;st[side].push(c);H.sfx('card');render();delete c._n;await H.sleep(380)};
  const show=async(side)=>{for(const c of st[side])if(c._h){c._h=false;H.sfx('card');render();await H.sleep(700);if(!alive)return}};
  const mineOpen=async()=>{if(sq){st.ann=`輪到你咪牌：點<b>${NM[mine]}</b>的牌翻開 <button class="b3" id="openAll" style="min-height:32px;margin-left:6px">全開</button>`;render();await new Promise(r=>flipWait=r);flipWait=null}else await show(mine)};
  for(const [side,c] of seq.slice(0,4)){await put(side,c);if(!alive||!pend)return}
  st.ann=`${NM[other]}家先開`;render();await H.sleep(500);await show(other);if(!alive||!pend)return;
  await mineOpen();if(!alive||!pend)return;
  for(const [side,c] of seq.slice(4)){
    st.ann=`${NM[side]} ${tot(st[side])} 點，<b>補第三張</b>`;render();await H.sleep(1100);if(!alive||!pend)return;
    await put(side,c);if(side===mine)await mineOpen();else{await H.sleep(500);await show(side)}if(!alive||!pend)return}
  st.ann='';
  const r=settle();st.res={w:r.w,hits:r.hits};render();
  const big=r.net>0&&(r.w==='T'&&b.T||r.hits.some(x=>(x==='PP'||x==='BP')&&b[x]));
  H.banner(root,{P:'閒贏',B:'莊贏',T:'和局'}[r.w],`${r.Pt} 對 ${r.Bt}　你 ${H.sgn(r.net)}`,1600,big);H.result(r.net,total,{big});
}
// ===== 連線版：最多 6 人同桌，大家同時下注、看同一局牌，各自跟莊家結算 =====
let NET=null;
const enc=c=>({r:c.r,s:c.s});
const KEYS=['P','B','T','PP','BP'];
function netTable(){return H.netTable({game:'baccarat',title:'百家樂',seats:6,seatLabels:['1','2','3','4','5','6'],noBots:true,botNames:[],
  defaultOpt:{max:5000},stake:v=>v&&sum(v),lim:(o,bet)=>({lose:bet,win:12*bet}),quit:(g,N)=>g.ph==='bet'?(N.betting()?N.bet:0):sum(g.bets[N.seat]||{}),quitWhy:'這局的下注算輸',root:()=>root,
  optsHTML:(o,host)=>host?`<p class="mut" style="margin:0 0 6px;font-size:14px">每局下注上限</p><div class="seg">${[1000,5000,20000,100000].map(u=>`<button data-u="${u}" class="${o.max===u?'on':''}">${H.fmt(u)}</button>`).join('')}</div><p class="mut" style="font-size:13px;margin:8px 0 0">空位不補電腦，朋友中途進來，下一局就能下注。</p>`:`<p class="mut" style="margin:0;font-size:14px">每局下注上限 ${H.fmt(o.max)}</p>`,
  optsBind:(el,N)=>{el.onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;N.opt.max=+b.dataset.u;N.publish()}},
  start:netHost,render:netRender,back:()=>{st.p=[];st.b=[];st.res=null;srv()?boot():render()}})}
async function netHost(N,t){
  let shoe=H.deck(8);const dr=()=>{if(shoe.length<14)shoe=H.deck(8);return shoe.pop()};let road=[];
  while(!N.dead(t)){
    N.free();const max=N.opt.max,A={ph:'bet',p:[],b:[],res:null,bets:{},ann:'下注中，大家一起下'};
    const pub=()=>{N.gs={ph:A.ph,max,ann:A.ann,p:A.p.map(enc),b:A.b.map(enc),res:A.res,bets:A.bets,road:road.slice(-72)};N.publish()};
    pub();
    const ok=o=>{if(!o||typeof o!=='object')return false;let tt=0;for(const [k,x] of Object.entries(o)){if(!KEYS.includes(k)||!Number.isInteger(x)||x<10)return false;tt+=x}return tt<=max};
    const got=await N.askMany(N.humans(),'bet',{max},25000,ok,()=>({}));if(N.dead(t))return;
    for(const [k,o] of Object.entries(got))if(sum(o)>0)A.bets[k]=o;
    if(!Object.keys(A.bets).length){A.ann='這局沒人下注，等一下重新開始下注';pub();if(!await N.sleep(2500,t))return;continue}
    A.ph='deal';A.ann='發牌';
    const ph=[dr(),dr()],bh=[dr(),dr()];const seq=[['p',ph[0]],['b',bh[0]],['p',ph[1]],['b',bh[1]]];
    let p3=null;if(tot(ph)<8&&tot(bh)<8){if(tot(ph)<=5){const c=dr();ph.push(c);p3=pv(c)}
      const bt=tot(bh);const bd=p3===null?bt<=5:bt<=2||(bt===3&&p3!==8)||(bt===4&&p3>=2&&p3<=7)||(bt===5&&p3>=4&&p3<=7)||(bt===6&&(p3===6||p3===7));if(bd)bh.push(dr())}
    for(const [side,c] of seq){A[side].push(c);pub();if(!await N.sleep(450,t))return}
    for(const side of ['p','b'])if((side==='p'?ph:bh).length>2){A.ann=`${side==='p'?'閒':'莊'} ${tot(A[side])} 點，<b>補第三張</b>`;pub();if(!await N.sleep(1100,t))return;A[side].push((side==='p'?ph:bh)[2]);pub();if(!await N.sleep(600,t))return}
    const Pt=tot(ph),Bt=tot(bh),w=Pt>Bt?'P':Bt>Pt?'B':'T',hits=[w];if(ph[0].r===ph[1].r)hits.push('PP');if(bh[0].r===bh[1].r)hits.push('BP');
    const pay=N.seats.map(()=>0);
    for(const [k,b] of Object.entries(A.bets)){let back=0;
      if(w==='P')back+=(b.P||0)*2;if(w==='B')back+=(b.B||0)*2-Math.floor((b.B||0)*0.05);if(w==='T')back+=(b.T||0)*9+(b.P||0)+(b.B||0);
      if(hits.includes('PP'))back+=(b.PP||0)*12;if(hits.includes('BP'))back+=(b.BP||0)*12;pay[k]=Math.floor(back)-sum(b)}
    road.push(w);road=road.slice(-120);A.ph='done';A.res={w,hits,Pt,Bt};A.ann=`${{P:'閒贏',B:'莊贏',T:'和局'}[w]}　${Pt} 對 ${Bt}`;pub();
    N.res={id:++N.rid,pay};N.st='end';N.publish();
    await N.waitAcks(N.rid,15000,t);if(N.dead(t))return;N.res=null;N.st='play'}
}
function netRender(S,N){
  if(!alive)return;const g=S.gs;if(!g){root.innerHTML='<div class="panel">準備中…</div>';return}
  const me=N.seat,pd=S.pd,mine=N.myTurn()&&pd.k==='bet'?pd:null,r=g.res;
  if(mine&&N.lastAsk!==pd.id){N.lastAsk=pd.id;st.nb={};H.sfx('turn');H.buzz(30)}
  const my=mine?(st.nb||{}):(g.bets[me]||{});
  const others=Object.entries(g.bets).filter(([k])=>+k!==me).map(([k,b])=>`<span>${H.esc((S.seats[k]||{}).nm||'')}：${Object.entries(b).map(([x,v])=>`${{P:'閒',B:'莊',T:'和',PP:'閒對',BP:'莊對'}[x]} ${H.fmt(v)}`).join('、')}${r&&S.res?`　<b class="${S.res.pay[k]>0?'pos':S.res.pay[k]<0?'neg':''}">${H.sgn(S.res.pay[k]||0)}</b>`:''}</span>`).join('');
  const waitTxt=pd&&!mine?(pd.ss?`等其他人下注（${pd.done.length}/${pd.ss.length}）`:''):'';
  const sideH=(k,cs)=>cs.map((c,i)=>H.card(c,i===2?'third':'')).join('');
  root.innerHTML=`<div class="felt"><div class="sides">
    <div class="side p ${r&&r.w==='P'?'win':''}"><h3>閒 <span class="pt">${g.p.length?tot(g.p):'–'}</span></h3><div class="cards">${sideH('p',g.p)}</div></div>
    <div class="side b ${r&&r.w==='B'?'win':''}"><h3>莊 <span class="pt">${g.b.length?tot(g.b):'–'}</span></h3><div class="cards">${sideH('b',g.b)}</div></div></div>
    <div class="ann">${g.ann||''}</div>
    <div class="spots">${SP.map(([k,n,o],i)=>`<button class="spot ${k==='P'?'P':''}${k==='B'?'B':''}${k==='T'?'T':''} ${i>=3?'big':''} ${r&&r.hits.includes(k)?'hit':''}" data-ns="${k}" ${mine?'':'disabled'}><b>${n}</b><small>${o}</small>${my[k]?stack(my[k]):''}</button>`).join('')}</div>
    <div class="bigban"></div></div>
    ${mine?`<div class="chips">${[[10,'#6b7d8a'],[50,'#9a3a2d'],[100,'#2f4c45'],[500,'#5d4a7a'],[1000,'#8a6a2e'],[5000,'#3b3b3b']].map(([v,c])=>`<button class="chipbtn ${st.chip===v?'on':''}" style="--c:${c}" data-c="${v}">${v>=1000?v/1000+'K':v}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:8px"><button class="btn b3" data-n="clr">清除</button><button class="btn b3" data-n="skip">這局不下</button><button class="btn b1" data-n="bet" ${sum(my)?'':'disabled'}>下注 ${sum(my)?H.fmt(sum(my)):''}</button></div>
      <p class="mut" style="font-size:14px;margin:8px 0 0">輪到你下注${N.countdown()}　上限 ${H.fmt(g.max)}</p>`
    :S.st==='end'&&S.res&&me>=0?`<button class="btn b1" data-n="next" style="width:100%;margin-top:10px" ${N.acked===S.res.id?'disabled':''}>${N.acked===S.res.id?'等其他人…':'準備下一局'}</button>`
    :`<p class="mut" style="font-size:14px;margin:10px 0 0">${me<0?'座位滿了，你在觀戰':waitTxt}</p>`}
    ${others?`<div class="stat" style="flex-direction:column;gap:4px">${others}</div>`:''}
    <div class="roads"><div class="rlab">珠盤路</div><div class="road" id="beadR">${(g.road||[]).map(x=>`<i class="${x}">${{B:'莊',P:'閒',T:'和'}[x]}</i>`).join('')}</div></div>
    <div class="row" style="margin-top:10px"><span class="mut" style="align-self:center;font-size:14px">房號 <b>${H.esc(N.code)}</b></span><button class="b3" data-n="leave" style="margin-left:auto">離開房間</button></div>`;
  setTimeout(()=>{const e=root.querySelector('#beadR');if(e)e.scrollLeft=e.scrollWidth},0);
  const R=S.res;
  if(S.st==='end'&&R&&r&&N.resSeen!==R.id&&me>=0&&g.bets[me]){N.resSeen=R.id;const net=R.pay[me]||0;
    N.paySeen(R.id,net,'百家樂連線');H.banner(root,{P:'閒贏',B:'莊贏',T:'和局'}[r.w],`${r.Pt} 對 ${r.Bt}　你 ${H.sgn(net)}`,1600);H.result(net,sum(g.bets[me]))}
}
function netClick(b){const N=NET,a=b.dataset.n;
  if(a==='leave'){N.leave();return}
  if(a==='next'){if(N.S&&N.S.res){N.acked=N.S.res.id;N.ack(N.S.res.id);netRender(N.S,N)}return}
  if(!N.myTurn())return;const nb=st.nb||(st.nb={});
  if(a==='clr'){st.nb={};netRender(N.S,N);return}
  if(a==='skip'){st.nb={};N.act({});netRender(N.S,N);return}
  if(a==='bet'){if(!H.needChips(sum(nb)))return;N.act({...nb});H.sfx('chip');netRender(N.S,N)}}
H.register({id:'baccarat',name:'百家樂',sub:'押莊押閒，看路下注',felt:['#5c3038','#3d1f25'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:14px;--cw:32px"><span style="display:flex;gap:3px">${H.card({r:9,s:2})}${H.card({r:13,s:3})}</span><span style="display:flex;gap:3px">${H.card({r:4,s:0})}${H.card({r:3,s:1})}</span></div>`,
  mount(el){root=el;alive=true;busy=false;NET=netTable();const s=H.store('baccarat');st=s&&s.shoe?{...fresh(),...s}:fresh();
    root.onchange=e=>{if(e.target.id==='sqT'){st.sq=e.target.checked;save()}};
    root.onclick=e=>{const fc=e.target.closest('[data-flip]');if(fc&&flipWait){const side=fc.dataset.flip[0],i=+fc.dataset.flip[1];if(side===st.mine)reveal(side,i);return}
      const b=e.target.closest('button');if(!b)return;
      if(NET&&NET.on){const N=NET;if(b.dataset.n)netClick(b);else if(b.dataset.c){st.chip=+b.dataset.c;netRender(N.S,N)}
        else if(b.dataset.ns&&N.myTurn()){const nb=st.nb||(st.nb={}),k=b.dataset.ns;if(sum(nb)+st.chip>N.S.gs.max){H.toast('超過這桌的下注上限');return}
          if(sum(nb)+st.chip>Math.max(0,H.wallet.get())){H.needChips(sum(nb)+st.chip);return}nb[k]=(nb[k]||0)+st.chip;H.sfx('chip');netRender(N.S,N)}return}
      if(b.id==='online'){if(!busy)NET.open();return}
      if(b.dataset.c){st.chip=+b.dataset.c;render()}
      else if(b.id==='openAll'){if(flipWait)reveal(st.mine)}
      else if(b.dataset.spot&&!busy){if(st.res){st.res=null;st.p=[];st.b=[]}const k=b.dataset.spot;st.bets[k]=(st.bets[k]||0)+st.chip;(st.hist=st.hist||[]).push([k,st.chip]);
        if(sum(st.bets)>most()){st.hist.pop();st.bets[k]-=st.chip;if(!st.bets[k])delete st.bets[k];over(sum(st.bets)+st.chip);return}H.sfx('chip');render()}
      else if(b.id==='clr'){st.bets={};st.hist=[];render()}
      else if(b.id==='undo'){const x=(st.hist||[]).pop();if(x){st.bets[x[0]]-=x[1];if(st.bets[x[0]]<=0)delete st.bets[x[0]]}render()}
      else if(b.id==='re'){if(sum(st.last)>most()){over(sum(st.last));return}st.bets={...st.last};st.hist=Object.entries(st.last).map(([k,v])=>[k,v]);render()}
      else if(b.id==='go')deal()};
    srv()?boot():render()},
  online(){NET.open()},
  unmount(){alive=false;if(NET&&NET.on)NET.leave(true);settle();st.p=[];st.b=[];st.res=null;busy=false;save()}
});
})();
