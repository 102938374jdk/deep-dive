// 1,000–2,300 公尺：午夜層
(function(){
const S=SEA,{sin,cos,PI,min,max,abs,hypot,atan2,floor}=Math,lp=S.lerp,cl=S.clamp,R=S.rnd,T2=PI*2;
/* ---------- 畫筆 ---------- */
const lg=(c,x0,y0,x1,y1,st)=>{const G=c.createLinearGradient(x0,y0,x1,y1);st.forEach((k,i)=>Array.isArray(k)?G.addColorStop(k[0],k[1]):G.addColorStop(i/(st.length-1),k));return G};
const rg=(c,x,y,r,st,ox=0,oy=0)=>{const G=c.createRadialGradient(x+ox,y+oy,0,x,y,r);st.forEach((k,i)=>Array.isArray(k)?G.addColorStop(k[0],k[1]):G.addColorStop(i/(st.length-1),k));return G};
const at=(c,x,y,k,r,f)=>{c.save();c.translate(x,y);if(r)c.rotate(r);Array.isArray(k)?c.scale(k[0],k[1]):c.scale(k,k);f();c.restore()};
const oval=(c,x,y,a,b,r,f)=>{c.beginPath();c.ellipse(x,y,max(a,.01),max(b,.01),r||0,0,T2);c.fillStyle=f;c.fill()};
const line=(c,p,w,col)=>{S.blob(c,p,false);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke()};
// 有體積的形體：底色 → 紋理 → 上緣亮、下緣暗的內光
function vol(c,p,fill,y0,y1,rim,dark,tex,k=1){
  S.blob(c,p,true);c.fillStyle=fill;c.fill();c.save();c.clip();if(tex)tex();
  c.strokeStyle=lg(c,0,y0,0,y1,[[0,`rgba(${rim},1)`],[.42,`rgba(${rim},0)`],[.58,`rgba(${dark},0)`],[1,`rgba(${dark},1)`]]);
  S.blob(c,p,true);for(const [w,a] of [[17,.2],[7,.4],[2,.65]]){c.lineWidth=w*k;c.globalAlpha=a;c.stroke()}
  c.restore();
}
// 沿路徑的帶狀形體，wf(0..1)=半寬
function rib(c,p,wf,fill){const a=[],b=[],n=p.length;for(let i=0;i<n;i++){const q=p[max(0,i-1)],r=p[min(n-1,i+1)],d=hypot(r[0]-q[0],r[1]-q[1])||1,w=wf(i/(n-1)),nx=-(r[1]-q[1])/d*w,ny=(r[0]-q[0])/d*w;a.push([p[i][0]+nx,p[i][1]+ny]);b.unshift([p[i][0]-nx,p[i][1]-ny])}
  S.blob(c,a.concat(b),true);c.fillStyle=fill;c.fill()}
// 有鰭條的鰭
function fin(c,a,b,tips,fill,ray,w=.9){S.blob(c,[a,...tips,b],true);c.fillStyle=fill;c.fill();const n=tips.length;c.strokeStyle=ray;c.lineCap='round';
  for(let i=0;i<n;i++){const k=n>1?i/(n-1):.5,x=lp(a[0],b[0],k),y=lp(a[1],b[1],k),q=tips[i];c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+q[0])/2,(y+q[1])/2-1.5,q[0],q[1]);c.stroke();
   if(i<n-1){const r=tips[i+1],k2=(i+.5)/(n-1);c.lineWidth=w*.5;c.beginPath();c.moveTo(lp(a[0],b[0],k2),lp(a[1],b[1],k2));c.lineTo((q[0]+r[0])/2,(q[1]+r[1])/2);c.stroke()}}}
function fang(c,x,y,dx,dy,w,col){const n=hypot(dx,dy)||1,px=-dy/n*w,py=dx/n*w,bx=px*.9,by=py*.9;c.beginPath();c.moveTo(x+px,y+py);c.quadraticCurveTo(x+dx*.55+px+bx,y+dy*.55+py+by,x+dx,y+dy);c.quadraticCurveTo(x+dx*.4-px*.4,y+dy*.4-py*.4,x-px,y-py);c.closePath();c.fillStyle=col||lg(c,x,y,x+dx,y+dy,['rgba(214,200,170,.95)','rgba(255,255,244,.95)']);c.fill()}
function eye(c,x,y,r,iris,p=.55){oval(c,x,y,r*1.22,r*1.18,0,'rgba(0,0,0,.45)');oval(c,x,y,r,r,0,rg(c,x,y,r,iris,-r*.2,-r*.3));oval(c,x+r*.08,y,r*p,r*p,0,'#03060b');oval(c,x-r*.3,y-r*.36,r*.26,r*.2,-.5,'rgba(255,255,255,.95)');oval(c,x+r*.34,y+r*.36,r*.12,r*.1,0,'rgba(190,225,255,.6)')}
function speck(c,n,seed,x0,y0,x1,y1,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const q=r*(.4+R(seed+i*3.1)),x=lp(x0,x1,R(seed+i*1.7)),y=lp(y0,y1,R(seed+i*2.3+9));c.moveTo(x+q,y);c.arc(x,y,q,0,T2)}c.fill()}
const step=(s,t)=>{const d=cl(t-(s.last==null?t:s.last),0,.05);s.last=t;return d};
const U=(w,h)=>min(w/640,h/420),ease=k=>k*k*(3-2*k);
// 深海背景：漸層＋一團光＋遠近兩層海雪＋岩影
function deep(c,w,h,t,cs,lx,ly,lc,rock){
  S.bg(c,w,h,cs);S.glowDot(c,w*lx,h*ly,max(w,h)*.62,lc,.5);
  if(rock)for(let j=0;j<2;j++){const p=[[-20,h+20]];for(let i=0;i<=7;i++)p.push([w*i/7*1.04-w*.02,h*(.9+j*.06-(.05+.13*R(rock+i*2+j*31))*(1+abs(i-3.5)*.22)*(1-j*.4))]);p.push([w+20,h+20]);S.blob(c,p,true);c.fillStyle=lg(c,0,h*.65,0,h,j?['rgba(8,16,32,.95)','#02050c']:['rgba(28,52,82,.6)','rgba(6,14,28,.9)']);c.fill()}
  c.fillStyle='#cfe6f7';for(let g=0;g<3;g++){c.globalAlpha=.1+g*.1;c.beginPath();for(let i=g;i<45;i+=3){const z=.4+R(i+5),x=(R(i*3.7)*w+sin(t*.3+i)*9*z)%w,y=(R(i*9.1)*h+t*(5+9*z))%h,q=(.5+z*1.1)*U(w,h)*1.2;c.moveTo(x+q,y);c.arc(x,y,q,0,T2)}c.fill()}c.globalAlpha=1}
function vig(c,w,h,a=.55){c.fillStyle=(()=>{const G=c.createRadialGradient(w/2,h/2,min(w,h)*.42,w/2,h/2,hypot(w,h)*.56);G.addColorStop(0,'rgba(0,3,10,0)');G.addColorStop(1,`rgba(0,3,10,${a})`);return G})();c.fillRect(0,0,w,h)}
function bub(c,x,y,r,a=1){c.globalAlpha=a;oval(c,x,y,r,r,0,rg(c,x,y,r,[[0,'rgba(200,235,255,.05)'],[.75,'rgba(170,220,250,.18)'],[1,'rgba(225,246,255,.75)']]));oval(c,x-r*.35,y-r*.4,r*.24,r*.16,-.6,'rgba(255,255,255,.9)');c.globalAlpha=1}

/* ---------- 小配角 ---------- */
function shrimp(c,t,seed=0,col=['#ffc2a0','#e8553c','#8e1f2b']){ // 約 60 長，頭朝右
  const q=sin(t*7+seed);const b=[[24,-3],[14,-8],[2,-9],[-10,-6],[-19,1],[-24,9+q]];
  c.strokeStyle=col[1];c.lineWidth=.9;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.moveTo(24,-4+i);c.quadraticCurveTo(40,-16+i*7,34-i*4+q*2,-26+i*22);c.stroke()}
  for(let i=0;i<9;i++){const x=16-i*4,g=sin(t*13+i*.9+seed)*3.4;c.lineWidth=i<5?1:1.7;c.beginPath();c.moveTo(x,-2+(i>5?i-5:0));c.quadraticCurveTo(x+2+g*.4,5,x-3+g,10+(i>5?2:0));c.stroke()}
  fin(c,[-22,5],[-25,11],[[-33,3+q],[-37,10+q],[-32,17+q]],col[1],col[2],.6);
  rib(c,b,k=>7.2*(1-k*.62)*(k<.08?.55:1),lg(c,0,-16,0,9,col));
  c.strokeStyle=col[2];c.lineWidth=.7;c.globalAlpha*=.75;for(let i=0;i<5;i++){const x=6-i*5.6;c.beginPath();c.moveTo(x,-14+i*i*.45);c.quadraticCurveTo(x-3,-6+i,x-1,1+i*.9);c.stroke()}c.globalAlpha/=.75;
  line(c,[[18,-11],[6,-14],[-5,-12]],1.4,'rgba(255,240,225,.75)');fang(c,22,-8,11,-3,1.2,col[0]);oval(c,21,-6,2.5,2.5,0,'#120509');oval(c,20.3,-7,.8,.8,0,'#fff')}
function squid(c,t,seed=0,a=1){ // 約 110 長，外套尖端朝右
  const q=sin(t*3+seed);for(let i=0;i<8;i++){const y=(i-3.5)*2.4,p=[];for(let j=0;j<6;j++)p.push([-14-j*8.4,y+(i-3.5)*j*.75+sin(t*4+j*.8+i+seed)*j*.9]);rib(c,p,k=>2.4*(1-k)+.35,i%2?'#a8433d':'#d2695a')}
  for(let i=0;i<2;i++){const p=[];for(let j=0;j<7;j++)p.push([-14-j*11,(i?3:-3)+sin(t*3+j*.7+i*2+seed)*j*1.5]);rib(c,p,k=>k>.8?2.6:.9,'#e08a75')}
  fin(c,[50,-3],[24,-8],[[48,-18-q*3],[34,-22-q*3],[24,-14]],'#c25a4e','rgba(255,205,185,.4)',.6);fin(c,[50,3],[24,8],[[48,17+q*3],[34,21+q*3],[24,13]],'#8c312f','rgba(255,205,185,.25)',.6);
  vol(c,[[56,0],[38,-9],[10,-12],[-8,-9],[-8,9],[10,12],[38,9]],lg(c,0,-12,0,12,['#f5a48c','#c6564c','#7d2630']),-13,13,'255,226,205','50,8,20',()=>speck(c,26,seed+3,-6,-10,48,10,1.5,'rgba(110,20,30,.55)'),.6);
  oval(c,-13,0,9,8,0,lg(c,0,-8,0,8,['#ee9680','#8f3035']));eye(c,-13,-1,4.6,['#fff3c4','#e0b34c','#7a5418'],.5)}
function pod(c,t,seed=0){ // 橈足類，約 40 長
  const f=sin(t*9+seed);for(const d of [-1,1]){line(c,[[10,d*2],[6,d*13+f],[-10,d*20+f*2]],.9,'#ffb48a');for(let i=0;i<4;i++)line(c,[[2-i*4,d*5],[-1-i*4,d*10+f]],.7,'#ff9a70')}
  line(c,[[-13,0],[-22,-3]],1.2,'#ff9a70');line(c,[[-13,0],[-22,3]],1.2,'#ff9a70');
  oval(c,-11,0,6,2.3,0,'#d9502e');vol(c,[[15,0],[8,-6.4],[-5,-5],[-9,0],[-5,5],[8,6.4]],lg(c,0,-7,0,7,['#ffd2a0','#f27a45','#a8341f']),-7,7,'255,245,220','110,20,10',null,.35);
  oval(c,1,0,5,2.4,0,'rgba(80,220,110,.75)');oval(c,11,-1,1.6,1.6,0,'#c80f1c')}
function hatchet(c,t,seed=0){ // 斧頭魚，約 60 長
  const q=sin(t*6+seed)*3;fin(c,[-20,-3],[-20,4],[[-33,-11+q],[-29,1+q],[-33,12+q]],'rgba(130,165,190,.8)','rgba(230,245,255,.6)',.6);
  vol(c,[[26,-8],[12,-18],[-8,-12],[-22,-2],[-20,4],[-8,10],[6,22],[20,14],[27,2]],lg(c,0,-18,0,22,['#33526b','#9fc3d6','#e9f6fa','#6d92aa']),-18,22,'235,250,255','20,40,66',()=>{for(let i=0;i<8;i++)line(c,[[18-i*5,-10],[16-i*5,14]],.7,'rgba(40,80,110,.35)')},.5);
  for(let i=0;i<6;i++)oval(c,17-i*4.6,16-i*i*.5,1.6,2,0,'#8fe6ff');eye(c,17,-6,5.4,['#e8f7ff','#8fb9d2','#2e4a62'],.6)}

/* ================= 1 密棘角鮟鱇 ================= */
const escaAt=(t,o)=>o&&o.esca||[80+sin(t*1.7)*4,-66+sin(t*2.3)*3];
function angler(c,t,o={}){
  const op=o.open==null?.4+.12*sin(t*1.1):o.open,W=x=>{const k=max(0,(30-x)/130);return 10*k*k*sin(t*2.6+x*.05)},P=(x,y)=>[x,y+W(x)];
  const J=[lp(82,94,op),lp(-26,14,op)],chin=[lp(76,80,op),lp(10,36,op)],E=escaAt(t,o);
  fin(c,P(-62,-10),P(-62,10),[P(-88,-31),P(-101,-19),P(-104,-5),P(-104,8),P(-100,20),P(-87,30)],lg(c,-60,0,-104,0,['rgba(84,58,62,1)','rgba(120,86,86,.55)']),'rgba(205,160,146,.75)',1.3);
  fin(c,P(-34,-37),P(-54,-20),[P(-45,-55),P(-56,-50),P(-65,-40),P(-67,-27)],'rgba(92,64,68,.9)','rgba(205,160,146,.6)');
  fin(c,P(-30,36),P(-52,20),[P(-42,53),P(-54,49),P(-63,38),P(-65,26)],'rgba(58,38,46,.95)','rgba(170,120,115,.5)');
  // 口腔
  S.blob(c,[[62,-46],[78,-30],[J[0]-2,J[1]],[chin[0]-6,chin[1]],[40,16],[28,-14]],true);c.fillStyle=rg(c,42,-8,58,['#12030a','#3d0f1c','#7c2c35']);c.fill();
  for(let i=0;i<5;i++)line(c,[[44+i*3,-24+i*2],[40+i*2,-8],[46+i*4,8+op*8]],.8,'rgba(200,90,90,.25)');
  for(let i=0;i<5;i++)fang(c,lp(50,J[0]-7,i/4.4),lp(8,J[1]+2,i/4.4)+3,2-i*.6,-9-5*R(i+3),1.2,'rgba(200,185,160,.55)');
  // 身體
  const B=[[66,-44],[54,-52],[30,-57],[0,-55],[-28,-42],[-50,-22],[-66,-9],[-66,9],[-48,25],[-18,44],[18,53],[52,48],chin,J,[J[0]-6,J[1]+4],[58,lp(-2,18,op)],[37,-6],[52,-27]].map(p=>P(p[0],p[1]));
  vol(c,B,lg(c,0,-58,0,54,['#a5776c','#6d4649','#3f2732','#1d1220']),-60,56,'255,206,178','6,2,14',()=>{
    oval(c,4,-30,46,22,-.1,rg(c,4,-30,46,['rgba(226,170,148,.34)','rgba(226,170,148,0)']));oval(c,10,40,52,24,0,rg(c,10,40,52,['rgba(10,4,16,.6)','rgba(10,4,16,0)']));
    for(let i=0;i<7;i++)line(c,[P(30-i*3,8+i*5),P(4-i*5,14+i*5),P(-22-i*4,8+i*4)],1.3,'rgba(18,8,18,.32)');
    speck(c,90,11,-62,-54,72,50,1.5,'rgba(240,190,165,.4)');speck(c,60,71,-62,-50,72,50,1.8,'rgba(16,6,16,.45)');
    line(c,[[37,-6],[33,4],[36,16]],2.5,'rgba(14,4,12,.55)')});
  // 唇與牙
  line(c,[[68,-43],[53,-28],[38,-6]],3.4,'#8d5b56');line(c,[[38,-5],[58,lp(-1,19,op)],[J[0]-4,J[1]+2]],3.6,'#7a4b4c');
  for(let i=0;i<8;i++){const k=i/7.4,l=7+9*R(i*3+1);fang(c,lp(66,41,k),lp(-42,-10,k),5+k*2,l*.9,1.35)}
  for(let i=0;i<9;i++){const k=i/8.6,l=8+10*R(i*5+2),x=lp(J[0]-3,46,k),y=lp(J[1]+1,3+op*8,k)+sin(k*PI)*op*4;fang(c,x,y,-4-k*2,-l,1.4)}
  // 三顆肉瘤
  for(let i=0;i<3;i++){const x=-8-i*9,y=-56+i*5.5+W(x)+(i==1?-3:0);rib(c,[[x,y+7],[x-1,y],[x-2,y-6]],k=>2.6+k*2.4,'#8a5b5a');oval(c,x-2,y-8,5.4,5,0,rg(c,x-2,y-8,5.6,['#ffe9c4','#c98d78','#6b3f45'],-1.5,-2))}
  const f=sin(t*4)*5;fin(c,[2,8],[0,24],[[-17,2+f],[-24,10+f],[-25,19+f],[-19,29+f*.6]],'rgba(128,88,84,.92)','rgba(235,190,170,.7)');
  eye(c,41,-37,5,['#e9fbff','#7fb6c4','#28424e'],.6);
  // 釣竿
  const g=[[34,-55],[44,-70],[lp(44,E[0],.6),min(-72,E[1]-6)],[E[0],E[1]]];rib(c,g,k=>2.6-k*1.4,lg(c,34,0,80,0,['#7b5050','#c59483']));
  oval(c,E[0],E[1]+3,6.4,7.4,0,rg(c,E[0],E[1]+3,7.6,['#ffffff','#b9fff3','#3bb9b4','#5b4a55'],-1,-2));for(let i=-1;i<2;i++)line(c,[[E[0]+i*2,E[1]+9],[E[0]+i*4+sin(t*3+i),E[1]+16]],1,'#8fe9dd');
  if(o.male!==false)at(c,4,57,.19,-1.35+sin(t*2)*.08,()=>male(c,t));
}
function anglerGlow(c,t,o){const E=escaAt(t,o),a=(o&&o.on!=null?o.on:.8+.2*sin(t*2.1));if(a<.02)return;S.glowDot(c,E[0],E[1]+3,46,'70,235,220',.55*a);S.glowDot(c,E[0],E[1]+3,13,'225,255,250',a);for(let i=0;i<3;i++){const x=-10-i*9;S.glowDot(c,x,-64+i*5.5+(i==1?-3:0),11,'90,190,255',.34*a)}}
function male(c,t,o={}){const W=x=>{const k=max(0,(40-x)/140);return 12*k*k*sin(t*6+x*.04)},P=(x,y)=>[x,y+W(x)];
  fin(c,P(-68,-7),P(-68,7),[P(-90,-27),P(-103,-12),P(-104,2),P(-101,15),P(-88,27)],'rgba(140,104,100,.9)','rgba(240,200,180,.7)',1.4);
  fin(c,P(-30,-17),P(-56,-9),[P(-42,-36),P(-55,-34),P(-66,-22)],'rgba(130,94,94,.9)','rgba(240,200,180,.6)',1.2);fin(c,P(-30,17),P(-56,9),[P(-42,34),P(-55,32),P(-66,21)],'rgba(90,60,66,.95)','rgba(220,170,150,.5)',1.2);
  vol(c,[[97,-2],[82,-18],[56,-28],[18,-29],[-30,-18],[-70,-8],[-70,8],[-30,18],[16,27],[54,25],[82,14]].map(p=>P(...p)),lg(c,0,-30,0,28,['#c79a86','#8a5b57','#48303a']),-30,28,'255,222,196','20,8,18',()=>{speck(c,40,5,-60,-26,60,26,2,'rgba(50,24,30,.4)');for(let i=0;i<5;i++)line(c,[[34,-14+i*8],[14,-12+i*7],[-20,-6+i*3]],1.6,'rgba(60,30,36,.35)')});
  line(c,[[97,2],[84,7],[68,8]],2.4,'#3a1b22');for(let i=0;i<4;i++)fang(c,95-i*6,3+i,1,6,1.2);
  fin(c,[24,4],[22,16],[[4,2],[-4,12],[6,24]],'rgba(160,118,110,.9)','rgba(255,220,200,.6)',1.2);oval(c,83,-7,4.6,3.6,-.4,'#2b131b');
  eye(c,60,-8,13,['#fff6cf','#e2b75e','#6e4a1c'],.62);if(o.happy){oval(c,64,10,7,4,0,'rgba(255,110,110,.5)')}}

function anglerS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.55,ax=w*.36,ay=h*.6;
  deep(c,w,h,t,['#0b2b4a','#07162f','#020611'],.62,.3,'34,110,130',3);
  if(!s.p){s.p=[];for(let i=0;i<6;i++)s.p.push({x:w*(.72+.3*R(i+2)),y:h*(.15+.7*R(i+8)),v:0,d:0});s.n=0;s.sn=0;s.on=1}
  let E=[84+sin(t*1.3)*9,-64+sin(t*2.1)*8];if(m.inside)E=[cl((m.x-ax)/k,58,112),cl((m.y-ay)/k,-104,-44)];s.e=s.e||E;s.e=[lp(s.e[0],E[0],min(1,dt*9)),lp(s.e[1],E[1],min(1,dt*9))];
  s.on=lp(s.on,m.down?0:1,min(1,dt*7));s.sn=max(0,s.sn-dt*2.6);
  const lx=ax+s.e[0]*k,ly=ay+s.e[1]*k,mx=ax+80*k,my=ay-8*k;let near=0;
  for(let i=0;i<6;i++){const p=s.p[i],tx=s.on>.5?lp(lx,mx,.55)+sin(t*2+i*2)*14*u:p.x+60*u,ty=s.on>.5?lp(ly,my,.55)+cos(t*1.7+i*2)*20*u:p.y+sin(t+i)*20,d=hypot(tx-p.x,ty-p.y)||1,v=(26+i*8)*u*(s.on>.5?1:1.4);p.x+=(tx-p.x)/d*v*dt;p.y+=(ty-p.y)/d*v*dt;p.a=s.on>.5?-1:1;const dm=hypot(p.x-mx,p.y-my);near=max(near,1-dm/(150*u));
    if(dm<30*u&&s.on>.4){s.sn=1;s.n++;p.x=w+(30+90*R(i+s.n))*u;p.y=h*(.1+.8*R(s.n*3+i))}if(p.x>w+140*u)p.x=w+140*u}
  if(s.on>.02)S.glowDot(c,lx,ly,250*u,'60,220,205',.42*s.on);
  at(c,ax,ay,k,sin(t*.8)*.03,()=>angler(c,t,{esca:s.e,open:s.sn>0?.95*(1-ease(s.sn)):cl(.45+near*.7,0,1),male:false}));
  for(let i=0;i<6;i++){const p=s.p[i],q=hypot(p.x-lx,p.y-ly)/u;c.globalAlpha=cl(1.15-q/420+(.25*(1-s.on)),.28,1);at(c,p.x,p.y+sin(t*3+i)*3,[p.a*.72*u,.72*u],sin(t*2+i)*.15,()=>shrimp(c,t,i));c.globalAlpha=1}
  c.globalCompositeOperation='lighter';at(c,ax,ay,k,sin(t*.8)*.03,()=>anglerGlow(c,t,{esca:s.e,on:s.on}));c.globalCompositeOperation='source-over';vig(c,w,h);
  if(s.n)S.text(c,'吃到 '+s.n+' 隻',w*.86,h*.09,17*u+3,'#bff8ef');if(s.sn>.3)S.text(c,'喀！',mx+34*u,my-6*u,34*u*(1+s.sn*.3),'#fff3c9')}
function anglerS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*2.5,fx=w*.68,fy=h*.42;
  deep(c,w,h,t,['#1d1a48','#0f1030','#04040f'],.2,.55,'90,70,170',8);
  if(s.x==null){s.x=w*.1;s.y=h*.8;s.k=m.clicks;s.b=0}
  const bx=fx-2*k,by=fy+50*k*.98;if(!s.on){let tx=lp(w*.1,bx,(t*.13)%1.1),ty=h*.8+sin(t*2)*16*u;if(m.inside){tx=m.x;ty=m.y}s.x=lp(s.x,tx,min(1,dt*4));s.y=lp(s.y,ty,min(1,dt*4));
    if(hypot(s.x+20*u-bx,s.y-by)<44*u){s.on=t;s.k=m.clicks;s.b=1}}else{s.b=max(0,s.b-dt*.8);if(m.clicks>s.k||(!m.inside&&t-s.on>5)){s.on=0;s.x=-30*u;s.y=h*.7;s.k=m.clicks}}
  at(c,fx,fy,[-k,k],sin(t*.7)*.02,()=>angler(c,t*.7,{male:false,open:.3+.2*s.b}));
  c.globalCompositeOperation='lighter';at(c,fx,fy,[-k,k],sin(t*.7)*.02,()=>anglerGlow(c,t*.7));c.globalCompositeOperation='source-over';
  const X=s.on?bx-8*u:s.x,Y=s.on?by+16*u:s.y,q=s.on?-1.15+sin(t*5)*.09:sin(t*3)*.12;S.glowDot(c,X,Y,60*u,'255,190,150',.3);at(c,X,Y,u*.33,q,()=>male(c,t,{happy:s.on}));
  if(s.b>0)for(let i=0;i<9;i++){const a=i/9*T2,r=(1-s.b)*90*u+18*u;S.glowDot(c,bx+cos(a)*r,by+sin(a)*r,11*u,'255,150,170',s.b)}
  vig(c,w,h);if(s.on)S.text(c,'咬住，不放了',w*.24,h*.86,20*u+3,'#ffd3c4');else S.text(c,'老公在這',X,Y-24*u,13*u+4,'#ffd9b8')}
function anglerS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);s.k=s.k||0;
  if(m.down)s.k=min(1,s.k+dt*.4);else if(!m.inside)s.k=.5-.5*cos(t*.55);else s.k=max(0,s.k-dt*.06);const k=ease(s.k);
  deep(c,w,h,t,['#2a1030','#160a22','#05030c'],.5,.75,'150,50,80',0);const jx=w*.5,jy=h*.47;
  // 雌魚的肚皮
  const L=[[-40,-40],[w+40,-40],[w+40,h*.3],[w*.82,h*.41],[w*.64,h*.455],[jx,h*.47],[w*.34,h*.45],[w*.16,h*.4],[-40,h*.27]];
  vol(c,L,lg(c,0,0,0,h*.48,['#8c5d58','#6b4047','#3b2130']),-h*.1,h*.5,'255,190,165','16,4,16',()=>{speck(c,110,4,0,0,w,h*.45,4*u,'rgba(245,185,160,.24)');speck(c,70,44,0,0,w,h*.45,5*u,'rgba(25,8,20,.35)');
    for(let i=0;i<5;i++)line(c,[[0,h*(.05+i*.07)],[w*.3,h*(.1+i*.075)],[w*.7,h*(.1+i*.075)],[w,h*(.04+i*.07)]],2*u,'rgba(30,10,22,.25)')},2*u);
  // 雄魚
  at(c,jx,jy+84*u,u*1.12,-PI/2+sin(t*1.6)*.05*(1-k*.6),()=>male(c,t*(1-k*.6)));
  // 融合的皮膚
  if(k>.02){const r=k*30*u;S.blob(c,[[jx-(40+70*k)*u,jy-9*u],[jx,jy-20*u],[jx+(40+70*k)*u,jy-9*u],[jx+(24+22*k)*u,jy+3*u],[jx+31*u,jy+r*.7+4*u],[jx+27*u,jy+r*1.7+4*u],[jx+8*u,jy+r*1.45+4*u],[jx-12*u,jy+r*1.8+4*u],[jx-28*u,jy+r*1.5+4*u],[jx-31*u,jy+r*.7+4*u],[jx-(24+22*k)*u,jy+3*u]],true);c.fillStyle=lg(c,0,jy-16*u,0,jy+r*1.8+8*u,['#4a2c37','rgba(122,82,78,.97)','rgba(140,96,86,.55)']);c.fill();for(let i=0;i<14;i++)oval(c,jx+(R(i)-.5)*56*u,jy+R(i+9)*r*.9,2*u,1.6*u,0,'rgba(245,195,170,.5)')}
  // 血管
  const V=[[[w*.02,h*.12],[w*.24,h*.2],[w*.4,h*.26],[jx-9*u,h*.38],[jx-9*u,jy+20*u],[jx-10*u,jy+80*u],[jx-4*u,jy+150*u]],[[w*.98,h*.1],[w*.78,h*.21],[w*.6,h*.25],[jx+9*u,h*.38],[jx+9*u,jy+20*u],[jx+10*u,jy+80*u],[jx+4*u,jy+150*u]]];
  V.forEach((v,j)=>{const cA=j?'96,140,235':'255,82,82',n=k<.98?3+k*4:7,q=v.slice(0,4);const f=n-3|0;for(let i=0;i<f;i++)if(v[4+i])q.push(v[4+i]);if(f<3){const a=q[q.length-1],b=v[4+f],z=(n-3)-f;if(b)q.push([lp(a[0],b[0],z),lp(a[1],b[1],z)])}
    line(c,q,9*u,`rgba(${cA},.22)`);line(c,q,4.6*u,`rgba(${cA},.85)`);line(c,q,1.4*u,'rgba(255,240,235,.6)');
    for(let i=0;i<14;i++){let z=(i/14+t*.09)%1;if(j)z=1-z;const g=z*(q.length-1),a=min(q.length-2,floor(g)),b=g-a;S.glowDot(c,lp(q[a][0],q[a+1][0],b),lp(q[a][1],q[a+1][1],b),7*u,j?'180,205,255':'255,190,170',.95)}
    for(let i=0;i<4;i++){const a=v[i<3?i:2];line(c,[a,[a[0]+(j?-1:1)*30*u,a[1]-22*u-i*4*u],[a[0]+(j?-1:1)*66*u,a[1]-26*u]],1.8*u,`rgba(${cA},.45)`)}});
  vig(c,w,h);S.text(c,k>.93?'血流接通':k>.3?'皮膚長在一起':'剛咬上',w*.8,h*.72,20*u+3,'#ffd6cc');
  c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.roundRect(w*.68,h*.79,w*.24,8*u,4*u);c.fill();c.fillStyle='#ff8d85';c.beginPath();c.roundRect(w*.68,h*.79,max(8*u,w*.24*s.k),8*u,4*u);c.fill()}

S.add({id:'triplewart-seadevil',name:'密棘角鮟鱇',latin:'Cryptopsaras couesii',depth:1230,range:'多在 500–1,250 公尺',size:'雌魚最長約 44 公分，雄魚小很多',len:210,move:'swim',tag:'老公長在肚子上',
  draw:(c,t)=>angler(c,t),glow:(c,t)=>anglerGlow(c,t),
  pages:[{h:'頭上自備釣竿',p:'雌魚額頭伸出一根釣竿，竿頭住著會發光的細菌。四周全黑，這一點光特別顯眼。小動物湊近看，嘴巴就在燈的正下方等著。',tip:'移動釣餌，按住關燈',scene:anglerS1},
   {h:'迷你老公上門',p:'雌魚可以長到 44 公分，雄魚小得像她的零頭。成熟的雄魚找到雌魚，就一口咬上去，通常咬在肚子，從此不再離開。',tip:'帶雄魚游到她肚皮',scene:anglerS2},
   {h:'兩條魚共用血',p:'咬住之後，兩邊的組織慢慢長在一起，血管也接通，雄魚靠雌魚的血液得到養分。有一條 31.6 公分的雌魚，身上就掛了八個老公。',tip:'按住，讓時間往前走',scene:anglerS3}],
  src:[{t:'Australian Museum：Triplewart Seadevil',u:'https://australian.museum/learn/animals/fishes/triplewart-seadevil-cryptopsaras-couesii-gill-1883/'},{t:'FishBase：Cryptopsaras couesii',u:'https://fishbase.se/summary/3098'},{t:'華盛頓大學：鮟鱇的免疫系統',u:'https://www.washington.edu/news/2020/07/30/deep-sea-anglerfishes-have-evolved-a-new-type-of-immune-system/'},{t:'沖繩美麗海：八條雄魚的標本',u:'https://www.churashima.okinawa/userfiles/files/page/ocrc/p128-136.pdf'},{t:'eLife：鮟鱇的發光細菌',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6773444'},{t:'Live Science：鮟鱇怎麼配對',u:'https://www.livescience.com/49330-animal-sex-anglerfish.html'}]});

/* ================= 2 抹香鯨 ================= */
function whale(c,t,o={}){
  const op=o.open==null?.12+.08*sin(t*.7):o.open,W=x=>{const k=max(0,(24-x)/112);return 13*k*k*sin(t*1.5+x*.022)},P=(x,y)=>[x,y+W(x)],fl=cos(t*1.5-1.7);
  // 尾鰭（遠、近兩葉）
  const F=(d,f)=>vol(c,[[-78,-1],[-88,d*(5+fl*2)],[-99,d*13-fl*5],[-108,d*21-fl*8],[-106,d*11-fl*6],[-99,d*1-fl*3]].map(p=>P(...p)),f,-24,24,'205,222,235','6,10,20',null,.4);
  F(-1,lg(c,-78,0,-106,0,['#39414f','#4d5868']));
  // 遠側胸鰭
  S.blob(c,[[26,18],[18,30],[6,38],[4,30],[12,18]],true);c.fillStyle='#1b212c';c.fill();
  // 下顎
  at(c,34,17,1,op*.55,()=>{vol(c,[[-6,0],[10,2],[30,1.5],[47,-1],[49,2],[34,6],[12,9],[-6,8]],lg(c,0,-1,0,9,['#b9c0c4','#6c7580','#2b323d']),-2,10,'245,250,250','8,10,18',null,.35);for(let i=0;i<13;i++)fang(c,11+i*2.8,1.6-i*.12,-.3,-3.4,.75)});
  if(op>.05){S.blob(c,[[88,15],[60,17],[34,17],[40,20+op*12],[64,19+op*13]],true);c.fillStyle='rgba(96,48,60,.9)';c.globalAlpha=min(1,op*2.4)*.75;c.fill();c.globalAlpha=1}
  const B=[[96,-22],[80,-31],[56,-33],[30,-31],[4,-29],[-18,-26],[-32,-25],[-39,-28],[-46,-21],[-52,-19],[-57,-17],[-63,-13],[-69,-11],[-82,-5],[-84,3],[-66,9],[-40,18],[-10,27],[14,28],[32,23],[52,17],[78,15],[93,13],[99,-3]].map(p=>P(...p));
  vol(c,B,lg(c,0,-34,0,30,['#8c98a6','#5c6675','#39414f','#232936']),-35,30,'214,232,245','4,8,18',()=>{
    oval(c,70,-20,36,12,0,rg(c,70,-20,36,['rgba(200,218,232,.4)','rgba(200,218,232,0)']));
    // 身體的長條皺褶
    for(let i=0;i<30;i++){const x=20-(i%8)*10.5-R(i)*7,y=-20+((i*5%9)/9+R(i+2)*.1)*34*(1-abs(x)/150),l=9+R(i)*13;line(c,[P(x,y),P(x-l*.5,y+1.8*sin(i)),P(x-l,y+.6)],1.3,'rgba(14,20,32,.24)');line(c,[P(x,y+1.7),P(x-l*.5,y+1.7+1.8*sin(i)),P(x-l,y+2.3)],.7,'rgba(190,208,222,.28)')}
    // 頭部舊疤：烏賊吸盤與刮痕
    for(let i=0;i<9;i++){c.beginPath();c.arc(56+R(i)*38,-18+R(i+20)*27,1.2+R(i+4)*1.9,0,T2);c.strokeStyle='rgba(222,232,238,.36)';c.lineWidth=.6;c.stroke()}
    for(let i=0;i<6;i++){const x=52+R(i+40)*36,y=-24+R(i+50)*28;line(c,[[x,y],[x+7,y+3],[x+12+R(i)*6,y+4]],.6,'rgba(226,236,242,.4)')}
    line(c,[[93,14],[70,14.5],[36,18]],3,'rgba(222,226,224,.72)');oval(c,38,10,15,9,.2,rg(c,38,10,15,['rgba(10,14,24,.4)','rgba(10,14,24,0)']));
    oval(c,-8,22,30,8,-.1,rg(c,-8,22,30,['rgba(188,196,200,.32)','rgba(188,196,200,0)']))});
  line(c,[[93,-25],[88,-28],[84,-27]],1.8,'#141a26');
  if(o.xray)o.xray();
  F(1,lg(c,-78,0,-106,16,['#5b6675','#8794a3','#3c4553']));
  const f=sin(t*1.5+1)*3;vol(c,[[22,17],[13,31+f],[0,42+f],[-6,38+f],[-2,28+f],[8,16]],lg(c,14,14,-2,42,['#5a6473','#39414f','#20262f']),14,46,'190,208,222','4,8,16',null,.4);
  oval(c,29,9.5,4.6,3.2,.15,'rgba(12,16,26,.7)');eye(c,29,9.5,2.5,['#c9a870','#6d4c2a','#2b1a10'],.6);line(c,[[24.5,7.4],[29,5.8],[33.5,8]],1,'#8593a1')}
function whaleS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);if(s.d==null){s.d=60;s.v=0}
  const go=m.inside?(m.down?1:-1):(sin(t*.45-.6)>-.35?1:-1);s.v=lp(s.v,go,min(1,dt*2));s.d=cl(s.d+s.v*dt*330,0,2000);if(s.d<=0||s.d>=2000)s.v*=.9;const d=s.d,q=cl(d/900,0,1),mix=(a,b)=>`rgb(${a.map((v,i)=>lp(v,b[i],ease(q))|0)})`;
  S.bg(c,w,h,[mix([120,208,226],[10,36,66]),mix([32,122,170],[5,18,42]),mix([10,60,110],[2,6,18])]);
  if(q<1){c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=w*(.05+i*.18)+sin(t*.4+i)*16*u,b=w*(.05+.03*R(i));c.beginPath();c.moveTo(x,-5);c.lineTo(x+b,-5);c.lineTo(x+b*2-60*u,h);c.lineTo(x-b-90*u,h);c.closePath();c.fillStyle=lg(c,0,0,0,h,[`rgba(200,245,255,${.17*(1-q)})`,'rgba(200,245,255,0)']);c.fill()}c.globalCompositeOperation='source-over'}
  // 水壓線／刻度往上捲
  const gap=h*.24,z=(d/250)*gap;for(let i=0;i<=8;i++){const y=h*.5+i*gap-z;if(y<-20||y>h+20)continue;c.fillStyle='rgba(215,240,255,.35)';c.fillRect(0,y,w*.045,2*u);S.text(c,String(i*250),w*.055,y,12*u+2,'rgba(210,235,250,.85)','left');}
  for(let i=0;i<34;i++){const y=(((R(i*5)*h*1.4-d*1.1*(.5+R(i))*u)%(h*1.2))+h*1.2)%(h*1.2)-h*.1;oval(c,R(i*2.2)*w,y,(1+R(i)*1.6)*u,(1+R(i)*1.6+abs(s.v)*5)*u,0,'rgba(220,240,252,.3)')}
  const L=1/(1+d/260);S.glowDot(c,w*.52,h*.5,250*u,'90,160,205',.32);
  at(c,w*.54,h*.5,u*1.95,s.v*.72,()=>whale(c,t*(1.1+abs(s.v)*.6),{open:0,xray:()=>{
    // 肺
    const a=26*(.24+.76*L),b=12*(.2+.8*L);S.glowDot(c,6,-4,40,'255,140,150',.24);vol(c,[[6+a,-4],[6+a*.5,-4-b],[6-a*.6,-4-b*.8],[6-a,-3],[6-a*.6,-4+b*.8],[6+a*.5,-4+b]],lg(c,0,-14,0,8,['#ffd0cc','#f08a90','#b14c60']),-15,9,'255,240,235','120,30,50',()=>{for(let i=0;i<5;i++)line(c,[[6+a*.7,-4],[6-i*a*.25+3,-4+(i%2?1:-1)*b*.5],[6-i*a*.25-3,-4+(i%2?1:-1)*b*.8]],.9,'rgba(150,40,60,.55)')},.4);
    // 肌肉裡的氧
    for(let i=0;i<20;i++){const x=-20-(i%7)*6.4,y=-15+(i/7|0)*7*(1-(i%7)*.08)+(i%2)*3;S.glowDot(c,x,y+sin(t*2+i)*.8,5,'255,70,70',.55+.35*sin(t*3+i*1.7))}}}));
  vig(c,w,h,.4);S.text(c,(Math.round(d/10)*10).toLocaleString('en-US')+' 公尺',w*.83,h*.11,26*u+3,'#eafaff');S.text(c,d>700?'肺被壓扁':'肺還鼓著',w*.83,h*.2,15*u+3,'#ffc0c4')}
function whaleS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.3,ax=w*.25,ay=h*.5,nx=ax+96*k,ny=ay-14*k;
  deep(c,w,h,t,['#07203a','#041026','#01040c'],.2,.4,'30,80,120',5);
  if(!s.r){s.r=[];s.e=[];s.q=[[.72,.24],[.9,.5],[.7,.78],[.56,.9]].map((p,i)=>({x:p[0],y:p[1],l:0,k:.9-i*.12}));s.c=m.clicks;s.n=0}
  if(m.clicks>s.c||t>s.n){s.c=m.clicks;s.n=t+(m.inside?3.2:2.2);if(s.r.length<5)s.r.push({r:4*u,h:0})}
  c.lineCap='round';for(const r of s.r){const o=r.r;r.r+=dt*300*u;s.q.forEach((q,i)=>{const d=hypot(q.x*w-nx,q.y*h-ny);if(o<d&&r.r>=d){q.l=1;s.e.push({x:q.x*w,y:q.y*h,r:6*u})}});const a=cl(1-r.r/(w*.85),0,1);for(let j=0;j<3;j++){c.beginPath();c.arc(nx,ny,max(1,r.r-j*7*u),-1.05,1.05);c.strokeStyle=`rgba(130,226,255,${a*(.95-j*.3)})`;c.lineWidth=(4-j)*u;c.stroke()}}
  s.r=s.r.filter(r=>r.r<w*.85);for(const e of s.e){e.r+=dt*300*u;const a=cl(1-e.r/(w*.6),0,1);c.beginPath();const g=atan2(ny-e.y,nx-e.x);c.arc(e.x,e.y,e.r,g-.45,g+.45);c.strokeStyle=`rgba(255,196,110,${a})`;c.lineWidth=2.6*u;c.stroke()}s.e=s.e.filter(e=>e.r<w*.6);
  s.q.forEach((q,i)=>{q.l=max(0,q.l-dt*.42);const x=q.x*w+sin(t*.5+i)*9*u,y=q.y*h+sin(t*.8+i*2)*8*u;c.globalAlpha=.07+.93*q.l;if(q.l>.02)S.glowDot(c,x,y,86*u*q.k,'255,170,110',.45*q.l);at(c,x,y,u*q.k,.25*sin(i*3),()=>squid(c,t,i));c.globalAlpha=1});
  at(c,ax,ay,k,sin(t*.6)*.03,()=>whale(c,t));if(s.r.length&&s.r[s.r.length-1].r<70*u)S.glowDot(c,nx,ny,60*u,'180,240,255',.8);vig(c,w,h);
  if(s.q[0].l>.35)S.text(c,'聽到了',w*.72,h*.09,19*u+3,'#ffd9a0')}
function whaleS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*3.9,ax=w*.6-98*k,ay=h*.5;
  deep(c,w,h,t,['#0a2a45','#061730','#01050f'],.75,.45,'40,110,150',0);if(s.x==null){s.x=w*.92;s.y=h*.5;s.ph=0;s.n=0;s.g=0;s.bz=[]}
  const mx=ax+70*k,my=ay+21*k;let tx=w*(.8+.17*sin(t*.55)),ty=h*(.55+.14*sin(t*.9));if(!m.inside&&sin(t*.55)<-.72){tx=mx;ty=my+14*u}if(m.inside){tx=max(m.x,mx);ty=m.y}
  s.x=lp(s.x,tx,min(1,dt*3.4));s.y=lp(s.y,ty,min(1,dt*3.4));s.g=max(0,s.g-dt);const d=hypot(s.x-w*.6,s.y-ay)/u,near=cl(1-(d-40)/300,0,1);
  if(hypot(s.x-mx,s.y-my)<62*u&&s.g<=0){s.n++;s.g=1.1;s.x=w+90*u;s.y=h*R(s.n)}
  const rate=lp(.7,7,near*near);s.ph+=dt*rate;if(s.ph>1){s.ph%=1;if(s.bz.length<16)s.bz.push(0)}
  const ox=ax+97*k,oy=ay-12*k,an=atan2(s.y-oy,s.x-ox);
  for(let i=0;i<s.bz.length;i++){s.bz[i]+=dt*420*u;const r=s.bz[i];c.beginPath();c.arc(ox,oy,r,an-.32,an+.32);c.strokeStyle=`rgba(140,232,255,${cl(1-r/(w*.42),0,1)})`;c.lineWidth=3.4*u;c.stroke()}s.bz=s.bz.filter(r=>r<w*.42);
  S.glowDot(c,s.x,s.y,90*u,'255,170,120',.32);at(c,s.x,s.y,u*.95,sin(t)*.1,()=>squid(c,t*(1+near*2),2));
  at(c,ax,ay,k,0,()=>whale(c,t*.5,{open:s.g>0?s.g*.8:.15+near*.75,xray:()=>{
    S.blob(c,[[90,-22],[72,-27],[48,-26],[34,-19],[38,-10],[60,-9],[84,-12]],true);c.fillStyle=lg(c,0,-28,0,-8,['rgba(255,236,170,.85)','rgba(240,180,84,.6)']);c.fill();c.strokeStyle='rgba(255,244,205,.7)';c.lineWidth=.5;c.stroke();
    S.blob(c,[[92,-9],[66,-6],[42,-7],[46,3],[66,8],[90,8]],true);c.fillStyle='rgba(255,176,120,.38)';c.fill();for(let i=0;i<5;i++)line(c,[[84-i*9,-7],[81-i*9,0],[83-i*9,7]],.9,'rgba(255,226,180,.55)');
    S.blob(c,[[34,-27],[27,-14],[31,0],[42,6],[36,-6],[33,-16]],true);c.fillStyle='rgba(240,240,228,.75)';c.fill();
    oval(c,91,-20,2.6,3.8,.3,'#ff8a78');line(c,[[89,-20],[93.4,-20]],.7,'#6d1420');
    const p=s.ph;c.globalCompositeOperation='lighter';if(p<.4)S.glowDot(c,lp(90,36,p/.4),-18,9,'255,255,210',1);else if(p<.9)S.glowDot(c,lp(36,97,(p-.4)/.5),lp(-14,-1,(p-.4)/.5),10,'150,240,255',1);c.globalCompositeOperation='source-over'}}));
  vig(c,w,h);S.text(c,s.g>0?'到手':near>.62?'答答答答答':near>.2?'答 答 答':'答……答',w*.82,h*.1,22*u+3,s.g>0?'#ffd9a0':'#c5f4ff')}
S.add({id:'sperm-whale',name:'抹香鯨',latin:'Physeter macrocephalus',depth:1080,range:'海面–2,000 公尺以深',size:'雄鯨約 16 公尺，雌鯨約 12 公尺',len:420,move:'swim',tag:'一口氣潛兩公里',draw:(c,t)=>whale(c,t),
  pages:[{h:'把氧氣存進肌肉',p:'抹香鯨能潛超過 2,000 公尺，最久約一小時。深處水壓會把肺壓扁，牠改用存在血液和肌肉裡的氧。牠肌肉的儲氧蛋白濃度，約是人的十倍。',tip:'按住下潛，放開上浮',scene:whaleS1},
   {h:'用聲音看路',p:'這裡沒有陽光，牠就發出「答」的一聲，再聽回音從哪裡彈回來。NOAA 說這是地球上最響的動物聲音，烏賊躲在黑暗裡也會被聽見。',tip:'點一下，發出聲波',scene:whaleS2},
   {h:'越近答得越急',p:'巨大的頭約占身長三分之一，聲音會在裡面來回彈。快追到獵物時，答聲會密成一串嗡嗡聲。墨西哥灣的紀錄裡，一趟深潛約出手 17 次。',tip:'把烏賊拖到牠嘴邊',scene:whaleS3}],
  src:[{t:'NOAA Fisheries：Sperm Whale',u:'https://www.fisheries.noaa.gov/species/sperm-whale'},{t:'NOAA Fisheries：Sperm Whale Clicks',u:'https://www.fisheries.noaa.gov/science-blog/diving-deep-sperm-whale-clicks'},{t:'Scientific American：深潛動物怎麼辦到的',u:'https://www.scientificamerican.com/article/how-do-deep-diving-sea-cr/'}]});

/* ================= 3 寬咽魚 ================= */
const eelTail=t=>{const p=[];for(let i=0;i<=14;i++){const k=i/14;p.push([4-104*k,sin(t*1.9+k*7.5)*(1+17*k)*min(1,k*4)])}return p};
function eel(c,t,o={}){
  const g=o.open==null?.34+.22*sin(t*.9):o.open,q=ease(cl(g,0,1)),T=o.tail||eelTail(t),n=T.length-1,wd=k=>7.6*Math.pow(1-k,.85)+.7;
  // 背鰭臀鰭的薄膜
  rib(c,T,k=>k<.1?5:wd(k)+4.6*(1-k)+.6,'rgba(110,104,150,.34)');c.strokeStyle='rgba(190,180,225,.3)';c.lineWidth=.5;for(let i=1;i<n;i++)for(let j=0;j<3;j++){const a=T[i],b=T[i+1],x=lp(a[0],b[0],j/3),y=lp(a[1],b[1],j/3),r=wd(i/n)+4.4*(1-i/n);c.beginPath();c.moveTo(x,y-r);c.lineTo(x+1.5,y+r);c.stroke()}
  rib(c,T,wd,lg(c,0,-20,0,20,['#6d6791','#38334f','#15121f']));rib(c,T.map((p,i)=>[p[0],p[1]-wd(i/n)*.45]),k=>wd(k)*.2,'rgba(196,190,232,.5)');
  const A=[[97,-13],[72,-15],[42,-13],[16,-10],[-4,-7],[-4,7],[14,15],[38,23],[64,20],[88,3],[96,-8]],Z=[[90,-41],[64,-53],[34,-47],[10,-26],[-4,-8],[-4,8],[10,29],[34,50],[64,55],[90,42],[101,1]],B=A.map((a,i)=>[lp(a[0],Z[i][0],q),lp(a[1],Z[i][1],q)+(i>5&&i<9?sin(t*3+i)*(1-q)*1.6:0)]);
  const y0=lp(-18,-54,q),y1=lp(25,56,q);
  vol(c,B,q>.4?rg(c,50,-6,64,['#8c7f9f','#584f74','#2c2740','#14111e'],8,-20):lg(c,0,y0,0,y1,['#7a7398','#453f5f','#1b1728']),y0,y1,'214,206,244','5,3,12',()=>{
    if(o.inside)o.inside();
    // 皮膜的皺褶與撐開的肋紋
    for(let i=0;i<11;i++){const k=i/10,x=lp(4,88,k),b=sin(k*PI*.86+.25);line(c,[[x-5,lp(-10,-50*b,q)],[x+lp(2,7,q),lp(3,0,q)],[x-5,lp(20*b+4,52*b,q)]],.9,`rgba(16,10,28,${.38-.12*q})`);line(c,[[x-3.4,lp(-9,-48*b,q)],[x+lp(3.4,8.6,q),lp(3,0,q)],[x-3.4,lp(19*b+4,50*b,q)]],.6,`rgba(206,196,236,${.14+.16*q})`)}
    for(let i=0;i<4;i++)line(c,[[2,2+i*2],[40,lp(8+i*3,-22+i*18,q)],[86,lp(-1+i*2,-26+i*20,q)]],.8,'rgba(210,196,236,.16)');
    oval(c,48,lp(-6,-28,q),36,lp(5,16,q),-.05,rg(c,48,lp(-6,-28,q),36,[`rgba(226,218,250,${.2+.12*q})`,'rgba(226,218,250,0)']))},.8);
  // 上顎骨與吻端
  const s0=B[0];rib(c,[[8,lp(-7,-20,q)],[40,lp(-12,-47,q)],[70,lp(-15,-53,q)],[s0[0]+1,s0[1]]],k=>1.8+1.7*k,'#8d86b0');
  // 張開的口
  if(q>.04){const x=lp(95,95,q),a=11*q,b=lp(3,42,q);oval(c,x,lp(-4,0,q),a,b,0,rg(c,x-3,0,b,['#0a0410','#2a1226','#8a5068']));c.beginPath();c.ellipse(x,lp(-4,0,q),a,b,0,0,T2);c.strokeStyle='#a79cc6';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(240,236,250,.75)';c.lineWidth=.9;c.setLineDash([.8,2.2]);c.beginPath();c.ellipse(x,lp(-4,0,q),a*.84,b*.95,0,0,T2);c.stroke();c.setLineDash([])}
  else line(c,[[95,-7],[70,2],[34,6]],1.3,'#0c0814');
  oval(c,1,1,1.3,4,.2,'#0a0612');
  oval(c,s0[0]-1,s0[1]+.5,6,4,.1+q*.5,lg(c,0,s0[1]-4,0,s0[1]+4,['#a49cc6','#4b4566']));eye(c,s0[0]-1,s0[1]-.6,2.7,['#eafcff','#8bbdd8','#2a4458'],.55);
  const e=T[n];oval(c,e[0],e[1],3.6,2.5,0,rg(c,e[0],e[1],3.8,['#fff','#ff9fd0','#a93b74']))}
const redF=t=>max(0,sin(t*1.3+1)*8-7);
function eelGlow(c,t,o={}){const T=o.tail||eelTail(t),e=T[T.length-1],r=o.red==null?redF(t):o.red,z=o.gs||1;S.glowDot(c,e[0],e[1],28*z,'255,110,185',.62+.15*sin(t*3));S.glowDot(c,e[0],e[1],8*z,'255,225,242',1);if(r>0)S.glowDot(c,e[0],e[1],54*z,'255,40,40',r)}
function eelS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);s.o=s.o||0;const want=m.inside?(m.down?1:0):(sin(t*1.1)>-.1?1:0);s.o=lp(s.o,want,min(1,dt*(want?2.6:3.4)));s.v=lp(s.v||0,want-s.o,min(1,dt*5));
  deep(c,w,h,t,['#123a5c','#0a1f3d','#040a18'],.45,.45,'60,130,165',12);const X=w*.42,Y=h*.55,rx=w*.87,ry=h*.17;
  // 遙控潛水器與燈
  c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(rx-26*u,ry+8*u);c.lineTo(X-120*u,h*.98);c.lineTo(X-150*u,h*.2);c.closePath();c.fillStyle=lg(c,rx,ry,X-120*u,Y,['rgba(255,244,200,.42)','rgba(180,225,240,.0)']);c.fill();c.globalCompositeOperation='source-over';
  at(c,X+34*u,Y,u*(1.85+.12*s.o),sin(t*.7)*.05,()=>eel(c,t,{open:s.o}));c.globalCompositeOperation='lighter';at(c,X+34*u,Y,u*(1.85+.12*s.o),sin(t*.7)*.05,()=>eelGlow(c,t));c.globalCompositeOperation='source-over';
  // 水被吸進／擠出
  for(let i=0;i<14;i++){const k=(t*.9+i/14)%1,a=(R(i)-.5)*1.9;if(abs(s.v)>.05){const mx=X+34*u+186*u,q=s.v>0?1-k:k,d=q*130*u;c.globalAlpha=min(1,abs(s.v)*2)*sin(k*PI);line(c,[[mx+cos(a)*d,Y+sin(a)*d*1.3],[mx+cos(a)*(d+18*u),Y+sin(a)*(d+18*u)*1.3]],2*u,'#c9efff');c.globalAlpha=1}}
  at(c,rx,ry+sin(t)*4*u,u,-.06,()=>{line(c,[[6,-22],[20,-60],[10,-110]],2.5,'#e6b73d');vol(c,[[-34,-20],[0,-26],[36,-20],[38,0],[-36,0]],lg(c,0,-26,0,0,['#ffe07a','#f0a52c','#b5661a']),-26,2,'255,250,215','110,50,10',null,.4);c.fillStyle='#34414f';c.beginPath();c.roundRect(-34,0,70,24,5);c.fill();c.fillStyle='#1c2733';for(let i=0;i<3;i++){c.beginPath();c.roundRect(-12+i*16,5,11,14,3);c.fill()}oval(c,-28,11,9,9,0,rg(c,-28,11,9,['#ffffff','#fff2b8','#8b7a4a']));eye(c,-8,-11,6,['#bfeaff','#3d8ab4','#123247'],.5)});S.glowDot(c,rx-28*u,ry+11*u,40*u,'255,246,205',.8);
  vig(c,w,h);if(s.o>.8)S.text(c,'哇',w*.72,h*.15,30*u,'#fff0b0')}
function eelS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.35;deep(c,w,h,t,['#141c4a','#0c1233','#03040f'],.75,.5,'80,80,170',16);
  if(!s.p){s.p=[];for(let i=0;i<16;i++)s.p.push({x:w*(.68+.3*R(i)),y:h*(.2+.6*R(i+20)),in:0});s.o=0;s.x=w*.24;s.y=h*.5;s.n=0;s.j=0}
  const auto=(t*.42)%1,go=m.inside?m.down:auto>.3&&auto<.68,ty=m.inside?m.y:h*(.5+.12*sin(t*.7));s.y=lp(s.y,cl(ty,h*.25,h*.76),min(1,dt*3));s.x=lp(s.x,go?w*.44:w*.24,min(1,dt*(go?3:2)));const po=s.o;s.o=lp(s.o,go?1:0,min(1,dt*(go?6:2.2)));s.j=s.o<po-.002?1:max(0,s.j-dt*3);
  const mx=s.x+95*k,my=s.y;let inn=0;
  for(let i=0;i<16;i++){const p=s.p[i];if(p.in){inn++;if(s.o<.12&&!go){p.in=0;s.n++;p.x=w+(20+60*R(i+s.n))*u;p.y=h*(.15+.7*R(i*3+s.n))}continue}
    const hx=w*(.6+.34*R(i))+sin(t*.6+i)*16*u,hy=h*(.18+.64*R(i+20))+sin(t*.9+i*2)*18*u;p.x+=(hx-p.x)*dt*.9;p.y+=(hy-p.y)*dt*.9;const d=hypot(p.x-mx,p.y-my);if(go&&s.o>.35&&d<130*u){p.x+=(mx-p.x)*dt*6;p.y+=(my-p.y)*dt*6;if(d<48*u)p.in=1}}
  if(go&&s.o>.3)for(let i=0;i<9;i++){const q=1-(t*1.6+i/9)%1,a=(i/8-.5)*1.7;c.globalAlpha=sin(q*PI)*.7;line(c,[[mx+cos(a)*q*150*u,my+sin(a)*q*170*u],[mx+cos(a)*(q*150+22)*u,my+sin(a)*(q*170+22)*u]],2*u,'#bfe6ff');c.globalAlpha=1}
  at(c,s.x,s.y,k,0,()=>eel(c,t*1.4,{open:s.o,inside:()=>{for(let i=0;i<min(inn,9);i++)at(c,30+(i%3)*19,lp(4,-24+(i/3|0)*22,ease(s.o))+sin(t*5+i)*2,.36,i,()=>shrimp(c,t,i))}}));
  // 鰓孔排水
  if(s.j>0)for(let j=-1;j<2;j+=2)for(let i=0;i<10;i++){const q=(t*1.5+i/10)%1;bub(c,s.x+(2-q*46)*k,s.y+j*(8+q*34+sin(i*3)*8)*k,(2+4*q)*u,(1-q)*s.j)}
  c.globalCompositeOperation='lighter';at(c,s.x,s.y,k,0,()=>eelGlow(c,t*1.4));c.globalCompositeOperation='source-over';
  for(let i=0;i<16;i++){const p=s.p[i];if(!p.in)at(c,p.x,p.y,[(i%2?1:-1)*.52*u,.52*u],sin(t*2+i)*.25,()=>shrimp(c,t,i))}vig(c,w,h);
  S.text(c,s.j>.2&&s.o>.1?'水從鰓排掉':'下肚 '+s.n+' 隻',w*.2,h*.09,18*u+3,'#d5dcff')}
function eelS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.75,X=w*.4,Y=h*.66;deep(c,w,h,t,['#2b1242','#150b2c','#04030d'],.6,.3,'140,50,120',21);
  if(!s.e){s.e=[w*.62,h*.3];s.c=m.clicks;s.f=0}if(m.clicks>s.c){s.c=m.clicks;s.f=1}if(!m.inside&&sin(t*1.4)>.985)s.f=1;s.f=max(0,s.f-dt*.9);
  const tx=m.inside?m.x:w*(.6+.2*sin(t*.8)),ty=m.inside?m.y:h*(.3+.12*sin(t*1.3));s.e[0]=lp(s.e[0],tx,min(1,dt*4));s.e[1]=lp(s.e[1],ty,min(1,dt*4));
  const E=[(s.e[0]-X)/k,(s.e[1]-Y)/k],T=[];for(let i=0;i<=18;i++){const q=i/18,a=1-q,x=a*a*a*4+3*a*a*q*-130+3*a*q*q*(-90+E[0]*.2)+q*q*q*E[0],y=3*a*a*q*34+3*a*q*q*(-150)+q*q*q*E[1];T.push([x,y+sin(t*2.2-q*8)*7*q*(1-q)*2.4])}
  const rr=s.f>0?abs(sin(s.f*PI*3))*.95:0;S.glowDot(c,s.e[0],s.e[1],(170+130*rr)*u,rr>.3?'255,50,60':'255,110,190',.34+.3*rr);
  for(let i=0;i<7;i++){const a=t*(.5+.12*i)+i*2.1,r=(66+26*sin(t*.7+i*3))*u,x=s.e[0]+cos(a)*r*1.3,y=s.e[1]+sin(a)*r;c.globalAlpha=.9;at(c,x,y,[(sin(a)>0?-1:1)*.6*u,.6*u],0,()=>pod(c,t,i));c.globalAlpha=1}
  at(c,X,Y,k,0,()=>eel(c,t,{open:.42+.2*sin(t*.9),tail:T}));c.globalCompositeOperation='lighter';at(c,X,Y,k,0,()=>eelGlow(c,t,{tail:T,red:rr,gs:1.3}));c.globalCompositeOperation='source-over';vig(c,w,h);
  if(rr>.25)S.text(c,'紅光！',s.e[0],s.e[1]-44*u,20*u+3,'#ffb3b3')}
S.add({id:'pelican-eel',name:'寬咽魚（吞鰻）',latin:'Eurypharynx pelecanoides',depth:1430,range:'500–3,000 公尺',size:'約 80 公分到 1 公尺',len:270,move:'swim',tag:'嘴巴鼓起來像氣球',draw:(c,t)=>eel(c,t),glow:(c,t)=>eelGlow(c,t),
  pages:[{h:'一秒變氣球',p:'平常牠看起來像一條垂著下巴的黑帶子。嘴一張，鬆垮的皮膜瞬間鼓成一顆球。2018 年探測船鸚鵡螺號拍到這一幕，科學家在鏡頭外又驚呼又咯咯笑。',tip:'按住，把牠撐開',scene:eelS1},
   {h:'連水帶蝦一起吞',p:'嘴巴像鵜鶘的喉囊，可以一次罩住一群小蝦。水也跟著灌進來，科學家認為，多餘的水會再從鰓孔排出去。主食是甲殼類，偶爾吃魚和頭足類。',tip:'對準蝦群，按住張口',scene:eelS2},
   {h:'尾巴尖有盞燈',p:'牠的身體又細又長，尾巴最末端有一個發光器官，會發出粉紅光，偶爾是紅光，可能用來引誘獵物。牠的牙齒很小，主要吃小型甲殼類。',tip:'拉尾巴，點一下閃紅',scene:eelS3}],
  src:[{t:'Australian Museum：Pelican Eel',u:'https://australian.museum/learn/animals/fishes/pelican-eel-eurypharynx-pelecanoides/'},{t:'Nautilus Live：Gulper Eel',u:'https://nautiluslive.org/video/2018/09/20/gulper-eel-balloons-its-massive-jaws'},{t:'WHOI：Pelican Eel',u:'https://www.whoi.edu/ocean-learning-hub/ocean-facts/pelican-eel/'},{t:'BBC Discover Wildlife：Gulper eel',u:'https://www.discoverwildlife.com/animal-facts/marine-animals/gulper-eel-facts'}]});

/* ================= 4 黑叉齒魚 ================= */
// 長條獵物（帶蜻）：p[0]=尾，末端=頭
function mack(c,p,r,t,head=true){const n=p.length-1,wf=k=>r*(k<.12?.35+k*3:k>.86?1-(k-.86)*3.4:.72+.28*sin(k*PI));
  rib(c,p,k=>wf(k)*1.32*(k>.25&&k<.85?1:.8),'rgba(66,98,128,.75)');const of=d=>p.map((q,i)=>{const a=p[max(0,i-1)],b=p[min(n,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,z=wf(i/n)*d;return[q[0]-(b[1]-a[1])/l*z,q[1]+(b[0]-a[0])/l*z]});rib(c,p,k=>wf(k)*1.08,'#1d3345');rib(c,p,wf,'#86a5b6');rib(c,of(-.5),k=>wf(k)*.46,'#33566f');rib(c,of(.52),k=>wf(k)*.34,'#cfdfe5');const e1=of(-.9),e2=of(.35);for(let i=2;i<n-1;i++)line(c,[e1[i],p[i],e2[i]],r*.13,'rgba(20,46,66,.45)');line(c,of(-.05).slice(1,n),r*.1,'rgba(246,253,255,.75)');
  const a=p[0],b=p[1],g=atan2(a[1]-b[1],a[0]-b[0]);at(c,a[0],a[1],r/12,g,()=>fin(c,[-3,-3],[-3,3],[[17,-16],[8,0],[17,16]],'#5a7f9b','rgba(225,240,250,.6)'));
  if(head){const e=p[n],f=p[n-1],q=atan2(e[1]-f[1],e[0]-f[0]);at(c,e[0],e[1],[r/12,cos(q)<0?-r/12:r/12],q,()=>{S.blob(c,[[-14,-9],[2,-8],[20,-1],[19,3],[2,8],[-14,9]],true);c.fillStyle=lg(c,0,-9,0,9,['#3e6483','#a9c5d3','#eef6f7']);c.fill();line(c,[[19,2],[8,4],[2,3]],1,'#22384c');for(let i=0;i<4;i++)fang(c,17-i*3.4,2.4,0,3,.6);eye(c,1,-2,4.8,['#fff8d8','#f0c95a','#8a6420'],.5)})}}
const coil=(full,t)=>{const p=[];for(let i=0;i<=20;i++){const k=i/20,a=2.5-k*7.6,r=1-k*.7;p.push([6+cos(a)*36*r*lp(.6,1,full),18+sin(a)*23*r*lp(.4,1,full)+sin(t*1.3+k*5)*.7])}return p};
function swal(c,t,o={}){
  const f=o.full==null?1:o.full,op=o.open==null?.22+.08*sin(t*1.4):o.open,W=x=>{const k=max(0,(20-x)/120);return 9*k*k*sin(t*(o.sp||3)+x*.05)},P=(x,y)=>[x,y+W(x)];
  const U1=[96-op*5,-25-op*20],L1=[95-op*9,-12+op*30],g=f+(o.gas||0);
  // 尾、鰭
  fin(c,P(-82,-19),P(-82,-11),[P(-96,-36),P(-104,-31),P(-94,-16),P(-104,-1),P(-96,4)],'rgba(98,82,94,.95)','rgba(214,186,190,.6)');
  fin(c,P(-2,-34),P(-66,-22),[P(-8,-53),P(-22,-50),P(-36,-44),P(-50,-38),P(-64,-31),P(-74,-27)],'rgba(104,86,100,.72)','rgba(222,194,200,.55)');fin(c,P(28,-36),P(8,-35),[P(24,-49),P(16,-48),P(8,-42)],'rgba(104,86,100,.72)','rgba(222,194,200,.55)');
  fin(c,P(-28,-10),P(-68,-13),[P(-38,5),P(-50,3),P(-62,-1),P(-74,-6)],'rgba(74,58,72,.85)','rgba(200,170,180,.45)');
  // 撐大的胃
  if(g>.03){const q=min(1.5,g),b=(x,y)=>[6+(x-6)*lp(.55,1,min(1,q))*(q>1?1+(q-1)*.22:1),-14+(y+14)*q],G=[b(48,-14),b(56,10),b(48,36),b(24,51),b(-4,52),b(-30,39),b(-42,14),b(-34,-10),b(6,-18)],y1=-14+66*q;
    S.blob(c,G,true);c.fillStyle='rgba(58,40,54,.82)';c.fill();c.save();c.clip();
    if(o.coil!==false)at(c,6,-14,[lp(.6,1,min(1,q)),q],0,()=>{c.translate(-6,14);mack(c,coil(1,t),7.6,t)});if(o.belly)o.belly(q);c.restore();
    vol(c,G,rg(c,8,-14+34*q,56*max(.4,q),[[0,'rgba(245,200,190,.05)'],[.6,'rgba(225,165,165,.22)'],[1,'rgba(150,92,108,.72)']],-10,-14),-12,y1+2,'255,228,218','40,14,34',()=>{
      for(let i=0;i<9;i++){const x=-34+i*10.5;line(c,[b(x,-12),b(x+(i-4)*1.6,14),b(6+(x-6)*.72,48)],.8,'rgba(178,56,72,.5)');line(c,[b(x+(i-4)*1,8),b(x+7,18),b(x+6,30)],.5,'rgba(190,70,84,.42)')}},.7);
    line(c,[b(46,2),b(50,16),b(44,31)],2.6,'rgba(255,246,240,.6)');oval(c,b(38,38)[0],b(38,38)[1],3,1.8,-.8,'rgba(255,250,245,.6)')}
  // 口腔
  S.blob(c,[[U1[0]-3,U1[1]+2],[66,-22-op*8],[50,-16],[62,-8+op*10],[L1[0]-3,L1[1]],[88,(U1[1]+L1[1])/2]],true);c.fillStyle=rg(c,56,-14,46,['#14040c','#4a1826','#8c4250']);c.fill();
  if(o.mouth)o.mouth();
  // 下顎
  vol(c,[[L1[0],L1[1]-1],[74,-9+op*17],[50,-15],[38,-17],[36,-4],[56,-1+op*6],[78,2+op*20],[L1[0]+1,L1[1]+4]],lg(c,0,-14,0,16+op*14,['#8b7280','#54404f','#2a1d2a']),-18,20+op*14,'238,212,214','12,4,14',null,.5);
  for(let i=0;i<8;i++){const k=i/7.6,l=i==1?10:4+5*R(i+2);fang(c,lp(L1[0]-2,56,k),lp(L1[1],-13+op*3,k)+sin(k*PI)*op*3.4,-2.6,-l,1.1)}
  // 身體
  const B=[[U1[0],U1[1]],[86,-31-op*12],[70,-38-op*3],[44,-39],[14,-37],[-24,-31],[-60,-23],[-83,-19],[-83,-11],[-56,-11],[-20,-11],[16,-10],[40,-6],[52,-15],[70,-21-op*9],[U1[0]-1,U1[1]+4]].map(p=>P(...p));
  vol(c,B,lg(c,0,-40,0,-6,['#a08a96','#66505f','#3b2938','#221622']),-41,-5,'250,226,228','10,3,12',()=>{for(let i=0;i<13;i++){const x=28-i*8.4;line(c,[P(x,-34+i*.9),P(x-3.4,-23+i*.4),P(x,-13)],.8,'rgba(22,10,22,.34)')}line(c,[P(38,-27),P(0,-25),P(-40,-19),P(-80,-15)],1,'rgba(236,208,214,.42)');line(c,[[45,-37],[40,-24],[44,-9]],2.4,'rgba(18,6,16,.55)');line(c,[[51,-34],[47,-24],[50,-16]],1.2,'rgba(18,6,16,.4)');speck(c,44,9,-70,-36,80,-8,1.1,'rgba(240,212,216,.22)')},.7);
  for(let i=0;i<9;i++){const k=i/8.6,l=i==1||i==2?11:4+5*R(i+8);fang(c,lp(U1[0]-1,56,k),lp(U1[1]+3,-16,k)-sin(k*PI)*op*3,-2.8,l,1.15)}
  const q=sin(t*4)*4;fin(c,[34,-22],[33,-13],[[14,-28+q],[5,-21+q],[8,-11+q],[18,-6+q]],'rgba(140,116,130,.82)','rgba(246,220,224,.6)',.7);eye(c,67,-30-op*4,5.2,['#f3fdff','#9ec9d6','#3d5a66'],.6)}
function swalS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.42,X=w*.27,Y=h*.44;deep(c,w,h,t,['#0f2f4c','#0a1a35','#030814'],.62,.35,'60,115,150',31);
  if(s.p==null){s.p=0;s.g=0;s.c=m.clicks;s.a=t+1;s.b=0}if(m.clicks>s.c){s.c=m.clicks;if(s.g>=1&&s.p>.97){s.g=0;s.p=0}else{s.g=min(1,s.g+.125);s.b=1}}else if(!m.inside&&t>s.a){s.a=t+.8;if(s.g>=1){s.g=0}else{s.g=min(1,s.g+.125);s.b=1}}
  s.p=lp(s.p,s.g,min(1,dt*4));s.b=max(0,s.b-dt*2.6);const L=(1-s.p)*390;
  at(c,X,Y,k,sin(t*.8)*.02,()=>swal(c,t,{full:s.p,sp:3+s.b*9,open:s.p>.96?.15:.62+.38*sin(s.b*PI),mouth:()=>{if(L>9){const p=[];for(let i=0;i<=16;i++){const q=i/16,x=40-6*(1-q)+L*.72*q+8*q;p.push([x,-14+sin(t*5.5+q*7)*11*q*(L/390)])}mack(c,p,15*min(1,.45+L/200),t)}}}));
  if(s.p<.96&&s.b>.2)S.text(c,'吞',X+92*k,Y-66*k,28*u+8*s.b*u,'#fff0c2');if(s.p>.96){for(let i=0;i<5;i++){const q=(t*.5+i/5)%1;bub(c,X+(94+q*16)*k,Y-(24+q*70)*k,(3+q*6)*u,1-q)}S.text(c,'嗝',X+118*k,Y-58*k,30*u,'#ffe6b0')}
  vig(c,w,h);c.fillStyle='rgba(255,255,255,.15)';for(let i=0;i<8;i++){oval(c,w*.7+i*w*.033,h*.92,6*u,6*u,0,i<s.g*8-.01?'#ffc08a':'rgba(255,255,255,.18)')}}
function swalS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);deep(c,w,h,t,['#33121f','#1c0a16','#070208'],.05,.5,'10,0,6',0);
  if(s.x==null){s.x=w*.72;s.a=0;s.mx=m.x;s.pull=0;s.sh=0}
  let v;if(m.inside){v=(m.x-(s.mx==null?m.x:s.mx))/max(dt,.008);s.mx=m.x}else{v=sin(t*1.6)*130*u-30*u;s.mx=m.x}v=cl(v,-420*u,420*u);
  if(v<-8*u){s.x+=v*dt*.75;s.a=lp(s.a,1,min(1,dt*11));s.pull=lp(s.pull,0,min(1,dt*8))}else if(v>8*u){s.a=lp(s.a,0,min(1,dt*13));s.pull=lp(s.pull,1,min(1,dt*7));}else{s.a=lp(s.a,0,min(1,dt*5));s.pull=lp(s.pull,0,min(1,dt*5))}if(s.x<-w*.55)s.x=w*.8;
  const jig=s.pull*(5+sin(t*46)*2.5)*u,x=s.x+jig,cy=h*.5,r=h*.155;
  // 喉嚨深處
  oval(c,-w*.02,cy,w*.5,h*.36,0,rg(c,-w*.02,cy,w*.5,['#050104','#2a0a16','rgba(110,40,56,0)']));
  // 獵物，尾巴先進
  const p=[];for(let i=0;i<=14;i++)p.push([x+i*w*.1,cy+sin(i*.8+t*3)*5*u]);c.save();rib(c,p,k=>r*(k<.1?.3+k*6.4:.94+.06*sin(k*9)),lg(c,0,cy-r,0,cy+r,['#294b66','#5f8ba6','#e6f2f5','#9db6c2','#4c6474']));
  for(let i=0;i<34;i++)for(let j=0;j<5;j++){const sx=x+(60+i*27+(j%2)*13)*u,sy=cy+(j-2)*r*.36;if(sx<-20||sx>w+20)continue;c.beginPath();c.arc(sx,sy,11*u,-1.2,1.2);c.strokeStyle=j<2?'rgba(16,44,66,.4)':'rgba(70,100,120,.34)';c.lineWidth=1.6*u;c.stroke()}
  line(c,p.slice(1).map(q=>[q[0],q[1]-r*.5]),5*u,'rgba(230,248,255,.45)');at(c,x,cy,r/13,PI,()=>fin(c,[-4,-5],[-4,5],[[26,-24],[13,0],[26,24]],'#456d8b','rgba(225,240,250,.65)'));c.restore();
  // 上下顎與會倒的牙
  for(const d of [-1,1]){const e=cy+d*r*1.34,o=d<0?-20:h+20,P=[[-30,o],[w+30,o],[w*1.02,cy+d*r*2.1],[w*.93,cy+d*r*1.55],[w*.7,e],[w*.4,e+d*4*u],[w*.15,cy+d*r*1.5],[-30,cy+d*r*1.7]];
    const T=()=>{for(let i=0;i<9;i++){const bx=w*(.16+i*.09),by=cy+d*r*(1.46-.1*sin(i/8*PI))+(i==8?d*r*.12:0),l=r*(i%3==1?1.0:.66),g=lp(.42,1.34,s.a);fang(c,bx,by,-sin(g)*l*1.05,-d*cos(g)*l,8*u,lg(c,bx,by,bx-l*.6,by-d*l*.7,['#c9a98c','#fff6e4','#ffffff']));oval(c,bx,by+d*3*u,13*u,8*u,0,'#b45a66')}};T();
    vol(c,P,d<0?lg(c,0,0,0,e,['#3b2938','#7d5360','#d0808a']):lg(c,0,e,0,h,['#b8626f','#623845','#22141f']),d<0?-20:e-30*u,d<0?e+60*u:h+10,'255,205,200','20,4,14',()=>{for(let i=0;i<12;i++)line(c,[[w*i/11,o],[w*(i/11-.02),(o+e)/2],[w*i/11,e]],3*u,'rgba(60,16,34,.24)');line(c,[[0,e+d*22*u],[w*.4,e+d*16*u],[w*.9,e+d*34*u]],4*u,'rgba(255,196,190,.3)')},1.6*u)}
  vig(c,w,h);S.text(c,s.pull>.35?'卡住，出不去':s.a>.5?'牙齒倒下放行':'試著拉看看',w*.76,h*.1,20*u+3,s.pull>.35?'#ffd0a0':'#d8f2ff');const ar=s.pull>.35?1:-1;line(c,[[w*.8-20*u*ar,h*.9],[w*.8+20*u*ar,h*.9]],5*u,'#fff');fang(c,w*.8+18*u*ar,h*.9,18*u*ar,0,9*u,'#fff')}
function swalS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);if(s.g==null){s.g=.1;s.f=1;s.y=.8;s.w=0}
  if(m.inside&&m.down){s.f=max(0,s.f-dt*.2);s.g=max(0,s.g-dt*.35)}else if(s.f>.15)s.g=min(1,s.g+dt*.17);
  if(s.f<.05){s.w+=dt;if(s.w>2.5){s.f=1;s.g=.05;s.w=0}}if(!m.inside&&s.g>=1){s.w+=dt;if(s.w>3){s.g=0;s.w=0}}
  const ty=s.f<.2?.8:lp(.8,.265,ease(cl((s.g-.2)/.7,0,1)));s.y=lp(s.y,ty,min(1,dt*1.3));const top=h*.2;
  S.bg(c,w,h,['#7cc4d8','#2b85ad','#0f4a7c','#072045','#020814']);
  c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=w*(i*.17-.02)+sin(t*.5+i)*10*u;c.beginPath();c.moveTo(x,top);c.lineTo(x+w*.06,top);c.lineTo(x-w*.02,h*.85);c.lineTo(x-w*.14,h*.85);c.closePath();c.fillStyle=lg(c,0,top,0,h*.8,['rgba(200,245,255,.2)','rgba(200,245,255,0)']);c.fill()}c.globalCompositeOperation='source-over';
  // 天空與浪
  c.fillStyle=lg(c,0,0,0,top,['#ffd59a','#ffefd2']);c.fillRect(0,0,w,top);oval(c,w*.16,top*.5,20*u,20*u,0,'#fff8df');S.glowDot(c,w*.16,top*.5,80*u,'255,240,190',.6);
  const wy=x=>top+sin(x/w*14+t*1.6)*4*u;
  at(c,w*.76,wy(w*.76)-2*u,u*.95,sin(t*1.3)*.05,()=>{vol(c,[[-62,-22],[0,-16],[66,-26],[48,8],[-46,8]],lg(c,0,-24,0,10,['#f2683f','#b9352c','#5c1620']),-26,10,'255,225,195','50,5,16',()=>{c.fillStyle='rgba(255,246,226,.9)';c.fillRect(-70,-14,140,4)},.5);oval(c,-6,-31,9,14,0,'#2f6a8e');oval(c,-6,-49,8,8,0,'#f3c49c');S.blob(c,[[-19,-52],[-6,-61],[7,-52]],true);c.fillStyle='#f3d34c';c.fill();oval(c,-9,-49,1.2,1.6,0,'#2a1a14');oval(c,-3.4,-49,1.2,1.6,0,'#2a1a14');if(s.y<.34)oval(c,-6,-44.5,2,2.6,0,'#8a2a26');line(c,[[0,-34],[-22,-44],[-52,-58]],2,'#8a5a30')});
  const sp=[[-20,h*.32]];for(let i=0;i<=16;i++)sp.push([w*i/16,wy(w*i/16)]);sp.push([w+20,h*.32]);S.blob(c,sp,true);c.fillStyle=lg(c,0,top,0,h*.32,['rgba(150,222,234,.75)','rgba(70,165,195,0)']);c.fill();line(c,sp.slice(1,-1),3*u,'rgba(255,255,255,.8)');
  const up=cl((.55-s.y)/.25,0,1),X=w*(.42+.03*sin(t*.7)),Y=s.y*h;
  if(s.g>.25&&s.f>.2)for(let i=0;i<8;i++){const q=(t*.6+i/8)%1;bub(c,X+sin(i*4+t)*40*u,Y-q*70*u,(2+3*R(i))*u,(1-q)*s.g)}
  at(c,X,Y,u*1.12,sin(t)*.05+up*2.9,()=>swal(c,t*(1-up*.8),{full:s.f*.92,gas:s.g*.42*(s.f>.2?1:0),sp:3,belly:()=>{for(let i=0;i<9;i++)bub(c,-22+R(i)*58,lp(40,8,R(i+4))+sin(t*2+i)*3,(2+6*R(i+7))*s.g+.1,.9)}}));
  vig(c,w,h,.35);S.text(c,s.f<.2?'消化成功':s.g>.85?'浮上來了':s.g>.35?'胃在脹氣':'吃太撐',w*.17,h*.9,21*u+3,s.f<.2?'#c8ffd0':'#ffe0b8')}
S.add({id:'black-swallower',name:'黑叉齒魚',latin:'Chiasmodon niger',depth:1690,range:'700–2,745 公尺',size:'最長約 25 公分',len:165,move:'swim',tag:'吞得下比自己長的魚',draw:(c,t)=>swal(c,t),
  pages:[{h:'嘴巴一步步走過去',p:'2007 年開曼群島有條 19 公分的黑叉齒魚，胃裡塞了 86 公分的帶鰆，長度是牠的四倍半。牠可能先咬住尾巴，再讓牙齒沿著魚身一路往前「走」。',tip:'連點，一口一口吞',scene:swalS1},
   {h:'只准進不准出',p:'牠的牙像倒鉤，尖端都朝喉嚨。獵物往裡滑，牙齒會往後收，讓出路來。獵物想退出去，上下兩排牙就互相扣住，把門關死。',tip:'左右拉動獵物',scene:swalS2},
   {h:'跟消化賽跑',p:'胃能像氣球撐開，薄到半透明。吃得太大來不及消化，食物會先腐敗產生氣體，把魚一路帶到海面。許多標本就是這樣漂上來才被撿到。',tip:'按住，幫牠趕快消化',scene:swalS3}],
  src:[{t:'WHOI：Black Swallower',u:'https://www.whoi.edu/ocean-learning-hub/ocean-facts/black-swallower'},{t:'BBC Science Focus：Black swallower',u:'https://www.sciencefocus.com/nature/this-bizarre-black-swallower-balloon-fish-can-eat-an-insane-amount-of-food'},{t:'FishBase：Chiasmodon niger',u:'https://fishbase.se/summary/Chiasmodon-niger.html'}]});

/* ================= 5 柔骨魚 ================= */
function mala(c,t,o={}){
  const op=o.open==null?.3+.14*sin(t*1.2):o.open,W=x=>{const k=max(0,(36-x)/136);return 12*k*k*sin(t*2.8+x*.045)},P=(x,y)=>[x,y+W(x)];
  fin(c,P(-80,-7),P(-80,7),[P(-95,-23),P(-104,-17),P(-95,-1),P(-104,16),P(-95,23)],'rgba(70,72,96,.9)','rgba(178,186,216,.6)');
  fin(c,P(-46,-15),P(-76,-8),[P(-53,-34),P(-62,-34),P(-71,-29),P(-80,-20)],'rgba(74,76,102,.85)','rgba(178,186,216,.55)');fin(c,P(-44,15),P(-76,8),[P(-51,33),P(-61,34),P(-71,28),P(-80,19)],'rgba(48,48,72,.92)','rgba(160,168,200,.45)');
  // 下顎：只有骨架，沒有底
  const A=lp(.02,.78,op),H=[34,13],l=62,tx=H[0]+cos(A)*l,ty=H[1]+sin(A)*l,mm=k=>[lp(H[0],tx,k),lp(H[1],ty,k)+sin(k*PI)*3];
  // 口腔（上半）
  S.blob(c,[[80,-8],[60,0],[34,12],[28,2],[40,-12],[66,-16]],true);c.fillStyle='#250a16';c.fill();
  // 連到下巴的肌肉索
  const Q=[[26,14],[lp(26,tx,.5),lp(18,ty,.5)+7+op*3],[tx-3,ty+1]];line(c,Q,3,'#5b2f42');line(c,Q.map(p=>[p[0],p[1]-.8]),1,'#c77f8d');
  for(let j=0;j<2;j++){const dy=j?0:-3.5,dx=j?0:3;line(c,[mm(0),mm(.5),mm(1)].map(p=>[p[0]+dx,p[1]+dy]),j?5.4:3.4,j?'#3c3b58':'#232236');if(j)line(c,[mm(0),mm(.5),mm(1)].map(p=>[p[0]+dx,p[1]+dy-1.4]),1.5,'#9da3c8');
    for(let i=0;i<8;i++){const p=mm(.24+i*.105),L=i==6?13:i==4?10:4.5+3*R(i+j*9);fang(c,p[0]+dx,p[1]+dy-1,-sin(A)*-L*.95-3,-cos(A)*L,1.1,j?null:'rgba(200,200,205,.5)')}}
  oval(c,tx,ty,4,3.6,A,'#565780');
  const B=[[83,-15],[78,-27],[62,-33],[36,-33],[4,-28],[-32,-21],[-62,-13],[-82,-8],[-82,8],[-60,12],[-28,18],[6,22],[28,20],[36,11],[50,0],[70,-5],[82,-8]].map(p=>P(...p));
  vol(c,B,lg(c,0,-34,0,23,['#727a9e','#424562','#25253a','#12101d']),-35,24,'206,218,250','3,2,10',()=>{oval(c,30,-24,44,9,.05,rg(c,30,-24,44,['rgba(190,204,242,.32)','rgba(190,204,242,0)']));for(let i=0;i<12;i++){const x=18-i*8;line(c,[P(x,-26+i*1.5),P(x-4,-3),P(x,18-i*.7)],.9,'rgba(6,5,16,.36)')}line(c,[P(24,-6),P(-24,-3),P(-78,0)],1.3,'rgba(160,172,214,.3)');line(c,[[33,-27],[27,-9],[33,10]],2.2,'rgba(5,3,12,.6)');speck(c,40,23,-74,-26,26,18,.95,'rgba(150,205,255,.5)')},.8);
  for(let i=0;i<8;i++){const k=i/7.6,L=i==1?11:i==4?8:4+3*R(i+5);fang(c,lp(81,42,k),lp(-8,6,k)-sin(k*PI)*1.6,-2,L,1.1)}
  fin(c,P(20,14),P(12,17),[P(2,30),P(-8,31),P(-6,24)],'rgba(80,82,110,.8)','rgba(190,198,226,.5)',.7);
  // 發光器：眼下淚滴紅、眼後藍綠
  S.blob(c,[[46,-7],[56,-12],[68,-10],[72,-6],[62,-3],[52,-3]],true);c.fillStyle=lg(c,46,0,72,0,['#6e0f16','#e8303a','#ff9a8a']);c.fill();oval(c,64,-8,3.6,1.5,.15,'rgba(255,235,225,.8)');oval(c,40,-14,3.8,2.7,-.4,rg(c,40,-14,4,['#eaffff','#54e0d2','#126a78']));
  eye(c,62,-21,8.6,o.green?[`rgb(${lp(235,150,o.green)|0},255,${lp(235,170,o.green)|0})`,`rgb(${lp(140,60,o.green)|0},${lp(160,220,o.green)|0},${lp(190,110,o.green)|0})`,'#1d3a3c']:['#e6eefc','#8d9cc4','#2d3352'],.62)}
function malaGlow(c,t,o={}){const r=o.red==null?.75+.25*sin(t*1.6):o.red,b=o.blue==null?.35+.3*max(0,sin(t*.9)):o.blue;if(r>0){S.glowDot(c,62,-7,34,'255,40,45',.62*r);S.glowDot(c,64,-7,10,'255,170,150',.95*r)}if(b>0){S.glowDot(c,40,-14,20,'60,230,215',.7*b);S.glowDot(c,40,-14,5,'220,255,250',b)}for(let i=0;i<8;i++)S.glowDot(c,12-i*10,16-i*1.1,2.6,'90,170,255',.3)}
function malaS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*1.25,X=w*.22,Y=h*.52;deep(c,w,h,t,['#0a1426','#060b1a','#010208'],.2,.5,'34,44,84',41);
  if(!s.p){s.p=[];for(let i=0;i<9;i++)s.p.push({x:w*(.5+.46*R(i*2)),y:h*(.12+.76*R(i*5+1)),vx:0,vy:0});s.a=0;s.b=0}
  s.b=lp(s.b,m.inside&&m.down||(!m.inside&&(t*.14)%1>.72)?1:0,min(1,dt*8));const bl=s.b>.5,ox=X+(bl?44:66)*k,oy=Y-(bl?13:7)*k,ta=m.inside?cl(atan2(m.y-oy,max(20,m.x-ox)),-.95,.95):sin(t*.8)*.5;s.a=lp(s.a,ta,min(1,dt*7));
  const L=w*1.1,sp=.27,beam=()=>{c.beginPath();c.moveTo(ox,oy);c.arc(ox,oy,L,s.a-sp,s.a+sp);c.closePath()},col=bl?'70,190,255':'255,42,48';
  const one=i=>i%3==2?hatchet(c,t,i):shrimp(c,t,i);
  for(let i=0;i<9;i++){const p=s.p[i],g=atan2(p.y-oy,p.x-ox),hit=abs(g-s.a)<sp;if(bl&&hit&&s.b>.7){p.vx+=900*u*dt;p.vy+=(g>s.a?900:-900)*u*dt}p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;const hx=w*(.5+.46*R(i*2)),hy=h*(.12+.76*R(i*5+1));if(!bl){p.vx+=(hx-p.x)*dt*1.3;p.vy+=(hy-p.y)*dt*1.3}p.x+=p.vx*dt;p.y+=p.vy*dt;p.x=cl(p.x,w*.3,w*1.15)}
  const all=()=>{for(let i=0;i<9;i++){const p=s.p[i];at(c,p.x+sin(t*.8+i)*7*u,p.y+cos(t+i)*6*u,[(p.vx>40*u?1:-1)*.95*u,.95*u],sin(t+i)*.12,()=>one(i))}};
  c.globalAlpha=.09;all();c.globalAlpha=1;
  c.save();beam();c.clip();c.fillStyle=rg(c,ox,oy,L*.86,[[0,`rgba(${col},.75)`],[.4,`rgba(${col},.3)`],[1,`rgba(${col},0)`]]);c.fillRect(0,0,w,h);all();c.globalCompositeOperation='multiply';c.fillStyle=bl?'#9fdcff':'#ff5a55';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';c.restore();
  at(c,X,Y,k,s.a*.12,()=>mala(c,t,{open:.25}));c.globalCompositeOperation='lighter';at(c,X,Y,k,s.a*.12,()=>malaGlow(c,t,{red:1-s.b,blue:.2+s.b}));c.globalCompositeOperation='source-over';vig(c,w,h);S.text(c,bl?'被發現，快逃':'沒人發現',w*.8,h*.09,20*u+3,bl?'#bfeaff':'#ffb9b0')}
function malaS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*3,X=w*.4-62*k,Y=h*.58;if(s.n==null){s.n=0;s.v=0;s.c=m.clicks;s.a=t+1.5;s.f=[]}
  const eat=()=>{if(s.n>=6){s.n=0;return}s.n++;let b=0,bd=1e9;for(let i=0;i<6;i++){const p=P(i),d=hypot(p[0]-(m.inside?m.x:w*.6),p[1]-(m.inside?m.y:h*.6));if(d<bd){bd=d;b=i}}const p=P(b);s.f.push({x:p[0],y:p[1],k:0,i:b})};
  const P=i=>[w*(.55+.4*R(i*3+2))+sin(t*.7+i*2)*18*u,h*(.68+.24*R(i+3))+cos(t*.9+i)*10*u];
  if(m.clicks>s.c){s.c=m.clicks;eat()}else if(!m.inside&&t>s.a){s.a=t+1.1;eat()}s.v=lp(s.v,s.n/6,min(1,dt*2));const q=s.v;
  deep(c,w,h,t,['#160a18','#0c0612','#030106'],.75,.35,'120,20,30',0);
  // 牠看見的紅色世界，越吃越清楚
  c.fillStyle=lg(c,w*.4,0,w,0,[`rgba(255,40,40,${.12+.42*q})`,`rgba(255,40,40,${.05+.12*q})`]);c.beginPath();c.moveTo(w*.4,h*.5);c.lineTo(w*1.1,-h*.12);c.lineTo(w*1.1,h*.74);c.closePath();c.fill();
  const W=[[.66,.36,1.15,2],[.88,.19,.95,0],[.86,.5,1.3,1]];W.forEach((a,i)=>{const x=w*a[0]+sin(t*.6+i)*8*u,y=h*a[1]+cos(t*.8+i)*6*u;c.globalAlpha=.05+.95*q*q;S.glowDot(c,x,y,64*u*a[2],'255,90,70',.5*q);at(c,x,y,[-a[2]*u*1.15,a[2]*u*1.15],0,()=>a[3]==2?hatchet(c,t,i):shrimp(c,t,i,['#ffd0b0','#ff5a48','#a01c26']));c.globalAlpha=1});
  at(c,X,Y,k,sin(t*.6)*.015,()=>mala(c,t*.6,{open:.12+(s.f.length?.45*sin(min(1,s.f[0].k)*PI):0),green:q}));
  const ex=X+62*k,ey=Y-21*k;c.globalCompositeOperation='lighter';at(c,X,Y,k,0,()=>malaGlow(c,t,{blue:.1}));S.glowDot(c,ex,ey,60*u,'90,255,130',.55*q);
  for(let i=0;i<s.n*3;i++){const a=i*2.4+t*.5,r=(9+(i%3)*5)*u*1.1;S.glowDot(c,ex+cos(a)*r,ey+sin(a)*r,6*u,'130,255,120',.85)}c.globalCompositeOperation='source-over';
  for(let i=0;i<6;i++){const p=P(i);S.glowDot(c,p[0],p[1],34*u,'120,255,140',.22);at(c,p[0],p[1],[-1.05*u,1.05*u],sin(t+i)*.4,()=>pod(c,t,i))}
  for(const f of s.f){f.k+=dt*1.7;const e=min(1,f.k),mx=X+66*k,my=Y+3*k;if(e<.62){const z=e/.62;at(c,lp(f.x,mx,z),lp(f.y,my,z),lp(1.05,.5,z)*u,z*4,()=>pod(c,t,f.i))}else{const z=(e-.62)/.38;S.glowDot(c,lp(mx-30*u,ex,z),lp(my,ey,z),16*u,'130,255,130',1)}}s.f=s.f.filter(f=>f.k<1);
  vig(c,w,h);S.text(c,q>.85?'看清楚了':q>.35?'亮起來了':'眼前一片黑',w*.8,h*.92,20*u+3,'#ffc4b8')}
function malaS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),k=u*2,X=w*.34,Y=h*.42;deep(c,w,h,t,['#122a4e','#0b1734','#030612'],.6,.5,'56,100,160',47);
  if(!s.p){s.o=0;s.n=0;s.z=0;s.p=[];for(let i=0;i<5;i++)s.p.push({x:w*(.75+.2*R(i)),y:h*(.35+.5*R(i+6))})}
  const go=m.inside?m.down:(t*.5)%1<.55,po=s.o;s.o=go?min(1.18,s.o+dt*2.6):max(0,s.o-dt*9);const snap=po>.35&&s.o<=.35&&!go;if(snap)s.z=1;s.z=max(0,s.z-dt*2);
  const A=lp(.02,.78,s.o),jx=X+(34+cos(A)*46)*k,jy=Y+(13+sin(A)*30)*k;
  s.p.forEach((p,i)=>{const tx=jx+(14+i*13)*u*(go?1:2.6)+sin(t+i*2)*12*u,ty=jy-(10-i*9)*u+cos(t*1.4+i)*14*u;p.x+=(tx-p.x)*dt*(go?1.5:.7);p.y+=(ty-p.y)*dt*(go?1.5:.7);if(snap&&hypot(p.x-jx,p.y-jy)<64*u){s.n++;p.x=w+(30+50*R(i+s.n))*u;p.y=h*(.2+.7*R(s.n+i))}});
  // 水從沒有底的下巴穿過去
  for(let i=0;i<13;i++){const q=(t*.8+i/13)%1,x=X+(38+i*3.4)*k*1.0,y0=Y+(4+i*.3)*k,y=y0+q*125*u;c.globalAlpha=sin(q*PI)*.65*min(1,s.o*1.4);line(c,[[x,y],[x-3*u,y+13*u],[x-8*u,y+26*u]],2.4*u,'#a8e0ff');c.globalAlpha=1}
  at(c,X-s.o*10*u,Y,k,-s.o*.09,()=>mala(c,t,{open:s.o}));c.globalCompositeOperation='lighter';at(c,X-s.o*10*u,Y,k,-s.o*.09,()=>malaGlow(c,t));c.globalCompositeOperation='source-over';
  s.p.forEach((p,i)=>at(c,p.x,p.y,[-.72*u,.72*u],sin(t+i)*.2,()=>shrimp(c,t,i)));if(s.z>0){for(let i=0;i<8;i++){const a=i/8*T2,r=(1-s.z)*60*u+14*u;line(c,[[jx+cos(a)*r,jy+sin(a)*r-20*u],[jx+cos(a)*(r+14*u),jy+sin(a)*(r+14*u)-20*u]],3*u,`rgba(255,240,200,${s.z})`)}S.text(c,'啪',jx+40*u,jy-52*u,34*u,'#fff0c0')}
  vig(c,w,h);if(s.o>.6)S.text(c,'下面是空的',X+30*k,h*.92,18*u+3,'#c9ecff');if(s.n)S.text(c,'夾到 '+s.n+' 隻',w*.84,h*.09,17*u+3,'#ffd9b0')}
S.add({id:'stoplight-loosejaw',name:'黑柔骨魚',latin:'Malacosteus niger',depth:1930,range:'500–2,000 公尺以深',size:'最長約 25.6 公分',len:175,move:'swim',tag:'自備隱形紅色探照燈',draw:(c,t)=>mala(c,t),glow:(c,t)=>malaGlow(c,t),
  pages:[{h:'別人看不見的燈',p:'深海動物大多看不見紅光。柔骨魚眼睛下方剛好有一盞紅燈，照到獵物，對方也不知道自己被照亮。牠眼睛後面另有一盞燈，發的是藍光。',tip:'瞄準照射，按住換藍光',scene:malaS1},
   {h:'吃出來的紅光眼',p:'牠的眼睛本來只擅長看藍綠光，靠一種葉綠素的衍生物當天線，才接收得到紅光。魚不會自己做葉綠素，科學家推測是吃橈足類得來的。',tip:'點橈足類餵牠',scene:malaS2},
   {h:'下巴沒有底',p:'一般魚的下顎有一層皮肉當底，牠的只剩骨架和牙齒，低頭就看得到海水。下顎約占身長四分之一，還有好幾處關節，嘴巴可以張得非常開。',tip:'按住張開，放開夾住',scene:malaS3}],
  src:[{t:'WHOI：Stoplight Loosejaw',u:'https://www.whoi.edu/ocean-learning-hub/ocean-facts/stoplight-loosejaw/'},{t:'UC Santa Barbara：Red Luminescence',u:'https://biolum.eemb.ucsb.edu/organism/dragon.html'},{t:'Fishes of Australia：Stoplight Loosejaw',u:'https://fishesofaustralia.net.au/Home/species/4770'},{t:'Scientific Reports：看見紅光的色素',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5171636'}]});

/* ================= 6 格陵蘭鯊 ================= */
function shark(c,t,o={}){
  const op=o.open||0,sp=o.sp||1.3,W=x=>{const k=max(0,(40-x)/140);return 10*k*k*sin(t*sp+x*.035)},P=(x,y)=>[x,y+W(x)],M=(a,b,y0,y1,k=.5)=>vol(c,a.map(p=>P(...p)),b,y0,y1,'226,232,226','14,14,20',null,k);
  // 尾鰭
  M([[-74,-8],[-86,-21],[-101,-38],[-107,-36],[-100,-20],[-94,-8],[-97,4],[-101,17],[-96,20],[-84,11],[-74,8]],lg(c,-74,0,-106,0,['#6b6c69','#55585b','#3c4046']),-38,20);
  S.blob(c,[[34,17],[24,31],[12,37],[14,27],[20,16]],true);c.fillStyle='#2b2d32';c.fill();
  M([[-8,-24],[-17,-35],[-26,-37],[-27,-31],[-30,-22]],lg(c,0,-37,0,-20,['#8d8f8a','#5b5e60']),-38,-20,.4);M([[-51,-15],[-58,-23],[-66,-25],[-66,-19],[-68,-11]],lg(c,0,-25,0,-10,['#878983','#565a5d']),-26,-10,.4);
  const B=[[99,-4],[93,-14],[78,-21],[52,-26],[20,-28],[-12,-25],[-44,-17],[-70,-10],[-82,-7],[-82,6],[-66,8],[-36,17],[0,25],[36,25],[62,20],[80,14+op*3],[92,7+op*2]].map(p=>P(...p));
  vol(c,B,lg(c,0,-29,0,27,['#a7a79c','#7d7e79','#5a5c5e','#3a3c42']),-30,27,'244,244,228','12,12,20',()=>{
    for(let i=0;i<34;i++){const x=88-R(i*1.9)*164,y=-22+R(i*4.3)*40;oval(c,x,y+W(x),3+R(i)*8,1.6+R(i+5)*3,R(i)*.5-.2,i%2?'rgba(36,38,44,.2)':'rgba(224,220,200,.15)')}
    for(let i=0;i<14;i++){const x=70-i*10;line(c,[P(x,-23+abs(i-3)*.5),P(x-4,-6),P(x-1,13)],1.6,'rgba(30,32,38,.13)')}
    for(let i=0;i<12;i++){const x=80-R(i+60)*140,y=-18+R(i+70)*28;line(c,[P(x,y),P(x-7,y+2),P(x-13,y+1.4)],.7,'rgba(236,234,218,.42)')}
    speck(c,90,33,-78,-26,92,22,.8,'rgba(24,26,32,.36)');line(c,[P(48,-8),P(0,-6),P(-78,-1)],1,'rgba(30,32,38,.36)');oval(c,30,20,52,8,0,rg(c,30,20,52,['rgba(200,200,190,.24)','rgba(200,200,190,0)']))},.9);
  for(let i=0;i<5;i++)line(c,[[44-i*4,2],[42.4-i*4,8],[44-i*4,14]],1.3,'rgba(16,16,22,.75)');
  if(op>.03){oval(c,78,13,13,2+op*6,-.16,'#3b0d18');for(let i=0;i<8;i++){fang(c,68+i*3,9.6-i*.5-op*2,0,3.4,.8);fang(c,68+i*3,16-i*.6+op*4,0,-3.2,.9)}}else line(c,[[90,8.6],[79,12.6],[66,14]],1.7,'#1c1a20');
  oval(c,91,-1,2,1.2,.5,'#22222a');
  const f=sin(t*sp)*3;M([[36,15],[26,30+f],[12,42+f],[6,39+f],[10,28+f],[20,15]],lg(c,30,14,10,42,['#7f807b','#56585b','#393b41']),14,44,.5);M([[-40,14],[-48,24],[-56,27],[-56,20],[-54,12]],'#494c51',12,28,.4);
  eye(c,77,-6,3.7,['#d8f5e2','#83b79b','#2f5146'],.52);
  if(o.para!==false){const a=[[78.5,-5.4],[82,1+sin(t*2)],[80,8+sin(t*2+1)*2]];rib(c,a,k=>.9+.5*k,'#f3dcae');line(c,[a[2],[79,13+sin(t*2+2)*2]],.8,'#e8bf86');line(c,[a[2],[82,13+sin(t*2+2)*2]],.8,'#e8bf86')}}
function sail(c,k){ // k: 0 帆船 1 蒸汽船 2 貨櫃船，水線 y=0
  if(k<1){vol(c,[[-52,-20],[-30,-13],[30,-13],[56,-25],[42,6],[-42,6]],lg(c,0,-24,0,6,['#a8703e','#6c3f22','#3a1f14']),-24,8,'255,226,180','30,12,6',()=>{for(let i=0;i<3;i++)line(c,[[-54,-9+i*5],[54,-11+i*5]],1,'rgba(40,18,8,.5)')},.4);for(let i=0;i<3;i++){const x=-28+i*27,H=[58,74,54][i];c.fillStyle='#4c2c18';c.fillRect(x-1.2,-H-14,2.6,H);for(let j=0;j<2;j++){const y=-H-8+j*H*.44;S.blob(c,[[x-13,y],[x+11,y],[x+18,y+H*.2],[x+11,y+H*.38],[x-13,y+H*.38],[x-8,y+H*.2]],true);c.fillStyle=lg(c,x-13,0,x+18,0,['#cdb68e','#fff6dc']);c.fill()}}line(c,[[52,-24],[74,-36]],2,'#4c2c18')}
  else if(k<2){vol(c,[[-62,-14],[0,-12],[64,-20],[52,7],[-54,7]],lg(c,0,-18,0,7,['#46505c','#262d38','#8c2a28']),-20,8,'210,222,232','8,8,14',null,.4);c.fillStyle='#efe6d2';c.fillRect(-36,-26,66,13);c.fillStyle='#4b5a68';for(let i=0;i<7;i++)c.fillRect(-32+i*9,-22,5,4);for(let i=0;i<3;i++){c.fillStyle=lg(c,-24+i*19,0,-14+i*19,0,['#d4593a','#8a2a20']);c.fillRect(-24+i*19,-50,10,25);c.fillStyle='#1c1c22';c.fillRect(-24+i*19,-52,10,6)}for(let i=0;i<8;i++)oval(c,-24-i*11,-60-i*3.2-(i%2)*4,6+i*2,5+i*1.5,0,`rgba(92,96,104,${.55-i*.06})`)}
  else{vol(c,[[-88,-16],[0,-15],[90,-22],[78,8],[-82,8]],lg(c,0,-20,0,8,['#3b7fae','#1d4a72','#8a2530']),-22,9,'214,238,250','4,12,26',null,.4);const C=['#e2683c','#3fa39a','#edc04c','#c84450','#5a83c4'];for(let i=0;i<9;i++)for(let j=0;j<3-(i%4==3?1:0);j++){c.fillStyle=C[(i*2+j*3)%5];c.fillRect(-54+i*14,-26-j*10,13,9);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-54+i*14,-19-j*10,13,2)}c.fillStyle='#f4f4ee';c.fillRect(-82,-50,21,35);c.fillStyle='#2a4660';c.fillRect(-80,-46,17,5)}}
function sharkS1(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t),tg=m.inside?cl((m.x/w-.06)/.88,0,1):.5-.5*cos(t*.4);s.a=lp(s.a||0,tg,min(1,dt*3.2));const y=s.a*392,top=h*.31;
  S.bg(c,w,h,['#69b4c6','#27799c','#0f4469','#061d3a','#020a18']);const era=y<190?0:y<310?1:2,e=[['#f6c88a','#fdeccb'],['#c8b8a8','#efe2cf'],['#7cc0ea','#dff2fb']][era];c.fillStyle=lg(c,0,0,0,top,e);c.fillRect(0,0,w,top);
  for(let i=0;i<4;i++){const x=(w*(R(i+2)+.2*i)+t*4)%(w*1.2)-w*.1;for(let j=0;j<4;j++)oval(c,x+j*17*u,top*(.2+.2*R(i))+(j%2)*5*u,17*u,9*u,0,'rgba(255,255,255,.42)')}
  const wy=x=>top+sin(x/w*13+t*1.4)*3.4*u;at(c,w*.62+sin(t*.3)*10*u,wy(w*.62)+1*u,u*1.12,sin(t*1.2)*.03,()=>sail(c,era));
  const q=[[-20,h*.44]];for(let i=0;i<=14;i++)q.push([w*i/14,wy(w*i/14)]);q.push([w+20,h*.44]);S.blob(c,q,true);c.fillStyle=lg(c,0,top,0,h*.44,['rgba(140,210,222,.92)','rgba(70,150,180,0)']);c.fill();line(c,q.slice(1,-1),2.4*u,'rgba(255,255,255,.75)');
  for(let i=0;i<3;i++){const p=[[-20,h+20]];for(let j=0;j<=6;j++)p.push([w*j/6,h*(.93+i*.03-.09*R(j+i*9))]);p.push([w+20,h+20]);S.blob(c,p,true);c.fillStyle=['rgba(20,58,88,.6)','rgba(10,34,58,.85)','#04101f'][i];c.fill()}
  const g=lp(.42,2.35,Math.pow(s.a,.8));S.glowDot(c,w*.46,h*.66,240*u,'120,190,215',.3);at(c,w*.46,h*.66+sin(t*.7)*5*u,u*g,0,()=>shark(c,t,{para:s.a>.5}));
  vig(c,w,h,.35);S.text(c,'第 '+Math.round(y)+' 年',w*.17,h*.44,25*u+3,'#fff4d0');if(y>150&&y<186)S.text(c,'終於成年',w*.8,h*.5,19*u+3,'#ffd3b0');
  c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.roundRect(w*.06,h*.94,w*.88,7*u,4*u);c.fill();c.fillStyle='#ffd98c';c.beginPath();c.roundRect(w*.06,h*.94,max(7*u,w*.88*s.a),7*u,4*u);c.fill();oval(c,w*(.06+.88*s.a),h*.94+3.5*u,9*u,9*u,0,'#fff5d6')}
function sharkS2(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);if(s.n==null){s.n=0;s.v=0;s.c=m.clicks;s.a=t+1.4}if(m.clicks>s.c){s.c=m.clicks;s.n=(s.n+1)%7}else if(!m.inside&&t>s.a){s.a=t+1.1;s.n=(s.n+1)%7}s.v=lp(s.v,s.n,min(1,dt*5));
  deep(c,w,h,t,['#16404a','#0c2532','#040d16'],.5,.5,'80,160,150',0);const x=w*.42,y=h*.5,r=h*.4;
  // 鯊魚皮與眼窩
  for(let i=0;i<50;i++)oval(c,R(i)*w,R(i+60)*h,(9+R(i)*20)*u,(4+R(i+2)*8)*u,.3,'rgba(150,160,150,.07)');
  oval(c,x,y,r*1.13,r*1.1,0,rg(c,x,y,r*1.14,[[.8,'#10181c'],[.92,'#5b635f'],[1,'rgba(90,100,96,0)']]));
  oval(c,x,y,r,r,0,rg(c,x,y,r,[[0,'#0c2622'],[.52,'#1d5046'],[.8,'#6fb394'],[1,'#dcefdc']],-r*.1,-r*.12));for(let i=0;i<52;i++){const a=i/52*T2;line(c,[[x+cos(a)*r*.68,y+sin(a)*r*.68],[x+cos(a+.03)*r*(.8+.1*R(i)),y+sin(a+.03)*r*(.8+.1*R(i))]],1.6*u,i%2?'rgba(20,60,50,.4)':'rgba(230,255,235,.28)')}
  oval(c,x,y,r*.68,r*.68,0,'#050d0e');
  // 水晶體：像洋蔥一層層剝
  const N=7;for(let i=0;i<N;i++){const k=s.v-i,rr=r*.62*(1-i/N*.86);if(k>=1&&i<N-1)continue;const off=i<N-1?cl(k,0,1):0;c.globalAlpha=1-off;const H=24-i*0;for(let d=-1;d<2;d+=2){c.save();c.translate(d*off*r*.55,off*off*24*u);c.rotate(d*off*.35);c.beginPath();c.arc(x,y,rr,d<0?PI/2:-PI/2,d<0?PI*1.5:PI/2);c.closePath();c.fillStyle=rg(c,x,y,rr,[`rgba(255,${246-i*9},${214-i*22},1)`,`rgba(${246-i*4},${205-i*14},${128-i*14},1)`,`rgba(${188-i*8},${128-i*9},${64-i*6},1)`],-rr*.25,-rr*.3);c.fill();c.restore()}
    if(!off){c.beginPath();c.arc(x,y,rr*.97,0,T2);c.strokeStyle='rgba(255,250,220,.5)';c.lineWidth=1.6*u;c.stroke()}c.globalAlpha=1}
  oval(c,x-r*.3,y-r*.36,r*.12,r*.075,-.6,'rgba(255,255,255,.85)');
  const z=cl(s.v-4.6,0,1);if(z>0){c.globalCompositeOperation='lighter';S.glowDot(c,x,y,(80+10*sin(t*4))*u,'130,255,190',.75*z);for(let i=0;i<9;i++){const a=t*1.4+i*.7;S.glowDot(c,x+cos(a)*(20+i*3)*u,y+sin(a*1.2)*(18+i*3)*u,8*u,'210,255,220',z)}c.globalCompositeOperation='source-over';line(c,[[x+22*u,y-12*u],[w*.62,h*.3],[w*.7,h*.27]],2*u,`rgba(200,255,220,${z})`);c.globalAlpha=z;S.text(c,'出生前的核心',w*.82,h*.21,17*u+3,'#d6ffe2');c.globalAlpha=1}
  // 旁邊的小鯊魚指出是誰的眼睛
  at(c,w*.85,h*.8,u*.8,0,()=>shark(c,t));vig(c,w,h);S.text(c,s.n<6?'還有 '+(6-s.n)+' 層':'碳十四在這裡',w*.84,h*.62,17*u+3,'#fff0c4')}
function seal(c,t,aw){ // 頭朝左
  const q=sin(t*(aw?9:1.2))*(aw?6:1.5);fin(c,[58,-3],[58,4],[[78,-13+q],[84,-3+q],[78,9+q]],'#59636c','rgba(20,26,34,.4)');S.blob(c,[[-14,14],[-6,32+q],[8,34+q],[8,16]],true);c.fillStyle='#4a545e';c.fill();
  vol(c,[[-62,-2],[-54,-16],[-36,-18],[-14,-22],[20,-20],[48,-8],[62,0],[46,10],[16,20],[-18,20],[-40,13],[-56,8]],lg(c,0,-22,0,21,['#c6ccce','#8f999f','#6a747c','#e2e2da']),-23,21,'255,255,250','22,28,40',()=>{for(let i=0;i<22;i++){c.beginPath();c.ellipse(-24+R(i)*76,-16+R(i+8)*26,2.6+R(i)*3,2+R(i+3)*2,0,0,T2);c.strokeStyle='rgba(44,54,64,.5)';c.lineWidth=1.2;c.stroke()}},.7);
  oval(c,-60,-2,4,3,0,'#23292f');for(let i=0;i<3;i++)line(c,[[-56,2],[-66,4+i*3],[-74,3+i*5]],.6,'rgba(255,255,255,.7)');if(aw)eye(c,-46,-6,5,['#8a7260','#3b2a22','#120b08'],.6);else line(c,[[-51,-6],[-46,-3.4],[-41,-6]],1.7,'#23292f')}
function sharkS3(c,w,h,t,m,s){const u=U(w,h),dt=step(s,t);if(s.x==null){s.x=.16;s.st=0;s.r=0;s.go=0}
  const cyc=(t%4.6)/4.6,wake=cyc>.7&&cyc<.95,hint=cyc>.6&&cyc<=.7,go=m.inside?m.down:!wake&&!hint;s.go=lp(s.go,go&&!s.st?1:0,min(1,dt*4));
  if(!s.st){s.x+=s.go*dt*.085;if(wake&&s.go>.55&&m.inside){s.st=-1;s.r=0}if(s.x>.5){s.st=1;s.r=0}}else{s.r+=dt;if(s.r>2.6){s.st=0;s.x=.16;s.r=0}}
  S.bg(c,w,h,['#a9e2ea','#4aa5c0','#1a5f8b','#0a2f55','#051a34']);
  c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=w*(.5+i*.09)+sin(t*.4+i)*8*u;c.beginPath();c.moveTo(x,h*.1);c.lineTo(x+34*u,h*.1);c.lineTo(x-30*u,h);c.lineTo(x-130*u,h);c.closePath();c.fillStyle=lg(c,0,h*.1,0,h,['rgba(220,252,255,.24)','rgba(220,252,255,0)']);c.fill()}c.globalCompositeOperation='source-over';
  // 冰層
  const ice=(a,b,sd)=>{const p=[[a-20,-20],[b,-20]];for(let i=0;i<=6;i++)p.push([lp(b,a-20,i/6),h*(.13+.08*R(sd+i))]);vol(c,p,lg(c,0,0,0,h*.2,['#ffffff','#d2f1f7','#72bcd4']),-20,h*.22,'255,255,255','40,110,150',()=>{for(let i=0;i<7;i++)line(c,[[lp(a,b,R(i+sd)),0],[lp(a,b,R(i+sd))+12*u,h*.08],[lp(a,b,R(i+sd))+4*u,h*.17]],1.6*u,'rgba(80,160,190,.4)')},1.2*u)};ice(0,w*.6,3);ice(w*.92,w*1.1,30);S.glowDot(c,w*.76,h*.05,120*u,'255,255,240',.5);
  for(let i=0;i<26;i++)oval(c,R(i*3)*w,(R(i)*h+t*6)%h,1.5*u,1.5*u,0,'rgba(240,252,255,.45)');
  const flee=s.st<0?ease(min(1,s.r/1.1)):0,aw=wake||s.st!=0,sx=w*(.79+flee*.5),sy=h*(.38-flee*.2)+sin(t*1.1)*4*u;
  if(!(s.st>0&&s.r>.35))at(c,sx,sy,[flee?-u:u,u],flee?-.4:.05,()=>seal(c,t,aw));
  const X=w*s.x+(s.st>0?sin(min(1,s.r*2)*PI)*46*u:0);at(c,X,h*.55-(s.x-.16)*h*.42,u*1.55,-.1-(s.st>0?.12:0),()=>shark(c,t,{sp:1+s.go*1.6,open:s.st>0?max(0,1-s.r):cl((s.x-.38)*7,0,1)}));
  if(!aw)for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;c.globalAlpha=1-q;S.text(c,'Z',sx-(56-q*26-i*4)*u,sy-(24+q*42)*u,(12+q*12)*u,'#ffffff');c.globalAlpha=1}else if(!s.st)S.text(c,'！',sx-60*u,sy-34*u,30*u,'#ffe08a');
  vig(c,w,h,.35);S.text(c,s.st<0?'嚇跑了':s.st>0?'得手':wake?'別動':hint?'牠快醒了':'慢慢靠近',w*.17,h*.88,22*u+3,wake||s.st<0?'#ffd9a0':'#eafcff')}
S.add({id:'greenland-shark',name:'格陵蘭鯊',latin:'Somniosus microcephalus',depth:2170,range:'海面–2,200 公尺',size:'常見約 2.4–4.3 公尺，最長約 6.4 公尺',len:340,move:'swim',tag:'可能活過三百歲',draw:(c,t)=>shark(c,t),
  pages:[{h:'一輩子看過三種船',p:'2016 年的研究檢查了 28 條雌鯊，最大那條 5.02 公尺，估計約 392 歲，誤差上下 120 年。牠們長得極慢，估計要到 150 歲左右才能生小孩。',tip:'左右移動，撥快歲月',scene:sharkS1},
   {h:'年齡藏在眼睛裡',p:'有些鯊魚能數脊椎上的環紋，牠的脊椎太軟，數不出來。科學家改看水晶體，它像洋蔥一層層往外長，核心在出生前就長好。量裡面的碳十四，就能估計年齡。',tip:'點一下，剝開一層',scene:sharkS2},
   {h:'慢吞吞的刺客',p:'牠平常每秒只游約 34 公分，比人散步還慢，胃裡卻找得到海豹。怎麼辦到還沒有定論，有人推測是趁海豹在水裡睡著時偷襲，也可能是撿屍體吃。',tip:'按住前進，醒了快停',scene:sharkS3}],
  src:[{t:'National Geographic：Greenland Shark',u:'https://www.nationalgeographic.com/animals/fish/facts/greenland-shark'},{t:'Science 2016（PubMed）：水晶體定年',u:'https://pubmed.ncbi.nlm.nih.gov/27516602/'},{t:'VIMS：水晶體像洋蔥',u:'https://www.vims.edu/newsandevents/topstories/2016/greenland_sharks.php'},{t:'佛羅里達自然史博物館：Greenland Shark',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/greenland-shark/'},{t:'國家地理：鯊魚與睡著的海豹',u:'https://www.nationalgeographic.com/animals/article/120626-greenland-sharks-seals-sleeping-animals-science'}]});
})();
