{ // 引擎：捲動→深度、探照燈、點擊、繪本、日誌
const $=i=>document.getElementById(i),S=SEA,env=S.env||{},MAX=10935;
const cv=$('sea'),CPU={willReadFrequently:true},c=cv.getContext('2d',CPU),dark=document.createElement('canvas'),dc=dark.getContext('2d',CPU);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,snd=env.sound||{},sfx=n=>{try{sndOn&&snd.play&&snd.play(n)}catch{}};
const ZONES=[[0,'陽光照得到的海'],[200,'暮光層'],[1000,'永遠的黑夜'],[4000,'深淵平原'],[6000,'海溝']];
const zoneOf=d=>ZONES.findLast(z=>d>=z[0])||ZONES[0];
let W,H,dpr,sndOn=false,Q=1;
const L=[...S.list].sort((a,b)=>a.depth-b.depth),M=[...S.marks].sort((a,b)=>a.depth-b.depth);
const all=[...L.map(o=>({o,kind:'c'})),...M.map(o=>({o,kind:'m'}))].sort((a,b)=>a.o.depth-b.o.depth||(a.kind>b.kind?1:-1));

// ---- 深度軸：依物件排距離，中間線性內插 ----
let A=[],YM=0;
function layout(){
 const small=W<760,k=small?.62:1;let y=0,ci=0,last=null;A=[[0,0]];
 all.forEach((a,i)=>{const o=a.o,l=(o.len||150)*k;a.scale=Math.min(l,W*(a.kind=='c'?.62:.34))/200;
  const need=last?(a.kind!=last.kind?(small?250:210):(small?330:400))+(a.scale+last.scale)*(a.kind!=last.kind?26:52):330;
  y=o.depth<=3?Math.max(y,1):y+need;a.y=o.depth<=3?-H*.1:y;
  if(o.depth>A.at(-1)[0])A.push([o.depth,y]);
  if(a.kind=='c'){a.side=ci++%2?-1:1;a.x=o.move=='sit'?(a.side>0?.76:.24):(a.side>0?.62:.38)}
  last=a});
 // 標尺放在最近生物的對側
 all.forEach((a,i)=>{if(a.kind!='m')return;const n=all.slice(i+1).find(b=>b.kind=='c')||all.slice(0,i).findLast(b=>b.kind=='c');a.side=n?-n.side:a.o.side=='left'?-1:1;a.x=a.side>0?(small?.76:.83):(small?.24:.17)});
 if(A.at(-1)[0]<MAX)A.push([MAX,y+300]);YM=A.at(-1)[1];
 $('space').style.height=YM+start()+H+'px';
}
const start=()=>H*.12;                               // 起始時海面位在畫面偏下
const depthAt=y=>{if(y<=0)return y/60;let i=1;while(i<A.length-1&&A[i][1]<y)i++;const a=A[i-1],b=A[i];return Math.min(MAX,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1))};
const cam=()=>scrollY-start();

// ---- 指標 ----
const P={x:0,y:0,lx:0,ly:0,t:-9,in:false};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.t=T;P.in=true},{passive:true});
addEventListener('pointerdown',e=>{P.x=e.clientX;P.y=e.clientY;P.t=T;P.in=true},{passive:true});

function resize(){const keep=W?depthAt(cam()):null;W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5,1700/Math.max(W,900))*Q;const lh=cv.clientHeight||H;cv.width=W*dpr;cv.height=lh*dpr;H=lh;dark.width=W/3|0;dark.height=H/3|0;layout();
 if(!P.in){P.x=P.lx=W*.62;P.y=P.ly=H*.5}if(keep>1)scrollTo(0,yOf(keep)+start())}
const yOf=d=>{let i=1;while(i<A.length-1&&A[i][0]<d)i++;const a=A[i-1],b=A[i];return a[1]+(b[1]-a[1])*(d-a[0])/(b[0]-a[0]||1)};
const smooth=(a,b,v)=>{v=S.clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};

// ---- 岩台 ----
function ledge(a,x,y,l){const s=a.side,far=s>0?W+40:-40,d=a.o.depth,r=i=>S.rnd(d*.37+i),near=x-s*l*.6,p=[[near,y+8]];
 const C=d<60?['#7fc4bb','#2f7f8c','#123f5c']:d<1000?['#a99bd6','#54478f','#1c1a4a']:d<4000?['#a7a3b8','#4b4c6b','#171a33']:['#c3c2ae','#5d6a68','#1a2730'];
 for(let i=1;i<=7;i++)p.push([S.lerp(near,far,i/7),y+r(i)*7-2]);for(let i=9;i>=0;i--)p.push([S.lerp(near+s*l*.1,far,i/9),y+22+i*i*1.5+r(i+9)*24]);
 S.blob(c,p,true);const G=c.createLinearGradient(0,y,0,y+130);G.addColorStop(0,C[0]);G.addColorStop(.1,C[1]);G.addColorStop(1,C[2]);c.fillStyle=G;c.fill();
 c.save();c.clip();c.lineCap='round';for(let i=0;i<46;i++){const u=S.lerp(near,far,r(i+20)),v=y+4+r(i+90)*r(i+91)*130,q=8+r(i+160)*24;c.strokeStyle=i%4?'rgba(6,12,32,.2)':'rgba(235,240,230,.16)';c.lineWidth=2+r(i+230)*4;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+s*q*.5,v+3,u+s*q,v+7+r(i)*9);c.stroke()}
 c.restore();c.lineCap='butt'}

function pose(a,t,camY){const o=a.o,ph=S.rnd(o.depth+3)*6,q=calm?t*.2:t;let x=a.x*W,y=a.y-camY+H/2,f=a.side>0?-1:1,r=0;
 if(a.kind=='m'){f=1;y+=Math.sin(q*.5+ph)*4}
 else if(o.move=='swim'||o.move=='school'){const w=.13+S.rnd(o.depth)*.06;x+=Math.sin(q*w+ph)*W*.13;f=S.clamp(Math.cos(q*w+ph)*7,-1,1);if(Math.abs(f)<.12)f=f<0?-.12:.12;y+=Math.sin(q*.6+ph)*10;r=Math.sin(q*.6+ph+1)*.05*Math.sign(f)}
 else if(o.move=='drift'){x+=Math.sin(q*.22+ph)*W*.04;y+=Math.sin(q*.45+ph)*16;r=Math.sin(q*.3+ph)*.05}
 return{x,y,f,r}}
const COP=[[0,0,1],[-.9,-.5,.62],[-1.05,.45,.7],[.8,.6,.55],[-1.9,.05,.5]];
function body(a,p,fn,t){const n=a.o.move=='school'?COP.length:1;for(let i=n-1;i>=0;i--){const[ox,oy,k]=COP[i],s=a.scale*k;c.save();c.translate(p.x+ox*a.scale*150*Math.sign(p.f),p.y+oy*a.scale*150);c.rotate(p.r);c.scale(s*p.f,s);try{fn.call(a.o,c,t+i*.7)}catch(e){}c.restore()}}

// 進站先在背景畫好各層岩壁，一次一張
function warm(){let more=false;const t=performance.now();try{do more=env.warm?env.warm(W,H)!==false:false;while(more&&performance.now()-t<12)}catch{}if(more)setTimeout(warm,book.open?200:24);else{warm.done=true;warm.ms=Math.round(performance.now())}}
let T=0,last=0,slow=0,hot=null,shown=[],curD=0,target=null;
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000);const raw=ms-last;last=ms;if(document.hidden)return;
 if(book.open){sceneFrame(dt,raw);return}
 T+=dt;if(raw>30&&warm.done)slow++;else slow=Math.max(0,slow-1);if(slow>70&&Q>.6){Q*=.8;slow=0;resize()}
 const cy=cam(),d=depthAt(cy);curD=d;
 P.lx+=(P.x-P.lx)*.16;P.ly+=(P.y-P.ly)*.16;
 const idle=!P.in,lx=idle?W/2+Math.sin(T*.5)*W*.24:P.lx,ly=idle?H/2+Math.sin(T*.37)*H*.16:P.ly;
 c.setTransform(dpr,0,0,dpr,0,0);
 const ppm=Math.abs(d)>.01?cy/d:60;
 if(env.back)env.back(c,W,H,d,T,ppm);else S.bg(c,W,H,['#1b6a8f','#08283f']);
 const dk=smooth(120,900,d)*.95,R=Math.max(170,Math.min(W,H)*.44);shown=[];
 for(const a of all){const sy=a.y-cy+H/2,m=a.scale*(a.o.move=='sit'?190:130)+60;if(sy<-m||sy>H+m)continue;const p=pose(a,T,cy);a.p=p;shown.push(a);
  if(a.kind=='c'&&a.o.move=='sit')ledge(a,p.x,p.y,a.scale*200);body(a,p,a.o.draw,T)}
 if(env.front)env.front(c,W,H,d,T);
 if(dk>.01){const w=dark.width,h=dark.height,k=w/W;dc.globalCompositeOperation='source-over';dc.clearRect(0,0,w,h);dc.fillStyle=`rgba(1,5,14,${dk})`;dc.fillRect(0,0,w,h);dc.globalCompositeOperation='destination-out';
  const G=dc.createRadialGradient(lx*k,ly*k,0,lx*k,ly*k,R*k);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(.62,'rgba(0,0,0,.92)');G.addColorStop(1,'rgba(0,0,0,0)');dc.fillStyle=G;dc.fillRect(0,0,w,h);c.drawImage(dark,0,0,W,H);
  c.globalCompositeOperation='lighter';S.glowDot(c,lx,ly,R,'255,226,160',.1*dk);for(const a of shown)if(a.o.glow)body(a,a.p,a.o.glow,T);c.globalCompositeOperation='source-over'}
 // 標籤
 hot=null;let best=1e9;for(const a of shown){const cyo=a.p.y-(a.o.move=='sit'?a.scale*50:0),dx=P.x-a.p.x,dy=P.y-cyo,q=Math.hypot(dx/(a.scale*100+22),dy/(a.scale*62+26));if(P.in&&q<1.05&&q<best){best=q;hot=a}}
 for(const a of shown){const cyo=a.p.y-(a.o.move=='sit'?a.scale*50:0),near=1-smooth(R*.55,R*1.05,Math.hypot(lx-a.p.x,ly-cyo)),al=Math.max(1-dk*1.1,near);
  const px=W<760?16:18,ly2=a.o.move=='sit'?a.p.y+24:Math.min(a.p.y+a.scale*78+24,H-30),lxx=S.clamp(a.p.x,90,W-100);
  if(al>.04){c.globalAlpha=al;if(a.kind=='c'){S.text(c,a.o.name,lxx,ly2,px+(hot==a?2:0),hot==a?'#ffd15c':'#fff');S.text(c,a.o.tag,lxx,ly2+px*1.35,px*.8,'#d9f2f2')}else{S.text(c,a.o.name,lxx,ly2,px*.9,'#cfe6ee');S.text(c,a.o.depth.toLocaleString()+' 公尺',lxx,ly2+px*1.2,px*.78,'#cfe6ee')}c.globalAlpha=1}
  else if(a.kind=='c'){const k=(T*.7+S.rnd(a.o.depth))%1;c.strokeStyle=`rgba(255,220,130,${(1-k)*.6})`;c.lineWidth=2;c.beginPath();c.arc(a.p.x,cyo,5+k*20,0,7);c.stroke();S.glowDot(c,a.p.x,cyo,9,'255,220,130',.7)}}
 cv.classList.toggle('hit',!!hot);
 const D=Math.max(0,Math.round(d));$('dep').textContent=D.toLocaleString();$('atm').textContent=d>1?`水壓約 ${Math.round(1+d*(1.0055+2.48e-6*d)/10.1325).toLocaleString()} 大氣壓`:'';const Z=zoneOf(d);$('zone').textContent=d>1?Z[1]:'';if(frame.z!==Z){if(frame.z&&d>1&&Z[0]>(frame.z[0])){const b=$('band');b.querySelector('b').textContent=Z[1];b.querySelector('span').textContent=Z[0].toLocaleString()+' 公尺';b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}frame.z=Z}
 $('hud').style.opacity=d>.5?1:0;$('sub').style.top=S.clamp(cy/YM,0,1)*100+'%';
 const end=cy>YM-60;$('end').hidden=!end;$('dive').hidden=end;if(end&&!frame.end){sfx('bottom');endText();$('band').classList.remove('go')}frame.end=end;
 $('diveT').textContent=d<.5?'開始下潛':'下一隻';if(sndOn&&snd.depth)try{snd.depth(Math.max(0,d))}catch{}
 if(target!=null){const n=scrollY+(target-scrollY)*(1-Math.exp(-dt*2.6));if(Math.abs(target-n)<1.2){scrollTo(0,target);target=null}else scrollTo(0,n+(target>scrollY?.6:-.6))}}
for(const e of['wheel','touchstart','keydown'])addEventListener(e,()=>target=null,{passive:true});
const go=y=>{y=S.clamp(y,0,YM+start());if(calm){scrollTo(0,y)}else target=y};

$('dive').onclick=()=>{const cy=cam(),n=all.find(a=>a.kind=='c'&&a.y>cy+40);go((n?n.y+(n.o.move=='sit'?-40:0):YM)+start());sfx('ping');if(!sndOn&&!localTry('mute'))toggleSnd(true)};
$('up').onclick=()=>{calm?scrollTo(0,0):(target=0)};
const localTry=(k,v)=>{try{if(v===undefined)return localStorage.getItem('dive-'+k);localStorage.setItem('dive-'+k,v)}catch{}};
function toggleSnd(on){sndOn=on;$('snd').setAttribute('aria-pressed',on);try{if(on&&!toggleSnd.s){toggleSnd.s=1;snd.start&&snd.start()}snd.mute&&snd.mute(!on)}catch{}}
$('snd').onclick=()=>{toggleSnd(!sndOn);localTry('mute',sndOn?'':'1')};

// ---- 點海 ----
cv.addEventListener('click',e=>{P.x=e.clientX;P.y=e.clientY;let b=null,bq=1.15;for(const a of shown){const y=a.p.y-(a.o.move=='sit'?a.scale*50:0),q=Math.hypot((P.x-a.p.x)/(a.scale*100+26),(P.y-y)/(a.scale*62+44));if(q<bq){bq=q;b=a}}
 $('tip').hidden=true;if(!b)return;if(b.kind=='c')openBook(b.o);else showTip(b)});
function showTip(a){const t=$('tip'),o=a.o;t.textContent='';const b=document.createElement('b');b.textContent=o.name;t.append(b,o.p+' ');const l=document.createElement('a');l.href=o.src[0].u;l.target='_blank';l.rel='noopener';l.textContent='出處';t.append(l);t.hidden=false;
 const r=t.getBoundingClientRect();t.style.left=S.clamp(a.p.x-r.width/2,12,W-r.width-12)+'px';t.style.top=S.clamp(a.p.y-r.height/2,70,H-r.height-90)+'px';sfx('ping');showTip.y=scrollY}
addEventListener('scroll',()=>{if(!$('tip').hidden&&Math.abs(scrollY-showTip.y)>90)$('tip').hidden=true},{passive:true});

// ---- 繪本 ----
const book=$('book'),sc=$('scene'),x2=sc.getContext('2d',{willReadFrequently:true});let cur,pg=0,st={},bt=0,m={x:0,y:0,down:false,inside:false,clicks:0},sw=0,sh=0;
function openBook(o){cur=o;pg=0;got(o.id);if(!book.open)book.showModal();$('next').focus({preventScroll:true});sfx('open');$('bN').textContent=o.name;$('bL').textContent=o.latin;$('bM').textContent=`${o.range}　${o.size}`;
 const u=$('bS').querySelector('ul');u.textContent='';o.src.forEach(s=>{const li=document.createElement('li'),a=document.createElement('a');a.href=s.u;a.textContent=s.t;a.target='_blank';a.rel='noopener';li.append(a);u.append(li)});$('bS').open=false;page();try{history.replaceState(null,'','#'+o.id)}catch{}}
function page(){const p=cur.pages[pg];st={};bt=0;m.clicks=0;m.down=false;m.inside=false;$('bH').textContent=p.h;$('bP').textContent=p.p;$('bTip').textContent=p.tip;$('bTip').style.opacity=1;$('prev').disabled=!pg;$('next').textContent=pg<2?'下一頁':'繼續下潛';$('dots').innerHTML=[0,1,2].map(i=>`<i class="${i==pg?'on':''}"></i>`).join('');book.scrollTop=0}
let sq=1,sslow=0;
function sceneFrame(dt,raw){bt+=calm?dt*.4:dt;sslow=raw>34?sslow+1:Math.max(0,sslow-.5);if(sslow>45&&sq>.55){sq*=.75;sslow=0}const w=sc.clientWidth,h=sc.clientHeight,k=Math.min(devicePixelRatio||1,1.6)*sq;if(!w)return;if(w!=sw||h!=sh){sw=w;sh=h;st={}}if(sc.width!=Math.round(w*k)||sc.height!=Math.round(h*k)){sc.width=Math.round(w*k);sc.height=Math.round(h*k)}
 x2.setTransform(k,0,0,k,0,0);x2.save();try{cur.pages[pg].scene(x2,w,h,bt,m,st)}catch(e){console.error(cur.id,pg,e)}x2.restore()}
const mp=e=>{const r=sc.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top;m.inside=true};
sc.addEventListener('pointermove',mp);sc.addEventListener('pointerdown',e=>{mp(e);m.down=true;m.clicks++;$('bTip').style.opacity=0;try{sc.setPointerCapture(e.pointerId)}catch{}});
for(const n of['pointerup','pointercancel'])sc.addEventListener(n,()=>m.down=false);sc.addEventListener('pointerleave',()=>{if(!m.down)m.inside=false});
$('next').onclick=()=>{if(pg<2){pg++;page();sfx('flip')}else book.close()};$('prev').onclick=()=>{if(pg){pg--;page();sfx('flip')}};
$('bX').onclick=()=>book.close();book.addEventListener('click',e=>{if(e.target==book)book.close()});
book.addEventListener('close',()=>{endText();sfx('close');try{history.replaceState(null,'','#sea')}catch{}});
book.addEventListener('keydown',e=>{if(e.key=='ArrowRight')$('next').click();if(e.key=='ArrowLeft')$('prev').click()});

// ---- 日誌 ----
let G=new Set();try{G=new Set(JSON.parse(localTry('got')||'[]').filter(i=>L.some(o=>o.id==i)))}catch{}
function got(id){G.add(id);localTry('got',JSON.stringify([...G]));count();const b=document.querySelector(`#logList [data-id="${id}"]`);if(b)b.className='got'}
const count=()=>$('cnt').textContent=`${G.size}/${L.length}`;
function buildLog(){const el=$('logList');if(el.firstChild)return;ZONES.forEach((z,i)=>{const it=L.filter(o=>zoneOf(o.depth)==z);if(!it.length)return;const h=document.createElement('h3'),g=document.createElement('div');h.textContent=z[1];
 it.forEach(o=>{const b=document.createElement('button'),k=document.createElement('canvas');k.width=200;k.height=125;const q=k.getContext('2d');q.translate(100,o.move=='sit'?112:62);q.scale(.86,.86);try{o.draw(q,1.4)}catch{}b.append(k,o.name);b.dataset.id=o.id;if(G.has(o.id))b.className='got';b.onclick=()=>{log(false);const a=all.find(a=>a.o==o);target=null;scrollTo(0,a.y+start());openBook(o)};g.append(b)});el.append(h,g)})}
function log(o){if(o)buildLog();$('log').classList.toggle('open',o);$('log').inert=!o;$('logBtn').setAttribute('aria-expanded',o);(o?$('logX'):$('logBtn')).focus({preventScroll:true})}
$('logBtn').onclick=()=>log(!$('log').classList.contains('open'));$('logX').onclick=()=>log(false);addEventListener('keydown',e=>{if(e.key=='Escape'&&$('log').classList.contains('open'))log(false)});
function endText(){const n=L.length-G.size;$('endP').textContent=n?`這裡是挑戰者深淵，10,935 公尺。一路上你認識了 ${G.size} 種生物，還有 ${n} 種躲在黑暗裡。`:`這裡是挑戰者深淵，10,935 公尺。${L.length} 種生物你全都見過了。`}

$('total').textContent=L.length;count();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(resize,120)});
resize();(env.load?Promise.race([env.load(W),new Promise(r=>setTimeout(r,5000))]):Promise.resolve()).catch(()=>{}).then(()=>{requestAnimationFrame(frame);setTimeout(warm,60);fromHash()});
const fromHash=()=>{const o=L.find(o=>'#'+o.id==location.hash);if(o){scrollTo(0,all.find(a=>a.o==o).y+start());openBook(o)}};addEventListener('hashchange',fromHash);
window.__dive={warm,all,go:y=>scrollTo(0,y),yOf,start,open:openBook,page:i=>{pg=i;page()}};
}
