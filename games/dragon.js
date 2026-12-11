// ===== 射龍門 =====
(()=>{
const H=Hub,ANTE=10;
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
function counts(){const a=val(st.posts[0]),b=val(st.posts[1]),lo=Math.min(a,b),hi=Math.max(a,b);let inn=0,hit=0,ab=0,be=0,sm=0;const n=st.deck.length;
  for(const c of st.deck){const r=val(c);if(r>lo&&r<hi)inn++;if(r===lo||r===hi)hit++;if(r>lo)ab++;if(r<lo)be++;if(r===lo)sm++}
  return{lo,hi,n,inn,hit,ab,be,sm,pair:lo===hi}}
const pct=(a,n)=>n?Math.round(a/n*100)+'%':'—';
function render(anim){
  const W=H.wallet.get(),p=st.posts.length===2?st.posts.slice().sort((a,b)=>val(a)-val(b)):st.posts,c=st.phase==='bet'?counts():null;
  st.bet=Math.max(10,Math.min(st.bet,Math.max(10,W)));st.bet=Math.round(st.bet/10)*10;
  let gate='',odds='',acts='';
  if(st.phase==='idle'){gate=st.msg||`每局底注 ${ANTE}，看完兩根門柱再決定射不射`;acts=`<button class="btn b1" id="deal" style="width:100%;margin-top:12px">發牌（底注 ${ANTE}）</button>`}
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
  root.innerHTML=`<div class="felt${on3?' t3':''}" id="tb"><span class="dk">牌堆 ${st.deck.length}</span>${SES.n?`<span class="ses">這次進桌 <b class="${SES.net>0?'up':SES.net<0?'dn':''}">${H.sgn(SES.net)}</b> · ${SES.n} 局${SES.streak>=2?` · 連贏 ${SES.streak}`:''}</span>`:''}
    ${on3?'<div class="d3" id="d3"></div>':`<div class="row3"><div>${p[0]?H.card(p[0],anim==='deal'?'deal':''):'<div class="slot"></div>'}</div><div class="mid">${st.third?H.card(st.third,anim==='shoot'?'flip3d':''):st.phase==='flip'?`<span id="flipC" style="cursor:pointer;display:inline-block" class="pulse">${H.card(null,'deal')}</span>`:'<div class="slot"></div>'}</div><div>${p[1]?H.card(p[1],anim==='deal'?'deal':''):'<div class="slot"></div>'}</div></div>`}
    <div class="gate">${gate}</div><div class="odds">${st.odds?odds:''}</div><div class="bigban"></div></div>
    <div class="panel" style="margin-top:12px">${H.betBar('dBet',st.bet,`下注（上限 ${H.fmt(Math.max(0,W))}）`)}${acts}</div>
    <div class="tog"><label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--mut)"><input type="checkbox" id="oddsT" ${st.odds?'checked':''} style="width:20px;height:20px"> 顯示機率（依剩下的牌即時算）</label>${window.Hub3D&&Hub3D.supported?`<button class="b3" id="t3t" style="margin-left:auto">3D 牌桌：${T3()?'開':'關'}</button>`:''}</div>
    <div class="log"><ul>${st.log.map(l=>`<li><span>${l.t}</span><span class="${l.d>0?'pos':l.d<0?'neg':''}" style="font-weight:700">${H.sgn(l.d)}</span></li>`).join('')}</ul></div>
    <p class="mut" style="font-size:13px">進門贏注額；門外輸注額；撞柱賠兩倍。兩柱同點改猜大小，三條賠三倍。A 算 1。撞柱和三條照倍數賠，賠的可能比下注多，籌碼不夠時會變負數。</p>`;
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
function start3(){if(!window.Hub3D||!Hub3D.enabled()||sc3||t3fail)return;
  Hub3D.load().then(()=>{if(sc3)return;try{sc3=Hub3D.table({felt:'#7a2f27',w:6.4,d:4.4,label:'射龍門 · 進門贏注額 · 撞柱賠兩倍 · 三條賠三倍',
      onPick:id=>{if(id==='t'&&st.phase==='flip')flip()},onLost:()=>{t3fail=true;if(alive)render()}});if(alive)render()}catch(e){t3fail=true}}).catch(()=>{t3fail=true})}
function addLog(t,d){st.log.unshift({t,d});st.log=st.log.slice(0,10)}
function deal(){if(!H.needChips(ANTE))return;H.wallet.add(-ANTE,'dragon','底注',{open:true});st.posts=[draw(),draw()];st.third=null;st.phase='bet';st.msg='';H.sfx('card');save();render('deal')}
function pass(){H.played&&H.played('dragon',-ANTE);SES.n++;SES.net-=ANTE;SES.streak=0;addLog(`不射 ${rn(val(st.posts[0]))}・${rn(val(st.posts[1]))}`,-ANTE);st.msg='放過這局，只付底注';st.phase='result';save();render()}
function shoot(g){
  const c=counts(),W=H.wallet.get();if(st.bet>W){H.needChips(st.bet);return}
  const t=draw(),r=val(t),bet=st.bet;st.third=t;let m,msg;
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
  H.wallet.add(d,'dragon',msg.replace(/！.*/,''));H.played&&H.played('dragon',d-ANTE);addLog(p.lg,d-ANTE);SES.n++;SES.net+=d-ANTE;SES.streak=d>0?SES.streak+1:0;
  st.res3={d,bet:st._lastBet||st.bet};st.msg=`${msg}　${H.sgn(d)}`;st.phase='result';save();render('shoot');if(sc3&&T3()&&d<0)sc3.shake(m3(d)?.28:.14);
  const big=d>0&&(p.narrow||SES.streak>=3);H.banner(root,msg.split('！')[0],H.sgn(d)+(SES.streak>=3?`　連贏 ${SES.streak}`:''),1300,big);
  H.result(d,st._lastBet||st.bet,{big});if(d<0){H.buzz(m3(d)?[80,40,80,40,120]:[60,40,60]);const tb=root.querySelector('#tb');tb.classList.add('shake');if(m3(d))tb.classList.add('hurt')}
}
H.register({id:'dragon',name:'射龍門',sub:'兩根門柱，射中間',felt:['#7a2f27','#4f1d19'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:22px;--cw:34px">${H.card({r:3,s:3})}${H.card({r:12,s:2})}</div><div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(8deg);--cw:30px">${H.card(null)}</div>`,
  mount(el){root=el;alive=true;SES.n=0;SES.net=0;SES.streak=0;
    st=H.store('dragon')||fresh();if(!st.deck||!st.deck.length)st.deck=H.deck();if(st.phase==='result')st.phase='idle';if(st.phase==='flip'&&!st.pend)st.phase='idle';
    root.onclick=e=>{if(e.target.closest('#flipC')){flip();return}const b=e.target.closest('button');if(!b)return;if(b.id==='flipB'){flip();return}
      if(b.id==='deal')deal();else if(b.id==='pass')pass();else if(b.id==='shoot')shoot();else if(b.dataset.g)shoot(b.dataset.g);
      else if(b.id==='t3t'){Hub3D.setEnabled(!T3());if(T3())start3();render();return}
      else if(b.id==='next'){st.res3=null;st.phase='idle';st.posts=[];st.third=null;st.msg='';save();render()}
      else if(b.dataset.bb){st.bet+=b.dataset.bb==='+'?10:-10;render()}
      else if(b.dataset.chip){H.betChip(st,b.dataset.chip,H.wallet.get());H.sfx('chip');render()}};
    root.onchange=e=>{if(e.target.id==='oddsT'){st.odds=e.target.checked;save();render()}};
    render();start3()},
  unmount(){if(st.pend)flip();alive=false;save()},
  key(e){const k=e.key.toLowerCase(),q=s=>root.querySelector(s);const click=s=>{const b=q(s);if(b&&!b.disabled){b.click();return true}};
    if(k===' '||k==='enter')return click('#deal')||click('#flipB')||click('#next')||(st.phase==='bet'&&click('#shoot.btn.b1'));
    if(k==='p'||k==='escape')return click('#pass');if(k==='arrowup')return click('[data-bb="+"]');if(k==='arrowdown')return click('[data-bb="-"]')}
});
})();
