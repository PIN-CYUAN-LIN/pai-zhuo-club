// 牌背外觀：每款都用 canvas 畫一次，平面牌（CSS 變數 --skin-back）、3D 牌桌（t3d.js 的 backTex）和外觀頁預覽共用同一張圖。
// soon:1 是還沒開放的款式，只能預覽和登記想要，不能裝備。要開賣之前，擁有紀錄必須由伺服器寫入。
(function(){
const TAU=Math.PI*2;
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// 共同外框：象牙白邊、底色、細框；inner 畫中間圖案
function frame(g,w,h,c1,c2,line,inner){g.fillStyle='#f6efe0';g.fillRect(0,0,w,h);
  g.save();rr(g,18,18,w-36,h-36,16);g.clip();const b=g.createLinearGradient(0,0,w*.6,h);b.addColorStop(0,c1);b.addColorStop(1,c2);g.fillStyle=b;g.fillRect(0,0,w,h);inner();g.restore();
  g.strokeStyle=line;g.lineWidth=5;rr(g,18,18,w-36,h-36,16);g.stroke();g.lineWidth=2;rr(g,30,30,w-60,h-60,10);g.stroke()}
const LIST=[
  {id:'classic',name:'勃根地',d:'原本的酒紅牌背',mj:null},
  {id:'sea',name:'夜海',d:'深藍底，金線海浪',mj:['#2f5878','#16304a','#0e2136'],
    draw(g,w,h){frame(g,w,h,'#234a69','#0f2539','#d2ab62',()=>{const R=40;g.lineWidth=2.6;
      for(let r=0,y=10;y<h+R*2;r++,y+=R*.5)for(let x=(r%2?0:R)-R;x<w+R;x+=R*2){g.fillStyle='#1a3b57';g.beginPath();g.arc(x,y,R,Math.PI,TAU);g.fill();
        [1,.7,.4].forEach((k,i)=>{g.strokeStyle=`rgba(222,186,116,${[.85,.55,.4][i]})`;g.beginPath();g.arc(x,y,R*k-2,Math.PI,TAU);g.stroke()})}})}},
  {id:'xuan',name:'玄金',d:'墨黑底，放射金紋',soon:1,mj:['#3a3632','#1b1917','#0d0c0b'],
    draw(g,w,h){frame(g,w,h,'#2b2825','#100f0e','#d8b163',()=>{const cx=w/2,cy=h/2;
      for(let i=0;i<48;i++){const a=i/48*TAU,long=i%2===0;g.strokeStyle=long?'rgba(224,188,112,.8)':'rgba(224,188,112,.32)';g.lineWidth=long?3:2;g.beginPath();g.moveTo(cx+Math.cos(a)*66,cy+Math.sin(a)*66);g.lineTo(cx+Math.cos(a)*300,cy+Math.sin(a)*300);g.stroke()}
      g.fillStyle='#191715';g.beginPath();g.arc(cx,cy,66,0,TAU);g.fill();g.strokeStyle='#e0bc70';[66,56,20].forEach((r,i)=>{g.lineWidth=[5,2,3][i];g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke()});
      g.lineWidth=2.5;for(let i=0;i<8;i++){g.save();g.translate(cx,cy);g.rotate(i*TAU/8);g.beginPath();g.ellipse(0,-37,8,16,0,0,TAU);g.stroke();g.restore()}})}},
  {id:'ink',name:'山水',d:'宣紙底，水墨遠山',soon:1,mj:['#77817c','#4b5552','#2f3735'],
    draw(g,w,h){frame(g,w,h,'#ece4d0','#d9cfb8','#6b655a',()=>{g.fillStyle='#b8503c';g.beginPath();g.arc(w*.68,h*.25,30,0,TAU);g.fill();
      const hill=(y,amp,col,p)=>{g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4){const t=x/w;g.lineTo(x,y-amp*Math.pow(Math.abs(Math.sin(t*4.2+p)),1.6)-amp*.22*Math.sin(t*15+p*2))}g.lineTo(w,h);g.closePath();const k=g.createLinearGradient(0,y-amp,0,y+90);k.addColorStop(0,col);k.addColorStop(1,'rgba(226,217,196,.95)');g.fillStyle=k;g.fill()};
      hill(250,90,'rgba(96,108,108,.55)',.4);hill(320,86,'rgba(66,78,80,.72)',2.1);hill(402,70,'rgba(34,42,45,.92)',1.2);
      g.strokeStyle='#3a4144';g.lineWidth=3;g.lineCap='round';[[84,104],[116,86],[128,120]].forEach(([x,y])=>{g.beginPath();g.moveTo(x-12,y-5);g.quadraticCurveTo(x-5,y-8,x,y);g.quadraticCurveTo(x+5,y-8,x+12,y-5);g.stroke()})})}},
  {id:'plum',name:'紅梅',d:'胭脂底，梅枝滿開',soon:1,mj:['#a34a55','#6c2531','#48151f'],
    draw(g,w,h){frame(g,w,h,'#8f3543','#561c28','#e3bd84',()=>{g.strokeStyle='#2f1216';g.lineCap='round';
      const br=(p,lw)=>{g.lineWidth=lw;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
      br([40,440,70,300,170,250],13);br([170,250,235,215,255,90],8);br([110,290,60,210,95,110],7);br([200,228,270,240,300,205],6);br([72,360,150,370,215,345],7);
      const fl=(x,y,r)=>{for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;g.fillStyle='#f6dcd6';g.beginPath();g.arc(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,0,TAU);g.fill()}g.fillStyle='#d98a8d';g.beginPath();g.arc(x,y,r*.34,0,TAU);g.fill();g.fillStyle='#e8c170';for(let i=0;i<5;i++){const a=i*TAU/5;g.beginPath();g.arc(x+Math.cos(a)*r*.36,y+Math.sin(a)*r*.36,r*.08,0,TAU);g.fill()}};
      [[252,96,30],[92,112,27],[172,246,34],[232,172,20],[70,196,18],[282,212,22],[214,344,30],[128,366,19],[76,300,20]].forEach(f=>fl(...f));
      g.fillStyle='#f0c3bf';[[150,140],[196,96],[120,60],[250,290],[170,318],[262,392]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,6,0,TAU);g.fill()})})}}
];
const get=id=>LIST.find(s=>s.id===id),url={};
function paint(g,w,h,id){const s=get(id);g.save();g.scale(w/320,h/448);s.draw(g,320,448);g.restore()}
function img(id){if(!url[id]){const c=document.createElement('canvas');c.width=320;c.height=448;paint(c.getContext('2d'),320,448,id);url[id]=c.toDataURL('image/png')}return url[id]}
// 存檔裡的值不可信（舊版、別的裝置、還沒開放的款式），認不得就用原本的
function current(){let v='classic';try{v=JSON.parse(localStorage.getItem('club.skin'))}catch(e){}const s=get(v);return s&&(!s.soon||has(s.id))?s.id:'classic'}
// 買過的款式：以伺服器回來的為準，記一份在本機，打開網頁時不用等
function owned(){try{const a=JSON.parse(localStorage.getItem('club.own'));return Array.isArray(a)?a:[]}catch(e){return []}}
const has=id=>!!window.GEM_API&&owned().includes(id);
function setOwned(a){try{localStorage.setItem('club.own',JSON.stringify(a))}catch(e){}apply()}
function apply(){const id=current(),s=get(id),r=document.documentElement;if(r.dataset.skin===id)return;r.dataset.skin=id;
  if(id==='classic')['--skin-back','--mjb1','--mjb2','--mjb3'].forEach(k=>r.style.removeProperty(k));
  else{r.style.setProperty('--skin-back',`url(${img(id)})`);s.mj.forEach((c,i)=>r.style.setProperty('--mjb'+(i+1),c))}}
window.Skins={LIST,get,paint,img,current,apply,has,setOwned};
apply();
})();
