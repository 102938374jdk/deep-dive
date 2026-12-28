// 珊瑚礁小傢伙：巴氏豆丁海馬、藍環章魚
(function(){
const S=SEA,R=S.rnd,lp=S.lerp,cl=S.clamp,blob=S.blob,GD=S.glowDot,TX=S.text,BG=S.bg,PI=Math.PI,T2=PI*2,sin=Math.sin,cos=Math.cos;
const stops=(g,st)=>{for(let i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g};
const LG=(c,x0,y0,x1,y1,st)=>stops(c.createLinearGradient(x0,y0,x1,y1),st);
const RG=(c,x,y,r,st,fx=x,fy=y)=>stops(c.createRadialGradient(fx,fy,0,x,y,r),st);
const tick=(s,t)=>{const d=s.last==null?0:cl(t-s.last,0,.05);s.last=t;return d};
const mix=(a,b,k)=>`rgb(${lp(a[0],b[0],k)|0},${lp(a[1],b[1],k)|0},${lp(a[2],b[2],k)|0})`;
const sm=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
const circ=(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,T2)};
const dot=(c,x,y,r,f)=>{if(!(r>0))return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,T2);c.fill()};
const oval=(c,x,y,a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,T2);c.fill()};
const line=(c,p,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';blob(c,p,false);c.stroke()};
const tube=(c,p,hw)=>{const n=p.length,A=[],B=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=typeof hw=='function'?hw(i/(n-1),i):hw[i];A.push([p[i][0]+dy*w,p[i][1]-dx*w]);B.push([p[i][0]-dy*w,p[i][1]+dx*w])}blob(c,A.concat(B.reverse()),true)};
const at=(c,x,y,z,f,r=0,fx=1)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(z*fx,z);f();c.restore()};
const eye=(c,x,y,r,iris,rim)=>{dot(c,x,y,r*1.18,rim);dot(c,x,y,r,iris);dot(c,x,y,r*.6,'#070a12');dot(c,x+r*.22,y-r*.32,r*.27,'#fff');dot(c,x-r*.3,y+r*.25,r*.13,'rgba(255,255,255,.75)')};
const rays=(c,w,h,t,a)=>{c.save();c.globalCompositeOperation='lighter';c.fillStyle=LG(c,0,0,0,h*.95,[0,`rgba(170,235,255,${a})`,1,'rgba(120,220,255,0)']);for(let i=0;i<5;i++){const x=w*(R(i+3)*1.2+.03*sin(t*.3+i*2)),q=w*(.03+.06*R(i+9));c.globalAlpha=.55+.45*sin(t*.5+i*1.7);c.beginPath();c.moveTo(x,-5);c.lineTo(x+q,-5);c.lineTo(x+q*2.6-w*.16,h);c.lineTo(x-w*.16-q,h);c.fill()}c.restore()};
const motes=(c,w,h,t,n)=>{c.fillStyle='rgba(225,250,255,.45)';c.beginPath();for(let i=0;i<n;i++)circ(c,(R(i)*w+t*(4+6*R(i+50)))%w,((R(i+20)*h+sin(t*.5+i)*8)%h+h)%h,.6+1.5*R(i+70));c.fill()};
const hump=(c,w,h,y,amp,sd,c1,c2)=>{const p=[[-20,h+20]];for(let i=0;i<=11;i++)p.push([w*i/11+(i==0?-20:i==11?20:0),y-amp*(R(sd+i)*.9+.35*sin(i*1.3+sd))]);p.push([w+20,h+20]);blob(c,p,true);c.fillStyle=LG(c,0,y-amp,0,h,[0,c1,1,c2]);c.fill()};

// 靜態圖層只畫一次
const mkCv=(c,W,H)=>{if(typeof document!='undefined'){const e=document.createElement('canvas');e.width=W;e.height=H;return e}return new c.canvas.constructor(W,H)};
const layer=(s,key,c,w,h,f)=>{const T=c.getTransform(),q=cl(Math.hypot(T.a,T.b)||1,1,2),id=w+'_'+h+'_'+q;let L=s[key];if(!L||L.id!=id){const v=mkCv(c,Math.ceil(w*q),Math.ceil(h*q)),k=v.getContext('2d');k.scale(q,q);f(k);L=s[key]={id,v}}c.drawImage(L.v,0,0,w,h)};
/* ================= 海扇 ================= */
// 單位座標：根在 (0,0)，高約 1；只在載入時長一次
const mkFan=sd=>{let n=sd*100;const r=()=>R(n++),L=[],P=[];
 const g=(x,y,a,len,dep)=>{const p=[[x,y]],bend=(r()-.5)*.35;for(let i=0;i<4;i++){a+=bend*.5+(r()-.5)*.16;a=lp(a,-PI/2,.05);x+=cos(a)*len/4;y+=sin(a)*len/4;p.push([x,y]);
   const m=dep>4?1:2;for(let j=0;j<m;j++){const o=(j%2?1:-1)*(.0045+.0045*(5-Math.min(dep,5))*.5),k=r();P.push([x-cos(a)*len/4*k-sin(a)*o*1.5*(i%2?1:-1),y-sin(a)*len/4*k+cos(a)*o*1.5*(i%2?1:-1),.0062+r()*.0035])}}
  L.push({p,dep});if(dep>=6)return;const sp=.3+r()*.16;g(x,y,a-sp,len*(.76+r()*.12),dep+1);g(x,y,a+sp,len*(.76+r()*.12),dep+1);if(dep<4&&r()>.35){const q=p[2];g(q[0],q[1],a+(r()>.5?.75:-.75),len*.7,dep+2)}};
 g(0,0,-PI/2,.2,0);return{L,P}};
const FA=mkFan(3),FB=mkFan(11);
const PINK={d:'#5d2c4c',m:'#a5688a',l:'#d9a9c0',p:['#b52f52','#e4557a','#ff9db4'],bd:[246,226,232],bs:[173,128,158],b0:[214,178,198]};
const GOLD={d:'#6b3a12',m:'#c08327',l:'#f0c969',p:['#c44a12','#f07a22','#ffc26a'],bd:[255,240,170],bs:[190,124,38],b0:[240,200,92]};
const FC=new Map(),FQ=720,fanDraw=(c,F,x,y,H,t,pal,am=1)=>{const id=pal.m+F.L.length+'_'+F.P.length;let v=FC.get(id);if(!v){v=mkCv(c,FQ*1.4,FQ*1.1);fanRaw(v.getContext('2d'),F,FQ*.7,FQ*1.08,FQ,0,pal,0);FC.set(id,v)}
 const n=22,sh=v.height/n,z=H/FQ;for(let i=0;i<n;i++){const b=((i+.5)*sh-FQ*1.08)/FQ,e=i<n-1?1.5:0;c.drawImage(v,0,i*sh,v.width,sh+e,x+(-FQ*.7)*z+sin(t*.8+b*2)*.03*b*b*am*H,y+(i*sh-FQ*1.08)*z,v.width*z,(sh+e)*z)}};
const fanRaw=(c,F,x,y,H,t,pal,am=1,box)=>{const X=(a,b)=>x+(a+sin(t*.8+b*2)*.022*b*b*am)*H,W=[.03,.022,.016,.012,.009,.0072,.006];c.lineCap='round';c.lineJoin='round';
 for(const pass of [[pal.d,1.5,0],[pal.m,1,0],[pal.l,.32,-.25]])for(let q=0;q<7;q++){c.beginPath();for(const b of F.L){if(b.dep!=q)continue;const o=W[q]*pass[2]*H;b.p.forEach((k,i)=>i?c.lineTo(X(k[0],k[1])+o,y+k[1]*H):c.moveTo(X(k[0],k[1])+o,y+k[1]*H))}c.lineWidth=W[q]*H*pass[1];c.strokeStyle=pass[0];c.stroke()}
 const V=F.P.length,D=F.D||(F.D=new Float32Array(V*2));for(let i=0;i<V;i++){D[i*2]=X(F.P[i][0],F.P[i][1]);D[i*2+1]=y+F.P[i][1]*H}
 for(let g=0,z=0;g<3;g++){c.fillStyle=pal.p[g];c.beginPath();for(let i=0;i<V;i++){const k=F.P[i];if(box&&(Math.abs(D[i*2]-box[0])>box[2]||Math.abs(D[i*2+1]-box[1])>box[2]))continue;const r=k[2]*H*(g==0?1.25:g==1?1:.42),o=g==2?-r*.55:0;circ(c,D[i*2]+o,D[i*2+1]+o,r);if(++z%10==0){c.fill();c.beginPath()}}c.fill()}};
/* ================= 巴氏豆丁海馬 ================= */
const polyp=(c,x,y,r,p)=>{dot(c,x+r*.1,y+r*.16,r*1.14,p[0]);dot(c,x,y,r,p[1]);dot(c,x-r*.27,y-r*.33,r*.46,p[2])};
const TB=[[-20,-36,5],[-27,-14,6.5],[-25,8,6],[-17,26,5.4],[-5,-30,4.4],[-9,-11,5.6],[-4,8,6],[8,-20,5.2],[13,-2,6.4],[8,20,5.6],[-7,34,4.2],[-24,47,4.4],[-12,50,3.4],[-29,64,3.8],[25,-13,4.6],[28,8,5]];
const TH=[[-7,-65,5],[3,-79,5.6],[-3,-51,4],[17,-74,4],[14,-46,3.2]];
// 樹枝：給尾巴抓的
const BR=[[-78,-128],[-60,-70],[-42,-10],[-18,44],[-2,74],[10,104],[16,150]];
const branch=(c,pal)=>{tube(c,BR,(k,i)=>6+k*4);c.fillStyle=pal.d;c.fill();tube(c,BR,k=>4.6+k*3.6);c.fillStyle=pal.m;c.fill();c.save();c.translate(-2.5,0);tube(c,BR,k=>1.6+k*1.4);c.fillStyle=pal.l;c.fill();c.restore();for(let i=0;i<20;i++){const k=i/20*5.99,a=Math.floor(k),b=BR[a],e=BR[a+1],f=k-a,o=i%2?9:-9;polyp(c,lp(b[0],e[0],f)+o,lp(b[1],e[1],f)-o*.35,4.2+R(i)*2.2,pal.p)}};
const horse=(c,t,pal,o={})=>{const pr=o.preg||0,br=sin(t*1.8)*.8,nod=sin(t*1.1)*.05+(o.nod||0),sq=o.sq||0,ln=LG(c,-26,-70,30,60,[0,mix(pal.bd,[255,255,255],.35),.45,mix(pal.b0,pal.bd,.35),1,mix(pal.bs,[60,20,60],.12)]),dk=mix(pal.bs,[70,20,60],.35);
 if(o.br)branch(c,pal);
 // 背鰭（快速抖動）
 c.beginPath();c.moveTo(-17,16);for(let i=0;i<=8;i++){const k=i/8;c.lineTo(-19-14*sin(PI*(k*.8+.12))-1.6*sin(t*26-k*8),14+k*18)}c.lineTo(-12,34);c.closePath();c.fillStyle='rgba(255,240,245,.6)';c.fill();c.strokeStyle='rgba(150,80,110,.45)';c.lineWidth=.9;c.beginPath();for(let i=0;i<7;i++){c.moveTo(-15,17+i*2.4);c.lineTo(-29-1.6*sin(t*26-i),16+i*2.6)}c.stroke();
 const sp=[[-4+sin(t*1.1)*1.5,-50],[-9,-30],[-5,-7],[-1,14],[-5,32],[-15,47],[-21,63],[-13,79],[3,84],[14,75],[9,64]],ww=[12,16,21+br*.5,19,13.5,9.6,7.8,6.8,5.8,4.6,2.6];
 const bel=()=>{c.beginPath();c.ellipse(8+pr*9-sq*4,4+pr*9,20+pr*15+br-sq*5,25+pr*11+sq*3,.1,0,T2)};
 tube(c,sp,(k,i)=>ww[i]+1.8);c.fillStyle=dk;c.fill();c.save();c.lineWidth=3.6;c.strokeStyle=dk;bel();c.stroke();c.restore();
 tube(c,sp,(k,i)=>ww[i]);c.fillStyle=ln;c.fill();bel();c.fill();
 // 環狀骨板與陰影
 c.save();bel();c.clip();c.fillStyle=RG(c,4,-4,52+pr*14,[0,'rgba(255,255,255,.34)',.5,'rgba(255,255,255,0)',1,'rgba(110,40,90,.5)']);c.fillRect(-60,-60,130,130);c.restore();
 c.strokeStyle='rgba(125,60,95,.3)';c.lineWidth=1.5;c.lineCap='round';c.beginPath();for(let i=0;i<6;i++){const y=-28+i*11;c.moveTo(-23+Math.abs(i-2),y+3);c.quadraticCurveTo(2,y+9,21+pr*12-Math.abs(i-3)*2.5,y)}for(let i=5;i<10;i++){const a=sp[i],b=sp[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(const f of [0,.5]){const x=lp(a[0],b[0],f),y=lp(a[1],b[1],f),q=ww[i]*.8/l;c.moveTo(x-(b[1]-a[1])*q,y+(b[0]-a[0])*q);c.lineTo(x+(b[1]-a[1])*q,y-(b[0]-a[0])*q)}}c.stroke();
 if(pr>.05){c.strokeStyle=`rgba(255,255,255,${.5*pr})`;c.lineWidth=2.4;c.beginPath();c.ellipse(9+pr*9,5+pr*9,13+pr*12,17+pr*10,.1,PI*1.05,PI*1.55);c.stroke()}
 for(let i=0;i<TB.length;i++){const b=TB[i],f=b[0]>5?pr*b[0]*.5:0;polyp(c,b[0]+f,b[1]+(b[0]>5?pr*b[1]*.25+pr*6:0),b[2]*(1+.06*sin(t*2+i)),pal.p)}
 // 頭：圓、吻部很短
 at(c,2,-56,1,()=>{c.translate(-2,56);const H=[[-13,-52],[-15,-66],[-6,-78],[8,-80],[19,-73],[25,-64],[38,-61],[42,-55],[39,-49],[27,-48],[16,-42],[2,-39]];
  c.fillStyle='rgba(90,30,70,.22)';c.beginPath();c.ellipse(4,-38,14,6,.1,0,T2);c.fill();blob(c,H,true);c.lineWidth=3.6;c.strokeStyle=dk;c.stroke();c.fillStyle=LG(c,-8,-82,18,-38,[0,mix(pal.bd,[255,255,255],.45),.5,mix(pal.b0,pal.bd,.4),1,mix(pal.bs,pal.b0,.25)]);c.fill();
  oval(c,38.5,-55,3.6,6,.05,mix(pal.bs,pal.b0,.4));c.strokeStyle=dk;c.lineWidth=1.5;c.beginPath();c.moveTo(41,-54);c.lineTo(35,-52.5);c.stroke();
  c.beginPath();c.arc(1,-55,9,-1.1,1.4);c.strokeStyle='rgba(125,60,95,.35)';c.lineWidth=1.6;c.stroke();
  for(const b of TH)polyp(c,b[0],b[1],b[2],pal.p);
  eye(c,16,-61,6.6,'#f3d9a0',dk);c.strokeStyle='rgba(150,50,80,.6)';c.lineWidth=.9;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4;c.moveTo(16+cos(a)*4.4,-61+sin(a)*4.4);c.lineTo(16+cos(a)*6.4,-61+sin(a)*6.4)}c.stroke();
  const fl=sin(t*24)*2;c.beginPath();c.moveTo(-3,-50);c.quadraticCurveTo(-14,-56+fl,-15,-48+fl);c.quadraticCurveTo(-13,-42,-3,-45);c.fillStyle='rgba(255,235,244,.45)';c.fill()},nod);
 if(o.br){c.save();c.beginPath();c.rect(-4,60,30,17);c.clip();tube(c,[[-7,62],[-2,74],[3,86]],[7,7.4,7.6]);c.fillStyle=pal.m;c.fill();polyp(c,1,70,4.6,pal.p);c.restore()}};
const sea1=(c,w,h,t,pal)=>{BG(c,w,h,pal==GOLD?['#2f9fb8','#17668e','#0d3a63','#0a2442']:['#3a9fc0','#1d6494','#1a3a6b','#141f45']);rays(c,w,h,t,.16);hump(c,w,h,h*.72,h*.16,4,'rgba(30,95,130,.6)','rgba(15,45,85,.6)');hump(c,w,h,h*.92,h*.1,9,'#5d4c6c','#1f1c3c')};
// 微小幼魚
const baby=(c,x,y,z,a,t,al=1)=>{c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(a);c.scale(z,z);const q=sin(t*9)*3;c.lineCap='round';c.lineWidth=6;c.strokeStyle='#8c4a70';c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(-5,4,0,12);c.quadraticCurveTo(3+q,20,8+q,17);c.stroke();c.lineWidth=4;c.strokeStyle='#ffdbe6';c.stroke();dot(c,2,-9,6,'#8c4a70');dot(c,2,-9,5,'#ffe6ee');c.lineWidth=3.4;c.strokeStyle='#ffe6ee';c.beginPath();c.moveTo(4,-9);c.lineTo(11,-7);c.stroke();dot(c,3.6,-10,2.1,'#141020');dot(c,4.2,-10.7,.8,'#fff');c.restore()};
const HP=[[-.19,.42],[.02,.34],[.21,.42],[-.13,.56],[.12,.3],[.15,.56]];

S.add({id:'pygmy-seahorse',name:'巴氏豆丁海馬',latin:'Hippocampus bargibanti',depth:28,range:'16–60 公尺',size:'最長約 2.4 公分',len:150,move:'sit',tag:'把自己長成一截海扇',
 draw(c,t){oval(c,0,0,62,6,0,'rgba(5,20,40,.4)');fanDraw(c,FA,0,2,150,t,PINK);at(c,8+sin(t*.8)*1.5,-62,.62,()=>horse(c,t,PINK,{br:0}),sin(t*.8)*.03)},
 pages:[
 {h:'找得到牠嗎',p:'牠身上的疣突長得像珊瑚蟲，身體像海扇的枝條。最早的標本，是海扇被採回水族缸之後，才有人發現上面住著海馬。',tip:'移動放大鏡找海馬',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,z=u*.36;if(!s.f){s.f=[0,0,0];s.o=0;s.x=w*.2;s.y=h*.3;s.win=0}
   const P=i=>{const q=HP[(i+s.o*3)%6];return[w*.5+q[0]*w,h*q[1]]};let nx=s.f.findIndex(v=>v<1);if(nx<0)nx=2;const a=P(nx);
   const tx=m.inside?m.x:a[0]+sin(t*1.2)*w*.05,ty=m.inside?m.y:a[1]+cos(t*1.5)*h*.04,k=Math.min(1,d*(m.inside?12:1.6));s.x+=(tx-s.x)*k;s.y+=(ty-s.y)*k;
   const lr=Math.min(w,h)*.2,Z=2.1,world=lens=>{fanDraw(c,FA,w*.5,h*1.0,h*1.02,t,PINK,.5);for(let i=0;i<3;i++){const p=P(i);if(lens&&Math.hypot(p[0]-s.x,p[1]-s.y)>lr*1.1)continue;at(c,p[0],p[1],z,()=>{if(lens)horse(c,t+i*2,PINK);else{if(!s.hs){s.hs=mkCv(c,200,260);const k=s.hs.getContext('2d');k.translate(80,120);k.scale(1.2,1.2);horse(k,0,PINK)}c.drawImage(s.hs,-80/1.2,-120/1.2,200/1.2,260/1.2)}},sin(t*1.1+i)*.03,i%2?-1:1)}};
   sea1(c,w,h,t,PINK);world();
   for(let i=0;i<3;i++){const p=P(i),n=Math.hypot(p[0]-s.x,p[1]-s.y)<lr*.55;if(s.f[i]<1)s.f[i]=n?Math.min(1,s.f[i]+d*1.5):Math.max(0,s.f[i]-d);if(s.f[i]>=1){c.strokeStyle='#ffe27a';c.lineWidth=3*u;c.beginPath();c.arc(p[0],p[1],u*(40+2*sin(t*4)),0,T2);c.stroke()}}
   // 放大鏡
   c.save();c.beginPath();c.arc(s.x,s.y,lr,0,T2);c.clip();c.translate(s.x,s.y);c.scale(Z,Z);c.translate(-s.x,-s.y);c.fillStyle='#235f8d';c.fillRect(s.x-lr,s.y-lr,lr*2,lr*2);world(1);c.restore();
   c.save();c.beginPath();c.arc(s.x,s.y,lr,0,T2);c.clip();c.fillStyle=RG(c,s.x,s.y,lr,[0,'rgba(255,255,255,0)',.8,'rgba(255,255,255,.03)',1,'rgba(10,30,60,.5)']);c.fillRect(s.x-lr,s.y-lr,lr*2,lr*2);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5*u;c.lineCap='round';c.beginPath();c.arc(s.x,s.y,lr*.86,PI*1.08,PI*1.36);c.stroke();c.restore();
   c.lineCap='round';const q=lr*.74;c.strokeStyle='#4a2a1a';c.lineWidth=lr*.2;c.beginPath();c.moveTo(s.x+q,s.y+q);c.lineTo(s.x+q*1.75,s.y+q*1.75);c.stroke();c.strokeStyle='#a5683a';c.lineWidth=lr*.12;c.stroke();c.strokeStyle='#7d5a24';c.lineWidth=lr*.12;c.beginPath();c.arc(s.x,s.y,lr*1.02,0,T2);c.stroke();c.strokeStyle='#f3cf78';c.lineWidth=lr*.055;c.stroke();
   const cur=s.f.findIndex(v=>v>0&&v<1);if(cur>=0){c.strokeStyle='#ffe27a';c.lineWidth=lr*.07;c.beginPath();c.arc(s.x,s.y,lr*1.02,-PI/2,-PI/2+T2*s.f[cur]);c.stroke()}
   const n=s.f.filter(v=>v>=1).length;if(n==3){s.win+=d;if(s.win>3){s.win=0;s.o++;s.f=[0,0,0]}}motes(c,w,h,t,16);TX(c,n==3?'三隻都找到了':`找到 ${n}／3`,w*.04,h*.08,h*.055,'#fff','left')}},
 {h:'兩色配兩扇',p:'已知有兩種配色：灰白或紫色帶粉紅疣突，和黃色帶橘色疣突，各配一種海扇。待在顏色相同的枝條上，就和背景糊在一起。',tip:'把牠拖到同色海扇',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640;if(s.x==null){s.x=w*.27;s.y=h*.45;s.g=0;s.n=m.clicks;s.a=0;s.k=0;s.e=0}
   if(m.clicks!=s.n){s.n=m.clicks}s.a+=d;const side=m.inside?(m.x<w/2?0:1):(Math.floor(t/4)%2);const fc0=side?.74:.27,tx=m.inside?cl(m.x,w*(fc0-.1),w*(fc0+.1)):w*fc0,ty=m.inside?cl(m.y,h*.42,h*.56):h*.46;s.x+=(tx-s.x)*Math.min(1,d*4);s.y+=(ty-s.y)*Math.min(1,d*4);
   if(s.a>8){s.a=0;s.g=1-s.g}const on=s.x<w/2?0:1,ok=on==s.g;s.k=lp(s.k,ok?1:0,Math.min(1,d*3));s.e=lp(s.e,ok?0:1,Math.min(1,d*2.2));
   sea1(c,w,h,t,PINK);
   // 路過的小魚：看見了才湊過來
   const fx=lp(w*(.5+.62*sin(t*.35)),s.x+(on?-1:1)*w*.24,s.e),fy=lp(h*.16,s.y-h*.06,s.e),fc=s.e>.3?(on?1:-1):(cos(t*.35)>0?1:-1);
   fanDraw(c,FA,w*.27,h*1.02,h*.92,t,PINK);fanDraw(c,FB,w*.74,h*1.02,h*.92,t+2,GOLD);
   at(c,s.x,s.y,u*.8,()=>horse(c,t,s.g?GOLD:PINK,{nod:s.e*.12*sin(t*9)}));
   // 躲好時，前景枝條的珊瑚蟲與牠混在一起
   const pp=on?GOLD:PINK;if(s.k>.05){c.save();c.globalAlpha=s.k;for(let i=0;i<11;i++){const a=.15+i*.29,r=u*(34+R(i)*34),X=s.x+cos(a)*r*.8,Y=s.y+sin(a)*r;line(c,[[X-9*u,Y+30*u],[X-2*u,Y+12*u],[X,Y]],4*u,pp.m);polyp(c,X,Y,5.4*u,pp.p);polyp(c,X-7*u,Y+15*u,4*u,pp.p)}c.restore()}
   at(c,fx,fy,u*(.75+.45*s.e),()=>{const wv=sin(t*8)*6;blob(c,[[-44,0],[-72,-24+wv],[-64,wv],[-74,22+wv]],true);c.fillStyle='#2c6f86';c.fill();blob(c,[[24,-24],[4,-44],[-28,-30],[-34,-10]],true);c.fill();blob(c,[[58,2],[44,-18],[10,-29],[-26,-18],[-50,-3],[-50,5],[-24,20],[12,26],[44,16]],true);c.fillStyle=LG(c,0,-28,0,26,[0,'#3f93a3',.5,'#8fd0c4',1,'#f1f3cf']);c.fill();c.strokeStyle='rgba(20,70,90,.35)';c.lineWidth=2;c.beginPath();for(let i=0;i<4;i++){c.moveTo(6-i*12,-20);c.quadraticCurveTo(0-i*12,0,6-i*12,18)}c.stroke();blob(c,[[12,4],[-8,2+sin(t*7)*5],[-10,14],[8,12]],true);c.fillStyle='rgba(255,240,170,.75)';c.fill();c.strokeStyle='#1d4a5a';c.lineWidth=2.4;c.beginPath();c.moveTo(57,4);c.lineTo(46,7+s.e*3);c.stroke();eye(c,36,-7,7+s.e*3,'#ffe08a','#1d4a5a')},0,fc);
   if(s.e>.5)TX(c,'！',fx,fy-h*.16,h*.1,'#ffd84a');motes(c,w,h,t,14);TX(c,ok?'躲好了':'太顯眼',w*.5,h*.08,h*.06,ok?'#b9ffd9':'#ffd0a0')}},
 {h:'爸爸生小孩',p:'媽媽把卵交進爸爸的育兒袋，孵大約兩週。有研究人員目睹一次生產，約 15 分鐘裡擠出 34 隻，每隻只有 2 公釐左右。',tip:'按住，幫爸爸用力',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,hx=w*.36,hy=h*.52,z=h/420*1.75;if(!s.b){s.b=[];s.q=0;s.c=0;s.w=0}
   const push=m.inside?m.down:sin(t*2.2)>.1;s.q=lp(s.q,push&&s.b.length<34?1:0,Math.min(1,d*7));s.c+=d*(push?1:0);
   if(push&&s.c>.17&&s.b.length<34){s.c=0;const i=s.b.length;s.b.push({x:hx+z*30,y:hy+z*30,vx:w*(.3+.32*R(i+3)),vy:h*(-.42+.62*R(i+40)),a:R(i)*6,i,g:0})}
   if(s.b.length>=34){s.w+=d;if(s.w>5){s.b=[];s.w=0}}
   sea1(c,w,h,t,PINK);fanDraw(c,FA,w*.86,h*1.04,h*.62,t,PINK);c.fillStyle='rgba(22,50,95,.4)';c.fillRect(0,0,w,h);GD(c,hx,hy,h*.7,'255,190,215',.28);
   const left=1-s.b.length/34;at(c,hx,hy,z,()=>horse(c,t,PINK,{br:1,preg:left,sq:s.q*(.6+.4*sin(t*18)),nod:s.q*.16}),s.q*.05*sin(t*9));
   for(const b of s.b){b.g+=d;const f=Math.exp(-d*1.5);b.vx*=f;b.vy*=f;b.x=cl(b.x+b.vx*d+sin(t*.7+b.i)*6*u*d,w*.1,w*.96);b.y=cl(b.y+(b.vy-h*.012)*d+cos(t*.9+b.i*2)*6*u*d,h*.17,h*.94);if(b.x<w*.5)b.x+=d*w*.06;baby(c,b.x,b.y,u*(1.05+.35*R(b.i+8))*Math.min(1,b.g*5+.3),sin(t*1.4+b.a)*.4+(b.g<.5?(1-b.g*2)*4:0),t+b.i)}
   if(s.q>.3&&s.b.length<34){c.strokeStyle='rgba(255,245,215,.8)';c.lineWidth=3.4*u;c.lineCap='round';c.beginPath();for(let i=0;i<3;i++){const a=-.5+i*.5,X=hx+z*(58+left*6),Y=hy+z*8;c.moveTo(X+cos(a)*8*u,Y+sin(a)*26*u);c.lineTo(X+cos(a)*24*u,Y+sin(a)*44*u)}c.stroke()}
   motes(c,w,h,t,18);TX(c,s.b.length>=34?'34 隻，收工':`第 ${s.b.length} 隻`,w*.96,h*.09,h*.065,'#fff','right')}}],
 src:[{t:'Fishes of Australia: Hippocampus bargibanti',u:'https://fishesofaustralia.net.au/home/species/1540'},{t:'FishBase: Hippocampus bargibanti',u:'https://www.fishbase.se/summary/53790'},{t:'Science Friday: This Tiny Seahorse Has Mastered Its Domain',u:'https://www.sciencefriday.com/?p=36943'}]});
/* ================= 藍環章魚 ================= */
const Cr=[[222,196,150],[250,206,92]],Cd=[[132,104,80],[150,84,30]],Cl=[[244,228,196],[255,238,170]],CB=[[150,130,104],[92,48,22]];
const CC=(a,k)=>mix(a[0],a[1],k);
// 一個環：深色底斑＋藍環，k 開啟程度
const ring=(c,x,y,r,k,rot,sq,ph)=>{if(r<.4)return;c.beginPath();c.ellipse(x,y,r*1.5,r*1.5*sq,rot,0,T2);c.fillStyle=k>.5?`rgba(74,36,20,${.35+.5*k})`:`rgba(120,92,66,${.2+.7*k})`;c.fill();c.beginPath();c.ellipse(x,y,r*.58,r*.58*sq,rot,0,T2);c.fillStyle=k>.5?'rgba(214,160,70,.9)':'rgba(206,180,136,.45)';c.fill();if(k<.04)return;if(r<4.6){c.globalAlpha=k;c.beginPath();c.ellipse(x,y,r,r*sq,rot,0,T2);c.lineWidth=r*(.14+.36*k);c.strokeStyle='#1590f5';c.stroke();c.beginPath();c.ellipse(x,y,r,r*sq,rot,PI*1.05,PI*1.75);c.lineWidth=r*.2;c.strokeStyle='#b8f3ff';c.stroke();c.globalAlpha=1;return}
 c.globalAlpha=k;c.beginPath();c.ellipse(x,y,r,r*sq,rot,0,T2);c.lineWidth=r*(.18+.34*k);c.strokeStyle='#0a49c8';c.stroke();c.lineWidth=r*(.1+.2*k);c.strokeStyle='#22b8ff';c.stroke();c.beginPath();c.ellipse(x-r*.04,y-r*.06,r,r*sq,rot,PI*(1.05+.1*sin(ph)),PI*1.7);c.lineWidth=r*.15;c.strokeStyle='#d6fbff';c.stroke();c.globalAlpha=1};
// 腕：[起點x,y, 終點x,y, 拱高, 捲曲方向, 粗, 前後]
const AR=[[10,-30,-64,-14,18,-1,8,0],[24,-32,62,-20,22,1,8,0],[4,-26,-86,-5,10,-1,9,1],[14,-24,-40,-3,16,-1,9.5,1],[22,-24,14,-2,6,1,9.5,1],[30,-26,50,-3,16,1,9.5,1],[34,-32,88,-6,20,1,9,1]];
const armPts=(A,t,i,al)=>{const P=[],N=11;for(let j=0;j<=N;j++){const k=j/N,e=k*k*(3-2*k),q=Math.max(0,(k-.56)/.44),a=q*q*2.9;let x=lp(A[0],A[2],k),y=lp(A[1],A[3],e)-A[4]*sin(PI*k)*(.45+al*.35)+sin(t*1.5-k*5+i*1.7)*4.5*k*(1-k*.3);x+=A[5]*(sin(a)*11-q*10);y-=(1-cos(a))*9*(.7+.5*sin(t*.8+i));P.push([x,Math.min(y,-1.5)])}return P};
const octo=(c,t,k,o={})=>{const br=sin(t*2.1),al=o.al||0,mid=CC(Cr,k),dk=CC(CB,k),lt=CC(Cl,k),sh=CC(Cd,k);
 const arm=(A,i)=>{const P=armPts(A,t,i,al),W=(q)=>A[6]*(1-q*.86)+.4;
  tube(c,P,q=>W(q)+1.5);c.fillStyle=dk;c.fill();tube(c,P,W);c.fillStyle=LG(c,0,-44,0,2,[0,lt,.45,mid,1,sh]);c.fill();
  // 吸盤：露在下緣
  c.lineCap='round';for(const [j0,j1] of [[2,5],[5,8],[8,11]]){const q=W((j0+j1)/22);c.beginPath();for(let j=j0;j<=j1;j++){const a=P[j-1],b=P[Math.min(11,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=A[5]*W(j/11)*.72,X=P[j][0]-(b[1]-a[1])/l*s,Y=P[j][1]+(b[0]-a[0])/l*s;j==j0?c.moveTo(X,Y):c.lineTo(X,Y)}c.setLineDash([.01,q*.78]);c.lineWidth=q*.62;c.strokeStyle=dk;c.stroke();c.lineWidth=q*.42;c.strokeStyle=lt;c.stroke()}c.setLineDash([]);
  for(let j=1;j<9;j+=A[7]?1.5:2){const a=P[Math.floor(j)],b=P[Math.floor(j)+1],f=j%1,q=j/11,r=W(q)*.44,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;ring(c,lp(a[0],b[0],f)+(b[1]-a[1])/l*A[5]*r*.55,lp(a[1],b[1],f)-(b[0]-a[0])/l*A[5]*r*.55,r,k,Math.atan2(b[1]-a[1],b[0]-a[0]),.78,t+j)}};
 AR.forEach((A,i)=>{if(!A[7])arm(A,i)});
 // 外套膜：後端尖
 const M=[[12,-24],[16,-50],[-4,-66-br],[-34,-80-br*1.6],[-66,-80-br],[-86,-68],[-95,-54],[-84,-42],[-58,-30+br],[-22,-22+br]];
 blob(c,M,true);c.lineWidth=3;c.strokeStyle=dk;c.stroke();c.fillStyle=LG(c,-30,-82,-20,-22,[0,lt,.42,mid,.8,sh,1,dk]);c.fill();
 c.save();c.clip();for(let i=0;i<26;i++){const x=-90+R(i)*104,y=-80+R(i+60)*60;oval(c,x,y,1.4+R(i+9)*3.4,1+R(i+7)*2,R(i)*3,i%3?(k>.5?'rgba(150,84,20,.2)':'rgba(110,84,60,.3)'):'rgba(255,250,225,.3)')}
 oval(c,-44,-73,40,7,.02,'rgba(255,255,240,.34)');oval(c,-4,-30,30,16,0,'rgba(70,30,20,.22)');
 for(const q of [[-22,-60,7.4],[-42,-67,7],[-62,-66,6.8],[-80,-58,5],[-32,-45,7.4],[-54,-49,7.2],[-72,-49,5],[-12,-42,5.6],[-42,-33,5],[-4,-56,5]])ring(c,q[0],q[1]-br*.6,q[2]*(1+.07*k*sin(t*7+q[0])),k,.1,.86,t+q[0]);c.restore();
 AR.forEach((A,i)=>{if(A[7]&&i<4)arm(A,i)});
 // 頭
 const Hd=[[2,-30],[6,-52],[18,-62],[32,-60],[42,-48],[42,-32],[32,-22],[12,-20]];
 blob(c,Hd,true);c.lineWidth=2.6;c.strokeStyle=dk;c.stroke();c.fillStyle=LG(c,18,-64,24,-20,[0,lt,.5,mid,1,sh]);c.fill();
 for(let i=0;i<14;i++)oval(c,8+R(i+4)*30,-52+R(i+8)*28,1+R(i)*1.8,1+R(i),0,i%2?'rgba(120,76,40,.25)':'rgba(255,250,225,.35)');
 // 漏斗
 blob(c,[[0,-26],[-12,-24],[-18,-17+br],[-12,-13+br],[2,-18]],true);c.fillStyle=dk;c.lineWidth=2;c.strokeStyle=dk;c.stroke();c.fillStyle=mid;c.fill();oval(c,-15,-15+br,3,2.2,.6,dk);
 for(let i=4;i<7;i++)arm(AR[i],i);
 ring(c,14,-37,4.4,k,0,.9,t);ring(c,37,-36,3.6,k,0,.9,t+2);
 // 眼：鼓起、橫瞳
 oval(c,24,-55,12.5,11,0,dk);oval(c,24,-55.5,11,9.8,0,lt);dot(c,25,-55,7.8,dk);dot(c,25,-55,6.9,k>.5?'#ffd98a':'#e9d3a2');const bl=cl(sin(t*.7)*30-28.4,0,1);oval(c,25.4,-55,5.2,2.7,-.06,'#0a0b14');dot(c,28,-57.4,1.7,'#fff');dot(c,22.4,-53,.8,'rgba(255,255,255,.8)');if(bl>0){oval(c,25,-55,8,7.4*bl,0,mid);c.strokeStyle=dk;c.lineWidth=1.6;c.beginPath();c.moveTo(18.5,-54);c.quadraticCurveTo(25,-50,31.5,-54);c.stroke()}
 c.strokeStyle=k>.5?'rgba(60,140,255,.9)':'rgba(110,80,55,.5)';c.lineWidth=2;c.beginPath();c.moveTo(33,-54);c.quadraticCurveTo(39,-50,41,-43);c.stroke()};
const rubble=(c,w,h,y,sd)=>{hump(c,w,h,y,h*.05,sd,'#a98f78','#3d3550');for(let i=0;i<30;i++){const x=R(i+sd)*w,q=R(i+sd+40),Y=y+h*.02+q*(h-y),r=h*(.014+.03*q)*(.6+R(i+3));oval(c,x+r*.2,Y+r*.4,r*1.3,r*.6,0,'rgba(30,20,45,.4)');blob(c,[[x-r*1.2,Y+r*.2],[x-r*.7,Y-r*.6],[x+r*.3,Y-r*.75],[x+r*1.2,Y-r*.05],[x+r*.8,Y+r*.5],[x-r*.6,Y+r*.55]],true);c.fillStyle=LG(c,0,Y-r,0,Y+r*.6,[0,['#e6cfa9','#d8b8a2','#cdbca8'][i%3],1,['#7c6254','#74566a','#6a6070'][i%3]]);c.fill();if(i%4==0){c.fillStyle='rgba(90,60,70,.4)';for(let j=0;j<4;j++){c.beginPath();c.arc(x-r*.5+j*r*.35,Y-r*.2+(j%2)*r*.25,r*.09,0,T2);c.fill()}}}};
const bg2=(C,w,h,t,s)=>{layer(s,'bg',C,w,h,c=>{BG(c,w,h,['#4fb9c9','#2583a8','#155a87','#123a63']);hump(c,w,h,h*.62,h*.16,4,'rgba(45,120,145,.6)','rgba(20,70,110,.6)');for(let i=0;i<5;i++){const x=w*(.06+.23*i),q=h*(.08+.07*R(i));for(let j=-2;j<3;j++)line(c,[[x,h*.7],[x+j*q*.16,h*.7-q*.5],[x+j*q*.4,h*.7-q*(1.1-.1*Math.abs(j))]],h*.022,'rgba(40,100,130,.75)')}});rays(C,w,h,t,.17)};
const crab=(c,t,a)=>{const j=sin(t*13)*a;c.lineCap='round';for(const f of [-1,1]){for(let i=0;i<4;i++){const q=sin(t*13+i*1.6)*4*a,x=f*(20+i*3),X=f*(40+i*7),d=(1-a)*7;for(const L of [[6,'#7a2417'],[3.6,'#e0643a']])line(c,[[x,-14+i*3],[X-f*4,-22+i*6+q+d],[X+f*7,1+Math.min(0,q)]],L[0],L[1])}
  const cx=f*42,cy=-38-j*f*7+(1-a)*28;line(c,[[f*24,-20],[f*38,-22+(1-a)*8],[cx,cy+8]],9,'#7a2417');line(c,[[f*24,-20],[f*38,-22+(1-a)*8],[cx,cy+8]],6,'#e0643a');at(c,cx,cy,1,()=>{blob(c,[[-9,8],[-12,-6],[-5,-20],[-2,-8],[3,-8],[8,-19-j*3],[12,-4],[8,9]],true);c.fillStyle=LG(c,0,-20,0,9,[0,'#ffb071',1,'#c23f22']);c.fill();c.strokeStyle='#7a2417';c.lineWidth=2;c.stroke()},f*.25+(1-a)*f*1.1)}
 blob(c,[[-32,-18],[-22,-33],[0,-37],[22,-33],[32,-18],[20,-4],[0,0],[-20,-4]],true);c.fillStyle=LG(c,0,-37,0,0,[0,'#ffb77a',.45,'#ec6f3c',1,'#a5301f']);c.fill();c.strokeStyle='#7a2417';c.lineWidth=2;c.stroke();oval(c,-6,-30,16,3.6,-.08,'rgba(255,245,215,.5)');for(let i=0;i<9;i++)dot(c,-18+R(i)*36,-26+R(i+5)*16,1.4,'rgba(130,30,20,.4)');for(const f of [-1,1]){line(c,[[f*9,-34],[f*10,-43+(1-a)*4]],3,'#a5301f');eye(c,f*10,-45+(1-a)*4,4.6,'#fff4d8','#7a2417');if(a<.3)oval(c,f*10,-47+(1-a)*4,5.4,3.6,0,'#d8582f')}};

S.add({id:'blue-ringed-octopus',name:'藍環章魚',latin:'Hapalochlaena lunulata',depth:20,range:'1–25 公尺',size:'可達約 12 公分',len:120,move:'sit',tag:'藍環亮起就是警告',
 draw(c,t){oval(c,0,0,92,6,0,'rgba(5,20,35,.4)');octo(c,t,sm(sin(t*.9)*2.2+.4))},
 pages:[
 {h:'平常很低調',p:'大部分時間牠把環藏起來，靠保護色混在碎石裡。一受到驚擾，全身約 60 個藍環會在 0.3 到 0.5 秒內亮起，警告對方別再靠近。',tip:'把魚拖過去嚇牠',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,ox=w*.38,oy=h*.86,z=Math.min(w/640,h/420)*2.05;if(s.x==null){s.x=w*.95;s.y=h*.3;s.k=0;s.f=0;s.v=0;s.c=0}
   s.v=Math.max(0,s.v-d);const q=(sin(t*.8)+1)/2,tx=s.v>0?w*1.05:m.inside?Math.max(m.x,w*.3):lp(w*.98,w*.66,q),ty=s.v>0?h*.22:m.inside?cl(m.y,h*.12,h*.7):h*.38,e=Math.min(1,d*(s.v>0?5:2.6));s.x+=(tx-s.x)*e;s.y+=(ty-s.y)*e;
   const D=Math.hypot((s.x-ox-w*.08)/w,(s.y-h*.6)/h*.7),near=D<.36;s.k=cl(s.k+(near?d/.4:-d*.7),0,1);if(s.k>=1&&D<.3){s.c+=d;if(s.c>.45){s.v=1.6;s.c=0}}
   bg2(c,w,h,t,s);layer(s,'rb',c,w,h,k=>rubble(k,w,h,h*.76,3));if(s.k>.05)GD(c,ox,oy-h*.2,h*.5,'60,170,255',.3*s.k);
   at(c,ox,oy,z,()=>{oval(c,0,1,94,7,0,'rgba(35,20,45,.45)');octo(c,t,sm(s.k),{al:s.k})});
   for(let i=0;i<7;i++){const x=ox+w*(-.33+.11*i+.07*R(i+5)),r=h*(.016+.036*R(i+2)*(i%2?1:.4));blob(c,[[x-r*1.4,oy+r],[x-r*.8,oy-r*.3],[x+r*.5,oy-r*.45],[x+r*1.4,oy+r*.4],[x+r,oy+r*1.2]],true);c.fillStyle=LG(c,0,oy-r,0,oy+r,[0,'#ead3ae',1,'#806455']);c.fill()}
   const F=s.v>0?1:-1;at(c,s.x,s.y,u*1.25,()=>{const wv=sin(t*(s.v>0?22:8))*7;blob(c,[[-48,0],[-80,-30+wv],[-68,wv],[-82,28+wv]],true);c.fillStyle='#8c3350';c.fill();blob(c,[[30,-26],[10,-50],[-30,-40],[-44,-10]],true);c.fill();c.strokeStyle='rgba(255,190,170,.35)';c.lineWidth=2;c.beginPath();for(let i=0;i<6;i++){c.moveTo(16-i*9,-24);c.lineTo(8-i*8,-43)}c.stroke();blob(c,[[68,2],[54,-20],[16,-33],[-26,-22],[-54,-4],[-54,6],[-26,24],[14,32],[52,20]],true);c.fillStyle=LG(c,0,-33,0,32,[0,'#b8405a',.5,'#ea7f68',1,'#ffe1b4']);c.fill();c.save();c.clip();c.strokeStyle='rgba(120,30,60,.25)';c.lineWidth=2;c.beginPath();for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=22-i*10+(j%2)*5,y=-22+j*11;c.moveTo(x,y-5);c.quadraticCurveTo(x-6,y,x,y+5)}c.stroke();c.restore();blob(c,[[16,4],[-10,0+sin(t*6)*6],[-12,16],[10,14]],true);c.fillStyle='rgba(255,215,150,.8)';c.fill();c.fillStyle='#4a1428';if(s.v>0)oval(c,60,6,6,7,0,'#4a1428');else{c.beginPath();c.moveTo(69,3);c.quadraticCurveTo(56,8,48,13);c.quadraticCurveTo(58,14,65,9);c.fill()}eye(c,42,-8,s.v>0?11:8.4,'#ffe9a0','#5e1c34')},0,F);
   motes(c,w,h,t,16);TX(c,s.v>0?'快逃':s.k>.6?'別過來':s.k>.05?'被發現了':'假裝是石頭',w*.04,h*.09,h*.06,s.k>.6?'#8fe4ff':'#fff','left')}},
 {h:'皮膚裡的窗簾',p:'藍色來自皮膚皺褶裡會反光的細胞。平時肌肉把皺褶拉攏蓋住；要示警時，這組肌肉放鬆，環外側的肌肉收縮，把窗簾拉開。',tip:'按住，拉開皮膚',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640;s.k=cl((s.k||0)+((m.inside?m.down:sin(t*1.3)>0)?d/.4:-d/.4),0,1);const k=sm(s.k),y0=h*.5,cx=w*.5,pw=w*.17,gap=pw*k;
   BG(c,w,h,['#3aa6bd','#1c6f98','#123f6c']);rays(c,w,h,t,.12);
   // 小章魚同步
   at(c,w*.16,h*.36,u*.92,()=>{oval(c,0,1,90,6,0,'rgba(5,20,40,.35)');octo(c,t,k)});
   // 真皮
   const dep=h*.24;layer(s,'ti',c,w,h,c=>{
   c.beginPath();c.moveTo(-9,y0);c.lineTo(cx-pw*1.15,y0);c.bezierCurveTo(cx-pw*1.05,y0+dep*.9,cx-pw*.8,y0+dep,cx,y0+dep);c.bezierCurveTo(cx+pw*.8,y0+dep,cx+pw*1.05,y0+dep*.9,cx+pw*1.15,y0);c.lineTo(w+9,y0);c.lineTo(w+9,h+9);c.lineTo(-9,h+9);c.closePath();c.fillStyle=LG(c,0,y0,0,h,[0,'#f0bd84',.3,'#dc8f72',.7,'#a4506a',1,'#5a2752']);c.fill();c.save();c.clip();
   for(let i=0;i<46;i++)oval(c,R(i)*w,y0+R(i+50)*(h-y0),u*(6+R(i+9)*12),u*(4+R(i+3)*6),R(i)*3,i%2?'rgba(255,215,180,.13)':'rgba(90,25,60,.13)');
   // 深色色素細胞襯底
   for(let i=0;i<17;i++){const a=PI*(i/16),x=cx+cos(a)*pw*1.22,y=y0+dep*.28+sin(a)*dep*.98;oval(c,x,y,u*17,u*11,a+PI/2,'#4a1f22');oval(c,x-u*2,y-u*2,u*9,u*5,a+PI/2,'#7b3a2a')}c.restore()});
   // 凹槽
   c.beginPath();c.moveTo(cx-pw*1.15,y0);c.bezierCurveTo(cx-pw*1.05,y0+dep*.9,cx-pw*.8,y0+dep,cx,y0+dep);c.bezierCurveTo(cx+pw*.8,y0+dep,cx+pw*1.05,y0+dep*.9,cx+pw*1.15,y0);c.closePath();c.fillStyle=LG(c,0,y0,0,y0+dep,[0,mix([48,22,40],[40,120,170],k),1,mix([28,12,30],[16,60,120],k)]);c.fill();
   if(k>.02)GD(c,cx,y0+dep*.6,pw*1.5,'60,190,255',.65*k);
   // 反光片堆疊
   for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){const x=cx+i*pw*.265,y=y0+dep*(.86-j*.105-Math.abs(i)*.045+.0);c.beginPath();c.ellipse(x,y,pw*.125,dep*.034,i*-.1,0,T2);const q=k*(.75+.25*sin(t*4+i+j));c.fillStyle=mix([52,58,92],[24+j*14,150+j*20,255],q);c.fill();c.strokeStyle=mix([80,84,120],[190,250,255],q);c.lineWidth=1.3*u;c.stroke()}
   // 光線
   c.lineCap='round';for(let i=0;i<4;i++){const x=cx+(i-1.5)*pw*.42,open=Math.abs(x-cx)<gap*.98,x0=x-w*.1,yb=open?y0+dep*.42:y0-h*.075;c.lineWidth=5*u;c.strokeStyle='rgba(255,250,215,.8)';c.setLineDash([16*u,12*u]);c.lineDashOffset=-t*90*u;c.beginPath();c.moveTo(x0,h*.03);c.lineTo(x,yb);c.stroke();if(open){c.strokeStyle='#4fd4ff';c.lineWidth=6.5*u;c.beginPath();c.moveTo(x,yb);c.lineTo(x+w*.13,h*.03);c.stroke()}c.setLineDash([])}
   // 兩片皮膚窗簾＋外側肌肉
   for(const f of [-1,1])at(c,cx,y0,1,()=>{const tip=gap,b=pw*1.35,th=h*.055,bul=h*.05*k;
     blob(c,[[w*.62,-h*.012],[b+pw*.5,-h*.03-bul*.4],[b,-h*.05-bul],[lp(b,tip,.5),-h*.075-bul],[tip+pw*.06,-h*.055-bul*.6],[tip,-h*.01],[tip+pw*.1,th*.55],[lp(b,tip,.5),th*.7],[b,th*.8],[w*.62,th*.7]],true);c.fillStyle=LG(c,0,-h*.12,0,th,[0,'#ffe9b4',.45,'#f3bd74',1,'#bd6a50']);c.fill();c.strokeStyle='#8a4334';c.lineWidth=2.4*u;c.stroke();
     for(let i=0;i<6;i++)oval(c,lp(tip+pw*.25,b+pw*.4,i/5),-h*.035-bul*.6+(i%2)*h*.016,u*6,u*3.4,0,'rgba(160,90,40,.45)');
     // 外側肌肉：收縮時變短變粗
     const a0=w*.49,a1=lp(b-pw*.02,b+pw*.5,k),fat=h*(.013+.009*k),n=9;for(let j=0;j<4;j++){const P=[],Y=h*.062+j*h*(.022+.004*k);for(let i=0;i<=n;i++){const q=i/n;P.push([lp(a0,a1,q),Y+(i%2?1:-1)*h*.006*k*sin(PI*q)])}line(c,P,fat*1.5,'#8e1c3a');line(c,P,fat,j%2?'#f0606a':'#ff8580');c.strokeStyle='rgba(120,15,45,.45)';c.lineWidth=1.5*u;c.beginPath();for(let i=1;i<13;i++){const X=lp(a0,a1,i/13);c.moveTo(X,Y-fat*.45);c.lineTo(X,Y+fat*.45)}c.stroke()}
     },0,f);
   // 蓋住用的肌肉：橫跨開口，放鬆時鬆弛
   c.lineCap='round';const L=[[cx-gap-pw*.3,y0+h*.012],[cx,y0+h*.012+k*h*.0],[cx+gap+pw*.3,y0+h*.012]];if(k<.5){c.globalAlpha=1-k*2;line(c,L,h*.034,'#8e1c3a');line(c,L,h*.024,'#ff6d72');c.globalAlpha=1}
   motes(c,w,h*.45,t,10);TX(c,k>.5?'拉開，反射藍光':'拉攏，藍色藏好',w*.96,h*.09,h*.055,k>.5?'#9be8ff':'#fff','right');TX(c,'反光細胞',cx,h*.8,h*.042,'#d8f4ff');TX(c,'肌肉',w*.9,h*.68,h*.042,'#ffd3d0')}},
 {h:'河魨同款毒',p:'牠的毒和河魨一樣是河魨毒素，會塞住神經上的鈉離子通道，肌肉收不到訊號就癱了。人被咬可能停止呼吸，目前沒有解毒劑。',tip:'點一下，放出毒素',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,N=5,my=h*.31;if(!s.p){s.p=[-1,-1,-1,-1,-1];s.n=m.clicks;s.a=0;s.r=0;s.l=1;s.ph=0}s.a+=d;
   const add=m.clicks!=s.n||s.a>(m.inside?2.6:1.3);s.n=m.clicks;if(add){s.a=0;const i=s.p.indexOf(-1);if(i>=0)s.p[i]=0}for(let i=0;i<N;i++)if(s.p[i]>=0)s.p[i]=Math.min(1,s.p[i]+d*1.5);
   const shut=s.p.filter(v=>v>=1).length;if(shut==N){s.r+=d;if(s.r>4.5){s.p.fill(-1);s.r=0;s.a=0}}s.l=lp(s.l,1-shut/N,Math.min(1,d*4));s.ph=(s.ph+d*.55)%1;
   bg2(c,w,h,t,s);layer(s,'rb',c,w,h,k=>rubble(k,w,h,h*.8,8));
   // 章魚咬螃蟹
   const Z=Math.min(w/640,h/420);at(c,w*.27,h*.95,Z*1.25,()=>{oval(c,0,1,92,6,0,'rgba(35,20,45,.4)');octo(c,t,1)});at(c,w*.71,h*.95,Z*1.5,()=>{oval(c,0,1,64,6,0,'rgba(35,20,45,.4)');crab(c,t,s.l)});
   // 放大的神經
   const x0=w*.06,x1=w*.94,H=h*.13;c.beginPath();c.moveTo(w*.66,my+H*1.2);c.lineTo(w*.71,h*.83);c.lineTo(w*.76,my+H*1.2);c.closePath();c.fillStyle='rgba(255,245,215,.3)';c.fill();
   c.beginPath();c.roundRect(x0-w*.02,h*.03,x1-x0+w*.04,h*.5,h*.07);c.fillStyle=LG(c,0,h*.03,0,h*.53,[0,'#1d5e86',.5,'#2b3f7c',.52,'#5d3a72',1,'#8a4468']);c.fill();c.strokeStyle='#ffe9bd';c.lineWidth=3.5*u;c.stroke();c.save();c.clip();
   // 膜：雙層
   layer(s,'mb',c,w,h,c=>{for(let i=0;i<62;i++){const x=i/61*w*1.02-w*.01,b=sin(i*.4)*1.6*u;c.strokeStyle='#e8a86c';c.lineWidth=2*u;c.beginPath();c.moveTo(x,my-H*.32+b);c.lineTo(x,my+H*.32+b);c.stroke();dot(c,x,my-H*.38+b,w*.0072,'#ffd98f');dot(c,x,my+H*.38+b,w*.0072,'#f7a86a')}});
   const cxn=i=>w*(.17+.165*i);let blk=N;for(let i=0;i<N;i++)if(s.p[i]>=1){blk=i;break}
   // 訊號：遇到塞住的通道就熄掉
   const end=blk<N?cxn(blk)-w*.05:w,sx=w*(s.ph*1.1);if(sx<end){GD(c,sx,my+H*1.1,h*.13,'255,236,120',.9);c.strokeStyle='#fff6bd';c.lineWidth=4*u;c.lineJoin='round';c.beginPath();for(let j=0;j<7;j++)c.lineTo(sx-w*.05+j*w*.014,my+H*1.1+(j%2?-1:1)*h*.02*(1+sin(t*30+j)*.3));c.stroke()}
   for(let i=0;i<N;i++){const x=cxn(i),p=s.p[i],op=p<1;
    // 鈉離子
    for(let j=0;j<5;j++){const q=(t*.55+R(i*7+j))%1;let X=x+sin(j*3+t)*w*.02,Y;if(op){Y=lp(h*.06,my+H*1.45,q);X=x+(R(i*9+j)-.5)*w*.09*Math.abs(q-.5)*2}else{X=x+(R(i*9+j)-.5)*w*.13;Y=h*.085+R(j+i)*h*.05+sin(t*3+j)*3*u}dot(c,X,Y,w*.0085,'#8a4a00');dot(c,X,Y,w*.0072,'#ffb32e');dot(c,X-w*.002,Y-w*.0025,w*.0024,'#fff3c4')}
    for(const f of [-1,1]){at(c,x,my,1,()=>{const o=w*.013;blob(c,[[o,-H*.3],[o+w*.008,-H*.66],[o+w*.03,-H*.62],[o+w*.036,0],[o+w*.03,H*.6],[o+w*.006,H*.62],[o*.85,0]],true);c.fillStyle=LG(c,o,0,o+w*.036,0,[0,'#4fb79f',.5,'#8ff0cf',1,'#2c7f78']);c.fill();c.strokeStyle='#15504f';c.lineWidth=2*u;c.stroke()},0,f)}
    if(p>=0){const q=sm(p),X=lp(w*.03,x,q),Y=lp(h*.02,my-H*.68,q)-sin(PI*q)*h*.0;at(c,X,Y,u*1.05,()=>{blob(c,[[-19,-10],[-6,-20],[12,-17],[21,-5],[12,8],[6,12],[4,27],[-4,27],[-6,12],[-15,7]],true);c.fillStyle=RG(c,0,0,30,[0,'#f7a6ff',.5,'#b13be0',1,'#5b1590'],-6,-9);c.fill();c.strokeStyle='#3d0b66';c.lineWidth=2.6;c.stroke();dot(c,-5,-4,3.2,'#fff');dot(c,7,-4,3.2,'#fff');dot(c,-4.4,-3.6,1.6,'#22063a');dot(c,6.4,-3.6,1.6,'#22063a');c.strokeStyle='#22063a';c.lineWidth=2;c.beginPath();c.moveTo(-10,-10);c.lineTo(-3,-8);c.moveTo(12,-10);c.lineTo(5,-8);c.moveTo(-3,4);c.quadraticCurveTo(1,7,5,4);c.stroke()},(1-q)*5)}}
   c.restore();TX(c,shut==N?'訊號全斷':shut?`塞住 ${shut} 個`:'訊號暢通',w*.5,h*.595,h*.055,shut==N?'#f3b5ff':'#fff');motes(c,w,h,t,8)}}],
 src:[{t:'Physics Today: How the blue-ringed octopus flashes its rings',u:'https://physicstoday.aip.org/quick-study/how-the-blue-ringed-octopus-flashes-its-rings'},{t:'Western Australian Museum: Hapalochlaena cf. lunulata',u:'http://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata/'},{t:'The Cephalopod Page: Blue-ringed octopus',u:'https://thecephalopodpage.org/bluering2.php'},{t:'Reef Guide: Hapalochlaena lunulata',u:'https://reefguide.org/greaterblueringedoctopus.html'}]});

})();
