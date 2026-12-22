// ===== 射龍門 =====
(()=>{
const H=Hub;let ANTE=10;
const css=`
.g-dragon .felt{--f1:#6e2a23;--f2:#4f1d19;padding:16px 12px}
.g-dragon .row3{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:center;justify-items:center;gap:6px;margin-top:10px;--cw:min(24vw,96px)}
.g-dragon .mid{--cw:min(26vw,104px)}
.g-dragon .slot{width:var(--cw);height:calc(var(--cw)*1.4);border-radius:10px;box-shadow:inset 0 0 0 2px rgba(201,164,92,.45)}
.g-dragon .gate{text-align:center;font-size:14px;color:#e6cfa3;margin-top:12px;min-height:22px}
.g-dragon .gate b{font:900 19px "Noto Serif TC";color:#f6eedf}
.g-dragon .odds{display:flex;justify-content:center;gap:14px;font-size:13px;color:#e6cfa3;margin-top:4px;flex-wrap:wrap;min-height:20px}
.g-dragon .odds b{color:#f6eedf;font-variant-numeric:tabular-nums}
.g-dragon .dk{position:absolute;right:14px;top:10px;font-size:12px;color:#e6cfa3}
.g-dragon .acts{display:grid;grid-template-columns:1fr 1.6fr;gap:8px;margin-top:12px}
.g-dragon .acts.p3{grid-template-columns:1fr 1fr 1fr}
.g-dragon .log li{display:flex;justify-content:space-between;padding:7px 2px;border-bottom:1px solid var(--line);font-size:14px}
.g-dragon .log ul{list-style:none;padding:0;margin:6px 0 0}
.g-dragon .pulse{animation:dgp 1.1s infinite;border-radius:10px}@keyframes dgp{50%{box-shadow:0 0 18px rgba(224,182,90,.9)}}
.g-dragon .band{margin:6px auto 0;width:70%;height:6px;border-radius:3px;background:rgba(0,0,0,.3);overflow:hidden}.g-dragon .band i{display:block;height:100%;margin:0 auto;background:linear-gradient(90deg,#c9a45c,#f3d58a,#c9a45c);border-radius:3px}
.g-dragon .ses{position:absolute;left:14px;top:10px;font-size:12px;color:#e6cfa3}.g-dragon .ses b.up{color:#a6d8a0}.g-dragon .ses b.dn{color:#f0a99c}
.g-dragon .flip3d{animation:fl3 .55s ease-out}@keyframes fl3{0%{transform:perspective(500px) rotateY(90deg)}100%{transform:perspective(500px) rotateY(0)}}
.g-dragon .hurt{animation:hurt .6s}@keyframes hurt{30%{box-shadow:inset 0 0 0 5px #6b4a33,inset 0 0 0 7px #4a3222,inset 0 0 60px rgba(200,40,30,.75),0 0 0 3px rgba(200,40,30,.6)}}
.g-dragon .felt.t3{padding:0 0 12px;border:0;background:radial-gradient(120% 90% at 50% 20%,#3a2a22,#140e0b 75%);box-shadow:0 14px 34px rgba(30,15,10,.35);overflow:hidden}
.g-dragon .felt.t3 .dk,.g-dragon .felt.t3 .ses{z-index:2}
.g-dragon .d3{position:relative;width:100%;aspect-ratio:1.4/1;max-height:56vh}
.g-dragon .t3wrap{position:absolute;inset:0}.g-dragon .t3wrap canvas{width:100%!important;height:100%!important;display:block;touch-action:manipulation}
.g-dragon .felt.t3 .gate{margin-top:-6px;position:relative;z-index:2}
.g-dragon .tog{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.g-dragon .shake{animation:sh .4s}@keyframes sh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
let root,st,alive=false,sc3=null,t3fail=false;
const T3=()=>window.Hub3D&&Hub3D.enabled()&&!t3fail;const SES={n:0,net:0,streak:0};
const rn=r=>({1:'A',11:'J',12:'Q',13:'K'}[r]||r);
// 射龍門 A=1
const val=c=>c.r===14?1:c.r;
function fresh(){return{deck:H.deck(),posts:[],third:null,phase:'idle',bet:50,log:[],odds:true,msg:''}}
function draw(){if(st.deck.length<3){st.deck=H.deck();H.toast('牌堆重洗')}return st.deck.pop()}
function save(){H.store('dragon',{...st,phase:st.phase==='result'?'idle':st.phase})}
// ---- 伺服器發牌（Gem.on）：牌、機率、輸贏都由伺服器給，這裡只負責演出 ----
const srv=()=>window.Gem&&Gem.on,T=()=>Gem.me.tables.dragon;let wait=false;
// 這局最多能押多少：伺服器要求餘額夠付最壞情況（撞柱兩倍、三條三倍）
const cap=()=>{const W=Math.max(0,H.wallet.get());if(!srv()||!Gem.me)return W;const k=st.phase==='bet'?(counts().pair?3:2):1;return Math.min(T().max,Math.floor(W/k/10)*10)};
async function ask(name,a){if(wait)return null;wait=true;const my=st;try{const r=await Gem.table(name,{game:'dragon',...a});return alive&&st===my?r:(late(r),null)}
  catch(e){if(alive&&st===my){H.toast(e.message);if(['net','server','gone','open'].includes(e.code))boot()}return null}finally{wait=false}}
// 回來時人已經離開這桌：輸贏照記
function late(r){if(r.done){const n=r.net+ANTE;H.wallet.add(n,'dragon','離開後結算',{done:1});H.played('dragon',r.net)}Gem.release()}
// 進桌：連上伺服器，有沒打完的那局就接著打
async function boot(){const my=st;Gem.gate(root,'',boot);const err=await Gem.ready();if(!alive||st!==my||(NET&&NET.on))return;if(err){Gem.gate(root,err,boot);return}
  ANTE=T().ante;const r=Gem.me.rounds.dragon;st.pend=null;st.third=null;st.res3=null;st.msg='';if(r){st.posts=r.posts;st.o=r.odds;st.rid=r.id;st.phase='bet'}else{st.posts=[];st.phase='idle'}render()}
function counts(){if(srv()){const [a,b]=st.posts.map(val);return{lo:Math.min(a,b),hi:Math.max(a,b),pair:a===b,...st.o}}
  const a=val(st.posts[0]),b=val(st.posts[1]),lo=Math.min(a,b),hi=Math.max(a,b);let inn=0,hit=0,ab=0,be=0,sm=0;const n=st.deck.length;
  for(const c of st.deck){const r=val(c);if(r>lo&&r<hi)inn++;if(r===lo||r===hi)hit++;if(r>lo)ab++;if(r<lo)be++;if(r===lo)sm++}
  return{lo,hi,n,inn,hit,ab,be,sm,pair:lo===hi}}
const pct=(a,n)=>n?Math.round(a/n*100)+'%':'—';
function render(anim){
  const W=H.wallet.get(),p=st.posts.length===2?st.posts.slice().sort((a,b)=>val(a)-val(b)):st.posts,c=st.phase==='bet'?counts():null;
  st.bet=Math.max(10,Math.min(st.bet,Math.max(10,cap())));st.bet=Math.round(st.bet/10)*10;
  let gate='',odds='',acts='';
  if(st.phase==='idle'){gate=st.msg||`每局底注 ${ANTE}，看完兩根門柱再決定射不射`;acts=`<button class="btn b1" id="deal" style="width:100%;margin-top:12px">發牌（底注 ${ANTE}）</button><button class="b3" id="online" style="width:100%;margin-top:8px">連線對戰（配對或開房）</button>`}
  else if(st.phase==='bet'){
    if(c.pair){gate=`兩柱都是 <b>${rn(c.lo)}</b>，猜第三張比較大還是比較小`;odds=`<span>大 <b>${pct(c.ab,c.n)}</b></span><span>小 <b>${pct(c.be,c.n)}</b></span><span>三條 <b>${pct(c.sm,c.n)}</b></span>`;
      acts=`<div class="acts p3"><button class="btn b3" id="pass">不射</button><button class="btn b1" data-g="lo">猜小</button><button class="btn b1" data-g="hi">猜大</button></div>`}
    else{const w=c.hi-c.lo-1;gate=w>0?`門寬 <b>${w}</b>（${rn(c.lo)} ～ ${rn(c.hi)}）`:`<b>${rn(c.lo)} ${rn(c.hi)}</b> 相連，門是關的`;
      const ev=c.n?((c.inn-(c.n-c.inn-c.hit)-2*c.hit)/c.n):0;
      odds=`<span>進門 <b>${pct(c.inn,c.n)}</b></span><span>撞柱 <b>${pct(c.hit,c.n)}</b></span><span>期望 <b>${(ev>=0?'+':'')+ev.toFixed(2)}×</b></span>`;
      gate+=`<div class="band"><i style="width:${Math.max(3,w/11*100)}%"></i></div>`;
      acts=w>0?`<div class="acts"><button class="btn b3" id="pass">不射</button><button class="btn b1" id="shoot">射！</button></div>`:`<div class="acts"><button class="b3" id="shoot" style="font-size:14px">硬射（必輸）</button><button class="btn b2" id="pass">不射</button></div>`}
  }else if(st.phase==='flip'){gate=st.msg;acts=`<button class="btn b1" id="flipB" style="width:100%;margin-top:12px">翻開！</button>`}
  else{gate=st.msg;acts=`<button class="btn b2" id="next" style="width:100%;margin-top:12px">下一局</button>`}
  const on3=!!(sc3&&T3());
  root.innerHTML=`<div class="felt${on3?' t3':''}" id="tb"><span class="dk">${srv()?(st.o?`牌堆 ${st.o.n}`:''):`牌堆 ${st.deck.length}`}</span>${SES.n?`<span class="ses">這次進桌 <b class="${SES.net>0?'up':SES.net<0?'dn':''}">${H.sgn(SES.net)}</b> · ${SES.n} 局${SES.streak>=2?` · 連贏 ${SES.streak}`:''}</span>`:''}
    ${on3?'<div class="d3" id="d3"></div>':`<div class="row3"><div>${p[0]?H.card(p[0],anim==='deal'?'deal':''):'<div class="slot"></div>'}</div><div class="mid">${st.third?H.card(st.third,anim==='shoot'?'flip3d':''):st.phase==='flip'?`<span id="flipC" style="cursor:pointer;display:inline-block" class="pulse">${H.card(null,'deal')}</span>`:'<div class="slot"></div>'}</div><div>${p[1]?H.card(p[1],anim==='deal'?'deal':''):'<div class="slot"></div>'}</div></div>`}
    <div class="gate">${gate}</div><div class="odds">${st.odds?odds:''}</div><div class="bigban"></div></div>
    <div class="panel" style="margin-top:12px">${H.betBar('dBet',st.bet,`下注（上限 ${H.fmt(cap())}）`)}${acts}</div>
    <div class="tog"><label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--mut)"><input type="checkbox" id="oddsT" ${st.odds?'checked':''} style="width:20px;height:20px"> 顯示機率（依剩下的牌即時算）</label>${window.Hub3D&&Hub3D.supported?`<button class="b3" id="t3t" style="margin-left:auto">3D 牌桌：${T3()?'開':'關'}</button>`:''}</div>
    <div class="log"><ul>${st.log.map(l=>`<li><span>${l.t}</span><span class="${l.d>0?'pos':l.d<0?'neg':''}" style="font-weight:700">${H.sgn(l.d)}</span></li>`).join('')}</ul></div>
    <p class="mut" style="font-size:13px">進門贏注額；門外輸注額；撞柱賠兩倍。兩柱同點改猜大小，三條賠三倍。A 算 1。${srv()?'撞柱和三條照倍數賠，所以下注上限會留到夠賠最壞的情況。':'撞柱和三條照倍數賠，賠的可能比下注多，籌碼不夠時會變負數。'}</p>`;
  // 發牌前、結算後都能先調好下注額；只有翻牌那一下不能改
  root.querySelectorAll('[data-bb],[data-chip]').forEach(b=>b.disabled=st.phase==='flip');
  if(on3){sc3.attach(root.querySelector('#d3'));sync3(anim)}
}
// 3D 桌面：照目前狀態擺牌、擺籌碼
function sync3(){const p=st.posts.length===2?st.posts.slice().sort((a,b)=>val(a)-val(b)):st.posts;const cards=[];
  if(p[0])cards.push({id:'p0',card:p[0],x:-1.6,z:-.25,up:true,ry:-.05});
  if(p[1])cards.push({id:'p1',card:p[1],x:1.6,z:-.25,up:true,ry:.05,order:1});
  if(st.third)cards.push({id:'t',card:st.third,x:0,z:-.25,up:true});else if(st.phase==='flip')cards.push({id:'t',card:null,x:0,z:-.25,up:false});
  sc3.syncCards(cards);
  const chips=[];
  if(st.phase==='bet'||st.phase==='flip')chips.push({id:'bet',v:st.bet,x:0,z:1.45,out:{x:0,z:-2.7}});
  if(st.phase==='result'&&!st.res3)chips.push({id:'bet',v:st.bet,x:0,z:1.9,out:{x:0,z:3.4}});
  if(st.phase==='result'&&st.res3){if(st.res3.d>0){chips.push({id:'bet',v:st.res3.bet,x:-.5,z:1.45},{id:'win',v:st.res3.d,x:.5,z:1.45,from:{x:0,z:-2.7}})}}
  sc3.syncChips(chips);
  let band=false;if(st.phase==='bet'&&p.length===2){const c=counts();band=!c.pair&&c.hi-c.lo>1}sc3.band(band,0,1.9,-.25,1.9)}
// 連線中或連線牌桌時不要重畫單機畫面
const ok2=()=>!(NET&&NET.on)&&(!srv()||(Gem.me&&!root.querySelector('.gemw')));
function start3(){if(!window.Hub3D||!Hub3D.enabled()||sc3||t3fail)return;
  Hub3D.load().then(()=>{if(sc3)return;try{sc3=Hub3D.table({felt:'#7a2f27',w:6.4,d:4.4,label:'射龍門 · 進門贏注額 · 撞柱賠兩倍 · 三條賠三倍',
      onPick:id=>{if(id==='t'&&st.phase==='flip')flip()},onLost:()=>{t3fail=true;if(alive&&ok2())render()}});if(alive&&ok2())render()}catch(e){t3fail=true}}).catch(()=>{t3fail=true})}
function addLog(t,d){st.log.unshift({t,d});st.log=st.log.slice(0,10)}
async function deal(){if(!H.needChips(ANTE))return;
  if(srv()){const r=await ask('deal',{rec:0});if(!r)return;H.wallet.add(-ANTE,'dragon','底注',Gem.opt(true));Gem.release();st.posts=r.round.posts;st.o=r.round.odds;st.rid=r.round.id;st.third=null;st.phase='bet';st.msg='';H.sfx('card');save();render('deal');return}
  H.wallet.add(-ANTE,'dragon','底注',{open:true});st.posts=[draw(),draw()];st.third=null;st.phase='bet';st.msg='';H.sfx('card');save();render('deal')}
async function pass(){if(srv()){const r=await ask('play',{round:st.rid,a:'pass',rec:ANTE});if(!r)return;Gem.release()}
  H.played&&H.played('dragon',-ANTE);SES.n++;SES.net-=ANTE;SES.streak=0;addLog(`不射 ${rn(val(st.posts[0]))}・${rn(val(st.posts[1]))}`,-ANTE);st.msg='放過這局，只付底注';st.phase='result';save();render()}
async function shoot(g){
  const c=counts(),W=H.wallet.get();if(st.bet>W){H.needChips(st.bet);return}
  if(srv()&&st.bet>cap()){H.toast(`籌碼不夠賠最壞的情況（${H.fmt((c.pair?3:2)*st.bet)}），這局只能不射`);return}
  const bet=st.bet;let t;if(srv()){const x=await ask('play',{round:st.rid,a:g||'shoot',bet,rec:ANTE});if(!x)return;t=x.round.third}else t=draw();
  const r=val(t);st.third=t;let m,msg;
  if(c.pair){if(r===c.lo){m=-3;msg='三條！賠三倍'}else if((g==='hi')===(r>c.lo)){m=1;msg='猜中了'}else{m=-1;msg='猜錯了'}}
  else{if(r>c.lo&&r<c.hi){m=1;msg='進門！'}else if(r===c.lo||r===c.hi){m=-2;msg='撞柱！賠兩倍'}else{m=-1;msg='射出門外'}}
  // 撞柱、三條照規則賠足倍數（籌碼可能變負，右上角可以補）
  const d=m*bet;
  // 結果先存進存檔，翻牌前重整或關掉也會照這個結果結算
  st._lastBet=bet;st.pend={d,msg,t,narrow:!c.pair&&c.hi-c.lo-1<=2,lg:c.pair?`${rn(c.lo)}・${rn(c.lo)} 猜${g==='hi'?'大':'小'} → ${rn(r)}`:`${rn(c.lo)}・${rn(c.hi)} → ${rn(r)}`};
  st.phase='flip';st.third=null;st.msg='第三張蓋著，<b>點它翻開</b>';save();render();H.sfx('card');
}
const m3=d=>st._lastBet&&d<=-2*st._lastBet;
function flip(){const p=st.pend;if(!p)return;st.pend=null;const {d,msg,t}=p;st.third=t;
  H.wallet.add(d,'dragon',msg.replace(/！.*/,''),srv()?Gem.opt():null);if(srv())Gem.release();H.played&&H.played('dragon',d-ANTE);addLog(p.lg,d-ANTE);SES.n++;SES.net+=d-ANTE;SES.streak=d>0?SES.streak+1:0;
  st.res3={d,bet:st._lastBet||st.bet};st.msg=`${msg}　${H.sgn(d)}`;st.phase='result';save();render('shoot');if(sc3&&T3()&&d<0)sc3.shake(m3(d)?.28:.14);
  const big=d>0&&(p.narrow||SES.streak>=3);H.banner(root,msg.split('！')[0],H.sgn(d)+(SES.streak>=3?`　連贏 ${SES.streak}`:''),1300,big);
  H.result(d,st._lastBet||st.bet,{big});if(d<0){H.buzz(m3(d)?[80,40,80,40,120]:[60,40,60]);const tb=root.querySelector('#tb');tb.classList.add('shake');if(m3(d))tb.classList.add('hurt')}
}
// ===== 連線版：最多 6 人同桌。房主翻兩根門柱給全桌看，每人各自決定射不射、押多少，再一起開第三張 =====
let NET=null;
const enc=c=>c?{r:c.r,s:c.s}:null;
function netTable(){return H.netTable({game:'dragon',title:'射龍門',seats:6,seatLabels:['1','2','3','4','5','6'],noBots:true,botNames:[],
  defaultOpt:{max:5000},stake:v=>v&&v.bet,lim:(o,bet)=>({lose:3*bet+ANTE,win:3*bet}),
  quit:(g,N)=>{const o=g.ch[N.seat];return o?Math.min(o.bet||0,N.bet||0)+ANTE:g.ph==='bet'&&N.betting()?(N.bet||0)+ANTE:0},quitWhy:'底注和這局的下注算輸',root:()=>root,
  optsHTML:(o,host)=>host?`<p class="mut" style="margin:0 0 6px;font-size:14px">每局下注上限（底注 ${ANTE} 另計）</p><div class="seg">${[1000,5000,20000,100000].map(u=>`<button data-u="${u}" class="${o.max===u?'on':''}">${H.fmt(u)}</button>`).join('')}</div><p class="mut" style="font-size:13px;margin:8px 0 0">每局上桌的人都付底注 ${ANTE}。空位不補電腦，朋友中途進來，下一局就能上桌。</p>`:`<p class="mut" style="margin:0;font-size:14px">每局下注上限 ${H.fmt(o.max)}，底注 ${ANTE}</p>`,
  optsBind:(el,N)=>{el.onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;N.opt.max=+b.dataset.u;N.publish()}},
  start:netHost,render:netRender,back:()=>{if(srv()){boot();return}st.phase='idle';st.posts=[];st.third=null;st.msg='';render()}})}
async function netHost(N,t){
  let deck=H.deck();const dr=()=>{if(deck.length<3)deck=H.deck();return deck.pop()};
  while(!N.dead(t)){
    N.free();const seats=N.humans();if(!seats.length){if(!await N.sleep(1500,t))return;continue}
    const max=N.opt.max,posts=[dr(),dr()].sort((a,b)=>val(a)-val(b)),lo=val(posts[0]),hi=val(posts[1]),pair=lo===hi;
    const A={ph:'bet',posts,third:null,ch:{},ann:pair?`兩柱都是 <b>${rn(lo)}</b>，猜第三張大還是小`:hi-lo>1?`門寬 <b>${hi-lo-1}</b>（${rn(lo)} ～ ${rn(hi)}）`:`<b>${rn(lo)} ${rn(hi)}</b> 相連，門是關的`};
    const pub=()=>{N.gs={ph:A.ph,max,pair,ann:A.ann,posts:A.posts.map(enc),third:enc(A.third),ch:A.ch};N.publish()};
    H.sfx('card');pub();
    const ok=o=>!!o&&(o.a==='pass'||(Number.isInteger(o.bet)&&o.bet>=10&&o.bet<=max&&(pair?o.a==='hi'||o.a==='lo':o.a==='shoot')));
    const got=await N.askMany(seats,'shoot',{pair,max},30000,ok,()=>({a:'pass'}));if(N.dead(t))return;
    for(const [k,o] of Object.entries(got))A.ch[k]={a:o.a,bet:o.a==='pass'?0:o.bet};
    const shooters=Object.values(A.ch).some(o=>o.a!=='pass');
    if(shooters){A.ph='flip';A.ann='第三張……';pub();if(!await N.sleep(1400,t))return;A.third=dr()}
    const r=A.third?val(A.third):0,pay=N.seats.map(()=>0);
    for(const [k,o] of Object.entries(A.ch)){let m=0,msg='不射';
      if(o.a!=='pass'){if(pair){if(r===lo){m=-3;msg='三條！'}else if((o.a==='hi')===(r>lo)){m=1;msg='猜中'}else{m=-1;msg='猜錯'}}
        else{if(r>lo&&r<hi){m=1;msg='進門！'}else if(r===lo||r===hi){m=-2;msg='撞柱！'}else{m=-1;msg='門外'}}}
      o.d=m*o.bet;o.msg=msg;pay[k]=o.d-ANTE}
    A.ph='done';A.ann=A.third?`第三張是 <b>${rn(r)}</b>`:'大家都不射';pub();
    N.res={id:++N.rid,pay};N.st='end';N.publish();
    await N.waitAcks(N.rid,15000,t);if(N.dead(t))return;N.res=null;N.st='play'}
}
function netRender(S,N){
  if(!alive)return;const g=S.gs;if(!g){root.innerHTML='<div class="panel">準備中…</div>';return}
  const me=N.seat,pd=S.pd,mine=N.myTurn()&&pd.k==='shoot'?pd:null,W=H.wallet.get();
  if(mine&&N.lastAsk!==pd.id){N.lastAsk=pd.id;H.sfx('turn');H.buzz(30)}
  st.bet=Math.max(10,Math.min(st.bet,g.max));st.bet=Math.round(st.bet/10)*10;
  const p=g.posts,closed=!g.pair&&val(p[1])-val(p[0])<=1;
  let acts='';
  if(mine)acts=`${H.betBar('dBet',st.bet,`下注（上限 ${H.fmt(g.max)}）`)}${g.pair?`<div class="acts p3"><button class="btn b3" data-n="pass">不射</button><button class="btn b1" data-n="lo">猜小</button><button class="btn b1" data-n="hi">猜大</button></div>`
    :closed?`<div class="acts"><button class="b3" data-n="shoot" style="font-size:14px">硬射（必輸）</button><button class="btn b2" data-n="pass">不射</button></div>`:`<div class="acts"><button class="btn b3" data-n="pass">不射</button><button class="btn b1" data-n="shoot">射！</button></div>`}
    <p class="mut" style="font-size:14px;margin:8px 0 0">輪到你決定${N.countdown()}</p>`;
  else if(S.st==='end'&&S.res&&me>=0)acts=`<button class="btn b1" data-n="next" style="width:100%;margin-top:12px" ${N.acked===S.res.id?'disabled':''}>${N.acked===S.res.id?'等其他人…':'準備下一局'}</button>`;
  else acts=`<p class="mut" style="font-size:14px;margin:0">${me<0?'座位滿了，你在觀戰':pd&&pd.ss?`等其他人決定（${pd.done.length}/${pd.ss.length}）`:''}</p>`;
  const AN={pass:'不射',shoot:'射',hi:'猜大',lo:'猜小'};
  const rows=Object.entries(g.ch).map(([k,o])=>`<li><span>${+k===me?'你':H.esc((S.seats[k]||{}).nm||'')}　${AN[o.a]}${o.bet?' '+H.fmt(o.bet):''}${o.msg&&o.a!=='pass'?'　'+o.msg:''}</span>${S.res&&S.st==='end'?`<span class="${S.res.pay[k]>0?'pos':S.res.pay[k]<0?'neg':''}" style="font-weight:700">${H.sgn(S.res.pay[k]||0)}</span>`:''}</li>`).join('');
  root.innerHTML=`<div class="felt" id="tb"><span class="dk">底注 ${ANTE}</span>
    <div class="row3"><div>${H.card(p[0])}</div><div class="mid">${g.third?H.card(g.third,'flip3d'):g.ph==='flip'?`<span class="pulse" style="display:inline-block">${H.card(null)}</span>`:'<div class="slot"></div>'}</div><div>${H.card(p[1])}</div></div>
    <div class="gate">${g.ann||''}</div><div class="bigban"></div></div>
    <div class="panel" style="margin-top:12px">${acts}</div>
    ${rows?`<div class="log"><ul>${rows}</ul></div>`:''}
    <div class="row" style="margin-top:10px"><span class="mut" style="align-self:center;font-size:14px">房號 <b>${H.esc(N.code)}</b></span><button class="b3" data-n="leave" style="margin-left:auto">離開房間</button></div>`;
  const R=S.res;
  if(S.st==='end'&&R&&N.resSeen!==R.id&&me>=0&&g.ch[me]){N.resSeen=R.id;const net=R.pay[me]||0,o=g.ch[me];
    N.paySeen(R.id,net,'射龍門連線');if(o.a!=='pass'){H.banner(root,(o.msg||'').replace(/！$/,''),H.sgn(net),1300);H.result(net,o.bet||ANTE);if(net<0)H.buzz([60,40,60])}}
}
function netClick(b){const N=NET,a=b.dataset.n;
  if(a==='leave'){N.leave();return}
  if(a==='next'){if(N.S&&N.S.res){N.acked=N.S.res.id;N.ack(N.S.res.id);netRender(N.S,N)}return}
  if(!N.myTurn())return;
  if(a==='pass'){if(!H.needChips(ANTE))return;N.act({a:'pass'})}
  else{const worst=(N.S.gs.pair?3:2)*st.bet+ANTE;if(!H.needChips(Math.min(worst,st.bet+ANTE)))return;N.act({a,bet:st.bet});H.sfx('chip')}
  netRender(N.S,N)}
H.register({id:'dragon',name:'射龍門',sub:'兩根門柱，射中間',felt:['#7a2f27','#4f1d19'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:22px;--cw:34px">${H.card({r:3,s:3})}${H.card({r:12,s:2})}</div><div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(8deg);--cw:30px">${H.card(null)}</div>`,
  mount(el){root=el;alive=true;NET=netTable();SES.n=0;SES.net=0;SES.streak=0;
    st=H.store('dragon')||fresh();if(!st.deck||!st.deck.length)st.deck=H.deck();if(st.phase==='result')st.phase='idle';if(st.phase==='flip'&&!st.pend)st.phase='idle';
    root.onclick=e=>{const b0=e.target.closest('button');
      if(NET&&NET.on){if(!b0)return;if(b0.dataset.n)netClick(b0);else if(b0.dataset.bb||b0.dataset.chip){if(b0.dataset.bb)st.bet+=b0.dataset.bb==='+'?10:-10;else H.betChip(st,b0.dataset.chip,H.wallet.get());H.sfx('chip');if(NET.S&&NET.S.st!=='lobby')netRender(NET.S,NET)}return}
      if(b0&&b0.id==='online'){if(st.phase==='idle')NET.open();return}
      if(e.target.closest('#flipC')){flip();return}const b=b0;if(!b)return;if(b.id==='flipB'){flip();return}
      if(b.id==='deal')deal();else if(b.id==='pass')pass();else if(b.id==='shoot')shoot();else if(b.dataset.g)shoot(b.dataset.g);
      else if(b.id==='t3t'){Hub3D.setEnabled(!T3());if(T3())start3();render();return}
      else if(b.id==='next'){st.res3=null;st.phase='idle';st.posts=[];st.third=null;st.msg='';save();render()}
      else if(b.dataset.bb){st.bet+=b.dataset.bb==='+'?10:-10;render()}
      else if(b.dataset.chip){H.betChip(st,b.dataset.chip,cap());H.sfx('chip');render()}};
    root.onchange=e=>{if(e.target.id==='oddsT'){st.odds=e.target.checked;save();render()}};
    wait=false;if(srv())boot();else render();start3()},
  // 伺服器牌桌沒打完的那局會留著，回來再打
  online(){if(!srv()){if(st.pend)flip();if(st.phase==='bet')pass()}NET.open()},
  unmount(){if(NET&&NET.on)NET.leave(true);if(st.pend)flip();alive=false;save()},
  key(e){const k=e.key.toLowerCase(),q=s=>root.querySelector(s);const click=s=>{const b=q(s);if(b&&!b.disabled){b.click();return true}};
    if(k===' '||k==='enter')return click('#deal')||click('#flipB')||click('#next')||(st.phase==='bet'&&click('#shoot.btn.b1'));
    if(k==='p'||k==='escape')return click('#pass');if(k==='arrowup')return click('[data-bb="+"]');if(k==='arrowdown')return click('[data-bb="-"]')}
});
})();
