// z3：200–600 公尺
(function(){
const S=SEA,{sin,cos,PI,abs,min,max,hypot,floor}=Math,TAU=PI*2,L=S.lerp,C=S.clamp,R=S.rnd,G=S.glowDot;
const step=(s,t)=>{const d=C(t-(s.last==null?t:s.last),0,.05);s.last=t;return d};
const ease=(s,k,v,r)=>s[k]=s[k]==null?v:s[k]+(v-s[k])*r;
const sm=k=>{k=C(k,0,1);return k*k*(3-2*k)};
function lg(c,x0,y0,x1,y1,a){const g=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<a.length;i+=2)g.addColorStop(a[i],a[i+1]);return g}
function rg(c,x,y,r,a){const g=c.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<a.length;i+=2)g.addColorStop(a[i],a[i+1]);return g}
function ell(c,x,y,a,b,r=0){c.beginPath();c.ellipse(x,y,max(a,.01),max(b,.01),r,0,TAU)}
function shape(c,p,fill,edge,lw,paint){S.blob(c,p,true);c.fillStyle=fill;c.fill();if(paint){c.save();c.clip();paint();c.restore()}if(edge){S.blob(c,p,true);c.strokeStyle=edge;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function line(c,p,col,lw){S.blob(c,p,false);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
// 漸細的肢節
function limb(c,x1,y1,x2,y2,a,b,col,hi){const d=hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/d,ny=(x2-x1)/d;c.beginPath();c.moveTo(x1+nx*a,y1+ny*a);c.lineTo(x2+nx*b,y2+ny*b);c.arc(x2,y2,b,0,TAU);c.lineTo(x2-nx*b,y2-ny*b);c.lineTo(x1-nx*a,y1-ny*a);c.closePath();c.fillStyle=col;c.fill();
 if(hi){const q=ny>0?-1:1;c.beginPath();c.moveTo(x1+nx*a*.45*q,y1+ny*a*.45*q);c.lineTo(x2+nx*b*.45*q,y2+ny*b*.45*q);c.strokeStyle=hi;c.lineWidth=(a+b)*.32;c.lineCap='round';c.stroke()}}
function eye(c,x,y,r,iris,pr=.55,lx=0,ly=0){ell(c,x,y,r*1.16,r*1.16);c.fillStyle='rgba(6,16,28,.75)';c.fill();ell(c,x,y,r,r);c.fillStyle=rg(c,x-r*.2,y+r*.3,r*1.3,[0,iris[0],.6,iris[1],1,iris[2]]);c.fill();ell(c,x+lx*r,y+ly*r,r*pr,r*pr);c.fillStyle='#03070f';c.fill();ell(c,x+r*.3+lx*r*.5,y-r*.34,r*.24,r*.2);c.fillStyle='#fff';c.fill();ell(c,x-r*.3,y+r*.38,r*.12,r*.1);c.fillStyle='rgba(200,240,255,.7)';c.fill()}
// 背景：漸層、天光、遠山、海雪
function deep(c,w,h,t,cs,o={}){S.bg(c,w,h,cs);const lx=w*(o.lx==null?.5:o.lx),a=o.la==null?.35:o.la;
 c.save();c.globalCompositeOperation='lighter';if(a>0){G(c,lx,-h*.12,h*1.05,o.lc||'70,150,190',a);
 c.fillStyle=lg(c,0,0,0,h*.72,[0,`rgba(${o.lc||'70,150,190'},${a*.075})`,1,`rgba(${o.lc||'70,150,190'},0)`]);for(let i=0;i<4;i++){const x=lx+(i-1.5)*w*.2+sin(t*.17+i*2)*w*.03;for(let j=1;j<5;j++){const q=w*(.022+.02*R(i+4))*j*.42;c.beginPath();c.moveTo(x-q*.5,0);c.lineTo(x+q*.5,0);c.lineTo(x+(i-1.5)*w*.1+q*2,h*.72);c.lineTo(x+(i-1.5)*w*.1-q*2,h*.72);c.fill()}}}
 c.restore();
 if(o.ridge)for(let k=0;k<2;k++){c.beginPath();c.moveTo(0,h);for(let i=0;i<=14;i++){const x=i/14;c.lineTo(x*w,h*(1-(.09+.13*(1-k))-.1*R(i+k*30+(o.seed||0))*(1-.6*sin(x*PI))-(.1*abs(x-.5))))}c.lineTo(w,h);c.closePath();c.fillStyle=lg(c,0,h*.65,0,h,k?[0,o.ridge[1],1,o.ridge[2]]:[0,o.ridge[0],1,o.ridge[1]]);c.fill()}
 const n=o.snow==null?46:o.snow;for(let i=0;i<n;i++){const z=R(i+.3),x=((R(i)*w+sin(t*.3+i)*8+t*3*z)%w+w)%w,y=(R(i+77)*h+t*(5+z*11))%h,r=(.5+z*z*2.2)*w/640;c.fillStyle=`rgba(190,225,235,${.12+.3*z*R(i+9)})`;ell(c,x,y,r,r*.8);c.fill()}}
function vig(c,w,h,a=.5){c.fillStyle=rg(c,w/2,h/2,hypot(w,h)*.56,[0,'rgba(0,6,16,0)',.6,'rgba(0,6,16,0)',1,`rgba(0,6,16,${a})`]);c.fillRect(0,0,w,h)}
const at=(c,x,y,k,fn,r=0,ky)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k,ky==null?abs(k):ky);fn();c.restore()};
const add=(c,fn)=>{c.save();c.globalCompositeOperation='lighter';fn();c.restore()};
function shrimp(c,t,k=1,col=['#ffd7b8','#e8714f','#8f2f35']){ // 約 40 單位長，頭朝右
 c.save();c.scale(k,k);for(let i=0;i<5;i++){const x=6-i*5,a=sin(t*9-i*.9)*3;line(c,[[x,4],[x-2+a*.4,9],[x-4+a,13]],col[1],1.2)}
 line(c,[[15,-2],[26,-10],[36,-7+sin(t*3)*3]],col[1],.8);line(c,[[15,-1],[28,-3],[38,3+sin(t*3+1)*3]],col[1],.8);
 shape(c,[[18,-1],[12,-7],[0,-8],[-11,-5],[-18,2],[-25,3],[-24,8],[-16,7],[-8,4],[2,5],[12,4]],lg(c,0,-8,0,8,[0,col[0],.5,col[1],1,col[2]]),col[2],.7,()=>{for(let i=0;i<5;i++)line(c,[[4-i*5,-9],[2-i*5,0],[4-i*5,7]],'rgba(120,30,30,.45)',.8);line(c,[[14,-5],[0,-6],[-12,-3]],'rgba(255,255,255,.5)',1.4)});
 ell(c,14,-3,2.3,2.3);c.fillStyle='#120a14';c.fill();ell(c,14.8,-3.8,.7,.7);c.fillStyle='#fff';c.fill();c.restore()}

/* ───── 銀斧魚 ───── */
const HB=[[92,-6],[84,-24],[66,-40],[38,-50],[8,-50],[-14,-38],[-32,-20],[-56,-12],[-76,-9],[-76,5],[-58,6],[-40,10],[-26,22],[-14,44],[6,62],[34,69],[62,60],[80,38],[90,14]];
const hw=(x,t)=>sin(t*5+x*.035)*C((-x+5)/80,0,1)*7;
const hp=t=>HB.map(q=>[q[0],q[1]+hw(q[0],t)]);
const HL=[[74,43],[66,51],[57,57],[47,61.5],[37,63.5],[27,63.5],[17,61],[8,56],[0,49],[-7,41],[-26,17],[-34,11],[-42,7],[-52,4],[-61,3],[-69,2]];
function hatchetSil(c,t){const y=hw(-80,t);S.blob(c,hp(t),true);c.fill();S.blob(c,[[-72,-6+y],[-88,-20+y],[-100,-30+y],[-92,-3+y],[-100,24+y],[-86,14+y],[-72,3+y]],true);c.fill();S.blob(c,[[26,-46],[10,-68],[-4,-62],[-16,-36]],true);c.fill()}
function hatchet(c,t,mo=0){const T=hw(-78,t),fin=lg(c,0,-60,0,40,[0,'rgba(190,225,240,.85)',1,'rgba(90,140,170,.55)']);
 shape(c,[[-70,-6+T],[-86,-19+T],[-100,-30+T*1.4],[-91,-2+T],[-100,25+T*1.4],[-85,14+T],[-70,3+T]],lg(c,-100,0,-70,0,[0,'rgba(170,215,235,.55)',1,'#8fb6c9']),'#3c6880',.8);
 for(let i=0;i<9;i++){const k=(i-4)/4;line(c,[[-73,-1+k*3+T],[-86,k*14-2+T],[-97+abs(k)*-2+4*(1-abs(k)),k*25-2+T*1.3]],'rgba(40,85,115,.45)',.7)}
 // 背鰭：前方有骨質薄片
 shape(c,[[32,-47],[20,-66],[8,-64],[-4,-58],[-16,-35]],fin,'#46748c',.8);for(let i=0;i<8;i++)line(c,[[26-i*5,-46+i*1.3],[19-i*4,-63+i*2.6]],'rgba(45,85,110,.5)',.8);
 shape(c,[[-20,28+hw(-20,t)],[-32,34+hw(-30,t)],[-50,20+hw(-50,t)],[-58,5+hw(-58,t)],[-40,9+hw(-40,t)]],fin,'#46748c',.7);for(let i=0;i<7;i++)line(c,[[-24-i*5,24-i*2.6],[-30-i*4.4,30-i*3.4]],'rgba(45,85,110,.5)',.7);
 shape(c,hp(t),lg(c,0,-52,0,70,[0,'#14263c',.13,'#2f5876',.27,'#9cc7d6',.42,'#f2fbfb',.6,'#a9cfdb',.8,'#6f9db3',1,'#38617c']),'#1d3d56',1.5,()=>{
  // 直立的鏡面銀板
  for(let i=0;i<13;i++){const x=68-i*8,k=R(i+3);c.beginPath();c.moveTo(x,-34);c.quadraticCurveTo(x-6,8,x-1-i*.8,70);c.lineTo(x-8-i*.8,70);c.quadraticCurveTo(x-13,8,x-8,-34);c.closePath();c.fillStyle=lg(c,0,-34,0,68,[0,'rgba(255,255,255,0)',.4,`rgba(${k>.5?'255,255,255':'120,190,215'},${.18+.3*k})`,1,'rgba(20,60,90,.18)']);c.fill();line(c,[[x,-30],[x-6,8],[x-1-i*.8,66]],'rgba(40,85,115,.28)',.7)}
  c.fillStyle=lg(c,80,-20,-30,50,[0,'rgba(255,170,220,.0)',.35,'rgba(255,175,225,.28)',.55,'rgba(140,240,230,.3)',.8,'rgba(130,150,255,.22)',1,'rgba(0,0,0,0)']);c.fillRect(-90,-50,190,130);
  c.fillStyle=rg(c,38,-4,38,[0,'rgba(255,255,255,.75)',.4,'rgba(255,255,255,.22)',1,'rgba(255,255,255,0)']);c.fillRect(-10,-50,100,100);
  c.fillStyle=lg(c,0,36,0,72,[0,'rgba(12,30,55,0)',1,'rgba(12,30,55,.65)']);c.fillRect(-60,36,160,40);
  // 鰓蓋
  line(c,[[62,-20],[50,-4],[50,20],[60,42]],'rgba(24,62,88,.75)',2);line(c,[[59,-18],[47,-2],[47,20],[57,42]],'rgba(255,255,255,.6)',1.2);
  line(c,[[36,-40],[0,-37],[-30,-14+hw(-30,t)],[-74,-3+T]],'rgba(255,255,255,.45)',1.3)});
 // 幾乎直立的嘴
 const o=mo*9;shape(c,[[91,-9],[95+o*.6,-14-o*.5],[96+o,4],[91+o*.7,20],[83,26],[84,8]],lg(c,84,-10,98,20,[0,'#8fb7c6',1,'#37617a']),'#1b3b52',1.1);
 shape(c,[[91,-7],[94+o*.5,-9],[94+o*.8,5],[89+o*.4,17],[88,5]],'#1a0f22');
 for(let i=0;i<5;i++){c.fillStyle='#eafcff';c.beginPath();c.moveTo(91,-4+i*4);c.lineTo(94+o*.3,-3+i*4);c.lineTo(91,-1.6+i*4);c.fill()}
 // 管狀眼，朝上
 shape(c,[[56,-18],[54,-40],[62,-49],[76,-46],[82,-32],[78,-17],[67,-12]],lg(c,54,-40,82,-14,[0,'#cfeaf2',.5,'#5f8fb0',1,'#23465f']),'#142f45',1.2);
 ell(c,67.5,-37,11.5,11);c.fillStyle='#071421';c.fill();ell(c,67.5,-38,10,9);c.fillStyle=rg(c,66,-34,12,[0,'#0c2a55',.5,'#1f6fae',.85,'#8ff0ff',1,'#d9fbff']);c.fill();ell(c,68,-40.5,6.3,5.2);c.fillStyle='#02050c';c.fill();ell(c,71,-43,2.4,1.8,-.4);c.fillStyle='#fff';c.fill();ell(c,63.5,-37,1.1,.9);c.fillStyle='rgba(210,245,255,.8)';c.fill();
 // 胸鰭
 const f=sin(t*4)*6;shape(c,[[46,26],[36,34+f*.3],[16,44+f],[20,34+f*.7],[34,23]],'rgba(205,235,245,.75)','#4c7c94',.8);for(let i=0;i<4;i++)line(c,[[43,26+i],[20+i*2,41-i*3+f*.8]],'rgba(50,95,120,.5)',.6);
 // 腹部發光器：深色杯＋亮面
 HL.forEach((q,i)=>{const y=q[1]+hw(q[0],t),r=i<10?4.4:2.8;ell(c,q[0],y-2,r*.85,r*1.5);c.fillStyle='#152544';c.fill();ell(c,q[0],y,r*.62,r*.95);c.fillStyle='#a8dcff';c.fill();ell(c,q[0]+.6,y-1,r*.25,r*.35);c.fillStyle='#fff';c.fill()})}
function hatchetGlow(c,t,a=1){HL.forEach((q,i)=>{const y=q[1]+hw(q[0],t),b=(.75+.25*sin(t*1.6+i*.35))*a;G(c,q[0],y+2,i<10?14:9,'70,160,255',b*.75);G(c,q[0],y,i<10?5:3.4,'205,240,255',b)});G(c,60,-8,5,'120,200,255',.5*a)}
SEA.add({id:'hatchetfish',name:'銀斧魚',latin:'Argyropelecus olfersii',depth:335,range:'白天 200–800 公尺',size:'最長約 9 公分',len:92,move:'school',tag:'用肚子的燈把影子關掉',
 draw:(c,t)=>hatchet(c,t),glow:(c,t)=>hatchetGlow(c,t),
 pages:[
 {h:'把影子關掉',p:'從下往上看，魚會變成一塊黑影。銀斧魚肚子上有一排朝下的燈，亮度可以調。只要調得跟頭頂的微光一樣亮，黑影就融進背景，下面的獵食者找不到牠。',tip:'左右滑，調肚燈亮度',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t),sky=.58+.2*sin(t*.35);const b=ease(s,'b',m.inside?C(m.x/w,0,1):.5+.5*sin(t*.55),.12),mis=C(abs(b-sky)*3.2,0,1);s.al=C((s.al||0)+(mis>.45?d*.55:-d*.8),0,1);
  // 從下往上看的天窗
  S.bg(c,w,h,['#0b3a5c','#0a2c4a','#051527','#020a16']);const q=v=>`${floor(L(14,120,v))},${floor(L(52,205,v))},${floor(L(84,232,v))}`;
  c.fillStyle=rg(c,w/2,h*.34,h*.75,[0,`rgb(${q(sky)})`,.45,`rgba(${q(sky*.8)},.85)`,1,'rgba(4,18,34,0)']);c.fillRect(0,0,w,h);
  const F=[[.5,.45,1.12,1],[.17,.33,.55,-1],[.83,.3,.48,1],[.24,.6,.42,1],[.79,.58,.52,-1]];
  F.forEach((f,i)=>{const x=w*f[0]+sin(t*.6+i*2)*9*u,y=h*f[1]+cos(t*.8+i)*5*u,k=f[2]*u;at(c,x,y,k*f[3],()=>{const v=C(b,0,1),near=mis;c.globalAlpha=C(near*1.25,.03,1);c.fillStyle=b<sky?`rgb(${q(v*sky*.35)})`:`rgb(${q(min(1,sky+(b-sky)*1.6))})`;hatchetSil(c,t+i);c.globalAlpha=1;
    if(b>sky)add(c,()=>hatchetGlow(c,t+i,C((b-sky)*3,0,1)));else add(c,()=>HL.forEach((p,j)=>j<10&&G(c,p[0],p[1],7,'120,210,255',v*mis*.7)))},0,k)});
  // 下方的獵食者抬頭
  const py=h*(1.03-.12*s.al),px=w*.5+sin(t*.4)*w*.05*(1-s.al);at(c,px,py,u*1.25,()=>{
   shape(c,[[-150,60],[-120,-6],[-70,-44],[0,-62+s.al*-8],[70,-44],[120,-6],[150,60]],lg(c,0,-70,0,60,[0,'#4e7390',.35,'#1c3a55',1,'#050f1d']),'#0b1e30',2,()=>{for(let i=0;i<26;i++){ell(c,(R(i)-.5)*250,-30+R(i+50)*70,3+R(i+8)*5,2+R(i)*2);c.fillStyle='rgba(150,195,215,.13)';c.fill()}});
   const op=s.al*22;shape(c,[[-72,-16],[-40,-34-op],[0,-40-op*1.3],[40,-34-op],[72,-16],[36,-8+op*.2],[0,-5+op*.3],[-36,-8+op*.2]],lg(c,0,-60,0,0,[0,'#3a1226',1,'#0c0410']),'#6d92a6',2.4);
   for(let i=-5;i<=5;i++){const x=i*11,yy=-35+abs(i)*2.4-op*(1.25-abs(i)*.1);c.fillStyle='#eaf8f4';c.beginPath();c.moveTo(x-3,yy);c.lineTo(x+3,yy);c.lineTo(x,yy+9+4*s.al);c.fill()}
   for(const e of[-1,1])eye(c,e*84,-34,15,s.al>.5?['#fff2a0','#f0a92c','#6b2f0a']:['#b6d5c8','#4f7f7c','#1a3440'],.4+.2*s.al,-e*.25,-.35)});
  // 調光條
  const bx=w*.25,bw=w*.5,by=h*.155;c.lineCap='round';c.lineWidth=9*u;c.strokeStyle='rgba(2,10,22,.7)';c.beginPath();c.moveTo(bx,by);c.lineTo(bx+bw,by);c.stroke();c.lineWidth=5*u;c.strokeStyle=lg(c,bx,0,bx+bw,0,[0,'#12304c',1,'#c9f3ff']);c.stroke();G(c,bx+bw*b,by,18*u,'150,220,255',.9);ell(c,bx+bw*b,by,6*u,6*u);c.fillStyle='#fff';c.fill();
  S.text(c,mis<.3?'隱形中':b<sky?'太暗，被看到':'太亮，被看到',w/2,h*.07,17*u+3,mis<.3?'#b8ffe6':'#ffd59a')}},
 {h:'薄得像刀片',p:'側面看是一把大斧頭，轉到正面只剩薄薄一條。扁身體加上銀亮的側面，讓牠在水裡很不起眼。整隻也小，這一類最大的約 12 公分，還沒有一枝鉛筆長。',tip:'左右滑，把牠轉過來',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);deep(c,w,h,t,['#123f63','#0b2947','#071a33','#0a1430'],{lx:.3,la:.5,ridge:['#0d2c48','#081d35','#040f20'],seed:3});
  const a=ease(s,'a',m.inside?(m.x/w-.5)*PI*1.25:sin(t*.5)*PI*.62,.1),k=cos(a),f=1-sm((abs(k)-.1)/.3);
  // 手電筒
  add(c,()=>{c.beginPath();c.moveTo(w*.02,h*.02);c.lineTo(w*.78,h*.2);c.lineTo(w*.62,h*.92);c.closePath();c.fillStyle=lg(c,0,0,w*.7,h*.6,[0,'rgba(190,235,255,.42)',1,'rgba(120,190,230,0)']);c.fill()});
  const cx=w*.5,cy=h*.46+sin(t)*6*u;
  // 鏡面反光打到四周
  add(c,()=>{for(let i=0;i<7;i++){const an=a*2+i*.35+2.4;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+cos(an)*w*.55,cy+sin(an)*w*.55);c.lineTo(cx+cos(an+.09)*w*.55,cy+sin(an+.09)*w*.55);c.closePath();c.fillStyle=rg(c,cx,cy,w*.5,[0,`rgba(200,240,255,${.3*abs(k)})`,1,'rgba(160,220,255,0)']);c.fill()}});
  if(f<1){c.save();c.globalAlpha=1-f;at(c,cx,cy,2*u*(abs(k)<.06?.06:k),()=>{hatchet(c,t);add(c,()=>hatchetGlow(c,t,.7))},0,2*u);c.restore()}
  if(f>0){c.save();c.globalAlpha=f;at(c,cx,cy,2*u,()=>{const x=sin(a)>0?1:-1;
   for(const e of[-1,1])shape(c,[[e*5,24],[e*20,30+sin(t*4)*4],[e*30,42+sin(t*4)*6],[e*14,38],[e*5,32]],'rgba(190,225,240,.7)','#4c7c94',.8);
   shape(c,[[0,-68],[3,-50],[10,-34],[11,-8],[9,24],[5,54],[0,70],[-5,54],[-9,24],[-11,-8],[-10,-34],[-3,-50]],lg(c,-11,0,11,0,[0,'#4f7f98',.3,'#f4fdff',.55,'#a5cddb',1,'#27506b']),'#1d3d56',1.2,()=>{c.fillStyle=lg(c,0,-68,0,70,[0,'rgba(10,25,45,.85)',.3,'rgba(10,25,45,0)',.75,'rgba(10,25,45,0)',1,'rgba(10,25,45,.6)']);c.fillRect(-20,-70,40,142)});
   for(const e of[-1,1]){ell(c,e*8,-37,8,10);c.fillStyle='#17354e';c.fill();ell(c,e*8,-41,6.6,6.4);c.fillStyle=rg(c,e*8,-37,8,[0,'#0c2a55',.6,'#2f8cc6',1,'#c9faff']);c.fill();ell(c,e*8,-43,4,3.4);c.fillStyle='#02050c';c.fill();ell(c,e*8+1.6,-45,1.5,1.2);c.fillStyle='#fff';c.fill()}
   shape(c,[[0,-20],[5,-12],[5.5,6],[0,15],[-5.5,6],[-5,-12]],'#1a0f22','#8fb7c6',1.4);
   for(let i=0;i<6;i++)for(const e of[-1,1]){const y=30+i*6.5,xx=e*(6.6-i*1);ell(c,xx,y,1.7,2.6);c.fillStyle='#bfe8ff';c.fill();add(c,()=>G(c,xx,y,9,'80,170,255',.7))}});c.restore()}
  // 12 公分的對照鉛筆
  const pl=12.5*u*2*200/22*1.35/2,py=h*.88;at(c,w*.5,py,1,()=>{const q=9*u,e=pl*.92;c.fillStyle=lg(c,0,-q,0,q,[0,'#ffe08a',.45,'#f2a93b',1,'#a65a1c']);c.fillRect(-e,-q,e*1.75,q*2);c.fillStyle='rgba(120,60,10,.3)';c.fillRect(-e,q*.3,e*1.75,q*.12);c.beginPath();c.moveTo(e*.75,-q);c.lineTo(e*1.02,0);c.lineTo(e*.75,q);c.closePath();c.fillStyle=lg(c,0,-q,0,q,[0,'#fbe3c0',1,'#b98656']);c.fill();c.beginPath();c.moveTo(e*.94,-q*.3);c.lineTo(e*1.02,0);c.lineTo(e*.94,q*.3);c.fillStyle='#2a2430';c.fill();c.fillStyle=lg(c,0,-q,0,q,[0,'#ffb0b0',1,'#a8434f']);c.fillRect(-e*1.1,-q,e*.1,q*2);c.fillStyle='#b8c4ca';c.fillRect(-e*1.02,-q,e*.05,q*2)});
  vig(c,w,h,.55);S.text(c,abs(k)<.3?'正面：只剩一條':'側面：一把斧頭',w*.5,h*.075,17*u+3,'#e6f8ff')}},
 {h:'眼睛長在頭頂',p:'牠的管狀眼睛朝上，專門盯著上方。獵物擋住微光，就會露出小小的黑影，銀斧魚從下方就認得出來。牠的眼睛還能對焦，近的、遠的獵物都看得清楚。',tip:'把牠移到蝦子正下方',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#3f9fb8','#16597c','#0a2b4c','#050f26'],{la:.55,lc:'130,220,225',ridge:['#0b2d4a','#071c35','#030c1c'],seed:9});
  if(!s.p)s.p=[0,1,2,3,4].map(i=>({x:.12+i*.2,y:.16+.1*R(i+2),e:0}));const near=s.p.reduce((a,b)=>b.e<=0&&abs(b.x*w-(s.x||w/2))<abs(a.x*w-(s.x||w/2))&&b.x>.1&&b.x<.85?b:a,s.p[2]);
  const x=ease(s,'x',m.inside?m.x:near.x*w-30*u,.06),y=ease(s,'y',m.inside?C(m.y,h*.5,h*.78):h*.62,.07);s.bite=max(0,(s.bite||0)-d*2.2);s.n=s.n||0;
  const ex=x+68*u*1.15,ey=y-60*u;
  add(c,()=>{c.beginPath();c.moveTo(ex-6*u,ey);c.lineTo(ex-70*u,0);c.lineTo(ex+70*u,0);c.lineTo(ex+6*u,ey);c.closePath();c.fillStyle=lg(c,0,ey,0,0,[0,'rgba(150,240,255,.42)',1,'rgba(150,240,255,.1)']);c.fill()});
  let jump=0;s.p.forEach((p,i)=>{p.x+=d*.035*(1+R(i));if(p.x>1.08){p.x=-.08;p.e=0}const X=p.x*w,Y=p.y*h+sin(t*1.4+i)*8*u;if(p.e>0){p.e+=d;if(p.e>.35&&!p.g){p.g=1;s.bite=1;s.n++}if(p.e>3){p.e=0;p.g=0;p.x=-.08}const k=C(p.e/.35,0,1);if(k<1)at(c,L(X,ex+22*u,k),L(Y,y-30*u,k),1.1*u*(1-k*.6),()=>shrimp(c,t+i));jump=max(jump,sin(k*PI));return}
   const see=abs(X-ex)<60*u;at(c,X,Y,1.25*u,()=>{if(see)shrimp(c,t+i);else{c.globalAlpha=.8;shrimp(c,t+i,1,['#1b5674','#123f5c','#0b2a45'])}});
   if(see){p.c=(p.c||0)+d;c.strokeStyle='rgba(255,240,170,.9)';c.lineWidth=2*u;c.beginPath();c.arc(X,Y,28*u,-PI/2,-PI/2+TAU*min(1,p.c/.6));c.stroke();if(p.c>.6){p.c=0;p.e=.001;p.g=0}}else p.c=0});
  at(c,x,y-jump*30*u,1.15*u,()=>{hatchet(c,t*1.2,max(jump,s.bite*(.5+.5*sin(t*22))));add(c,()=>hatchetGlow(c,t,.8))},-.12-jump*.25);
  for(let i=0;i<3;i++){const X=w*(.12+.36*i)+sin(t*.4+i)*12*u;at(c,X,h*(.86+.03*(i%2)),.3*u*(i==1?-1:1),()=>{c.fillStyle='#24587a';hatchetSil(c,t+i);add(c,()=>{for(let j=0;j<10;j+=2)G(c,HL[j][0],HL[j][1],16,'110,195,255',.8)})},-.1)}
  vig(c,w,h,.4);S.text(c,'吃到 '+s.n+' 隻',w*.86,h*.93,15*u+3,'#ffe9b0')}}],
 src:[{t:'WHOI 海洋暮光帶：斧頭魚',u:'https://twilightzone.whoi.edu/explore-the-otz/creature-features/hatchetfish/'},{t:'杜克大學：朝眼發光器與反照明',u:'https://scholars.duke.edu/individual/pub1447219'},{t:'維基百科：Marine hatchetfish（眼睛）',u:'https://en.wikipedia.org/wiki/Marine_hatchetfish'},{t:'FishBase：Argyropelecus olfersii（體長）',u:'https://www.fishbase.se/summary/Argyropelecus-olfersii.html'},{t:'維基百科：Argyropelecus olfersii',u:'https://en.wikipedia.org/wiki/Argyropelecus_olfersii'}]});

/* ───── 燈籠魚 ───── */
const NB=[[97,-3],[92,-16],[78,-25],[52,-30],[20,-29],[-14,-22],[-44,-13],[-68,-8],[-76,-7],[-76,6],[-66,7],[-42,11],[-14,18],[18,24],[48,25],[72,20],[88,11]];
const nw=(x,t)=>sin(t*7+x*.036)*C((40-x)/110,0,1)*9;
const PH=[[[80,15],[70,18],[60,20],[50,21],[40,21],[30,21],[20,20],[8,18],[-2,16],[-12,14],[-22,12],[-32,10],[-42,8],[-52,6],[-62,4],[54,7],[44,-3],[34,8],[18,2],[4,5],[-14,3],[-60,-2]],
 [[80,15],[70,18],[60,20],[50,21],[40,21],[30,21],[20,20],[8,18],[-2,16],[-12,14],[-22,12],[-32,10],[-42,8],[-52,6],[-62,4],[50,-10],[36,-10],[22,-10],[8,-9],[-6,-8],[-20,-6],[-60,-2]],
 [[80,15],[70,18],[60,20],[50,21],[40,21],[30,21],[20,20],[8,18],[-2,16],[-12,14],[-22,12],[-32,10],[-42,8],[-52,6],[-62,4],[30,-14],[24,-6],[18,2],[12,9],[-24,-10],[-30,-3],[-60,-2]]];
function lantern(c,t,pat=0){const Y=x=>nw(x,t),P=(x,y)=>[x,y+Y(x)],T=Y(-84),fin='rgba(150,195,215,.62)',fe='#2f5a74';
 shape(c,[P(-70,-6),[-84,-18+T],[-100,-28+T*1.2],[-93,-8+T*1.1],[-86,0+T],[-93,9+T*1.1],[-100,28+T*1.2],[-84,17+T],P(-70,5)],lg(c,-100,0,-70,0,[0,'rgba(150,200,220,.55)',1,'#6f9db4']),fe,.8);for(let i=0;i<10;i++){const k=(i-4.5)/4.5;line(c,[[-74,k*5+Y(-74)],[-96+(1-abs(k))*10,k*24+T*1.1]],'rgba(25,65,90,.4)',.7)}
 shape(c,[P(26,-28),P(14,-50),P(2,-47),P(-10,-32),P(-16,-20)],fin,fe,.8);for(let i=0;i<8;i++)line(c,[P(22-i*5,-28+i),P(12-i*2.6,-47+i*1.9)],'rgba(25,65,90,.45)',.7);
 shape(c,[P(-50,-11),P(-56,-20),P(-63,-19),P(-60,-9)],fin,fe,.6);
 shape(c,[P(-4,17),P(-14,34),P(-28,30),P(-44,18),P(-52,8)],fin,fe,.8);for(let i=0;i<8;i++)line(c,[P(-8-i*5,16-i),P(-15-i*4,31-i*2)],'rgba(25,65,90,.45)',.7);
 shape(c,[P(26,22),P(16,36),P(6,34),P(12,21)],fin,fe,.7);
 shape(c,NB.map(q=>P(q[0],q[1])),lg(c,0,-31,0,26,[0,'#101d35',.18,'#24507a',.38,'#5d9ebd',.56,'#d9eef0',.75,'#9cc0cb',1,'#46697f']),'#12304a',1.4,()=>{
  c.lineWidth=.8;for(let j=0;j<7;j++)for(let i=0;i<20;i++){const x=54-i*7-(j%2)*3.5,y=-24+j*7.2,tp=C((x+80)/95,.3,1);c.beginPath();c.arc(x,y*tp+Y(x),4.6,PI*.55,PI*1.45);c.strokeStyle=j<2?'rgba(120,190,225,.38)':'rgba(30,75,105,.3)';c.stroke();if(R(i*7+j)>.72){ell(c,x-2,y*tp+Y(x),2.4,3);c.fillStyle='rgba(225,250,255,.4)';c.fill()}}
  line(c,[P(50,-20),P(10,-19),P(-40,-9),P(-72,-4)],'rgba(150,225,255,.5)',2.4);line(c,[P(52,-4),P(10,-3),P(-74,0)],'rgba(18,55,80,.5)',1);
  c.fillStyle=lg(c,0,8,0,28,[0,'rgba(10,30,50,0)',1,'rgba(10,30,50,.5)']);c.fillRect(-90,4,190,30);
  line(c,[[58,-24],[49,-10],[49,6],[58,20]],'rgba(14,45,70,.8)',2);line(c,[[55.5,-22],[46.5,-9],[46.5,6],[55,20]],'rgba(230,250,255,.5)',1.1)});
 // 大嘴與大眼
 line(c,[[96,-1],[84,5],[70,9],[60,8]],'#0d2236',2);line(c,[[94,2],[82,8],[68,12]],'rgba(225,245,250,.5)',1);
 eye(c,78,-9,12.6,['#e9fbff','#7fbccc','#28536c'],.64,.05,-.05);
 const f=sin(t*6)*5;shape(c,[[48,8],[38,14+f*.4],[22,20+f],[26,11+f*.6],[40,4]],'rgba(185,222,235,.75)',fe,.7);
 PH[pat].forEach((q,i)=>{const y=q[1]+Y(q[0]);ell(c,q[0],y,2.9,2.9);c.fillStyle='#0e1c34';c.fill();ell(c,q[0],y+.3,1.9,1.9);c.fillStyle='#bdeeff';c.fill();ell(c,q[0]+.5,y-.4,.7,.7);c.fillStyle='#fff';c.fill()})}
function lanternGlow(c,t,a=1,pat=0){PH[pat].forEach((q,i)=>{const y=q[1]+nw(q[0],t),b=a*(.72+.28*sin(t*2.2+i*.9));G(c,q[0],y,i>14?13:10,i>14?'60,200,200':'50,140,255',b*.5);G(c,q[0],y,3.4,'205,245,255',b)})}
function miniFish(c,x,y,k,t,dir=1,a=1){c.save();c.translate(x,y);c.scale(k*dir,k);const y1=sin(t*8)*2;c.beginPath();c.moveTo(14,0);c.quadraticCurveTo(6,-7,-8,-1+y1*.4);c.lineTo(-15,-5+y1);c.lineTo(-13,y1);c.lineTo(-15,5+y1);c.lineTo(-8,1+y1*.4);c.quadraticCurveTo(5,7,14,0);c.fillStyle=`rgba(118,172,198,${a})`;c.fill();c.beginPath();c.moveTo(13,-1);c.quadraticCurveTo(6,-7,-8,-1+y1*.4);c.quadraticCurveTo(4,-3,13,-1);c.fillStyle=`rgba(20,48,78,${a})`;c.fill();ell(c,8.5,-1,2.2,2.2);c.fillStyle='#eaffff';c.fill();ell(c,8.8,-1,1.3,1.3);c.fillStyle='#02060e';c.fill();c.fillStyle='#c4f4ff';for(let i=0;i<4;i++){ell(c,5-i*3.4,2.8-i*.5,.8,.8);c.fill()}c.restore()}
SEA.add({id:'lanternfish',name:'燈籠魚',latin:'Myctophum punctatum',depth:410,range:'0–1,000 公尺',size:'最長約 11 公分',len:88,move:'school',tag:'每天晚上搬家到海面',
 draw:(c,t)=>lantern(c,t),glow:(c,t)=>lanternGlow(c,t),
 pages:[
 {h:'天黑就上樓',p:'白天，燈籠魚躲在幽暗的深處，避開想吃牠的大魚。黃昏一到，牠們成群往海面游，趁黑吃小型浮游動物，天亮前再潛回去。這趟來回每天都走一次。',tip:'左右滑，轉動日夜',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);step(s,t);const k=ease(s,'k',m.inside?C(m.x/w,0,1):.5-.5*cos(t*.6),.07),n=sm((k-.3)/.4),hz=h*.25,mix=(a,b)=>`rgb(${a.map((v,i)=>floor(L(v,b[i],n))).join(',')})`,dusk=1-abs(n-.5)*2;
  c.fillStyle=lg(c,0,0,0,hz,[0,mix([72,170,220],[9,14,44]),1,mix([205,238,240],[36,50,98])]);c.fillRect(0,0,w,hz);if(dusk>0){c.fillStyle=lg(c,0,0,0,hz,[0,`rgba(120,60,130,${dusk*.6})`,1,`rgba(255,150,80,${dusk*.9})`]);c.fillRect(0,0,w,hz)}
  for(let i=0;i<30;i++){c.fillStyle=`rgba(255,255,235,${n*(.4+.5*R(i))})`;ell(c,R(i+5)*w,R(i+40)*hz*.8,(.6+R(i)*1.2)*u,(.6+R(i)*1.2)*u);c.fill()}
  const sx=L(.2,.62,k)*w,sy=L(hz*.3,hz*1.35,sm(k*1.7)),mx=w*.8,my=L(hz*1.5,hz*.38,n);c.save();c.beginPath();c.rect(0,0,w,hz);c.clip();G(c,sx,sy,90*u,'255,225,130',.9*(1-n));ell(c,sx,sy,17*u,17*u);c.fillStyle='#fff3bf';c.fill();G(c,mx,my,75*u,'190,210,255',.6);ell(c,mx,my,15*u,15*u);c.fillStyle=lg(c,mx-15*u,my,mx+15*u,my,[0,'#fffbe6',1,'#b9c3dc']);c.fill();for(const q of[[-4,-3,4],[5,4,3],[2,-7,2]]){ell(c,mx+q[0]*u,my+q[1]*u,q[2]*u,q[2]*u*.9);c.fillStyle='rgba(130,140,175,.45)';c.fill()}
  for(let i=0;i<4;i++){const x=((R(i+3)*w+t*4)%(w*1.3))-w*.15,y=hz*(.3+.35*R(i+8));for(let j=0;j<4;j++){ell(c,x+(j-1.5)*17*u,y+(j%2)*-6*u,16*u,9*u);c.fillStyle=mix([250,253,255],[52,64,108]);c.globalAlpha=.65;c.fill();c.globalAlpha=1}}c.restore();
  c.fillStyle=lg(c,0,hz,0,h,[0,mix([64,178,196],[17,52,92]),.3,mix([20,104,142],[8,30,62]),.65,mix([8,45,78],[5,17,42]),1,'#030a1b']);c.fillRect(0,hz,w,h);
  add(c,()=>{c.fillStyle=lg(c,0,hz,0,h*.75,[0,`rgba(150,230,225,${.075*(1-n*.8)})`,1,'rgba(150,230,240,0)']);for(let i=0;i<5;i++){const x=w*(.1+i*.2)+sin(t*.2+i)*10;for(let j=1;j<4;j++){const q=(6+4*R(i))*u*j;c.beginPath();c.moveTo(x-q*.6,hz);c.lineTo(x+q*.6,hz);c.lineTo(x+(18+14*i)*u+q*1.8,h*.75);c.lineTo(x+(18+14*i)*u-q*1.8,h*.75);c.fill()}}});
  for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=24;i++){const x=i/24*w,y=hz+j*4*u+sin(i*.9+t*1.5+j*2)*2.4*u;i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=`rgba(235,255,250,${.6-.18*j-.2*n})`;c.lineWidth=(2.4-j*.5)*u;c.stroke()}
  // 海面附近的浮游動物
  for(let i=0;i<34;i++){const x=(R(i+9)*w+sin(t*.7+i)*10),y=hz+(14+R(i+60)*70)*u+sin(t+i)*4*u;c.fillStyle=`rgba(255,205,150,${.35+.45*R(i)})`;ell(c,x,y,2.1*u,1.3*u,i);c.fill();c.strokeStyle='rgba(255,215,170,.5)';c.lineWidth=.7*u;c.beginPath();c.moveTo(x,y);c.lineTo(x+4*u,y-3*u);c.moveTo(x,y);c.lineTo(x+4*u,y+3*u);c.stroke()}
  // 巡邏的大魚，白天才在上層
  c.save();c.globalAlpha=.75*(1-n);at(c,((t*28*u+w*.2)%(w*1.5))-w*.2,h*.42,1.05*u,()=>tuna(c,t));c.restore();
  // 魚群
  const base=L(h*.84,h*.4,n),mv=C(((s.pb==null?base:s.pb)-base)*.4,-1,1);s.pb=L(s.pb==null?base:s.pb,base,.1);for(let i=0;i<34;i++){const a=R(i)*TAU+t*(.1+.1*R(i+3)),r=R(i+20),x=w*.5+cos(a)*w*.42*r,y=base+(R(i+51)-.5)*h*.25+sin(t*1.3+i)*4*u,dir=-sin(a)>0?1:-1,z=(.55+.7*R(i+11))*u;if(i%3==0)add(c,()=>G(c,x,y+2*u,15*z,'80,190,255',.3+.35*n));c.save();c.translate(x,y);c.rotate(-dir*mv*.35);miniFish(c,0,0,z,t+i,dir,.95);c.restore()}
  at(c,w*.5+sin(t*.5)*w*.05,base,.62*u,()=>{lantern(c,t);add(c,()=>lanternGlow(c,t,.8))},-mv*.4);
  vig(c,w,h,.35);S.text(c,n>.5?'夜晚：上來吃飯':'白天：躲在深處',w*.5,h*.95,15*u+3,n>.5?'#ffe6a8':'#c9f4ff')}},
 {h:'騙過聲納的魚',p:'二次大戰時，海軍聲納照出一片比海圖淺很多的「海底」，到了晚上還會上升。答案是一大層生物，主角就是燈籠魚。牠們肚裡有充氣的魚鰾，特別會反彈聲波。',tip:'按住魚群，把牠們趕開',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t),hz=h*.17,py=h*.55,bx=w*.38;S.bg(c,w,h,['#f2b27a','#e98c6d','#1d6f86','#0e4263','#08294a','#04152d']);c.fillStyle=lg(c,0,0,0,hz,[0,'#6d5a8c',.6,'#e88f70',1,'#ffd596']);c.fillRect(0,0,w,hz);G(c,w*.8,hz,70*u,'255,240,180',.9);
  c.fillStyle=lg(c,0,hz,0,h,[0,'#2f8c98',.25,'#125071',.6,'#0a2a4c',1,'#04122a']);c.fillRect(0,hz,w,h);
  // 真正的海底
  const floorY=x=>h*.9+sin(x*.012/u)*8*u+sin(x*.04/u)*4*u;c.beginPath();c.moveTo(0,h);for(let i=0;i<=30;i++)c.lineTo(i/30*w,floorY(i/30*w));c.lineTo(w,h);c.fillStyle=lg(c,0,h*.86,0,h,[0,'#7d6a62',.3,'#4a4350',1,'#1b1d30']);c.fill();for(let i=0;i<12;i++){const x=R(i+2)*w;ell(c,x,floorY(x)+2*u,(6+R(i)*14)*u,(4+R(i+4)*6)*u);c.fillStyle=lg(c,0,h*.86,0,h*.93,[0,'#8d7c78',1,'#38344a']);c.fill()}
  // 魚群：按住就散開
  const push=m.inside?m.down:sin(t*.55)>.35,qx=m.inside?m.x:bx,qy=m.inside?m.y:py;if(!s.f)s.f=Array.from({length:54},(_,i)=>({x:0,y:0}));let cover=0;
  s.f.forEach((f,i)=>{const ox=w*(.04+.68*((i*.618)%1)),oy=py+(R(i+30)-.5)*h*.15+sin(t*1.2+i)*4*u,X=ox+f.x,Y=oy+f.y,dx=X-qx,dy=Y-qy,r=hypot(dx,dy)||1;let tx=0,ty=0;if(push&&hypot(ox-qx,oy-qy)<170*u){const k=(dx>0?1:-1);tx=qx+k*(125+45*R(i))*u-ox;ty=(R(i+5)-.5)*50*u}f.x+=(tx-f.x)*.09;f.y+=(ty-f.y)*.09;const x=ox+f.x,y=oy+f.y;if(abs(x-bx)<42*u)cover++;miniFish(c,x,y,(.72+.5*R(i))*u,t+i,push&&abs(tx)>1?(tx>0?1:-1):1);if(i%3==0)add(c,()=>G(c,x,y,13*u,'90,200,255',.3))});
  const block=cover>=3;
  // 船
  at(c,bx,hz+2*u+sin(t*1.1)*2*u,u,()=>{shape(c,[[-92,-16],[-60,-13],[60,-13],[104,-22],[88,6],[70,12],[-76,12],[-88,4]],lg(c,0,-20,0,12,[0,'#a9b9c0',.5,'#66808e',.7,'#7c3a36',1,'#4a1f27']),'#26384a',1.6);c.fillStyle=lg(c,0,-52,0,-12,[0,'#c5d3d6',1,'#6c8594']);c.fillRect(-34,-32,62,20);c.fillRect(-16,-48,34,17);c.fillStyle='#24384c';for(let i=0;i<4;i++)c.fillRect(-12+i*7.5,-43,5,5);for(let i=0;i<5;i++){ell(c,-60+i*30,-6,2.2,2.2);c.fill()}line(c,[[2,-48],[2,-72]],'#5a7180',2.4);line(c,[[-12,-62],[16,-62]],'#5a7180',1.8);limb(c,-52,-14,-52,-22,5,5,'#7b939e');limb(c,-52,-22,-76,-27,2.4,1.8,'#58707f');limb(c,46,-16,46,-23,5,5,'#7b939e');limb(c,46,-23,72,-29,2.4,1.8,'#58707f');c.fillStyle='#43596a';c.fillRect(-32,-44,11,13)});
  c.beginPath();for(let i=0;i<=30;i++){const x=i/30*w,y=hz+9*u+sin(i*.8+t*2)*2.5*u;i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='rgba(225,250,245,.6)';c.lineWidth=2.2*u;c.stroke();
  // 聲波
  const top=hz+16*u,tgt=block?py:floorY(bx);s.q=(s.q||0)+d/1.5;if(s.q>=1){s.q=0;s.hits=s.hits||[];s.hits.unshift(s.rt||tgt);if(s.hits.length>16)s.hits.pop()}if(s.q<.5)s.rt=s.q<.2?tgt:(s.rt&&s.rt<py*1.1?s.rt:tgt);const rt=s.rt||tgt,k=s.q<.5?s.q*2:2-s.q*2,wy=L(top,rt,k),up=s.q>=.5;
  add(c,()=>{for(let i=0;i<4;i++){const y=wy+(up?1:-1)*i*9*u,r=(18+ (up?(1-k)*20:k*34))*u;if(y<top||y>rt+4)continue;c.strokeStyle=up?`rgba(255,190,90,${.85-i*.2})`:`rgba(150,255,235,${.85-i*.2})`;c.lineWidth=(4-i*.7)*u;c.beginPath();if(up)c.arc(bx,y+r*.8,r,-PI*.75,-PI*.25);else c.arc(bx,y-r*.8,r,PI*.25,PI*.75);c.stroke()}if(abs(s.q-.5)<.09)G(c,bx,rt,58*u,'255,200,110',.8)});
  // 聲納螢幕
  const X=w*.755,Y=h*.3,W=w*.215,H=h*.46;c.fillStyle=lg(c,X,Y,X+W,Y+H,[0,'#6f7f86',.5,'#3d4a55',1,'#232c38']);c.beginPath();c.roundRect(X-9*u,Y-9*u,W+18*u,H+34*u,12*u);c.fill();c.strokeStyle='rgba(210,230,235,.4)';c.lineWidth=1.5*u;c.stroke();c.save();c.beginPath();c.roundRect(X,Y,W,H,8*u);c.clip();c.fillStyle=lg(c,0,Y,0,Y+H,[0,'#0e4a3b',1,'#041f1d']);c.fillRect(X,Y,W,H);c.strokeStyle='rgba(120,255,190,.14)';c.lineWidth=1;for(let i=1;i<6;i++){c.beginPath();c.moveTo(X,Y+H*i/6);c.lineTo(X+W,Y+H*i/6);c.stroke()}
  const hs=s.hits||(s.hits=Array(9).fill(py));hs.forEach((v,i)=>{const yy=Y+H*(v<h*.75?.48:.86),xx=X+W-(i+1)*W/14;c.fillStyle=v<h*.75?`rgba(255,205,100,${1-i*.05})`:`rgba(130,255,190,${1-i*.05})`;c.fillRect(xx,yy+(R(i+floor(v))-.5)*4*u,W/14+1,7*u);c.globalAlpha=.3;c.fillRect(xx,yy+6*u,W/14+1,(8+R(i)*10)*u);c.globalAlpha=1});c.restore();
  for(let i=0;i<3;i++){ell(c,X+W*(.2+.3*i),Y+H+13*u,5*u,5*u);c.fillStyle=i?'#c9d4d6':'#ff8566';c.fill()}
  S.text(c,hs[0]<h*.75?'假海底':'真海底',X+W/2,Y+H*.2,13*u+3,hs[0]<h*.75?'#ffd98a':'#b2ffd6');vig(c,w,h,.3)}},
 {h:'身上有身分證',p:'每一種燈籠魚，身上的光點排法都不同。研究者量過後發現，光看身體側面那些燈的位置，就能分出種類。在幾乎沒有光的地方，這些燈可能用來認出同類。',tip:'點一隻燈跟牠一樣的',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#0d2347','#0a1a3a','#0c1433','#040717'],{la:.16,ridge:['#0e2145','#091633','#040a1c'],seed:21});s.r=s.r||0;const ans=floor(R(s.r+4)*3),my=floor(R(s.r+9)*3);s.ok=max(0,(s.ok||0)-d);s.no=max(0,(s.no||0)-d);
  const pt=i=>(i-ans+my+3)%3,pos=[[.2,.7],[.5,.8],[.8,.7]];let hv=-1;pos.forEach((p,i)=>{if(m.inside&&hypot(m.x-p[0]*w,(m.y-p[1]*h)*1.3)<95*u)hv=i});if(!m.inside)hv=floor(t/1.6)%3;
  if(m.clicks!==s.c){if(s.c!=null&&hv>=0&&s.ok<=0){if(hv===ans)s.ok=1.8,s.win=1;else s.no=.7,s.bad=hv}s.c=m.clicks}if(s.win&&s.ok<=0){s.win=0;s.r++}
  const mx=w*.5+(m.inside?(m.x/w-.5)*w*.08:sin(t*.6)*w*.03),myy=h*.3+sin(t)*6*u;
  add(c,()=>G(c,mx,myy,190*u,'50,110,190',.35));at(c,mx,myy,1.25*u,()=>{lantern(c,t,my);add(c,()=>lanternGlow(c,t,1.15,my))});
  pos.forEach((p,i)=>{const H=hv===i,X=p[0]*w+(s.no>0&&s.bad===i?sin(t*60)*6*u:0),win=s.ok>0&&i===ans,Y=p[1]*h+sin(t*1.2+i*2)*5*u-(win?sin(C((1.8-s.ok)/1.8,0,1)*PI)*46*u:0);if(H||win)add(c,()=>G(c,X,Y,115*u,win?'110,255,210':'60,120,210',.42));at(c,X,Y,.8*u*(i==2?-1:1),()=>{c.globalAlpha=H||win?1:.2;lantern(c,t+i,pt(i));c.globalAlpha=1;add(c,()=>lanternGlow(c,t+i,H||win?1.15:.9,pt(i)))});
   if(win)add(c,()=>{for(let j=0;j<16;j++){const a=j/16*TAU+t,r=(40+(1.8-s.ok)*55)*u;G(c,X+cos(a)*r*1.3,Y+sin(a)*r*.7,9*u,'150,255,225',.7*s.ok/1.8)}})});
  vig(c,w,h,.45);S.text(c,s.ok>0?'找到同類了':s.no>0?'燈的排法不同':'誰跟牠一樣',w*.5,h*.07,17*u+3,s.ok>0?'#b6ffe2':s.no>0?'#ffc09a':'#dff3ff')}}],
 src:[{t:'NOAA 海洋探索：深海散射層',u:'https://oceanexplorer.noaa.gov/facts/dsl.html'},{t:'德州大學海洋科學研究所：假海底',u:'https://utmsi.utexas.edu/science-and-the-sea/radio-program/false-bottom/'},{t:'維基百科：Lanternfish（每日往返）',u:'https://en.wikipedia.org/wiki/Lanternfish'},{t:'維基百科：Myctophum punctatum',u:'https://en.wikipedia.org/wiki/Myctophum_punctatum'},{t:'Davis 等人 2014：發光與種化',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3996283'}]});

/* 鮪魚（多個場景共用），約 200 單位 */
function tuna(c,t,mo=0){const T=sin(t*6)*5,e='#12263d';
 shape(c,[[-78,-4+T*.7],[-90,-26+T],[-100,-42+T],[-88,-4+T],[-100,40+T],[-90,24+T],[-78,5+T*.7]],lg(c,0,-40,0,40,[0,'#3b6383',1,'#1a3450']),e,1.2);
 shape(c,[[24,-31],[8,-52],[4,-50],[0,-31]],'#2c5272',e,1);shape(c,[[-18,-25],[-34,-54],[-34,-40],[-34,-20]],'#e2b64a','#7a5a1c',1);shape(c,[[-18,25],[-34,54],[-34,40],[-34,20]],'#e2b64a','#7a5a1c',1);
 for(let i=0;i<6;i++)for(const q of[-1,1]){const x=-42-i*6.5;c.fillStyle='#e8c257';c.beginPath();c.moveTo(x+3,q*(16-i*1.9)+T*.4);c.lineTo(x-4,q*(23-i*1.9)+T*.5);c.lineTo(x-2,q*(15-i*1.9)+T*.4);c.fill()}
 shape(c,[[99,-1],[84,-15],[56,-28],[18,-33],[-20,-26],[-56,-11+T*.4],[-82,-4+T*.7],[-82,4+T*.7],[-56,11+T*.4],[-20,25],[18,32],[56,27],[84,14+mo*4]],lg(c,0,-34,0,33,[0,'#0c1c33',.25,'#1f4c74',.45,'#7fb2c6',.62,'#eaf5f3',1,'#7f9eac']),e,1.5,()=>{for(let i=0;i<16;i++)line(c,[[40-i*7,8],[38-i*7,18],[42-i*7,28]],'rgba(255,255,255,.35)',1.4);line(c,[[70,-20],[20,-26],[-40,-14]],'rgba(120,200,235,.5)',3)});
 line(c,[[62,-22],[54,-4],[60,20]],'rgba(20,50,78,.75)',2);shape(c,[[52,4],[34,12],[2,16],[30,5]],'#234a69',e,.8);
 if(mo>.05)shape(c,[[99,-2],[92,-5],[78,4],[82,13+mo*6],[95,10+mo*8]],'#4a1526','#12263d',1);else line(c,[[98,1],[88,6],[78,8]],e,1.8);eye(c,78,-6,7,['#fff7d6','#b9c7b8','#3b5b6b'],.55)}

/* ───── 皇帶魚 ───── */
function oar(c,t,o={}){const X0=78,X1=-99,N=30,amp=o.amp==null?6:o.amp,sp=o.sp||1,wv=x=>sin(t*1.7+x*.045)*amp*C((90-x)/120,.05,1),hh=x=>{const k=(X0-x)/(X0-X1);return 8.6*(1-k*k*.86)*(.86+.14*min(1,k*12))};
 const red='#ff5a4d',rd='#b3202f',px=i=>L(X0,X1,i/N);
 // 腹鰭：兩支長槳
 for(let j=0;j<2;j++){const a=sin(t*1.3+j*.9)*5,b=j*7;const p=[[70-b*.4,7],[62-b,20+a*.3],[48-b*1.4,34+a],[34-b*1.7,42+a*1.5]];line(c,p,j?rd:red,1.5);for(let i=0;i<2;i++){const q=p[i+1];ell(c,q[0]-3,q[1]+2,3.6,1.5,.6);c.fillStyle=j?'#d1343c':'#ff7a66';c.fill()}ell(c,p[3][0],p[3][1],7.5,3,.45);c.fillStyle=lg(c,p[3][0],p[3][1]-3,p[3][0],p[3][1]+3,[0,'#ff9c84',1,'#c92b39']);c.fill()}
 // 頭冠：前十來根鰭條拉長
 for(let i=0;i<11;i++){const x=82-i*2.1,k=1-i/11,a=sin(t*2-i*.35)*3,ln=36-i*1.7;const p=[[x,-6+wv(x)*.2],[x-4-i*.5,-14-ln*.35],[x-15-i*1.6+a*.5,-13-ln*.68+a*.3],[x-32-i*1.8+a,-10-ln*.78+a]];line(c,p,i%2?red:'#ff8a70',1.3);ell(c,p[3][0],p[3][1],3.1,1.5,.5);c.fillStyle='#ff7d66';c.fill()}
 // 貫穿全身的背鰭
 const top=i=>{const x=px(i);return -hh(x)+wv(x)},fh=(i)=>{const x=px(i);return (7.2+sin(t*7*sp-i*.95)*2.1)*(1-(i/N)*.55)};
 c.beginPath();c.moveTo(px(0),top(0));for(let i=0;i<=N;i++)c.lineTo(px(i)-2.4+sin(t*7*sp-i*.95)*1.8,top(i)-fh(i));for(let i=N;i>=0;i--)c.lineTo(px(i),top(i)+1);c.closePath();c.fillStyle=lg(c,0,-20,0,0,[0,'#ff9a7c',.5,'#f4473f',1,'#9c1b30']);c.fill();c.beginPath();for(let i=0;i<=N*2;i++){const k=i/2,x=L(X0,X1,k/N),y=-hh(x)+wv(x),ph=sin(t*7*sp-k*.95);c.moveTo(x,y);c.lineTo(x-2.4+ph*1.8,y-(7.2+ph*2.1)*(1-(k/N)*.55))}c.strokeStyle='rgba(120,10,35,.5)';c.lineWidth=.6;c.stroke();
 // 身體
 const p=[];for(let i=0;i<=N;i++){const x=px(i);p.push([x,-hh(x)+wv(x)])}for(let i=N;i>=0;i--){const x=px(i);p.push([x,hh(x)+wv(x)])}
 shape(c,p,lg(c,0,-14,0,14,[0,'#466f92',.25,'#a9cfe0',.45,'#ffffff',.65,'#b5d5e0',1,'#4d7690']),'#27506e',.9,()=>{
  c.beginPath();for(let j=0;j<4;j++)for(let i=0;i<=40;i++){const x=L(X0,X1,i/40),y=hh(x)*(-.55+j*.36)+wv(x);i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='rgba(60,110,140,.35)';c.lineWidth=.7;c.stroke();
  for(let i=0;i<34;i++){const x=70-i*5+R(i)*3,y=(R(i+5)-.5)*hh(x)*1.4+wv(x);if(i%3){line(c,[[x,y-2],[x-1.6,y],[x-.3,y+2.4],[x-2,y+4]],'rgba(25,52,82,.62)',1.1)}else{ell(c,x,y,1.8,1.1,.5);c.fillStyle='rgba(25,52,82,.6)';c.fill()}}
  c.beginPath();for(let i=0;i<=40;i++){const x=L(X0,X1,i/40),y=-hh(x)*.35+wv(x);i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.6;c.stroke()});
 // 頭：額頭內凹、嘴會往前伸
 shape(c,[[68,-9],[80,-9],[87,-6],[92,-2.5],[98,-1],[98,3],[92,6],[84,9],[70,9]],lg(c,0,-10,0,10,[0,'#33597a',.4,'#e6f5f8',.7,'#9cc3d2',1,'#456c86']),'#234863',1,()=>{line(c,[[74,-10],[71,0],[75,9]],'rgba(35,75,105,.7)',1.3)});
 shape(c,[[91,-2],[99,-2.5],[100,1],[98,5],[91,5]],lg(c,0,-3,0,5,[0,'#d9eef3',1,'#6b93a8']),'#234863',.7);line(c,[[99.5,1.5],[95,2.5],[91,2]],'#10283f',1);
 eye(c,82.5,-1,4.7,['#f6fdff','#a8c9d2','#37617a'],.6)}
function rov(c,t){for(const x of[-34,34]){c.fillStyle=lg(c,0,14,0,38,[0,'#5d6e78',1,'#26323c']);c.fillRect(x-4,12,8,24);c.fillRect(x-14,33,28,6)}c.fillStyle='#2a3743';c.beginPath();c.roundRect(-46,-8,92,28,6);c.fill();c.fillStyle=lg(c,0,-38,0,-4,[0,'#ffd95e',.6,'#f29a2e',1,'#a5561a']);c.beginPath();c.roundRect(-50,-36,100,32,10);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.roundRect(-44,-33,88,6,3);c.fill();ell(c,-30,6,10,10);c.fillStyle='#0b1622';c.fill();ell(c,-30,6,7,7);c.fillStyle=rg(c,-32,4,8,[0,'#8fdcff',.5,'#1c5b88',1,'#061422']);c.fill();ell(c,-33,3,2,2);c.fillStyle='#fff';c.fill();for(const x of[-10,6]){ell(c,x,4,6,6);c.fillStyle='#fffbe0';c.fill()}line(c,[[30,-36],[50,-90],[36,-150],[60,-260]],'#e8a13a',2.4);ell(c,30,6,11,9);c.fillStyle='#17222d';c.fill();c.save();c.translate(30,6);c.scale(cos(t*20),1);ell(c,0,0,9,2.4);c.fillStyle='#8fa3ad';c.fill();c.restore()}
function person(c,k,suit='#1d3148'){ // 直立潛水員，高 100 單位，腳在 y=0
 c.save();c.scale(k,k);shape(c,[[-9,-6],[-14,3],[-4,4],[-3,-8]],'#f2c230','#8a6412',1);shape(c,[[3,-8],[4,4],[14,3],[9,-6]],'#f2c230','#8a6412',1);limb(c,-5,-46,-6,-6,6.5,4,suit,'rgba(150,200,230,.35)');limb(c,5,-46,6,-6,6.5,4,suit,'rgba(150,200,230,.35)');c.fillStyle='#d8dee0';c.beginPath();c.roundRect(-14,-76,9,30,4);c.fill();shape(c,[[-11,-78],[0,-81],[11,-78],[10,-60],[8,-43],[-8,-43],[-10,-60]],lg(c,-11,0,11,0,[0,'#4b6f8e',1,suit]),'#0d1a2a',1);limb(c,10,-75,19,-56,4,3.2,suit);limb(c,19,-56,12,-44,3.2,2.6,suit);limb(c,-10,-75,-20,-92,4,3.2,suit);limb(c,-20,-92,-16,-106,3.2,2.6,suit);ell(c,0,-90,9,10);c.fillStyle=lg(c,0,-100,0,-80,[0,'#355674',1,suit]);c.fill();c.fillStyle='#8be3f2';c.beginPath();c.roundRect(-6,-94,13,7,3);c.fill();c.strokeStyle='#0c1826';c.lineWidth=1.3;c.stroke();ell(c,2,-83,3.4,2.6);c.fillStyle='#2b2f36';c.fill();c.restore()}
SEA.add({id:'oarfish',name:'皇帶魚',latin:'Regalecus glesne',depth:470,range:'海面–1,000 公尺',size:'可靠紀錄最長約 8 公尺',len:420,move:'drift',tag:'把自己站成一根柱子',
 draw:(c,t)=>oar(c,t),glow:(c,t)=>{G(c,84,-2,9,'190,230,255',.35);for(let i=0;i<7;i++)G(c,60-i*22,sin(t*1.7+(60-i*22)*.045)*5,9,'120,190,230',.12+.06*sin(t*3-i))},
 pages:[
 {h:'站著游的魚',p:'深海攝影機拍過皇帶魚頭朝上、尾朝下，直直站在水裡。牠的身體幾乎不彎，只靠整條背鰭像波浪一樣抖動來前進。研究者猜，這個姿勢可能方便找食物。',tip:'按住，讓背鰭加速',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t),go=m.inside?m.down:sin(t*.7)>0;ease(s,'v',go?1:0,.06);s.ph=(s.ph||0)+d*(.8+s.v*2.2);s.y=(s.y||0)+d*(s.v*150-28)*u;s.y=C(s.y,-30*u,60*u);s.sc=(s.sc||0)+d*(18+s.v*210);
  deep(c,w,h,t,['#1d6583','#0e3a5c','#082241','#040d22'],{lx:.62,la:.5,snow:0,ridge:['#0b2f4e','#071d36','#030c1c'],seed:12});
  for(let i=0;i<60;i++){const z=.3+R(i+.5);c.fillStyle=`rgba(200,232,240,${.14+.25*R(i)})`;ell(c,R(i+3)*w,(R(i+90)*h+s.sc*z*u)%h,(.8+z)*u,(.8+z+s.v*7*z)*u);c.fill()}
  const x=w*.56+(m.inside?(m.x/w-.5)*w*.12:0),y=h*.53-s.y*.35;
  // 潛水器的燈
  const rx=w*.15,ry=h*.52+sin(t*.8)*7*u;add(c,()=>{c.beginPath();c.moveTo(rx+20*u,ry+4*u);c.lineTo(w*.95,h*.08);c.lineTo(w*.95,h*.95);c.closePath();c.fillStyle=lg(c,rx,0,w*.95,0,[0,'rgba(255,244,190,.5)',.5,'rgba(190,220,210,.16)',1,'rgba(150,210,230,0)']);c.fill()});
  at(c,rx,ry,-.85*u,()=>rov(c,t));add(c,()=>G(c,rx+4*u,ry+4*u,46*u,'255,245,200',.85));
  at(c,x,y,1.98*u,()=>oar(c,s.ph*1.6,{amp:1.2,sp:.7+s.v*.5}),-PI/2+.03*sin(t*.6));
  if(s.v>.3)add(c,()=>{for(let i=0;i<9;i++){const yy=y-150*u+((i*41*u+t*230*u)%(330*u)),xx=x-(26+8*sin(i))*u;line(c,[[xx,yy],[xx-9*u,yy+10*u],[xx-5*u,yy+22*u]],`rgba(255,175,150,${.45*s.v})`,2*u)}});
  vig(c,w,h,.45);S.text(c,s.v>.5?'身體不彎，鰭在抖':'懸在水裡不動',w*.8,h*.93,14*u+3,'#ffe0d2')}},
 {h:'一條八公尺',p:'皇帶魚是世界上最長的硬骨魚，可靠紀錄約 8 公尺，差不多是四、五個大人接起來。坊間傳說的 17 公尺，現在認為很可能不準。身體很扁，像一條銀色緞帶。',tip:'往右拖，把牠拉出來',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);step(s,t);const k=ease(s,'k',m.inside?C((m.x/w-.1)/.8,.12,1):.56-.44*cos(t*.55),.08),met=k*8,x0=w*.06,PX=w*.86/8;
  deep(c,w,h,t,['#2f8fa3','#176083','#0c3a5f','#082044'],{la:.55,lx:.2,lc:'150,225,220',ridge:['#114a6a','#0b2f50','#061b35'],seed:31});
  // 岩洞：魚從左邊的洞被拉出來
  const y=h*.34,xe=x0+met*PX,full=8*PX;c.save();c.beginPath();c.rect(x0,0,w,h);c.clip();at(c,xe-full*.5,y,full/200,()=>oar(c,t,{amp:4}),0,full/200*1.25);c.restore();
  shape(c,[[-30*u,h*.02],[x0+22*u,h*.08],[x0+34*u,h*.2],[x0+8*u,h*.27],[x0+2*u,h*.36],[x0+12*u,h*.44],[x0+36*u,h*.53],[x0+16*u,h*.68],[-30*u,h*.72]],lg(c,0,0,x0+40*u,h*.6,[0,'#0a2036',.6,'#1f4a62',1,'#4f8390']),'#071a2c',2,()=>{for(let i=0;i<18;i++){ell(c,R(i)*x0*1.6,h*(.04+R(i+9)*.62),(5+R(i+3)*9)*u,(3+R(i)*5)*u,.5);c.fillStyle=i%2?'rgba(130,190,190,.2)':'rgba(4,16,30,.35)';c.fill()}});
  // 牽繩的小手把
  // 量尺
  const ry=h*.55;c.fillStyle=lg(c,0,ry-9*u,0,ry+9*u,[0,'#ffe487',1,'#e09a2c']);c.fillRect(x0+38*u,ry-8*u,max(0,xe-x0-38*u),16*u);for(let i=0;i<=8;i++){const x=x0+i*PX;if(x>xe+1||i==0)continue;c.fillStyle='#5a3410';c.fillRect(x-1*u,ry-8*u,2*u,10*u);if(x-14*u>x0+40*u)S.text(c,i+'',x-9*u,ry+2*u,9*u+3,'#fff4d0')}
  // 潛水員躺成一排
  const n=met/1.7,pw=1.7*PX,cols=['#1d3148','#7b2f3f','#1f5a54','#6a4a1c','#463a7a'];for(let i=0;i<5;i++){const v=sm((n-i-.35)*2.2);if(v<=0)continue;c.save();c.beginPath();c.rect(0,0,w*.985,h);c.clip();at(c,x0+i*pw+pw*.03,h*.76+(1-v)*h*.4+sin(t*1.5+i)*3*u,1,()=>person(c,pw/108,cols[i]),PI/2);c.restore()}
  vig(c,w,h,.3);S.text(c,met.toFixed(1)+' 公尺',w*.5,h*.1,20*u+4,'#fff1b8')}},
 {h:'海怪的真面目',p:'皇帶魚平常住得深，活著的很少有人見到，偶爾才在海面出現或被沖上岸。長長的銀色身體配上火紅頭冠，很可能就是古代水手口中「大海蛇」傳說的來源之一。',tip:'用提燈照照那隻海怪',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),hz=h*.42;step(s,t);const x=ease(s,'x',m.inside?m.x:w*(.55+.33*sin(t*.5)),.12),y=ease(s,'y',m.inside?m.y:h*(.62+.08*cos(t*.8)),.12),r=(m.down?135:100)*u;
  const sky=()=>{S.bg(c,w,hz*1.02,['#141a3d','#3a3260','#8a5570','#d98a6a']);G(c,w*.78,hz*.34,95*u,'255,235,190',.6);ell(c,w*.78,hz*.34,20*u,20*u);c.fillStyle='#fff3d2';c.fill();for(let i=0;i<6;i++){const X=((R(i)*w*1.2+t*5)%(w*1.3))-w*.15;for(let j=0;j<5;j++){ell(c,X+(j-2)*22*u,hz*(.15+.5*R(i+4))+abs(j-2)*3*u,24*u,9*u);c.fillStyle='rgba(48,36,76,.42)';c.fill()}}};
  sky();c.fillStyle=lg(c,0,hz,0,h,[0,'#3d5277',.2,'#1c3f62',.6,'#0c2342',1,'#050f24']);c.fillRect(0,hz,w,h);
  // 帆船
  const bx=w*.18,by=hz+5*u+sin(t*1.2)*3*u;at(c,bx,by,u*.95,()=>{line(c,[[-22,-10],[-22,-96]],'#4a2d22',4);line(c,[[20,-10],[20,-108]],'#4a2d22',4);for(const q of[[-22,-90,26,30],[-22,-54,30,34],[20,-102,28,32],[20,-64,34,42]])shape(c,[[q[0]-q[2],q[1]],[q[0]+q[2],q[1]],[q[0]+q[2]+7,q[1]+q[3]*.55],[q[0]+q[2]-2,q[1]+q[3]],[q[0]-q[2],q[1]+q[3]],[q[0]-q[2]+8,q[1]+q[3]*.5]],lg(c,q[0]-q[2],0,q[0]+q[2],0,[0,'#b79b80',.6,'#fff0d0',1,'#d8b88c']),'#6b4a38',1.2);shape(c,[[-66,-22],[-50,-12],[40,-12],[76,-28],[62,2],[44,14],[-46,14],[-62,0]],lg(c,0,-24,0,14,[0,'#b06a3e',.4,'#7a4329',1,'#351c1d']),'#28151a',1.6,()=>{for(let i=0;i<4;i++)line(c,[[-64,-10+i*6],[0,-6+i*6],[70,-14+i*6]],'rgba(30,12,14,.45)',1.2)});for(let i=0;i<3;i++){const X=-34+i*24;ell(c,X,-23,4.4,5);c.fillStyle='#f0c39c';c.fill();limb(c,X,-18,X,-12,4,4,['#a83a3a','#2f5f7a','#c98a35'][i]);limb(c,X+3,-17,X+11,-27+sin(t*9+i)*3,1.8,1.4,'#f0c39c');ell(c,X+1.4,-21.5,1.3,1.7);c.fillStyle='#3a1820';c.fill()}},sin(t*1.2)*.04);
  // 想像中的大海蛇
  const mx=w*.64;c.save();const mg=lg(c,0,hz-120*u,0,hz+40*u,[0,'#3f7a58',.6,'#1c4a48',1,'#0b2234']);
  for(let i=0;i<3;i++){const X=mx+(20+i*62)*u,H=(62-i*13+sin(t*1.5-i)*6)*u,W=(27-i*3)*u;c.beginPath();c.moveTo(X-W,hz+16*u);c.bezierCurveTo(X-W,hz-H*1.25,X+W,hz-H*1.25,X+W,hz+16*u);c.lineTo(X+W*.4,hz+16*u);c.bezierCurveTo(X+W*.35,hz-H*.35,X-W*.35,hz-H*.35,X-W*.4,hz+16*u);c.closePath();c.fillStyle=mg;c.fill();for(let j=0;j<5;j++){const a=PI*(1.18+j*.16);c.fillStyle='#d8573f';c.beginPath();c.moveTo(X+cos(a-.1)*W*.85,hz-H*.35+sin(a-.1)*H*.6);c.lineTo(X+cos(a)*W*1.2,hz-H*.35+sin(a)*H*.95);c.lineTo(X+cos(a+.1)*W*.85,hz-H*.35+sin(a+.1)*H*.6);c.fill()}}
  const ny=sin(t*1.5)*6;at(c,mx-52*u,hz-8*u,u,()=>{shape(c,[[-14,26],[-18,-30],[-26,-72+ny],[-52,-86+ny],[-84,-70+ny],[-86,-60+ny],[-50,-58+ny],[-16,-52+ny],[10,-20],[18,26]],mg,'#0a2030',2);shape(c,[[-50,-60+ny],[-80,-54+ny],[-76,-46+ny],[-46,-48+ny]],'#1c4a48','#0a2030',1.4);for(let i=0;i<6;i++){c.fillStyle='#fff6da';c.beginPath();c.moveTo(-80+i*6,-62+ny);c.lineTo(-76+i*6,-62+ny);c.lineTo(-78+i*6,-54+ny);c.fill()}for(let i=0;i<7;i++){c.fillStyle='#d8573f';const X=-54+i*9,Y=-86+ny+i*i*1.5;c.beginPath();c.moveTo(X-4,Y+5);c.lineTo(X+9,Y-15);c.lineTo(X+7,Y+7);c.fill()}ell(c,-56,-74+ny,6,5);c.fillStyle='#ffe14d';c.fill();ell(c,-58,-74+ny,2,4);c.fillStyle='#1a0a0a';c.fill()});c.restore();
  for(let j=0;j<7;j++){const yy=hz+(j*j*4+8)*u;c.beginPath();for(let i=0;i<=26;i++){const X=i/26*w,Y=yy+sin(i*.8+t*(1.4-j*.1)+j*1.7)*(2+j)*u;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.strokeStyle=`rgba(180,210,225,${.42-j*.05})`;c.lineWidth=(1.6+j*.35)*u;c.stroke()}
  // 提燈圈裡是真相
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();sky();c.fillStyle='rgba(255,215,140,.22)';c.fillRect(0,0,w,hz);c.fillStyle=lg(c,0,hz,0,h,[0,'#7cc0bd',.3,'#3d8b9c',1,'#174d6c']);c.fillRect(0,hz,w,h);add(c,()=>G(c,x,y,r*1.2,'255,215,130',.35));at(c,mx-2*u,hz+66*u+sin(t)*5*u,-1.72*u,()=>oar(c,t,{amp:9}));c.beginPath();for(let i=0;i<=26;i++){const X=i/26*w,Y=hz+4*u+sin(i*.8+t*1.4)*3*u;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.strokeStyle='rgba(255,250,220,.8)';c.lineWidth=2.6*u;c.stroke();c.restore();
  c.strokeStyle='rgba(255,220,140,.75)';c.lineWidth=3*u;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  const ly=y-r-2*u;line(c,[[x-7*u,ly-10*u],[x,ly-22*u],[x+7*u,ly-10*u]],'#8c5a2b',2.2*u);c.fillStyle='#ffe9a3';c.beginPath();c.roundRect(x-7*u,ly-10*u,14*u,19*u,4*u);c.fill();c.strokeStyle='#7a4a22';c.stroke();G(c,x,ly,32*u,'255,215,120',.8);
  vig(c,w,h,.4)}}],
 src:[{t:'佛羅里達自然史博物館：皇帶魚',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/oarfish/'},{t:'澳洲博物館：皇帶魚',u:'https://australian.museum/learn/animals/fishes/oarfish-regalecus-glesne/'},{t:'維基百科：Giant oarfish',u:'https://en.wikipedia.org/wiki/Giant_oarfish'}]});

/* ───── 甘氏巨螯蟹 ───── */
const PAL={d:'#7e2418',m:'#d9572b',l:'#ff9d5c',s:'#ffe3c2',e:'#4a1412'},SOFT={d:'#a8525a',m:'#f0917c',l:'#ffc9ac',s:'#fff3e4',e:'#7a3340'},OLD={d:'#6d5544',m:'#b08e6c',l:'#dcc29a',s:'#f1e4c8',e:'#4a372c'};
function crab(c,t,o={}){const P=o.pal||PAL,re=o.reach==null?.35:o.reach,wk=o.walk,by=-50+sin(t*1.4)*1.6;
 const leg=(q,i)=>{const ph=wk==null?0:wk+i*1.7+(q>0?0:PI),lift=wk==null?0:max(0,sin(ph))*9,sx=wk==null?sin(t*.7+i)*.6:cos(ph)*7,fx=q*([42,64,83,98][i])+sx,fy=[3,1,-2,-6][i]-lift,hx=q*(15-i*.8),hy=by+[10,5,0,-5][i],kx=q*[40,54,64,70][i]+sx*.4,ky=by-[4,14,24,32][i]-lift*.4,ax=L(kx,fx,.56)+q*5,ay=L(ky,fy,.5);
  limb(c,hx,hy,kx,ky,4.3,3.1,P.d);limb(c,hx,hy-.6,kx,ky-.6,3.5,2.5,P.m,P.l);limb(c,kx,ky,ax,ay,3.1,2.4,P.d);limb(c,kx,ky-.4,ax,ay,2.5,1.9,P.m,P.l);limb(c,ax,ay,fx,fy,2.3,.7,P.d);limb(c,ax,ay,fx,fy,1.7,.4,P.m,P.l);ell(c,kx,ky,3.4,3.2);c.fillStyle=P.l;c.fill();
  for(const k of[.3,.68]){ell(c,L(hx,kx,k),L(hy,ky,k),2.6,1.7,q*-.5);c.fillStyle=P.s;c.globalAlpha=.85;c.fill();c.globalAlpha=1;ell(c,L(kx,ax,k),L(ky,ay,k),1.8,1.5);c.fillStyle=P.s;c.globalAlpha=.75;c.fill();c.globalAlpha=1}};
 for(let i=3;i>=0;i--){leg(-1,i);leg(1,i)}
 // 螯足
 for(const q of[-1,1]){const wv=o.arm?o.arm(q):sin(t*1.1+q)*3,ex=q*L(34,50,re),ey=by+L(32,-6,re)+wv*.4,hx=q*L(26,82,re),hy=by+L(46,-10,re)+wv;
  limb(c,q*11,by+15,ex,ey,4.6,3.8,P.d);limb(c,q*11,by+14.5,ex,ey-.5,3.8,3,P.m,P.l);limb(c,ex,ey,hx,hy,3.8,4.6,P.d);limb(c,ex,ey-.5,hx,hy-.5,3,3.8,P.m,P.l);ell(c,ex,ey,4,4);c.fillStyle=P.l;c.fill();for(const k of[.35,.7]){ell(c,L(ex,hx,k),L(ey,hy,k)-.6,2,1.5);c.fillStyle=P.s;c.fill()}
  const a=Math.atan2(hy-ey,hx-ex),op=.16+.12*sin(t*2+q)+(o.snap||0)*.3;c.save();c.translate(hx,hy);c.rotate(a);for(const z of[-1,1]){c.save();c.rotate(z*op);shape(c,[[-2,z*1],[5,z*4.6],[13,z*3.6],[19,0],[11,z*.8]],lg(c,0,-4,0,5,[0,P.l,1,P.d]),P.e,.8);c.restore()}c.restore()}
 // 梨形背甲
 const top=by-22,sh=[[0,top],[12,top+3],[21,top+12],[23.5,top+24],[16.5,top+38],[7,top+48],[0,top+49],[-7,top+48],[-16.5,top+38],[-23.5,top+24],[-21,top+12],[-12,top+3]];
 for(let i=0;i<14;i++){const a=PI*(.86+i/13*1.28),x=cos(a)*22,y=top+24+sin(a)*24;c.fillStyle=P.l;c.beginPath();c.moveTo(x-3*sin(a),y+3*cos(a));c.lineTo(x+cos(a)*6,y+sin(a)*6);c.lineTo(x+3*sin(a),y-3*cos(a));c.fill()}
 shape(c,sh,rg(c,-7,top+13,44,[0,P.l,.4,P.m,1,P.d]),P.e,1.4,()=>{for(let i=0;i<30;i++){const x=(R(i)-.5)*40,y=top+4+R(i+40)*42,r=1.3+R(i+9)*2;ell(c,x,y+.7,r,r);c.fillStyle='rgba(70,14,12,.35)';c.fill();ell(c,x,y,r*.85,r*.8);c.fillStyle=P.l;c.globalAlpha=.75;c.fill();c.globalAlpha=1}line(c,[[-12,top+20],[-5,top+27],[0,top+22],[5,top+27],[12,top+20]],'rgba(70,14,12,.45)',1.6);line(c,[[0,top+3],[1,top+14],[0,top+22]],'rgba(70,14,12,.35)',1.2);c.fillStyle=rg(c,-8,top+11,15,[0,'rgba(255,255,255,.5)',1,'rgba(255,255,255,0)']);c.fillRect(-26,top-2,50,32)});
 // 臉：兩根額角、短眼柄、口器
 for(const q of[-1,1]){limb(c,q*3,top+45,q*7,top+57,2.3,.6,P.d);limb(c,q*3,top+45,q*7,top+56,1.6,.4,P.l);limb(c,q*8,top+42,q*12,top+46,2.4,2.2,P.d);ell(c,q*12.6,top+46.4,3.5,3.5);c.fillStyle='#120a12';c.fill();ell(c,q*12.6+1.1,top+45,1.2,1.1);c.fillStyle='#fff';c.fill();line(c,[[q*2,top+49],[q*3,top+54+sin(t*6+q)*1.5]],P.s,1.3)}}
function sponge(c,x,y,k,i,t){c.save();c.translate(x,y);c.scale(k,k);const col=[['#ffe07a','#d98f2b'],['#ffa3b8','#b83d6d'],['#b6f09a','#3f8f5a'],['#c9b0ff','#6a4bb0']][i%4];if(i%3==0)for(let j=-1;j<2;j++){shape(c,[[j*5-3,2],[j*6-4,-10-abs(j)*-3],[j*6,-14+abs(j)*3],[j*6+4,-10+abs(j)*3],[j*5+3,2]],lg(c,-8,0,8,0,[0,col[0],1,col[1]]),col[1],.8);ell(c,j*6,-12.5+abs(j)*3,2.2,1.1);c.fillStyle='rgba(60,20,40,.6)';c.fill()}else if(i%3==1){for(let j=-3;j<4;j++){const a=sin(t*2+j)*2;line(c,[[j*1.5,0],[j*2.6+a*.4,-8],[j*3.4+a,-14+abs(j)]],col[j%2?0:1],2)}ell(c,0,1,6,4);c.fillStyle=col[1];c.fill()}else{for(let j=0;j<3;j++)shape(c,[[-2+j*3,2],[-6+j*5,-7],[-4+j*4+sin(t*2+j)*1.6,-17+j*2],[0+j*4,-8]],lg(c,0,-16,0,2,[0,col[0],1,col[1]]),col[1],.6)}c.restore()}
function sand(c,w,h,y,a){c.beginPath();c.moveTo(0,h);for(let i=0;i<=20;i++)c.lineTo(i/20*w,y+sin(i*.7+1)*h*.012);c.lineTo(w,h);c.fillStyle=lg(c,0,y,0,h,[0,a[0],.35,a[1],1,a[2]]);c.fill();const u=w/640;for(let i=0;i<44;i++){const k=R(i+6);ell(c,R(i)*w,y+(.06+.94*k)*(h-y),(1+R(i+2)*4)*u*(1+k),(.7+R(i+2)*2)*u*(1+k));c.fillStyle=i%2?'rgba(255,240,210,.16)':'rgba(10,15,35,.28)';c.fill()}for(let i=0;i<5;i++){const Y=y+(h-y)*(.2+i*.17);line(c,[[w*(.05+.1*i),Y],[w*(.3+.07*i),Y-3*u],[w*(.55+.06*i),Y+2*u]],'rgba(255,240,215,.1)',2.5*u)}}
SEA.add({id:'spider-crab',name:'甘氏巨螯蟹',latin:'Macrocheira kaempferi',depth:270,range:'50–600 公尺',size:'兩螯張開約 3.7 公尺',len:330,move:'sit',tag:'張開手比一輛車還寬',
 draw:(c,t)=>crab(c,t),glow:(c,t)=>{for(const q of[-1,1])G(c,q*12.6,-26+sin(t*1.4)*1.6,5,'255,200,150',.5)},
 pages:[
 {h:'張開手有多長',p:'又叫日本蜘蛛蟹，是現存腳展最長的節肢動物。兩支螯完全張開可達 3.7 公尺，背甲卻只有約 40 公分寬。牠住在日本外海，常待在水深 150 到 300 公尺。',tip:'左右滑，叫牠張開手',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);step(s,t);const k=ease(s,'k',m.inside?C(abs(m.x/w-.5)*2.3,0,1):.5-.5*cos(t*.8),.09);deep(c,w,h,t,['#1f7390','#12486c','#0b2b4c','#071a35'],{la:.5,ridge:['#10405f','#0a2a47','#061a30'],seed:44});sand(c,w,h,h*.8,['#7f8f94','#46606f','#14283e']);
  const cx=w*.5,gy=h*.83,K=2.02*u,sp=L(1.35,3.7,k);
  for(const q of[-1,1])at(c,cx+q*w*.41,h*.8,1,()=>{for(let i=0;i<3;i++)sponge(c,(i-1)*18*u,0,(1.5+.5*(i%2))*u,i+(q>0?1:0),t)});
  ell(c,cx,gy+3*u,205*u,13*u);c.fillStyle='rgba(3,10,24,.45)';c.fill();
  // 真人比例：3.7 公尺＝約 202 單位
  const pk=1.7/3.7*202*K/108;at(c,cx+w*.0,h*.79,1,()=>{});at(c,cx-w*.29,h*.86,1,()=>{});
  c.save();c.globalAlpha=.95;at(c,cx+w*.33,h*.9,1,()=>person(c,pk));c.restore();
  at(c,cx-w*.04,gy,K,()=>crab(c,t,{reach:k,snap:k}));
  const X=cx-w*.04,hf=L(26,101,k)*K,y=h*.17;c.strokeStyle='#ffe08a';c.lineWidth=3*u;c.lineCap='round';c.beginPath();c.moveTo(X-hf,y);c.lineTo(X+hf,y);for(const q of[-1,1]){c.moveTo(X+q*hf,y-9*u);c.lineTo(X+q*hf,y+9*u)}c.stroke();
  vig(c,w,h,.35);S.text(c,(k>.97?3.7:sp).toFixed(1)+' 公尺',X,h*.09,20*u+4,'#fff0b5')}},
 {h:'小時候愛打扮',p:'年輕的巨螯蟹會把海綿、海葵或海藻黏在殼上，把自己裝成一塊長滿東西的石頭。長大以後多半就不裝了，因為體型夠大，沒有多少動物敢惹牠。',tip:'點牠的殼，黏上海綿',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#2b8d93','#17607a','#0e3a58','#0a2140'],{la:.5,lc:'140,230,205',ridge:['#17566a','#0e3b53','#08243b'],seed:61});sand(c,w,h,h*.77,['#b79f86','#6f6a72','#25304a']);
  if(s.n==null){s.n=0;s.c=m.clicks;s.at=0}if(m.clicks!==s.c){s.c=m.clicks;if(s.n>=9)s.n=0;s.n+=3;s.pop=1}if(!m.inside){s.at+=d;if(s.at>1){s.at=0;s.n=s.n>=10?0:s.n+1;s.pop=1}}s.pop=max(0,(s.pop||0)-d*3);const safe=s.n>=8;
  // 佈景：海綿石頭
  for(const r of[[.13,.82,1.25],[.88,.84,1.45]]){at(c,r[0]*w,r[1]*h,r[2]*u,()=>{shape(c,[[-48,6],[-44,-20],[-20,-42],[12,-38],[40,-22],[50,6]],lg(c,-20,-42,20,6,[0,'#8d8a80',.4,'#55606a',1,'#1f2c42']),'#17233a',1.5,()=>{for(let i=0;i<14;i++){ell(c,(R(i)-.5)*90,-36+R(i+4)*40,3+R(i)*5,2+R(i+2)*3);c.fillStyle='rgba(15,25,45,.28)';c.fill()}});for(let i=0;i<6;i++)sponge(c,-36+i*15,-22-12*sin(i/5*PI),1.05,i+(r[0]>.5?1:0),t)})}
  // 獵食魚：裝得夠像就游走
  s.f=(s.f==null?0:s.f)+d*.12;const f=s.f%1,fx=safe?w*(1.2-f*1.5):w*(.8+.05*sin(t*1.2)),fy=safe?h*.2:h*.33+sin(t*1.7)*6*u;s.fx=L(s.fx==null?fx:s.fx,fx,.05);s.fy=L(s.fy==null?fy:s.fy,fy,.05);if(!safe)s.f=0;at(c,s.fx,s.fy,-1*u,()=>grouper(c,t,safe?0:.5+.5*sin(t*3)),safe?0:-.28);
  const cx=w*.46,gy=h*.87,K=1.75*u*(1+s.pop*.03),hide=safe?1:0;ease(s,'h',hide,.08);ell(c,cx,gy+3*u,130*u,10*u);c.fillStyle='rgba(8,14,32,.45)';c.fill();
  at(c,cx,gy+s.h*16*u,K,()=>{crab(c,t*(1-s.h*.5),{reach:.1,pal:{d:'#8a3a22',m:'#cf7442',l:'#f5b57c',s:'#ffeacb',e:'#4c1d18'}});const by=-72+sin(t*(1-s.h*.5)*1.4)*1.6;for(let i=0;i<s.n;i++){const a=PI*(1.02+((i*.618)%1)*.96),r=i%2?.62:.98,z=i==s.n-1?1+s.pop*.8:1;sponge(c,cos(a)*21*r,by+25+sin(a)*24*r,.8*z,i,t)}});
  vig(c,w,h,.3);S.text(c,safe?'只是一塊石頭吧':'被盯上了，快裝',w*.5,h*.07,17*u+3,safe?'#c8ffd9':'#ffd3a0')}},
 {h:'脫掉整副盔甲',p:'殼不會長大，想長大就得整副脫掉，連每一支細長的腳都要慢慢抽出來。有一次在人工飼養下被記錄到，花了 103 分鐘才脫完。剛出來的新殼還是軟的，要等一陣子才會變硬。',tip:'按住，幫牠用力脫殼',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#274a7a','#1a3260','#122247','#0b1530'],{la:.42,lx:.6,lc:'150,170,235',ridge:['#1d3a66','#13284c','#0a1831'],seed:71});sand(c,w,h,h*.79,['#8b88a0','#4c5273','#171d3a']);s.k=s.k||0;const on=m.inside?m.down:t%7<4.6;s.k=C(s.k+d*(on?.24:(s.k>=1?0:-.05)),0,1);if(s.k>=1){s.e=(s.e||0)+d;if(s.e>3.2){s.k=0;s.e=0}}const k=sm(s.k),sh=on&&s.k<1?sin(t*38)*1.4*u:0;
  const ox=w*.4,gy=h*.87,K=1.5*u,nx=ox+k*w*.24,ny=gy-sin(k*PI)*34*u;
  ell(c,ox,gy+3*u,150*u,10*u);c.fillStyle='rgba(6,8,28,.4)';c.fill();ell(c,nx,gy+4*u,150*u*(.7+.4*k),11*u);c.fill();
  if(k<.55)at(c,nx+sh,ny,K*L(.92,1.12,k),()=>{c.globalAlpha=C(k*6,0,1);crab(c,t,{reach:L(.05,.3,k),pal:SOFT})},k*.06);
  c.save();c.globalAlpha=L(1,.72,k);at(c,ox+sh*.6,gy,K,()=>crab(c,0,{reach:.15,pal:k<.08?PAL:OLD}));c.restore();
  // 背後裂縫
  if(s.k>.02){at(c,ox+sh*.6,gy,K,()=>{const g=C(s.k*4,0,1);shape(c,[[-19*g,-62],[0,-70-5*g],[19*g,-62],[0,-61+3*g]],lg(c,0,-74,0,-58,[0,'#ffd9c4',1,'#7a2a36']),'#3b1a20',1.2)});if(k<.5)add(c,()=>G(c,ox,gy-68*K,46*u,'255,210,180',.5*(1-k)))}
  if(k>=.55)at(c,nx+sh,ny,K*L(.92,1.12,k),()=>crab(c,t,{reach:L(.05,.4,k),pal:SOFT,snap:s.k>=1?.6:0}),k*.05*(1-k));
  if(on&&s.k<1)for(let i=0;i<6;i++){const a=PI*(1.1+i*.16),r=(78+8*sin(t*20+i))*u;line(c,[[nx+cos(a)*r,ny-75*u+sin(a)*r*.7],[nx+cos(a)*(r+15*u),ny-75*u+sin(a)*(r+15*u)*.7]],'rgba(255,235,200,.7)',2.5*u)}
  // 時鐘
  const X=w*.87,Y=h*.2,r=33*u;ell(c,X,Y,r*1.16,r*1.16);c.fillStyle=lg(c,X-r,Y-r,X+r,Y+r,[0,'#ffe09a',1,'#a86a34']);c.fill();ell(c,X,Y,r,r);c.fillStyle='#fdf6e4';c.fill();for(let i=0;i<12;i++){const a=i/12*TAU;line(c,[[X+cos(a)*r*.8,Y+sin(a)*r*.8],[X+cos(a)*r*.92,Y+sin(a)*r*.92]],'#5a4334',1.8*u)}const mi=s.k*103,a1=mi/60*TAU-PI/2,a2=mi/720*TAU-PI/2;line(c,[[X,Y],[X+cos(a2)*r*.5,Y+sin(a2)*r*.5]],'#3a2a28',4*u);line(c,[[X,Y],[X+cos(a1)*r*.76,Y+sin(a1)*r*.76]],'#c9402f',2.6*u);
  vig(c,w,h,.4);S.text(c,floor(mi)+' 分鐘',X,Y+r*1.65,14*u+3,'#fff0c2');if(s.k>=1)S.text(c,'脫好了，殼還軟',w*.42,h*.09,17*u+3,'#ffd9c8')}}],
 src:[{t:'Animal Diversity Web（密西根大學）',u:'https://animaldiversity.org/accounts/Macrocheira_kaempferi/'},{t:'國家地理：Japanese spider crab',u:'https://www.nationalgeographic.com/animals/invertebrates/facts/japanese-spider-crab'},{t:'維基百科：Japanese spider crab',u:'https://en.wikipedia.org/wiki/Japanese_spider_crab'},{t:'維基百科：Ecdysis（脫殼）',u:'https://en.wikipedia.org/wiki/Ecdysis'}]});
function grouper(c,t,mo){const T=sin(t*4)*4;shape(c,[[-66,-10+T*.5],[-88,-24+T],[-97,-10+T],[-97,12+T],[-88,24+T],[-66,10+T*.5]],lg(c,-97,0,-66,0,[0,'#54657a',1,'#6f6a72']),'#202c40',1.5);shape(c,[[36,-36],[18,-56],[-8,-54],[-40,-44],[-58,-20],[-40,-16]],lg(c,0,-56,0,-20,[0,'#8b93a0',1,'#4f5968']),'#202c40',1.5);for(let i=0;i<9;i++)line(c,[[28-i*9,-34+i*2],[20-i*8,-53+i*2.4]],'rgba(25,35,55,.5)',1.4);shape(c,[[-22,30],[-36,46],[-54,34],[-50,14]],'#5b6675','#202c40',1.3);
 shape(c,[[94,2],[78,-18],[48,-35],[10,-40],[-34,-26],[-70,-11+T*.5],[-70,11+T*.5],[-34,28],[10,37],[50,32],[80,22+mo*8]],lg(c,0,-40,0,38,[0,'#3b4a5e',.35,'#8c8c8c',.65,'#d3c4a8',1,'#7c7266']),'#202c40',1.8,()=>{for(let i=0;i<34;i++){ell(c,-66+R(i)*150,-34+R(i+30)*54,2+R(i+7)*5,2+R(i+3)*4);c.fillStyle='rgba(52,46,58,.42)';c.fill()}line(c,[[60,-26],[10,-33],[-50,-15]],'rgba(210,235,240,.35)',4);line(c,[[44,-28],[34,-4],[44,26]],'rgba(30,35,50,.6)',2.4)});
 shape(c,[[94,3],[84,2],[62,12],[66,19+mo*9],[84,18+mo*13]],'#4a1c2a','#202c40',1.4);for(let i=0;i<5;i++){c.fillStyle='#fff4dc';c.beginPath();c.moveTo(68+i*5,10-i*1.5);c.lineTo(72+i*5,9-i*1.5);c.lineTo(70.5+i*5,15-i);c.fill()}shape(c,[[34,8],[16,18+T],[4,28+T],[8,10+T*.6],[24,0]],'#a59c8c','#3a3f4e',1.3);eye(c,64,-11,8.5,['#fff0b0','#e29a36','#6a3a1a'],.5,.2,.2)}

/* ───── 管水母 ───── */
function bell(c,x,y,r,rot,t,ph=0){const p=1+.09*sin(t*3+ph),q=1-.07*sin(t*3+ph);c.save();c.translate(x,y);c.rotate(rot);c.scale(r*p,r*q);
 const pt=[[1.15,0],[.95,-.5],[.35,-.72],[-.35,-.66],[-.92,-.46],[-1.02,0],[-.92,.46],[-.35,.66],[.35,.72],[.95,.5]];shape(c,pt,rg(c,.25,-.25,1.4,[0,'rgba(215,245,255,.22)',.6,'rgba(120,195,235,.3)',1,'rgba(190,240,255,.72)']),'rgba(215,248,255,.8)',.06,()=>{shape(c,[[.5,0],[.3,-.36],[-.3,-.4],[-1.1,-.3],[-1.1,.3],[-.3,.4],[.3,.36]],'rgba(20,70,125,.42)','rgba(190,240,255,.65)',.045);for(const z of[-.24,0,.24])line(c,[[.46,z*.4],[0,z*1.3],[-.95,z]],'rgba(200,245,255,.4)',.035);line(c,[[.9,-.42],[.3,-.6],[-.5,-.53]],'rgba(255,255,255,.85)',.09);line(c,[[.8,.45],[.2,.6]],'rgba(255,255,255,.3)',.05)});c.restore()}
// 一組個員：保護葉、吃東西的、生殖的、觸手
function unit(c,x,y,k,t,i,len=1,on=1){c.save();c.translate(x,y);c.scale(k,k);
 for(let j=0;j<2;j++){const p=[];for(let q=0;q<=6;q++)p.push([(j*5-2)+sin(t*1.1+i*.8+q*.8+j)*q*.9,6+q*7*len*(1-j*.3)]);line(c,p,'rgba(255,190,205,.7)',.9);for(let q=1;q<=6;q++){ell(c,p[q][0]+1.6,p[q][1],1.2,1.7);c.fillStyle='rgba(255,215,150,.95)';c.fill()}}
 shape(c,[[-5,0],[-6,7],[-3,13],[0,16],[3,13],[4.6,6],[3,0]],lg(c,-6,0,5,0,[0,'#ffd3a8',.5,'#f38a5f',1,'#a83e48']),'rgba(110,30,50,.7)',.7);ell(c,-.4,15,2.2,1.3);c.fillStyle='#571a2c';c.fill();
 for(let j=0;j<5;j++){ell(c,5.5+(j%2)*3,3+j*2.2,2,2);c.fillStyle=rg(c,5+(j%2)*3,2.4+j*2.2,2.6,[0,'#fff3d2',1,'#e8a4c9']);c.fill()}
 shape(c,[[-9,-1],[-5,-9],[4,-9],[10,-2],[8,6],[4,1],[-4,1],[-8,6]],'rgba(170,225,250,.38)','rgba(225,250,255,.75)',.8);line(c,[[-5,-6],[1,-7.6],[6,-4]],'rgba(255,255,255,.8)',1);c.restore()}
const sx=k=>L(66,-98,k),sy=(k,t)=>sin(t*.9+k*7.5)*(3+k*15)+(k*k*14-6);
function siph(c,t){const N=17,p=[];for(let i=0;i<=34;i++)p.push([sx(i/34),sy(i/34,t)]);line(c,p,'rgba(120,200,240,.4)',4.6);line(c,p,'rgba(255,205,190,.95)',1.9);
 for(let i=N;i>=1;i--){const k=i/N;unit(c,sx(k),sy(k,t)+1,.62-.2*k,t,i,1.1+.5*R(i))}
 bell(c,68,sy(0,t)+7,15,.1,t,1.6);bell(c,83,sy(0,t)-6,17,-.12,t)}
function siphGlow(c,t){for(let i=0;i<=17;i++){const k=i/17,p=.4+.6*max(0,sin(t*2.4-i*.55));G(c,sx(k),sy(k,t)+3,15-5*k,'50,150,255',p*.55);G(c,sx(k),sy(k,t)+2,4,'190,240,255',p*.8)}G(c,83,sy(0,t)-6,25,'80,180,255',.42);G(c,68,sy(0,t)+7,21,'80,180,255',.35)}
SEA.add({id:'siphonophore',name:'巨型管水母',latin:'Praya dubia',depth:530,range:'海面–600 公尺',size:'可達約 40 公尺',len:400,move:'drift',tag:'一整群，活成一隻',
 draw:(c,t)=>siph(c,t),glow:(c,t)=>siphGlow(c,t),
 pages:[
 {h:'一隻還是一群',p:'牠看起來像一隻動物，其實由許多「個員」連成。有的專門划水，有的專門吃，有的負責生殖，誰也不能單獨過活。全部都來自同一顆胚胎，基因一模一樣。',tip:'移到每個成員身上看看',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);step(s,t);deep(c,w,h,t,['#123a6b','#0f2a59','#141f4d','#080c26'],{la:.3,lx:.75,lc:'110,150,240',ridge:['#152c5c','#0e1e44','#070f28'],seed:81});
  const y0=x=>h*.4+sin(t*.8+x*.008/u)*10*u,Z=[[.83,'划水的',0],[.61,'吃東西的',1],[.42,'生寶寶的',2],[.2,'抓獵物的',3]];const px=m.inside?m.x:w*Z[floor(t/1.8)%4][0];let hv=0,b=9e9;Z.forEach((z,i)=>{const q=abs(px-z[0]*w);if(q<b){b=q;hv=i}});if(!s.z)s.z=[0,0,0,0];s.z.forEach((v,i)=>s.z[i]=L(v,hv===i?1:0,.12));
  const p=[];for(let i=0;i<=24;i++)p.push([i/24*w*.8,y0(i/24*w*.8)]);line(c,p,'rgba(110,190,245,.35)',17*u);line(c,p,'#d9857f',9*u);line(c,p.map(q=>[q[0],q[1]-2*u]),'rgba(255,225,205,.85)',3.4*u);
  for(let i=0;i<4;i++){const v=s.z[i];if(v>.05)add(c,()=>G(c,Z[i][0]*w,y0(Z[i][0]*w)+(i==0?-5:35)*u,150*u*v,'80,165,255',.5*v))}
  // 觸手成員
  {const X=Z[3][0]*w,Y=y0(X),v=s.z[3],a=.55+.45*v;c.save();c.globalAlpha=a;for(let j=0;j<4;j++){const P=[];for(let q=0;q<=9;q++)P.push([X+(j-1.5)*17*u+sin(t*(1.2+v)+q*.7+j)*q*2.2*u,Y+q*(15+v*4)*u]);line(c,P,'#f29aa8',3*u);for(let q=1;q<10;q++){const z=P[q];ell(c,z[0]+3*u,z[1],3.6*u,5*u,.3);c.fillStyle=lg(c,0,z[1]-5*u,0,z[1]+5*u,[0,'#fff0b8',1,'#e58a4a']);c.fill()}}c.restore()}
  // 生殖成員
  {const X=Z[2][0]*w,Y=y0(X),v=s.z[2];c.save();c.globalAlpha=.55+.45*v;for(let i=0;i<13;i++){const r=(8+R(i)*6)*u*(1+v*.18*sin(t*4+i)),x=X+(R(i+3)-.5)*62*u,y=Y+(14+i*6.2)*u;ell(c,x,y,r,r);c.fillStyle=rg(c,x-r*.3,y-r*.3,r*1.2,[0,'#fffbe6',.5,'#f9bcd0',1,'#a55a98']);c.fill();ell(c,x+r*.1,y+r*.15,r*.35,r*.35);c.fillStyle='rgba(170,60,120,.55)';c.fill()}c.restore();if(v>.4)for(let i=0;i<5;i++){const q=(t*.35+i*.2)%1;ell(c,X+sin(i*2+t)*40*u,Y+(95+q*90)*u,3.6*u,3.6*u);c.fillStyle=`rgba(255,220,235,${(1-q)*v})`;c.fill()}}
  // 進食成員
  {const X=Z[1][0]*w,Y=y0(X),v=s.z[1],op=v*(.5+.5*sin(t*4));c.save();c.globalAlpha=.6+.4*v;c.translate(X,Y);c.rotate(sin(t*1.3)*.08);c.scale(u,u);shape(c,[[-16,2],[-27,40],[-24,78],[-14-op*9,104],[0,100-op*6],[14+op*9,104],[24,78],[25,38],[14,2]],lg(c,-28,0,28,0,[0,'#ffe0b2',.35,'#f79a68',1,'#8c2c48']),'#6a1f3a',2.4,()=>{for(let i=0;i<7;i++)line(c,[[-22+i*7,10],[-26+i*8.4,55],[-13+i*4.5,100]],'rgba(130,35,60,.3)',2.4);ell(c,0,50,13,22);c.fillStyle='rgba(120,25,55,.35)';c.fill();line(c,[[-17,16],[-20,50],[-15,80]],'rgba(255,255,255,.55)',5)});ell(c,0,102-op*2,11+op*9,4+op*5);c.fillStyle='#3a0d22';c.fill();c.strokeStyle='#ffc79c';c.lineWidth=3;c.stroke();if(v>.3){const q=(t*.7)%1;c.globalAlpha=(1-q)*v;c.translate(L(46,0,q),L(150,104,q));shrimp(c,t,.8*(1-q*.4))}c.restore()}
  // 泳鐘
  {const X=Z[0][0]*w,Y=y0(X),v=s.z[0];c.save();c.globalAlpha=.75+.25*v;bell(c,X-34*u,Y+30*u,46*u,.12,t*(1+v*.4),1.7);bell(c,X+14*u,Y-22*u,58*u,-.1,t*(1+v*.4));c.restore();if(v>.3)for(let i=0;i<5;i++){const q=(t*1.2+i*.2)%1;c.strokeStyle=`rgba(190,235,255,${(1-q)*.6*v})`;c.lineWidth=3*u;c.beginPath();c.arc(X-(55+q*70)*u,Y+4*u,(12+q*16)*u,-.8,.8);c.stroke()}}
  vig(c,w,h,.45);S.text(c,Z[hv][1],C(Z[hv][0]*w,w*.16,w*.84),h*.13,18*u+4,'#e2f6ff')}},
 {h:'比藍鯨還長',p:'巨型管水母可以長到約 40 公尺，比藍鯨還長，身體卻細得像掃把柄。最前面兩個大泳鐘一縮一放，拖著整條隊伍前進。遇上強流，牠有時會被扯斷成好幾截。',tip:'往左拖，把牠越拉越長',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420);step(s,t);const k=ease(s,'k',m.inside?C(1-(m.x/w-.06)/.8,.1,1):.55-.45*cos(t*.5),.07),me=k*40,X1=w*.95,PX=w*.9/40;deep(c,w,h,t,['#1c6d95','#114771','#0b2a55','#060f2b'],{la:.5,lx:.35,ridge:['#0f3b63','#0a2747','#05142c'],seed:93});
  // 藍鯨
  const wl=27*PX,wy=h*.3+sin(t*.7)*6*u;at(c,X1-wl*.5,wy,wl/200,()=>{const T=sin(t*1.4)*7;shape(c,[[-78,-3+T*.6],[-92,-9+T],[-103,-17+T*1.2],[-97,-2+T],[-103,11+T*1.2],[-90,5+T],[-78,3+T*.6]],lg(c,0,-15,0,12,[0,'#5f93b5',1,'#274e72']),'#18395a',1);shape(c,[[-46,-13],[-54,-19],[-57,-12]],'#3c6e92','#18395a',.8);shape(c,[[99,0],[92,-10],[62,-17],[20,-20],[-30,-15],[-66,-6+T*.4],[-84,-2+T*.7],[-84,3+T*.7],[-60,8+T*.3],[-20,15],[24,21],[64,18],[92,9]],lg(c,0,-20,0,21,[0,'#7fb4cf',.35,'#4b84a8',.7,'#6f9fba',1,'#2f597c']),'#18395a',1.2,()=>{for(let i=0;i<9;i++)line(c,[[97,3+i*1.5],[60,6+i*1.9],[10,8+i*1.7]],i%2?'rgba(220,240,245,.35)':'rgba(20,55,88,.4)',.9);for(let i=0;i<40;i++){ell(c,-70+R(i)*150,-14+R(i+20)*22,1+R(i)*2.4,.8+R(i+5)*1.5);c.fillStyle='rgba(215,240,248,.25)';c.fill()}line(c,[[90,-9],[40,-17],[-40,-11]],'rgba(220,245,255,.4)',2)});line(c,[[98,1],[80,3],[66,1]],'#17364f',1.2);shape(c,[[46,12],[34,26+T*.4],[22,32+T*.5],[28,18],[36,10]],'#3c6e92','#18395a',.9);eye(c,68,-1,1.7,['#fff','#8fb0bd','#2a4a60'],.6)});
  // 管水母
  const y=q=>h*.64+sin(t*.9+q*7)*18*u*q,len=me*PX,P=[];for(let i=0;i<=40;i++){const q=i/40;P.push([X1-32*u-q*max(10,len-32*u),y(q*k)])}line(c,P,'rgba(90,180,255,.35)',9*u);line(c,P,'rgba(255,205,190,.95)',3*u);const n=max(3,floor(me*.8));for(let i=1;i<=n;i++){const q=i/n,x=X1-32*u-q*max(10,len-32*u);unit(c,x,y(q*k),.72*u,t,i,1.2+R(i)*.7);add(c,()=>G(c,x,y(q*k)+3*u,17*u,'70,175,255',.35+.6*max(0,sin(t*3-i*.5))))}bell(c,X1-40*u,y(0)+11*u,18*u,.1,t,1.6);bell(c,X1-20*u,y(0)-7*u,21*u,-.1,t);add(c,()=>G(c,X1-26*u,y(0),48*u,'90,185,255',.4));
  // 尺
  const ry=h*.9;c.strokeStyle='rgba(255,226,150,.9)';c.lineWidth=2.5*u;c.beginPath();c.moveTo(X1-len,ry);c.lineTo(X1,ry);c.moveTo(X1,ry-7*u);c.lineTo(X1,ry+7*u);c.moveTo(X1-len,ry-7*u);c.lineTo(X1-len,ry+7*u);c.stroke();
  vig(c,w,h,.35);S.text(c,floor(me+.3)+' 公尺',C(X1-len/2,w*.15,w*.85),ry-1*u,17*u+4,'#ffeeb4');S.text(c,'藍鯨',X1-wl*.5,h*.13,14*u+3,'#d3efff')}},
 {h:'一面會電人的網',p:'每一小段身體都垂著帶刺細胞的觸手，整條展開就成了一道長長的網。小蝦或小水母撞上去會被螫住，再往上送進嘴裡。牠還會自己發出藍光。',tip:'帶著小蝦，撞撞看觸手',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#0b2350','#0b1a42','#0a1334','#050818'],{la:.2,lc:'80,120,230',ridge:['#0f2350','#0a183a','#050c20'],seed:101});const N=11,Y0=x=>h*.17+sin(t*.8+x*.01/u)*8*u;if(!s.a)s.a=Array.from({length:N},()=>0);s.n=s.n||0;
  if(s.g){s.g.k+=d*.75;if(s.g.k>=1){s.n++;s.g=null;s.x=m.inside?m.x:w*.5;s.y=h*1.12}}const free=!s.g;const tx=m.inside?m.x:w*(.5+.4*sin(t*.62)),ty=m.inside?m.y:h*(.72+.24*cos(t*.9));if(free){s.x=s.x==null?w*.5:s.x+(tx-s.x)*.07;s.y=s.y==null?h*.95:s.y+(ty-s.y)*.07}
  const p=[];for(let i=0;i<=30;i++)p.push([i/30*w*1.04-w*.02,Y0(i/30*w)]);
  for(let i=0;i<N;i++){const X=w*(.05+i*.09),Y=Y0(X),ln=h*(.5+.16*R(i+2)),near=free?C(1-abs(s.x-X)/(46*u),0,1)*(s.y<Y+ln?1:0):0,g=s.g&&s.g.i===i;s.a[i]=max(s.a[i]-d*.9,g?1:near*.5);const A=s.a[i];if(free&&near>.62&&s.y<Y+ln&&s.y>Y+h*.1&&!(s.cool>0)){s.g={i,k:0,y:s.y};s.a[i]=1}
   const P=[],q0=s.g&&g?1-s.g.k*.55:1;for(let q=0;q<=11;q++)P.push([X+sin(t*1.1+i+q*.55)*q*1.7*u*q0,Y+(20*u)+q/11*ln*q0]);line(c,P,`rgba(${g?'255,235,215':'240,150,175'},${.6+.4*A})`,(1.7+A)*u);for(let q=1;q<=11;q++){ell(c,P[q][0]+3*u,P[q][1],2.6*u,4.2*u,.3);c.fillStyle=A>.4?'#e8fbff':'#ffc987';c.fill();if(A>.1)add(c,()=>G(c,P[q][0],P[q][1],15*u,'70,170,255',A*.75))}
   if(g){const z=s.g,yy=L(z.y,Y+42*u,sm(z.k)),jx=sin(t*50)*2.5*u*(1-z.k);at(c,X+jx,yy,1.25*u*(1-.55*z.k),()=>shrimp(c,t*2),.6+z.k);add(c,()=>{G(c,X,yy,60*u,'110,200,255',.8*(1-z.k));if(z.k<.35)for(let j=0;j<6;j++){const a=j/6*TAU+floor(t*14);line(c,[[X+cos(a)*18*u,yy+sin(a)*18*u],[X+cos(a+.25)*27*u,yy+sin(a+.25)*27*u],[X+cos(a)*37*u,yy+sin(a)*37*u]],'rgba(190,240,255,.9)',2*u)}})}}
  line(c,p,'rgba(110,190,245,.4)',14*u);line(c,p,'#d9857f',7*u);line(c,p.map(q=>[q[0],q[1]-1.5*u]),'rgba(255,225,205,.85)',2.6*u);for(let i=0;i<N;i++){const X=w*(.05+i*.09);unit(c,X,Y0(X)+2*u,2.1*u,t,i,.12);add(c,()=>G(c,X,Y0(X)+8*u,36*u,'70,165,255',.25+.6*s.a[i]))}
  if(free)at(c,s.x,s.y,1.35*u*(tx<s.x-2?-1:1),()=>shrimp(c,t));for(let i=0;i<6;i++){const X=((R(i)*w+t*16*(1+R(i+3)))%(w*1.1)),Y=h*(.86+.1*R(i+7));at(c,X,Y,.5*u,()=>{c.globalAlpha=.6;shrimp(c,t+i)})}
  vig(c,w,h,.45);S.text(c,s.g?'螫住，往上送':'吃掉 '+s.n+' 隻',w*.5,h*.94,15*u+4,s.g?'#c9f3ff':'#ffe2bd')}}],
 src:[{t:'MBARI：認識管水母',u:'https://artsandculture.google.com/story/IQVx-CzUeGW3Ig'},{t:'加州大學聖塔芭芭拉分校：Praya 發光',u:'https://biolum.eemb.ucsb.edu/organism/pictures/praya.html'},{t:'管水母親緣研究（PMC）',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6064665'},{t:'維基百科：Siphonophorae',u:'https://en.wikipedia.org/wiki/Siphonophorae'},{t:'維基百科：Praya dubia',u:'https://en.wikipedia.org/wiki/Praya_dubia'}]});

/* ───── 雪茄達摩鯊 ───── */
const KB=[[97,-2],[92,-10],[80,-15],[58,-17.5],[26,-18],[-10,-16],[-44,-11],[-70,-6],[-80,-4],[-80,4],[-68,5.5],[-42,10],[-10,15],[26,17.5],[54,17],[72,14],[84,11],[93,6]];
const kw=(x,t)=>sin(t*4.5+x*.034)*C((45-x)/120,0,1)*8;
function cookie(c,t,o={}){const Y=x=>kw(x,t),P=(x,y)=>[x,y+Y(x)],e='#2a1712',T=Y(-88),mo=o.mo||0,f='#6b4633';
 shape(c,[P(-74,-4),[-86,-17+T],[-97,-27+T*1.1],[-100,-22+T],[-94,-3+T],[-98,14+T],[-92,19+T],[-82,11+T],P(-74,4)],lg(c,0,-26,0,20,[0,'#8a5f45',1,'#4a2c22']),e,1.1,()=>{line(c,[[-92,-24+T],[-99,-20+T],[-94,-3+T],[-97,13+T]],'rgba(255,225,190,.7)',2.4)});
 shape(c,[P(-28,-13),P(-38,-23),P(-46,-22),P(-46,-10)],f,e,1);shape(c,[P(-52,-9),P(-61,-19),P(-69,-17),P(-67,-6)],f,e,1);shape(c,[P(-38,10),P(-48,18),P(-58,16),P(-56,7)],f,e,1);
 shape(c,KB.map(q=>P(q[0],q[1])),lg(c,0,-19,0,18,[0,'#3d241b',.22,'#7b5038',.5,'#a87a55',.75,'#d9b88a',1,'#a98f68']),e,1.4,()=>{
  for(let i=0;i<60;i++){const x=-72+R(i)*160,y=(R(i+70)-.5)*28;ell(c,x,y+Y(x),1.4+R(i)*2,.6);c.fillStyle=i%2?'rgba(40,18,10,.2)':'rgba(255,225,180,.18)';c.fill()}
  line(c,[P(84,-10),P(40,-13),P(-20,-11),P(-74,-3)],'rgba(255,220,180,.38)',3);
  // 深色項圈
  S.blob(c,[[58,-20],[62,0],[58,20],[36,20],[33,0],[38,-20]],true);c.fillStyle=lg(c,32,0,63,0,[0,'rgba(38,16,12,0)',.25,'rgba(38,16,12,.92)',.75,'rgba(38,16,12,.95)',1,'rgba(38,16,12,0)']);c.fill();
  for(let i=0;i<5;i++)line(c,[[56-i*4.4,-5],[54.6-i*4.4,0],[56-i*4.4,6]],'rgba(200,150,115,.6)',1.1);
  // 腹面細小發光器
  for(let i=0;i<54;i++){const x=30-(i%27)*3.8,y=(10+(i>26?3:0))*C((x+110)/110,.4,1);ell(c,x,y+Y(x),.8,.8);c.fillStyle='rgba(205,255,190,.75)';c.fill()}});
 shape(c,[[36,9],[24,16+sin(t*3)*2],[14,17+sin(t*3)*3],[20,8],[31,4]],lg(c,14,0,36,0,[0,'#d8b48c',.3,'#6b4633',1,'#54342a']),e,1);
 // 厚唇與鋸狀下牙
 const d=mo*9;shape(c,[[91,3],[84,2],[72,6],[68,12+d*.3],[74,17+d],[84,15+d],[92,9+d*.4]],lg(c,0,2,0,20,[0,'#e8b795',1,'#a5634f']),'#4a231d',1.2);shape(c,[[89,5],[82,5],[74,8.5],[72,12+d*.3],[77,14.5+d*.8],[85,12+d*.8]],'#3a0f16');
 c.fillStyle='#fff9ea';for(let i=0;i<7;i++){const x=73.5+i*2.1,y=13.6+d*.72-abs(i-2.5)*.5;c.beginPath();c.moveTo(x-1.3,y+.6);c.lineTo(x,y-5.6-mo*1.5);c.lineTo(x+1.3,y+.6);c.fill()}for(let i=0;i<5;i++){const x=76+i*2.6;c.beginPath();c.moveTo(x-.7,6.6);c.lineTo(x,9);c.lineTo(x+.7,6.4);c.fill()}
 ell(c,94,-3,1.3,1);c.fillStyle='#2a1712';c.fill();eye(c,80,-5,6.6,['#e6ffc0','#6fd07c','#1d6a52'],.5,.12,0)}
function cookieGlow(c,t,a=1){for(let i=0;i<20;i++){const x=88-i*8.2;if(x>31&&x<64)continue;const y=12*C((x+115)/120,.4,1)+kw(x,t);G(c,x,y,14,'70,255,150',(.42+.12*sin(t*1.8+i*.5))*a)}G(c,80,-5,9,'130,255,150',.65*a)}
SEA.add({id:'cookiecutter-shark',name:'雪茄達摩鯊',latin:'Isistius brasiliensis',depth:585,range:'0–3,700 公尺',size:'雄 42、雌 56 公分',len:175,move:'swim',tag:'咬一口就是一個圓洞',
 draw:(c,t)=>cookie(c,t),glow:(c,t)=>cookieGlow(c,t),
 pages:[
 {h:'假裝成小魚',p:'牠的肚子發綠光，從下面看會跟微光融在一起。只有脖子那圈深色沒有燈，剩下一小塊黑影，像條小魚。科學家推測這是誘餌，專門騙大魚自己游過來。',tip:'按住，打開肚子的燈',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t),on=m.inside?m.down:sin(t*.8)>-.2;ease(s,'k',on?1:0,.06);const k=s.k;S.bg(c,w,h,['#4fb09b','#2b8488','#114a63','#07223d','#040f22']);G(c,w*.5,h*.16,h*.8,'165,240,205',.6);for(let i=0;i<8;i++){const a=i/8*TAU+t*.05;line(c,[[w/2+cos(a)*w*.1,h*.2+sin(a)*h*.05],[w/2+cos(a+.2)*w*.25,h*.2+sin(a+.2)*h*.13],[w/2+cos(a)*w*.44,h*.2+sin(a)*h*.22]],'rgba(225,255,235,.09)',12*u)}
  const x=w*.5+sin(t*.5)*14*u,y=h*.29+cos(t*.8)*5*u,K=1.7*u;
  at(c,x,y,K,()=>{c.globalAlpha=1-k*.93;c.fillStyle='#0a2a35';S.blob(c,KB.map(q=>[q[0],q[1]+kw(q[0],t)]),true);c.fill();const T=kw(-88,t);S.blob(c,[[-74,-4+T*.8],[-97,-27+T],[-94,-3+T],[-96,18+T],[-74,4+T*.8]],true);c.fill();S.blob(c,[[36,9],[14,27],[20,8]],true);c.fill();S.blob(c,[[36,-9],[14,-27],[20,-8]],true);c.fill();c.globalAlpha=1;add(c,()=>cookieGlow(c,t,k*.55));
   // 項圈＝小魚影
   c.fillStyle='#08212c';const z=sin(t*7)*2.4*k;S.blob(c,[[62,0],[55,-14+k*3],[44,-16+k*5],[35,-6],[L(35,24,k),-9*k-4+z],[L(35,26,k),z],[L(35,24,k),9*k+4+z],[35,6],[44,16-k*5],[55,14-k*3]],true);c.fill();if(k>.5){ell(c,56,-3,1.7,1.7);c.fillStyle=`rgba(190,240,215,${(k-.5)*1.4})`;c.fill()}});
  if(k>.6){c.setLineDash([6*u,6*u]);c.strokeStyle=`rgba(255,240,170,${(k-.6)*2})`;c.lineWidth=2.4*u;ell(c,x+44*K,y,36*u,29*u);c.stroke();c.setLineDash([])}
  s.r=C((s.r||0)+d*(k>.6?.33:-.6),0,1);const r=sm(s.r);at(c,L(w*.2,x-20*u,r),L(h*.86,h*.6,r),L(1.05,1.35,r)*u,()=>tuna(c,t*(1+r),r>.6?.5+.5*sin(t*9):0),-L(.12,.62,r));
  vig(c,w,h,.4);S.text(c,k>.6?'大魚只看到小魚影':'大魚看到鯊魚',w*.66,h*.93,16*u+3,k>.6?'#fff0a8':'#d7f7ee')}},
 {h:'一吸，一轉',p:'牠用厚嘴唇吸住大魚，上排尖牙勾緊，下排大牙切進去，接著全身一轉，挖出一塊圓圓的肉。掉下來的下排牙也不浪費，牠會整排吞下肚，可能是為了補鈣。',tip:'按住，讓牠轉一圈',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t),on=m.inside?m.down:t%6<4;s.k=s.k||0;s.done=s.done||0;if(s.done>0){s.done-=d;if(s.done<=0){s.k=0;s.holes=min(3,(s.holes||0)+1)}}else{s.k=C(s.k+d*(on?.42:-.12),0,1);if(s.k>=1)s.done=2.4}
  deep(c,w,h,t,['#145c78','#0d3a5a','#0a2442','#050f24'],{la:.35,lx:.2});
  // 巨大的魚身占滿右側
  const ex=w*.6,q=[[ex+w*.02,-20],[ex-w*.035,h*.2],[ex-w*.05,h*.5],[ex-w*.035,h*.8],[ex+w*.03,h+20],[w+30,h+20],[w+30,-20]];shape(c,q,lg(c,ex-w*.05,0,w,0,[0,'#f1f7f1',.2,'#b7d2d8',.5,'#5b91ab',.8,'#1f4e74',1,'#0d2744']),'#14304a',3*u,()=>{for(let j=0;j<11;j++)for(let i=0;i<9;i++){const X=ex+(i*.052+(j%2)*.026)*w,Y=j*h/10;c.beginPath();c.arc(X,Y,h*.055,PI*.6,PI*1.4);c.strokeStyle='rgba(20,60,90,.2)';c.lineWidth=2*u;c.stroke()}c.fillStyle=lg(c,0,0,0,h,[0,'rgba(255,255,255,.25)',.4,'rgba(255,255,255,0)',1,'rgba(4,15,35,.55)']);c.fillRect(0,0,w,h);
   for(let i=0;i<3;i++){if(i>=(s.holes||0)&&i>0)continue;hole(c,w*(.78+.07*(i%2)),h*(.2+i*.31),24*u)}});
  const hx=ex-w*.045,hy=h*.5,k=s.done>0?1:s.k,back=s.done>0?sm((2.4-s.done)/.7):0;
  // 傷口與肉塊
  c.save();c.translate(hx+20*u,hy);ell(c,0,0,17*u,33*u);c.fillStyle=rg(c,0,0,34*u,[0,'#ffb09a',.5,'#d84a4a',1,'#7a1a2a']);c.globalAlpha=back>0?1:k*.5;c.fill();c.globalAlpha=1;if(back>0){c.strokeStyle='#ffe2cf';c.lineWidth=4*u;c.stroke();ell(c,4*u,3*u,9*u,21*u);c.fillStyle='rgba(95,12,32,.55)';c.fill()}c.restore();
  c.strokeStyle='#ffe08a';c.lineWidth=6*u;c.lineCap='round';c.beginPath();c.ellipse(hx+18*u,hy,25*u,45*u,0,-PI/2,-PI/2+TAU*k);c.stroke();
  // 鯊魚：繞長軸轉
  const roll=k*TAU*1.5,fl=cos(roll),K=1.45*u,cx=hx+14*u-86*K-back*46*u;at(c,cx,hy-10*u*fl+sin(t*2)*2*u,K,()=>{cookie(c,t*(on?2:1),{mo:s.done>0?.2:.75});add(c,()=>cookieGlow(c,t,.7))},.0,K*(abs(fl)<.32?.32*(fl<0?-1:1):fl));
  if(on&&s.done<=0)for(let i=0;i<3;i++){const X=cx-(50-i*50)*u,a=t*7+i;c.strokeStyle='rgba(225,250,255,.6)';c.lineWidth=3*u;c.beginPath();c.ellipse(X,hy,9*u,40*u,0,a,a+2.1);c.stroke()}
  if(back>0){const X=hx-22*u-back*22*u,Y=hy+back*66*u;at(c,X,Y,u,()=>{shape(c,[[-20,-17],[14,-21],[24,-10],[24,12],[14,21],[-20,17],[-28,0]],lg(c,-26,0,24,0,[0,'#f79a88',.7,'#e0544f',.72,'#dcebea',1,'#7fa6b4']),'#7a1f2c',2);line(c,[[-18,-8],[2,-10]],'rgba(255,230,215,.7)',4);line(c,[[-20,6],[4,7]],'rgba(255,230,215,.45)',3)},back*.7+sin(t*2)*.1)}
  vig(c,w,h,.35);S.text(c,s.done>0?'挖下一塊圓肉':k>.05?'用力轉':'先吸住',w*.27,h*.1,18*u+3,s.done>0?'#ffd8c4':'#e9fbff')}},
 {h:'連潛艇都敢咬',p:'這種鯊魚最長才 56 公分，卻什麼大東西都敢咬。鮪魚、鯨豚身上常留下牠的圓疤，連核子潛艇的聲納罩都被發現過牠咬出來的圓坑。',tip:'點潛艇，叫牠去咬',
 scene(c,w,h,t,m,s){const u=min(w/640,h/420),d=step(s,t);deep(c,w,h,t,['#1a5f78','#0f3f5e','#0a2644','#040f22'],{la:.42,lx:.7,ridge:['#0d3552','#08223c','#041224'],seed:121});if(!s.h)s.h=[],s.c=m.clicks,s.at=1;s.at-=d;
  const sX=w*.6,sY=h*.42+sin(t*.6)*6*u,K=1.42*u,inS=(x,y)=>{const a=(x-sX)/(180*K),b=(y-sY)/(48*K);return a*a+b*b<.8};
  let go=null;if(m.clicks!==s.c){s.c=m.clicks;go=[m.x,m.y]}else if(!m.inside&&s.at<0&&!s.a){s.at=1.6;const i=s.h.length;go=[sX+(-120+R(i+3)*150)*K,sY+(R(i+8)-.4)*48*K]}
  if(go&&!s.a){let[x,y]=go;const a=Math.atan2((y-sY)/48,(x-sX)/180);if(!inS(x,y)){x=sX+cos(a)*150*K;y=sY+sin(a)*36*K}s.a={x:x-sX,y:y-sY,k:0,b:0}}
  // 潛艇
  at(c,sX,sY,K,()=>{const e='#122330';shape(c,[[150,-8],[178,-40],[190,-38],[184,0],[190,34],[178,36],[150,8]],lg(c,0,-40,0,36,[0,'#5d7988',1,'#1f3442']),e,1.6);c.save();c.translate(192,0);c.scale(1,cos(t*9));ell(c,0,0,4,30);c.fillStyle='#c99b4a';c.fill();c.restore();shape(c,[[-36,-42],[-32,-82],[-22,-86],[14,-86],[22,-80],[28,-42]],lg(c,-36,0,28,0,[0,'#7e9aa6',.5,'#486472',1,'#253c4a']),e,1.6);limb(c,-10,-84,-10,-110,2.4,2.4,'#5b7683');limb(c,4,-84,4,-102,2,2,'#5b7683');c.fillStyle='#ffe59a';c.fillRect(-28,-76,9,5);
   shape(c,[[-182,2],[-172,-26],[-140,-43],[-80,-48],[60,-47],[120,-34],[166,-8],[166,8],[120,34],[60,47],[-80,48],[-140,43],[-172,28]],lg(c,0,-48,0,48,[0,'#9ab8c2',.2,'#64838f',.55,'#38525f',1,'#132430']),e,2,()=>{c.fillStyle=lg(c,-182,0,-104,0,[0,'#5b5a62',.8,'#3a3c47',1,'rgba(50,55,66,0)']);c.globalAlpha=.75;c.fillRect(-190,-50,86,100);c.globalAlpha=1;for(let i=0;i<9;i++)line(c,[[-90+i*28,-50],[-87+i*28,0],[-90+i*28,50]],'rgba(12,28,38,.4)',1.4);line(c,[[-160,-32],[-80,-42],[60,-41],[130,-26]],'rgba(225,248,250,.55)',4);for(let i=0;i<70;i++){ell(c,-80+(i%35)*6,i>34?20:-22,.9,.9);c.fillStyle='rgba(200,225,230,.3)';c.fill()}});
   ell(c,-60,-2,0.1,0.1);line(c,[[-104,-46],[-101,0],[-104,46]],'rgba(10,22,30,.7)',2);
   if((s.sk||0)>0)for(let i=0;i<5;i++){const a=PI*(.8+i*.1);line(c,[[-190+cos(a)*8,sin(a)*24],[-190+cos(a)*26,sin(a)*46]],'#ffe08a',3)}});
  s.sk=max(0,(s.sk||0)-d);s.h.forEach(p=>hole(c,sX+p.x,sY+p.y,11*u,1));
  // 達摩鯊衝刺
  const hx=w*.16+sin(t*.7)*12*u,hy=h*.8+cos(t)*6*u;let X=hx,Y=hy,rot=-.12,mo=.15,V=1;if(s.a){const a=s.a;if(a.k<1)a.k=min(1,a.k+d*2.1);else a.b+=d;const tx=sX+a.x,ty=sY+a.y,an=Math.atan2(ty-hy,tx-hx),k=a.k*a.k,r=a.b>.9?sm((a.b-.9)/.7):0,q=k*(1-r);X=L(hx,tx-cos(an)*72*u*.95,q);Y=L(hy,ty-sin(an)*72*u*.95,q);rot=L(-.12,an,min(1,a.k*3)*(1-r));mo=a.k>.6&&a.b<.9?1:.2;if(a.b>0&&a.b<.9){V=cos(a.b*TAU*2.2);if(abs(V)<.3)V=V<0?-.3:.3}if(a.b>.9&&!a.d){a.d=1;s.h.push({x:a.x,y:a.y});if(s.h.length>14)s.h.shift();s.sk=.8}if(a.b>1.6)s.a=null}
  at(c,X,Y,.85*u,()=>{cookie(c,t*(s.a?2.5:1),{mo});add(c,()=>cookieGlow(c,t,.9))},rot,.85*u*V);
  vig(c,w,h,.35);S.text(c,s.h.length?'圓坑 '+s.h.length+' 個':'選一個地方咬',w*.76,h*.9,16*u+3,'#fff0b8')}}],
 src:[{t:'佛羅里達自然史博物館：雪茄達摩鯊',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/cookiecutter-shark/'},{t:'FishBase：Isistius brasiliensis',u:'https://www.fishbase.se/summary/696'},{t:'Widder 1998：以反照明誘捕獵物',u:'https://sharkmans-world.org/doc/isistius.pdf'}]});
function hole(c,x,y,r,metal){ell(c,x,y,r*1.18,r*1.12);c.fillStyle=metal?'rgba(170,195,200,.85)':'rgba(255,225,205,.95)';c.fill();ell(c,x,y,r,r*.95);c.fillStyle=rg(c,x+r*.2,y+r*.3,r*1.2,metal?[0,'#4a5560',.6,'#1f2932',1,'#0a1118']:[0,'#f08a78',.55,'#b53242',1,'#5c1022']);c.fill();c.beginPath();c.arc(x,y,r*.8,PI*.15,PI*.8);c.strokeStyle='rgba(255,240,230,.4)';c.lineWidth=r*.14;c.stroke()}
})();
