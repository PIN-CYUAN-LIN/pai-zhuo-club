// ===== 二十一點 =====
(()=>{
const H=Hub;
const css=`
.g-blackjack .felt{--f1:#2f5446;--f2:#1f3a30;padding:12px;min-height:330px}
.g-blackjack .who{font-size:13px;color:#c7d6cc;display:flex;align-items:center;justify-content:center;gap:8px}
.g-blackjack .arc{margin:4px auto 10px;width:86%;height:38px;border:1.5px solid rgba(224,182,90,.45);border-top:0;border-radius:0 0 50% 50%/0 0 100% 100%;display:grid;place-items:end center;padding-bottom:3px;font-size:10px;letter-spacing:.12em;color:rgba(240,225,190,.75)}
.g-blackjack .hd.dim{opacity:.55}.g-blackjack .hd.on::before{content:'▼';display:block;text-align:center;color:#e0b65a;font-size:11px;margin-top:-4px}
.g-blackjack .tot{display:inline-grid;place-items:center;min-width:30px;height:26px;border-radius:8px;background:#f3ecdc;color:#2b2622;font:900 16px "Noto Serif TC",serif;padding:0 6px}
.g-blackjack .tot.bust{background:#a3473b;color:#fff}
.g-blackjack .cards{display:flex;justify-content:center;gap:0;margin:6px 0 10px;--cw:min(15vw,62px);min-height:calc(var(--cw)*1.4)}
.g-blackjack .cards .pc+.pc{margin-left:calc(var(--cw)*-.42)}
.g-blackjack .hands{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.g-blackjack .hd{border-radius:14px;padding:6px 8px;background:rgba(0,0,0,.12)}
.g-blackjack .hd.on{box-shadow:0 0 0 2px var(--hi)}
.g-blackjack .hd .bt{font-size:12px;color:#e6d7b5}
.g-blackjack .hd .rs{font-weight:700;font-size:13px}
.g-blackjack .acts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.g-blackjack .hint{min-height:22px;font-size:14px;color:var(--mut);margin-top:8px}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
let root,st,alive=false,busy=false;
const v=c=>c.r===14?11:Math.min(c.r,10);
function total(cs){let t=0,a=0;for(const c of cs){t+=v(c);if(c.r===14)a++}while(t>21&&a){t-=10;a--}return{t,soft:a>0}}
const isBJ=h=>h.cards.length===2&&total(h.cards).t===21&&!h.split;
function fresh(){return{shoe:H.deck(6),bet:100,hands:[],cur:0,dealer:[],phase:'bet',hint:false,msg:''}}
function save(){if(st.phase==='bet'||st.phase==='done')H.store('blackjack',{...st,hands:[],dealer:[],phase:'bet'})}
function draw(){if(st.shoe.length<60){st.shoe=H.deck(6);H.toast('洗牌，換新牌靴')}return st.shoe.pop()}
function strategy(h,up){
  const u=v(up),cs=h.cards,{t,soft}=total(cs),two=cs.length===2,canD=two&&H.wallet.get()>=h.bet,canS=two&&v(cs[0])===v(cs[1])&&st.hands.length<4&&H.wallet.get()>=h.bet,first=two&&st.hands.length===1;
  if(canS){const p=v(cs[0]);
    if(p===11||p===8)return'分牌';if(p===9&&![7,10,11].includes(u))return'分牌';if(p===7&&u<=7)return'分牌';if(p===6&&u<=6)return'分牌';
    if(p===4&&(u===5||u===6))return'分牌';if((p===2||p===3)&&u<=7)return'分牌'}
  if(soft&&t>=13&&t<=21){
    if(t>=20)return'停牌';if(t===19)return u===6&&canD?'加倍':'停牌';
    if(t===18)return u<=6?(canD?'加倍':'停牌'):u<=8?'停牌':'要牌';
    if(t===17)return u>=3&&u<=6&&canD?'加倍':'要牌';
    if(t>=15)return u>=4&&u<=6&&canD?'加倍':'要牌';
    return u>=5&&u<=6&&canD?'加倍':'要牌'}
  if(first&&((t===16&&u>=9)||(t===15&&u===10)))return'投降';
  if(t>=17)return'停牌';if(t>=13)return u<=6?'停牌':'要牌';if(t===12)return u>=4&&u<=6?'停牌':'要牌';
  if(t===11)return canD?'加倍':'要牌';if(t===10)return u<=9&&canD?'加倍':'要牌';if(t===9)return u>=3&&u<=6&&canD?'加倍':'要牌';return'要牌';
}
function bustLine(h){const pool=st.shoe.concat(st.dealer[1]?[st.dealer[1]]:[]);const t=total(h.cards);
  let bust=0;for(const c of pool)if(total(h.cards.concat(c)).t>21)bust++;const p=Math.round(bust/pool.length*100);
  const up=v(st.dealer[0]);const dealerNote=up<=6?'莊家明牌小，容易爆':up>=10?'莊家明牌大':'';
  return `再要一張爆掉機率 <b>${p}%</b>${dealerNote?`　·　${dealerNote}`:''}`}
let lockUntil=0;const SES={n:0,net:0,streak:0};
function render(){
  const ph=st.phase,dl=st.dealer,hideHole=ph==='play';
  const dt=dl.length?(hideHole?total([dl[0]]):total(dl)):null;
  const hand=st.hands[st.cur];
  let acts='';
  if(ph==='bet'||ph==='done')acts=`<div style="margin-top:10px">${H.betBar('bjBet',st.bet)}</div><button class="btn b1" id="deal" style="width:100%;margin-top:10px" ${Date.now()<lockUntil?'disabled':''}>發牌 · ${H.fmt(st.bet)}</button>`;
  else if(ph==='play'&&!busy){const two=hand.cards.length===2;
    const canD=two&&!hand.splitAces&&H.wallet.get()>=hand.bet,canS=two&&v(hand.cards[0])===v(hand.cards[1])&&st.hands.length<4&&H.wallet.get()>=hand.bet,canR=two&&st.hands.length===1;
    acts=`<div class="acts"><button class="btn b2" data-a="hit">要牌</button><button class="btn b1" data-a="stand">停牌</button><button class="btn b4" data-a="dbl" ${canD?'':'disabled'}>加倍</button>
      <button class="btn b2" data-a="split" ${canS?'':'disabled'}>分牌</button><button class="btn b3" data-a="sur" ${canR?'':'disabled'}>投降</button><button class="btn b3" data-a="hint">建議：${st.hint?'開':'關'}</button></div>
      <div class="hint">${bustLine(hand)}${st.hint?`<br>基本策略建議：<b>${strategy(hand,dl[0])}</b>`:''}</div>`}
  const sc3=window.Hub3D&&Hub3D.get('blackjack',{felt:'#1f5a44',w:6.2,d:4.8,label:'BLACKJACK 賠 3:2 · 莊家 17 點一律停牌'},()=>{if(alive)render()});
  if(sc3){root.innerHTML=`<div class="felt t3"><div class="d3" id="d3"></div>
    <div class="who">莊家 ${dt?`<span class="tot ${dt.t>21?'bust':''}">${dt.t}</span>`:''}　<span>你 ${st.msg?`· ${st.msg}`:''}</span></div>
    <div class="hands">${st.hands.map((h,i)=>{const t=total(h.cards);return `<div class="hd ${ph==='play'&&st.hands.length>1?(i===st.cur?'on':'dim'):''}"><div class="who"><span class="tot ${t.t>21?'bust':''}">${isBJ(h)?'BJ':(t.soft&&t.t<21?'軟':'')+t.t}</span><span class="bt">注 ${H.fmt(h.bet)}</span>${h.res?`<span class="rs" style="color:${h.net>0?'#9fd39a':h.net<0?'#f0a99c':'#e6d7b5'}">${h.res}</span>`:''}</div></div>`}).join('')}</div>
    <div class="ann">${st.ann||''}</div><div class="bigban"></div></div>${acts}
    <div class="row" style="margin-top:8px">${Hub3D.toggleHTML()}</div>`;
    sc3.attach(root.querySelector('#d3'));sync3(sc3,hideHole);
    root.querySelectorAll('[data-bb],[data-chip]').forEach(b=>b.disabled=!(ph==='bet'||ph==='done'));
    st.dealer.forEach(c=>delete c._n);st.hands.forEach(h=>h.cards.forEach(c=>delete c._n));return}
  root.innerHTML=`<div class="felt"><div class="who">莊家 ${dt?`<span class="tot ${dt.t>21?'bust':''}">${dt.t}</span>`:''}</div>
    <div class="cards">${dl.map((c,i)=>i===1&&hideHole?H.card(null,'deal'):H.card(c,c._n?'deal':'')).join('')}</div>
    <div class="ann">${st.ann||''}</div><div class="arc">BLACKJACK 賠 3:2 · 莊家 17 點一律停牌</div><div class="who">你 ${st.msg?`· ${st.msg}`:''}${SES.n?`　<span style="opacity:.8">這次進桌 ${H.sgn(SES.net)} · ${SES.n} 局${SES.streak>=2?` · 連贏 ${SES.streak}`:''}</span>`:''}</div>
    <div class="hands">${st.hands.map((h,i)=>{const t=total(h.cards);return `<div class="hd ${ph==='play'&&st.hands.length>1?(i===st.cur?'on':'dim'):''}">
      <div class="cards">${h.cards.map(c=>H.card(c,c._n?'deal':'')).join('')}</div>
      <div class="who"><span class="tot ${t.t>21?'bust':''}">${isBJ(h)?'BJ':(t.soft&&t.t<21?'軟':'')+t.t}</span><span class="bt">注 ${H.fmt(h.bet)}</span>${h.res?`<span class="rs ${h.net>0?'pos':h.net<0?'neg':''}" style="color:${h.net>0?'#9fd39a':h.net<0?'#f0a99c':'#e6d7b5'}">${h.res}</span>`:''}</div></div>`}).join('')}</div>
    <div class="bigban"></div></div>${acts}
    ${window.Hub3D?`<div class="row" style="margin-top:8px">${Hub3D.toggleHTML()}</div>`:''}<p class="mut" style="font-size:13px">6 副牌，莊家軟 17 停。Blackjack 賠 3:2，可加倍、分牌（最多 4 手，A 分牌各補一張）、投降退一半。按「建議」看基本策略。</p>`;
  root.querySelectorAll('[data-bb],[data-chip]').forEach(b=>b.disabled=!(ph==='bet'||ph==='done'));
  st.dealer.forEach(c=>delete c._n);st.hands.forEach(h=>h.cards.forEach(c=>delete c._n));
}
// 3D：莊家的牌在上排，每一手牌在下排像真的賭桌一樣往上疊；注碼放在每手前面
function sync3(sc,hideHole){const cards=[],chips=[],dl=st.dealer,k=st.hands.length,gap=Math.min(2.4,5.4/Math.max(1,k));
  dl.forEach((c,i)=>cards.push({id:'d'+i,card:hideHole&&i===1?null:c,up:!(hideHole&&i===1),x:(i-(dl.length-1)/2)*.8,z:-1.25,y:.01+i*.025,order:i*2+1}));
  st.hands.forEach((h,j)=>{const X=(j-(k-1)/2)*gap;
    h.cards.forEach((c,i)=>cards.push({id:'h'+j+'.'+i,card:c,up:true,x:X+i*.3-.15,z:.75-i*.16,y:.01+i*.025,ry:-.06,order:i*2}));
    chips.push({id:'b'+j,v:h.bet,x:X,z:1.9,out:{x:0,z:-2.8}});
    if(h.net>0&&h.res)chips.push({id:'w'+j,v:h.net,x:X+.85,z:1.9,from:{x:0,z:-2.8}})});
  if(!k&&st.phase!=='play')chips.push({id:'b0',v:st.bet,x:0,z:1.9,out:{x:0,z:3.4}});
  sc.syncCards(cards);sc.syncChips(chips);
  const on=st.phase==='play'&&k>1;sc.band(on,on?(st.cur-(k-1)/2)*gap:0,gap*.9,1.1,2.4)}
async function deal(){
  if(!H.needChips(st.bet))return;H.wallet.add(-st.bet,'blackjack','下注',{open:true});
  st.hands=[{cards:[],bet:st.bet}];st.dealer=[];st.cur=0;st.phase='play';st.msg='';busy=true;st.ann='';
  const rid=st.rid=(st.rid||0)+1,ok=()=>alive&&st.rid===rid&&st.phase==='play';
  const put=async(arr)=>{const c=draw();c._n=1;arr.push(c);H.sfx('card');render();await H.sleep(300)};
  for(const arr of[st.hands[0].cards,st.dealer,st.hands[0].cards,st.dealer]){await put(arr);if(!ok())return}busy=false;
  const up=st.dealer[0],dBJ=total(st.dealer).t===21,pBJ=isBJ(st.hands[0]);
  if((v(up)>=10&&dBJ)||pBJ){finishDealer(dBJ);return}
  render();
}
function nextHand(){
  while(st.cur<st.hands.length&&st.hands[st.cur].done)st.cur++;
  if(st.cur>=st.hands.length){dealerPlay();return}
  const h=st.hands[st.cur];if(h.cards.length===1){h.cards.push(draw());if(h.splitAces||total(h.cards).t===21){h.done=true;busy=true;render();const rid=st.rid;setTimeout(()=>{if(!alive||st.rid!==rid||st.phase!=='play')return;busy=false;nextHand()},350);return}}
  busy=false;render();
}
async function act(a){
  const h=st.hands[st.cur];if(busy||st.phase!=='play'||!h)return;const rid=st.rid,ok=()=>alive&&st.rid===rid&&st.phase==='play';
  if(a==='hint'){st.hint=!st.hint;save();render();return}
  if(a==='hit'){const c=draw();c._n=1;h.cards.push(c);H.sfx('card');const t=total(h.cards).t;if(t>=21){h.done=true;busy=true;render();await H.sleep(350);if(!ok())return;busy=false}if(h.done)nextHand();else render();return}
  if(a==='stand'){h.done=true;nextHand();return}
  if(a==='dbl'){if(!H.needChips(h.bet))return;H.wallet.add(-h.bet,'blackjack','加倍',{open:true});h.bet*=2;const c=draw();c._n=1;h.cards.push(c);h.done=true;H.sfx('chip');busy=true;render();await H.sleep(450);if(!ok())return;busy=false;nextHand();return}
  if(a==='split'){if(!H.needChips(h.bet))return;H.wallet.add(-h.bet,'blackjack','分牌',{open:true});const aces=h.cards[0].r===14;
    const nh={cards:[h.cards.pop()],bet:h.bet,split:true,splitAces:aces};h.split=true;h.splitAces=aces;st.hands.splice(st.cur+1,0,nh);H.sfx('chip');
    h.cards.push(draw());if(aces||total(h.cards).t===21){h.done=true}busy=true;render();await H.sleep(300);if(!ok())return;busy=false;nextHand();return}
  if(a==='sur'){h.done=true;h.sur=true;finishDealer(false,true);return}
}
async function dealerPlay(){
  if(st.phase!=='play')return;const rid=st.rid,ok=()=>alive&&st.rid===rid&&st.phase==='dealer';
  st.phase='dealer';busy=true;st.ann='莊家翻開底牌…';render();await H.sleep(1000);if(!ok())return;
  st.dealer[1]._n=1;H.sfx('card');st.ann=`莊家 <b>${total(st.dealer).t}</b> 點`;render();await H.sleep(1100);if(!ok())return;
  const live=st.hands.some(h=>total(h.cards).t<=21&&!h.sur);
  if(live){while(true){const t=total(st.dealer);if(t.t>=17)break;st.ann=`莊家 ${t.soft?'軟 ':''}<b>${t.t}</b> 點，要牌…`;render();await H.sleep(1100);if(!ok())return;
    const c=draw();c._n=1;st.dealer.push(c);H.sfx('card');render();await H.sleep(800);if(!ok())return}}
  const dt=total(st.dealer).t;st.ann=!live?'':dt>21?'<b>莊家爆了！</b>':`莊家 <b>${dt}</b> 點，停牌`;render();await H.sleep(700);if(!ok())return;
  finishDealer(false);
}
function finishDealer(dBJ,sur){
  if(st.phase==='done')return; // 同一局只結算一次
  busy=false;st.phase='done';const d=total(st.dealer).t;let back=0,net=0;
  for(const h of st.hands){const t=total(h.cards).t;let r,b=0;
    if(sur){b=Math.floor(h.bet/2);r='投降'}
    else if(dBJ){b=isBJ(h)?h.bet:0;r=isBJ(h)?'平手':'莊家 BJ'}
    else if(isBJ(h)){b=Math.floor(h.bet*2.5);r='Blackjack！'}
    else if(t>21){r='爆了'}
    else if(d>21||t>d){b=h.bet*2;r='贏'}
    else if(t===d){b=h.bet;r='平手'}else r='輸';
    h.res=r;h.net=b-h.bet;back+=b;net+=b-h.bet}
  if(back)H.wallet.add(back,'blackjack',net>0?'贏':net<0?'輸':'平手');H.played&&H.played('blackjack',net);
  st.msg=net>0?`贏 ${H.fmt(net)}`:net<0?`輸 ${H.fmt(-net)}`:'平手';
  SES.n++;SES.net+=net;SES.streak=net>0?SES.streak+1:net<0?0:SES.streak;
  const bj=st.hands.some(h=>h.res==='Blackjack！'),big=bj||(net>0&&SES.streak>=3);
  lockUntil=Date.now()+700;setTimeout(()=>{if(alive&&st.phase==='done')render()},720);
  save();render();H.banner(root,bj?'Blackjack！':net>0?'贏了':net<0?'輸了':'平手',H.sgn(net)+(SES.streak>=3?`　連贏 ${SES.streak}`:''),1300,big);H.result(net,st.hands.reduce((a,h)=>a+h.bet,0),{big,jackpot:bj&&SES.streak>=3});
}
H.register({id:'blackjack',name:'二十一點',sub:'跟莊家比誰接近 21',felt:['#2f5446','#1f3a30'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;--cw:36px"><span style="display:flex">${H.card({r:14,s:3})}<span style="margin-left:-14px">${H.card({r:13,s:2})}</span></span></div>`,
  mount(el){root=el;alive=true;busy=false;SES.n=0;SES.net=0;SES.streak=0;const s=H.store('blackjack');st=s&&s.shoe?{...fresh(),...s,phase:'bet',hands:[],dealer:[]}:fresh();
    root.onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.id==='deal'){if(!busy)deal()}else if(b.dataset.a)act(b.dataset.a);
      else if(b.dataset.bb){st.bet=Math.max(10,st.bet+(b.dataset.bb==='+'?10:-10));render()}
      else if(b.dataset.chip){H.betChip(st,b.dataset.chip,H.wallet.get());H.sfx('chip');render()}};
    render()},
  key(e){const k=e.key.toLowerCase(),c=s=>{const b=root.querySelector(s);if(b&&!b.disabled){b.click();return true}};
    if(k===' '||k==='enter')return c('#deal')||c('[data-a=stand]');if(k==='h')return c('[data-a=hit]');if(k==='s')return c('[data-a=stand]');if(k==='d')return c('[data-a=dbl]');if(k==='p')return c('[data-a=split]');if(k==='r')return c('[data-a=sur]')},
  unmount(){alive=false;
    // 中途離開：還沒結束的手牌照「停牌」結算
    if(st.phase==='play'||st.phase==='dealer'){st.rid=(st.rid||0)+1;
      while(st.dealer.length<2)st.dealer.push(draw());st.hands.forEach(h=>{while(h.cards.length<2)h.cards.push(draw())});st.hands.forEach(h=>h.done=true);while(total(st.dealer).t<17&&st.hands.some(h=>total(h.cards).t<=21))st.dealer.push(draw());finishDealer(false)}
    save()}
});
})();
