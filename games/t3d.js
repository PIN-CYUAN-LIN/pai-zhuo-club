// 3D 牌桌引擎：一張實體牌桌（絨布、木邊、燈光、陰影），上面擺會動的牌和籌碼
// 各遊戲只要告訴它「現在桌上該有什麼」（sync），它自己算出要發牌、翻牌、收牌的動畫
// 牌面和介面文字仍然清楚：牌面是不透明的實體材質，按鈕留在 HTML
(()=>{
const H=window.Hub;
let loading=null;
const T3={};
T3.supported=(()=>{try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}})();
T3.enabled=()=>{if(!T3.supported)return false;try{return localStorage.getItem('club.t3d')!=='0'}catch(e){return true}};
T3.setEnabled=v=>{try{localStorage.setItem('club.t3d',v?'1':'0')}catch(e){}};
// 第一次用到才載入 three.js（約 670KB），首頁不受影響
T3.load=()=>loading||(loading=new Promise((res,rej)=>{if(window.THREE)return res(window.THREE);
  const s=document.createElement('script');s.src='games/three.min.js';s.onload=()=>window.THREE?res(window.THREE):rej(new Error('three'));s.onerror=()=>{loading=null;rej(new Error('three load'))};document.head.appendChild(s)}));

// ---------- 材質：用 canvas 畫牌面，牌面完全不透明 ----------
const SUITS=['♣','♦','♥','♠'],RN=r=>({11:'J',12:'Q',13:'K',14:'A'}[r]||String(r));
const texCache=new Map();
function canvasTex(key,w,h,draw){if(texCache.has(key))return texCache.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;texCache.set(key,t);return t}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function faceTex(c){return canvasTex('f'+c.r+'.'+c.s,320,448,(g,w,h)=>{
  const red=c.s===1||c.s===2,ink=red?'#a3362a':'#2a2522';
  const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#fbf7ee');grd.addColorStop(1,'#efe6d3');g.fillStyle=grd;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(120,100,70,.35)';g.lineWidth=4;rr(g,8,8,w-16,h-16,22);g.stroke();
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  const serif='"Noto Serif TC",Georgia,serif';
  g.font=`900 92px ${serif}`;g.fillText(RN(c.r),58,72);g.font='70px serif';g.fillText(SUITS[c.s],58,146);
  g.save();g.translate(w,h);g.rotate(Math.PI);g.font=`900 92px ${serif}`;g.fillText(RN(c.r),58,72);g.font='70px serif';g.fillText(SUITS[c.s],58,146);g.restore();
  if(c.r>=11&&c.r<=13){g.strokeStyle=ink;g.lineWidth=5;rr(g,92,112,w-184,h-224,16);g.stroke();g.fillStyle=red?'rgba(163,54,42,.08)':'rgba(42,37,34,.07)';g.fill();
    g.fillStyle='#c9a45c';g.font='60px serif';g.fillText('♛',w/2,170);g.fillStyle=ink;g.font=`900 130px ${serif}`;g.fillText(RN(c.r),w/2,h/2+20);g.font='60px serif';g.fillText(SUITS[c.s],w/2,h-160)}
  else if(c.r===14){g.font='190px serif';g.fillText(SUITS[c.s],w/2,h/2+8)}
  else{g.font='120px serif';g.fillText(SUITS[c.s],w/2,h/2+6);g.font=`900 54px ${serif}`;g.globalAlpha=.18;g.fillText(RN(c.r),w/2,h/2+100);g.globalAlpha=1}})}
function backTex(){const K=window.Skins,sk=K?K.current():'classic';if(sk!=='classic')return canvasTex('back-'+sk,320,448,(g,w,h)=>K.paint(g,w,h,sk));
  return canvasTex('back',320,448,(g,w,h)=>{
  g.fillStyle='#f3ecdc';g.fillRect(0,0,w,h);const grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#86402f');grd.addColorStop(1,'#4f221c');g.fillStyle=grd;rr(g,20,20,w-40,h-40,18);g.fill();
  g.save();rr(g,20,20,w-40,h-40,18);g.clip();g.strokeStyle='rgba(255,226,180,.14)';g.lineWidth=2;
  for(let i=-h;i<w+h;i+=18){g.beginPath();g.moveTo(i,0);g.lineTo(i+h*.6,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h*.6,0);g.stroke()}g.restore();
  g.strokeStyle='#c9a45c';g.lineWidth=4;rr(g,32,32,w-64,h-64,12);g.stroke();
  g.fillStyle='#c9a45c';g.font='900 46px "Noto Serif TC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('牌',w/2,h/2)})}
function feltTex(color,label){return canvasTex('felt'+color+label,1024,640,(g,w,h)=>{
  const grd=g.createRadialGradient(w/2,h*.42,40,w/2,h/2,w*.62);grd.addColorStop(0,shade(color,1.25));grd.addColorStop(1,shade(color,.72));g.fillStyle=grd;g.fillRect(0,0,w,h);
  const id=g.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*14;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);
  if(label){g.strokeStyle='rgba(240,220,170,.32)';g.lineWidth=3;g.beginPath();g.ellipse(w/2,h*.36,w*.42,h*.5,0,.18*Math.PI,.82*Math.PI);g.stroke();
    g.fillStyle='rgba(240,220,170,.36)';g.font='700 28px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillText(label,w/2,h*.93)}})}
function shade(hex,k){const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function chipTex(color){return canvasTex('chip'+color,256,256,(g,w,h)=>{g.fillStyle=color;g.beginPath();g.arc(128,128,128,0,7);g.fill();
  g.fillStyle='#f6efe0';for(let i=0;i<8;i++){g.save();g.translate(128,128);g.rotate(i*Math.PI/4);g.fillRect(-12,-128,24,34);g.restore()}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.beginPath();g.arc(128,128,78,0,7);g.stroke()})}
function chipSideTex(color){return canvasTex('chs'+color,256,16,(g,w,h)=>{g.fillStyle=color;g.fillRect(0,0,w,h);g.fillStyle='#f6efe0';for(let i=0;i<8;i++)g.fillRect(i*32+4,0,12,h)})}

// ---------- 形狀 ----------
const CW=1.2,CH=1.68,CT=.02;
function roundShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function planeUV(geo,w,h){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);uv.needsUpdate=true;return geo}
let G=null;
function geos(){if(G)return G;const sh=roundShape(CW,CH,.09);
  G={face:planeUV(new THREE.ShapeGeometry(sh,6),CW,CH),edge:new THREE.ExtrudeGeometry(sh,{depth:CT,bevelEnabled:false,curveSegments:6}),
     chip:new THREE.CylinderGeometry(.4,.4,.08,32)};
  G.edge.rotateX(-Math.PI/2);G.edge.translate(0,-CT/2,0);return G}
function makeCard(c){const g=geos();const grp=new THREE.Group();
  const edge=new THREE.Mesh(g.edge,new THREE.MeshStandardMaterial({color:0xe9e0cc,roughness:.7}));edge.castShadow=true;edge.receiveShadow=true;
  const front=new THREE.Mesh(g.face,new THREE.MeshStandardMaterial({map:c?faceTex(c):backTex(),roughness:.55}));front.rotation.x=-Math.PI/2;front.position.y=CT/2+.001;
  const back=new THREE.Mesh(g.face,new THREE.MeshStandardMaterial({map:backTex(),roughness:.55}));back.rotation.x=Math.PI/2;back.rotation.z=Math.PI;back.position.y=-CT/2-.001;
  grp.add(edge,front,back);grp.userData={front,card:c};return grp}
const CHIPC=[[5000,'#3b3b3b'],[1000,'#8a6a2e'],[500,'#5d4a7a'],[100,'#2f4c45'],[50,'#9a3a2d'],[10,'#6b7d8a']];
function chipList(v){const out=[];let x=v;for(const [d,c] of CHIPC){while(x>=d&&out.length<14){out.push(c);x-=d}}if(!out.length&&v>0)out.push(CHIPC[5][1]);return out}
function makeStack(v){const g=geos();const grp=new THREE.Group();chipList(v).forEach((c,i)=>{
  const m=new THREE.Mesh(g.chip,[new THREE.MeshStandardMaterial({map:chipSideTex(c),roughness:.5}),new THREE.MeshStandardMaterial({map:chipTex(c),roughness:.45}),new THREE.MeshStandardMaterial({map:chipTex(c),roughness:.45})]);
  m.position.y=.04+i*.082;m.rotation.y=i*.7;m.castShadow=true;m.receiveShadow=true;grp.add(m)});return grp}

// ---------- 動畫 ----------
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(sc,obj,to,ms,arc,onDone){return new Promise(res=>{const from={x:obj.position.x,y:obj.position.y,z:obj.position.z,rx:obj.rotation.x,ry:obj.rotation.y,rz:obj.rotation.z};
  const t0=performance.now();sc.anims.add(now=>{const k=Math.min(1,(now-t0)/ms),e=ease(k);
    for(const a of['x','y','z'])if(to[a]!=null)obj.position[a]=from[a]+(to[a]-from[a])*e;
    if(arc)obj.position.y+=Math.sin(Math.PI*e)*arc;
    for(const [a,b] of[['rx','x'],['ry','y'],['rz','z']])if(to[a]!=null)obj.rotation[b]=from[a]+(to[a]-from[a])*e;
    if(k>=1){onDone&&onDone();res();return false}return true});sc.kick()})}

// ---------- 場景 ----------
T3.table=(opt)=>{
  const THREE=window.THREE;const wrap=document.createElement('div');wrap.className='t3wrap';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  wrap.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const TW=opt.w||8,TD=opt.d||5;
  const cam=new THREE.PerspectiveCamera(34,1,.1,100);
  // 燈：頂上一盞暖色吊燈＋柔和環境光
  scene.add(new THREE.HemisphereLight(0xfff1dc,0x2a1f18,.75));
  const key=new THREE.SpotLight(0xffe7c2,60,30,.62,.55,1.6);key.position.set(.6,9,2.4);key.target.position.set(0,0,.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.radius=4;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xbfd2ff,.35);rim.position.set(-6,4,-6);scene.add(rim);
  // 桌面：圓角絨布＋木頭桌緣
  const felt=new THREE.Mesh(planeUV(new THREE.ShapeGeometry(roundShape(TW,TD,1.1),24),TW,TD),new THREE.MeshStandardMaterial({map:feltTex(opt.felt||'#7a2f27',opt.label||''),roughness:.95}));
  felt.rotation.x=-Math.PI/2;felt.receiveShadow=true;scene.add(felt);
  const railShape=roundShape(TW+.9,TD+.9,1.5);railShape.holes.push(roundShape(TW,TD,1.1));
  const rail=new THREE.Mesh(new THREE.ExtrudeGeometry(railShape,{depth:.22,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:4,curveSegments:24}),new THREE.MeshStandardMaterial({color:0x5b3a26,roughness:.45,metalness:.05}));
  rail.rotation.x=-Math.PI/2;rail.position.y=-.02;rail.castShadow=true;rail.receiveShadow=true;scene.add(rail);
  const trim=new THREE.Mesh(new THREE.TorusGeometry(1,.012,6,4),new THREE.MeshStandardMaterial({color:0xc9a45c,metalness:.8,roughness:.3}));trim.visible=false;scene.add(trim);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.25}));floor.rotation.x=-Math.PI/2;floor.position.y=-.6;floor.receiveShadow=true;scene.add(floor);
  // 區域標記（例如射龍門兩柱中間的光帶）
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xe0b65a,transparent:true,opacity:0,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.y=.004;scene.add(glow);
  const sc={wrap,anims:new Set(),objs:new Map(),running:false,dead:false};
  let W=0,Hh=0,shake=0;
  function fit(){const r=wrap.getBoundingClientRect();const w=Math.max(10,Math.round(r.width)),h=Math.max(10,Math.round(r.height));if(w===W&&h===Hh)return;W=w;Hh=h;renderer.setSize(w,h,false);cam.aspect=w/h;
    // 讓整張桌子剛好塞進畫面：窄螢幕就拉遠、抬高
    // 用桌緣八個角實際投影到畫面上的範圍來調距離和中心，桌子剛好填滿畫面
    const tilt=opt.tilt||.95,ex=TW/2+.6,ez=TD/2+.6,pts=[];for(const x of[-ex,ex])for(const z of[-ez,ez])for(const y of[0,.34])pts.push(new THREE.Vector3(x,y,z));
    let dist=12,cz=0;const v=new THREE.Vector3();
    for(let it=0;it<6;it++){cam.position.set(0,Math.sin(tilt)*dist,Math.cos(tilt)*dist+cz);cam.lookAt(0,0,cz);cam.updateMatrixWorld();cam.updateProjectionMatrix();
      let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){v.copy(p).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
      const k=Math.max((x1-x0)/2,(y1-y0)/2)/.97;dist*=k;
      // 垂直置中：把畫面中心往桌子中間移
      const mid=(y0+y1)/2;cz-=mid*dist*.35}
    sc.kick()}
  const ro=new ResizeObserver(fit);ro.observe(wrap);
  function frame(now){if(sc.dead)return;for(const a of[...sc.anims])if(!a(now))sc.anims.delete(a);
    if(shake>0){shake*=.86;if(shake<.002)shake=0}const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;cam.position.x+=sx;cam.position.y+=sy;
    renderer.render(scene,cam);cam.position.x-=sx;cam.position.y-=sy;
    if(sc.anims.size||shake>0)requestAnimationFrame(frame);else sc.running=false}
  sc.kick=()=>{if(sc.running||sc.dead)return;sc.running=true;requestAnimationFrame(frame)};
  sc.shake=(amt=.12)=>{shake=amt;sc.kick()};
  sc.attach=el=>{if(wrap.parentNode!==el)el.appendChild(wrap);W=0;fit()};
  // 桌上光帶：x 位置、寬度、深度
  sc.band=(on,x=0,w=1,z=0,d=1.6)=>{glow.scale.set(w,d,1);glow.position.x=x;glow.position.z=z;const from=glow.material.opacity,to=on?.16:0;if(from===to)return;const t0=performance.now();sc.anims.add(now=>{const k=Math.min(1,(now-t0)/400);glow.material.opacity=from+(to-from)*k;return k<1});sc.kick()};
  // 牌：spec = {id, card(null=牌背), x, z, up(是否正面), ry}
  sc.syncCards=(list,from={x:TW/2-.6,z:-TD/2+.5})=>{const want=new Set(list.map(s=>s.id));
    for(const [id,o] of sc.objs)if(o.userData.kind==='card'&&!want.has(id)){sc.objs.delete(id);tween(sc,o,{x:-TW/2+.6,z:-TD/2+.5,y:.3,ry:.5},420,.25,()=>scene.remove(o))}
    list.forEach((s,i)=>{let o=sc.objs.get(s.id);const key=s.card?s.card.r+'.'+s.card.s:'?';
      if(o&&o.userData.key!==key&&s.card&&o.userData.card){scene.remove(o);sc.objs.delete(s.id);o=null}
      if(!o){o=makeCard(s.card);o.userData.kind='card';o.userData.key=key;o.position.set(from.x,.25,from.z);o.rotation.set(0,.6,Math.PI);scene.add(o);sc.objs.set(s.id,o);
        setTimeout(()=>tween(sc,o,{x:s.x,z:s.z,y:s.y??.01,ry:s.ry||0,rz:s.up?0:Math.PI},560,.5),(s.order??i)*140)}
      else{if(s.card&&!o.userData.card){o.userData.front.material.map=faceTex(s.card);o.userData.front.material.needsUpdate=true;o.userData.card=s.card;o.userData.key=key}
        const flip=(o.rotation.z>1)!==!s.up;tween(sc,o,{x:s.x,z:s.z,y:s.y??.01,ry:s.ry||0,rz:s.up?0:Math.PI},flip?640:300,flip?.9:0)}});sc.kick()};
  // 籌碼堆：spec = {id, v, x, z}；from 指定新堆從哪裡滑進來
  sc.syncChips=list=>{const want=new Set(list.map(s=>s.id));
    for(const [id,o] of sc.objs)if(o.userData.kind==='chip'&&!want.has(id)){sc.objs.delete(id);const to=o.userData.out||{x:0,z:-TD/2-.2};tween(sc,o,{x:to.x,z:to.z,y:.2},500,.4,()=>scene.remove(o))}
    for(const s of list){let o=sc.objs.get(s.id);
      if(o&&o.userData.v!==s.v){scene.remove(o);sc.objs.delete(s.id);const n=makeStack(s.v);n.position.copy(o.position);n.userData={kind:'chip',v:s.v,out:s.out};scene.add(n);sc.objs.set(s.id,n);o=n}
      if(!o){o=makeStack(s.v);o.userData={kind:'chip',v:s.v,out:s.out};const f=s.from||{x:s.x,z:TD/2+.6};o.position.set(f.x,.3,f.z);scene.add(o);sc.objs.set(s.id,o)}
      o.userData.out=s.out;tween(sc,o,{x:s.x,z:s.z,y:0},460,.3)}sc.kick()};
  // 點桌上的東西：回傳被點到的 id
  const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
  renderer.domElement.addEventListener('click',e=>{if(!opt.onPick)return;const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pt,cam);
    const hits=ray.intersectObjects([...sc.objs.values()],true);if(!hits.length)return;let o=hits[0].object;while(o&&!sc.objs.has([...sc.objs].find(([k,v])=>v===o)?.[0]))o=o.parent;
    const id=[...sc.objs].find(([k,v])=>v===o)?.[0];if(id)opt.onPick(id)});
  sc.dispose=()=>{sc.dead=true;ro.disconnect();renderer.dispose();wrap.remove()};
  // GPU 掉了（手機切到背景很久）就退回平面版
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();opt.onLost&&opt.onLost()});
  fit();return sc};
// 每個遊戲共用的接法：get 回傳已建好的場景（還沒好就回 null 並開始載入，好了呼叫 onReady）
const scenes={},failed={};
T3.get=(id,opt,onReady)=>{if(!T3.enabled()||failed[id])return null;if(scenes[id])return scenes[id];
  if(!scenes['_l'+id]){scenes['_l'+id]=1;T3.load().then(()=>{try{scenes[id]=T3.table({...opt,onLost:()=>{failed[id]=true;delete scenes[id];onReady&&onReady()}});onReady&&onReady()}catch(e){failed[id]=true}}).catch(()=>{failed[id]=true})}
  return null};
T3.toggleHTML=()=>T3.supported?`<button class="b3" data-t3t style="min-height:38px;font-size:14px">3D 牌桌：${T3.enabled()?'開':'關'}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-t3t]');if(!b)return;T3.setEnabled(!T3.enabled());window.dispatchEvent(new HashChangeEvent('hashchange'))});
window.Hub3D=T3;
})();
