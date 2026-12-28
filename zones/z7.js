// 3,900–6,000 公尺：深淵平原
(function(){
const S=SEA,{sin,cos,PI,max,min,abs,hypot,atan2}=Math,L=S.lerp,K=S.clamp,R=S.rnd,TAU=PI*2;
const mod=(a,b)=>((a%b)+b)%b;
// ---------- 畫具 ----------
const stops=(g,a)=>{a.forEach((k,i)=>g.addColorStop(a.length<2?0:i/(a.length-1),k));return g};
const lg=(c,x0,y0,x1,y1,...a)=>stops(c.createLinearGradient(x0,y0,x1,y1),a);
const rg=(c,x,y,r,...a)=>stops(c.createRadialGradient(x,y,0,x,y,max(.01,r)),a);
const sh=(c,p,f,inner)=>{S.blob(c,p,true);c.fillStyle=f;c.fill();if(inner){c.save();c.clip();inner();c.restore()}};
const ell=(c,x,y,rx,ry,rot,f)=>{c.beginPath();c.ellipse(x,y,max(0,rx),max(0,ry),rot,0,TAU);c.fillStyle=f;c.fill()};
const soft=(c,x,y,rx,ry,rgb,a,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(1,ry/rx);c.fillStyle=rg(c,0,0,rx,`rgba(${rgb},${a})`,`rgba(${rgb},${a*.45})`,`rgba(${rgb},0)`);c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()};
const ln=(c,p,w,col)=>{S.blob(c,p,false);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
const tap=(c,p,w0,w1,f)=>{const n=p.length,a=[],b=[];for(let i=0;i<n;i++){const q=p[max(0,i-1)],r=p[min(n-1,i+1)],d=hypot(r[0]-q[0],r[1]-q[1])||1,w=L(w0,w1,i/(n-1))/2,nx=-(r[1]-q[1])/d*w,ny=(r[0]-q[0])/d*w;a.push([p[i][0]+nx,p[i][1]+ny]);b.unshift([p[i][0]-nx,p[i][1]-ny])}S.blob(c,a.concat(b),true);c.fillStyle=f;c.fill()};
const DT=(s,t)=>{const d=s.last==null?0:K(t-s.last,0,.05);s.last=t;return d};
const U=(w,h)=>min(w/600,h/420);
const E=(c,x,y,rx,ry)=>{c.moveTo(x+rx,y);c.ellipse(x,y,max(0,rx),max(0,ry),0,0,TAU)};
const B=(c,col,f,w)=>{c.beginPath();f();if(w){c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke()}else{c.fillStyle=col;c.fill()}};
const at=(c,x,y,k,f)=>{c.save();c.translate(x,y);if(k.length)c.scale(k[0],k[1]);else c.scale(k,k);f();c.restore()};
// ---------- 場景底 ----------
const PAL={
 teal:{sky:['#04182b','#0b3c57','#1a6172','#2c6c6c'],neb:'70,170,190',far:'#123f52',far2:'#1b5360',mud:['#8b8f78','#5a6a60','#1f3b44'],hi:'225,226,190'},
 plum:{sky:['#120f2c','#2c2653','#54406f','#7a5674'],neb:'190,130,190',far:'#33294f',far2:'#4a3862',mud:['#b0907f','#7b5f69','#33294a'],hi:'255,222,196'},
 red:{sky:['#070d28','#141f4c','#2a2f68','#4b3a6b'],neb:'110,120,220',far:'#1a2350',far2:'#282c5c',mud:['#7d7391','#4c4a73','#1b2048'],hi:'214,204,246'},
 ice:{sky:['#041c26','#0a4350','#17707a','#3d908a'],neb:'130,230,220',far:'#0e4650',far2:'#17606a',mud:['#a49a7c','#6d7767','#204a50'],hi:'244,236,200'},
 dusk:{sky:['#0b1420','#1c3140','#3b4f51','#6a6650'],neb:'200,180,120',far:'#1f343e',far2:'#33474a',mud:['#a08a63','#6b6350','#26363c'],hi:'250,226,170'},
 vio:{sky:['#0c0b2b','#231f5a','#44408a','#6b5c97'],neb:'170,150,250',far:'#241f58',far2:'#363070',mud:['#8d83a4','#5b557f','#231f4d'],hi:'230,220,255'}};
function floor(c,w,h,y,p,scroll=0,seed=1){const u=U(w,h);
 const yy=x=>y+sin((x+scroll)*.012/u*.8+seed)*5*u+sin((x+scroll)*.031/u*.6)*2.5*u;
 c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+12;x+=12)c.lineTo(x,yy(x));c.lineTo(w+12,h);c.closePath();c.fillStyle=lg(c,0,y-6*u,0,h,...p.mud);c.fill();
 c.beginPath();for(let x=0;x<=w+12;x+=12)x?c.lineTo(x,yy(x)+1.5*u):c.moveTo(0,yy(0)+1.5*u);c.lineWidth=3*u;c.strokeStyle=`rgba(${p.hi},.35)`;c.stroke();
 const H=h-y,I=f=>{for(let i=0;i<46;i++){const e=R(i+seed*50),z=L(.5,1.7,e);f(i,mod(R(i*3+seed)*w*1.3-scroll*z,w*1.3)-w*.15,y+10*u+e*H*.95,(2+R(i*7)*7)*u*z)}},hole=i=>i%9==0,rip=i=>i%9&&i%3==0,dot=i=>i%3;
 B(c,'rgba(8,14,30,.26)',()=>I((i,x,Y,r)=>dot(i)&&E(c,x,Y+r*.3,r*.9,r*.4)));B(c,`rgba(${p.hi},.3)`,()=>I((i,x,Y,r)=>{if(dot(i))E(c,x,Y,r*.6,r*.36);if(hole(i))E(c,x,Y,r*2.6,r*.95)}));B(c,'rgba(8,14,30,.6)',()=>I((i,x,Y,r)=>hole(i)&&E(c,x+r*.3,Y+r*.05,r,r*.36)));
 B(c,'rgba(8,14,30,.2)',()=>I((i,x,Y,r)=>{if(rip(i)){c.moveTo(x-r*4,Y+2.4*u);c.quadraticCurveTo(x,Y-r*.8+2.8*u,x+r*4,Y+2.4*u)}}),2*u);B(c,`rgba(${p.hi},.18)`,()=>I((i,x,Y,r)=>{if(rip(i)){c.moveTo(x-r*4,Y);c.quadraticCurveTo(x,Y-r*.8,x+r*4,Y)}}),2*u);
 return yy}
function back(c,w,h,t,p,o={}){const u=U(w,h),fy=o.y||h*.76;S.bg(c,w,h,p.sky);
 soft(c,w*.24,h*.34,w*.42,h*.34,p.neb,.2);soft(c,w*.8,h*.5,w*.4,h*.26,p.neb,.17);
 c.save();c.globalCompositeOperation='lighter';const bx=w*(o.bx||.55)+sin(t*.25)*10*u;c.beginPath();c.moveTo(bx-20*u,-10);c.lineTo(bx+20*u,-10);c.lineTo(bx+230*u,fy+20*u);c.lineTo(bx-230*u,fy+20*u);c.closePath();c.fillStyle=lg(c,0,0,0,fy+20*u,`rgba(${p.neb},.34)`,`rgba(${p.neb},.12)`,`rgba(${p.neb},0)`);c.fill();c.restore();
 for(let k=0;k<2;k++){c.beginPath();c.moveTo(0,h);for(let i=0;i<=10;i++){const X=i/10*w,Y=fy-(k?14:34)*u-R(i+k*20+3)*(k?22:52)*u;i?c.quadraticCurveTo(X-w*.05,Y+9*u,X,Y):c.lineTo(0,Y)}c.lineTo(w,h);c.closePath();c.fillStyle=k?p.far2:p.far;c.fill()}
 if(o.floor===false)return;return floor(c,w,h,fy,p,o.scroll||0,o.seed||1)}
function snow(c,w,h,t,n=34,vx=-12,vy=9){const u=U(w,h);for(let g=0;g<3;g++)B(c,`rgba(226,240,246,${.18+g*.13})`,()=>{for(let i=g;i<n;i+=3){const z=.4+R(i*5)*1.1;E(c,mod(R(i)*w+t*vx*z*u+sin(t*.6+i)*6*u,w+20)-10,mod(R(i+99)*h+t*vy*z*u,h+20)-10,1.7*z*u,1.3*z*u)}})}
const shadow=(c,x,y,rx,a=.42)=>soft(c,x,y,rx,rx*.17,'6,10,26',a);
const bar=(c,x,y,W,H,k,col)=>{c.beginPath();c.roundRect(x,y,W,H,H/2);c.fillStyle='rgba(6,14,32,.55)';c.fill();if(k>.02){c.beginPath();c.roundRect(x+H*.2,y+H*.2,max(H*.6,(W-H*.4)*k),H*.6,H*.3);c.fillStyle=col;c.fill()}};
const badge=(c,str,x,y,px)=>{c.save();c.font=`700 ${px}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;const W=c.measureText(str).width+px*1.3;c.beginPath();c.roundRect(x-W/2,y-px*.9,W,px*1.8,px*.9);c.fillStyle='rgba(6,14,32,.58)';c.fill();c.restore();S.text(c,str,x,y,px,'#fff3d4')};
// ---------- 小配角 ----------
function pod(c,x,y,k,t,ang=0,lit=0){c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);if(lit)S.glowDot(c,0,0,26,'255,214,120',lit);
 for(const q of[-1,1])ln(c,[[7,q*2],[8,q*9],[-1,q*(16+sin(t*9)*2)]],1,'#ffd0a6');
 sh(c,[[11,0],[5,-5.5],[-5,-4],[-10,-1.2],[-10,1.2],[-5,4],[5,5.5]],lg(c,0,-6,0,6,'#ffe9cf','#ff9d74','#a83f4c'));for(let i=0;i<3;i++)ln(c,[[-1-i*3,-3.6+i*.7],[-1.8-i*3,3.6-i*.7]],.7,'rgba(140,40,60,.5)');
 ln(c,[[-10,0],[-15,-2.5]],1.2,'#ffb48c');ln(c,[[-10,0],[-15,2.5]],1.2,'#ffb48c');ell(c,8,0,1.7,1.7,0,'#7a0f20');ell(c,8.5,-.6,.6,.6,0,'#fff');c.restore()}
function shrimp(c,x,y,k,t,ang=0,al=1){c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(ang);c.scale(k,k);const f=sin(t*8)*1.5;
 for(let i=0;i<6;i++)ln(c,[[9-i*4,4],[8-i*4+sin(t*9+i)*2,9],[5-i*4+sin(t*9+i)*3,12]],1,'#e9836c');
 ln(c,[[15,-2],[24,-8],[34,-5+f]],.9,'#ffc2a0');ln(c,[[15,-1],[25,-2],[35,5+f]],.9,'#ffc2a0');
 sh(c,[[18,0],[12,-6],[2,-8],[-9,-6],[-18,1],[-24,3+f],[-24,8+f],[-15,6],[-6,3],[4,5],[13,5]],lg(c,0,-8,0,8,'#ffe3cf','#ff9f84','#b8465a'),()=>{for(let i=0;i<5;i++)ln(c,[[6-i*5,-9],[4-i*5,-1],[5-i*5,6]],1,'rgba(150,40,70,.45)');soft(c,3,-6,13,3,'255,255,255',.7)});
 ell(c,13,-2.4,2,2,0,'#22101e');ell(c,13.7,-3.1,.7,.7,0,'#fff');c.restore()}
function crab(c,x,y,k,t,wave=0,flip=1){c.save();c.translate(x,y);c.scale(k*flip,k);
 for(const q of[-1,1])for(let i=0;i<3;i++){const a=sin(t*3+i*1.4+q)*1.4;tap(c,[[q*6,1+i*2],[q*(15+i),-4+i*4+a],[q*(21-i*1.5),7+i*2]],3,1,i%2?'#d9583f':'#ef7650')}
 for(const q of[-1,1]){const up=q>0?wave:0,hx=q*13,hy=L(5,-14,up)+(up?sin(t*9)*3:0);tap(c,[[q*6,-3],[q*12,L(0,-7,up)],[hx,hy]],3.4,3,'#ef7650');ell(c,hx+q,hy-1,4,3,q*.7-up,'#ff9a6c');ln(c,[[hx+q*2,hy-4],[hx+q*4,hy-6]],1.8,'#ffd9b0')}
 sh(c,[[0,-11],[7,-5],[10,3],[5,8],[-5,8],[-10,3],[-7,-5]],rg(c,-2,-4,16,'#ffc58d','#f27a4d','#9c2f38'));for(let i=0;i<7;i++){const a=PI*(1+i/6);ln(c,[[cos(a)*8,sin(a)*8+1],[cos(a)*11.5,sin(a)*12+1]],1.4,'#ffdcae')}soft(c,-3,-4,5,3,'255,255,255',.6);
 for(const q of[-1,1]){ln(c,[[q*2.4,-7],[q*3.4,-12]],1.3,'#ffb27c');ell(c,q*3.5,-13,2.3,2.3,0,'#1b1024');ell(c,q*3.5+.7,-13.8,.8,.8,0,'#fff')}c.restore()}
// ---------- 三腳架魚：原點在身體中心，k=1 腳撐直，k=0 軟軟拖在後面 ----------
const TX=[-58,-45,-25,0,25,45,58,69],TT=[2.6,4,7,10,12,11.4,8,2.6],TB=[2.6,4,6.4,9.4,11.4,11.4,9.4,4.6];
function tripod(c,t,k=1,o={}){const A=L(6,1,k),y=x=>sin(t*L(6,1.6,k)+x*.05)*A*K((40-x)/90,0,1.2),hit=o.hit||0;
 const ray=(x0,y0,xs,ys,xl,yl,ph,w,cols)=>{const p=[];for(let i=0;i<=6;i++){const q=i/6;p.push([L(L(x0,xl,q),L(x0,xs,q)+sin(q*PI)*5,k),L(L(y0,yl,q)+sin(t*4-q*4+ph)*7*q,L(y0,ys,q)-sin(q*PI)*3,k)])}tap(c,p,w,1.7,lg(c,x0,y0,L(xl,xs,k),L(yl,ys,k),...cols));for(let i=1;i<6;i++)ell(c,p[i][0],p[i][1],L(w,1.7,i/6)*.62,1,0,'rgba(255,240,205,.45)');if(k>.6)ell(c,p[6][0],p[6][1],3.4*k,1.7,0,cols[1])};
 ray(14,y(14)+8,27,60,-78,26,1,4,['#8c6d58','#7d6b62']);
 // 遠側胸鰭
 const fan=(x0,y0,n,a0,a1,len,col,mem)=>{const e=[];for(let i=0;i<n;i++){const q=i/(n-1),a=L(a0,a1,q)+sin(t*1.3+i*.55)*.05-(1-k)*.55,l=len*(1-.24*abs(q-.45));e.push([[x0,y0],[x0+cos(a)*l*.5+sin(t*1.6+i)*1.3,y0+sin(a)*l*.5],[x0+cos(a+.13)*l,y0+sin(a+.13)*l+sin(t*2+i)*1.6]])}
  c.beginPath();c.moveTo(x0,y0);e.forEach(r=>c.lineTo(L(x0,r[1][0],.95),L(y0,r[1][1],.95)));c.closePath();c.fillStyle=mem;c.fill();e.forEach((r,i)=>{tap(c,r,2.5,.8,hit>0&&i%3==(o.hi||0)%3?'#fff0a8':col)});return e};
 fan(33,y(33)-4,6,-2.35,-1.05,48,'#8d7263','rgba(150,120,105,.22)');
 // 尾鰭上葉、背鰭、臀鰭
 const ty=y(-58);sh(c,[[-54,ty-3],[-68,ty-12],[-83,ty-25],[-79,ty-11],[-72,ty-1],[-60,ty+3]],lg(c,-54,ty,-84,ty-20,'#a88468','#e0bd93'));for(let i=0;i<4;i++)ln(c,[[-57,ty-1],[-68,ty-6-i*2],[-80+i*1.5,ty-22+i*4]],.8,'rgba(90,55,45,.55)');
 sh(c,[[10,y(8)-9],[6,y(8)-24],[-4,y(0)-31],[-9,y(-9)-18],[-13,y(-10)-8]],lg(c,0,-32,0,-8,'#ecc99b','#8c6852'));for(let i=0;i<5;i++)ln(c,[[7-i*4,y(0)-9],[5-i*3.2,y(0)-24+i*1.6]],.8,'rgba(90,55,45,.55)');
 sh(c,[[-14,y(-14)+7],[-22,y(-20)+19],[-29,y(-28)+16],[-31,y(-30)+5]],lg(c,0,4,0,20,'#8c6852','#d9b48a'));
 const p=[];for(let i=0;i<8;i++)p.push([TX[i],y(TX[i])-TT[i]]);p.push([72,1.5]);for(let i=7;i>=0;i--)p.push([TX[i],y(TX[i])+TB[i]]);
 sh(c,p,lg(c,0,-13,0,12,'#e6c79c','#b98e6c','#7f5d52','#59454c'),()=>{
  for(let k=0;k<2;k++)B(c,k?'rgba(60,34,40,.4)':'rgba(255,236,200,.42)',()=>{for(let r=k*2;r<(k?6:2);r++)for(let i=0;i<15;i++){const x=-55+i*6.4+(r%2)*3.2,Y=y(x)-9+r*3.7;c.moveTo(x+cos(1.2)*3,Y-sin(1.2)*3);c.arc(x,Y,3,-1.2,1.2)}},.8);
  soft(c,5,-9,55,4.5,'255,244,214',.75);soft(c,10,11,60,6,'40,24,46',.6);sh(c,[[42,-14],[74,-10],[76,8],[46,14],[39,0]],lg(c,42,0,74,0,'rgba(82,58,62,.1)','rgba(74,50,58,.75)'));soft(c,58,-7,13,3,'255,240,214',.6);
  ln(c,[[43,-9],[39,0],[43,10]],1.6,'rgba(60,34,44,.7)')});
 ln(c,[[71,1.4],[61,4.6],[51,5]],1.7,'#3a2430');if(o.eat)ell(c,69,3,4,3.4*o.eat,0,'#4b1a2a');
 ell(c,57.5,-3.6,2.9,2.7,0,'#efe0bb');ell(c,58,-3.5,1.9,1.9,0,'#170f1c');ell(c,58.7,-4.3,.8,.8,0,'#fff');
 ray(20,y(20)+9,50,62,-84,14,0,5,['#d3a981','#f3dcb4']);ray(-57,ty+2,-95,62,-165,4,2,5,['#d3a981','#f3dcb4']);
 return fan(30,y(30)-1,7,-2.5,-.75,54,'#f2d6ac','rgba(240,205,160,.24)')}
// ---------- 海豬：原點在地面 ----------
function pig(c,t,o={}){const g=o.leg==null?1:o.leg,W=(o.walk==null?1:o.walk),Ln=30*g,Y=-(Ln+19)+sin(t*2.2)*1.2,ph=o.ph==null?t*3:o.ph;
 const leg=(i,far)=>{const x=-50+i*20+(far?8:0),a=ph-i*1.05+(far?PI:0),fx=x+cos(a)*8*W+(far?2:0),fy=(far?-4:0)-max(0,sin(a))*9*W*g,hy=Y+(far?12:17);tap(c,[[x,hy],[L(x,fx,.5)+3*g,L(hy,fy,.45)],[fx,fy-2]],far?11:13,far?6:7.5,far?lg(c,0,hy,0,0,'#a65a77','#c98499'):lg(c,x-7,0,x+7,0,'#ffdfe0','#f7aeb8','#b7607c'));ell(c,fx+1.5,fy-1.8,far?5.4:6.8,far?2.4:3,0,far?'#a9637d':'#f2a5b1');if(!far)ell(c,x-2.4,hy+Ln*.3,1.5,4*g,.1,'rgba(255,255,255,.6)')};
 for(let i=0;i<6;i++)leg(i,true);
 const pap=(x,h,b,ph2,far)=>{const s=sin(t*1.5+ph2)*4;tap(c,[[x,Y-18],[x+b*.35,Y-18-h*.45],[x+b+s,Y-18-h*.8],[x+b*1.5+s*1.6,Y-18-h]],far?6:7.5,2,far?'#c77f95':lg(c,x-3,0,x+7,0,'#ffe6e4','#ec96a8'))};
 pap(28,38,12,1,true);pap(-34,30,-9,2,true);
 const p=[[-76,Y+2],[-66,Y-13],[-42,Y-23],[-8,Y-27],[28,Y-26],[56,Y-19],[71,Y-4],[69,Y+10],[48,Y+18],[10,Y+21],[-32,Y+20],[-64,Y+14]];p.forEach((q,i)=>{q[1]+=sin(t*2+q[0]*.05)*1.3});
 sh(c,p,lg(c,0,Y-28,0,Y+22,'#fff0ea','#fbc3c6','#e88da0','#9f4c70'),()=>{
  ln(c,[[55,Y+4],[34,Y-9],[8,Y-3],[-14,Y+9],[-38,Y+3],[-58,Y+4]],11,'rgba(130,62,84,.3)');ln(c,[[55,Y+4],[34,Y-9],[8,Y-3],[-14,Y+9],[-38,Y+3],[-58,Y+4]],5,'rgba(110,60,66,.3)');
  for(let k=0;k<2;k++)B(c,k?'rgba(255,255,255,.4)':'rgba(170,70,100,.25)',()=>{for(let i=k;i<46;i+=2)E(c,-70+R(i)*138,Y-24+R(i+60)*42,1.1+R(i+9)*1.5,.9+R(i+9))});
  
  soft(c,-8,Y-19,52,8,'255,255,255',.95);soft(c,48,Y-12,14,8,'255,255,255',.6);soft(c,0,Y+20,75,7,'255,150,170',.35)});
 for(let i=0;i<6;i++)leg(i,false);pap(40,42,14,0,false);pap(-22,34,-12,3,false);
 for(let i=0;i<8;i++){const q=i/7,s=sin(t*4+i*1.3)*2.5,x0=L(56,70,q),y0=Y+L(14,1,q),x1=L(58,92,q)+s,y1=min(-2,Y+L(33,17,q)*(.6+.4*g));tap(c,[[x0,y0],[L(x0,x1,.6)+3,L(y0,y1,.4)],[x1,y1]],5.4,3,i%2?'#ffd0cd':'#f0a2ae');for(let j=0;j<4;j++){const a=j*.8+.1;ell(c,x1+cos(a)*3.6,y1+sin(a)*2-1,1.9,1.5,0,'#ffe6dd')}}
 return Y}
// ---------- 夢海鼠：原點身體中心 ----------
function veil(c,t,a0,a1,n,len,fl,f,col,bx=2,rx=46,ry=36){const e=[],p=[];for(let i=0;i<n;i++){const q=i/(n-1),a=L(a0,a1,q),b=a+fl*(q-.35)*.5+sin(t*2.4-i*.5)*.05,l=len*(.72+.28*sin(q*PI))*(1+.1*sin(t*2.4+i*.4));const x=bx+cos(a)*rx,y=sin(a)*ry,X=x+cos(b)*l,Y=y+sin(b)*l;e.push([[x,y],[L(x,X,.55)+sin(t*2.4+i)*1.5,L(y,Y,.55)],[X,Y]])}
 e.forEach((r,i)=>{p.push(r[2]);if(i<n-1){const z=e[i+1];p.push([L((r[0][0]+z[0][0])/2,(r[2][0]+z[2][0])/2,.87),L((r[0][1]+z[0][1])/2,(r[2][1]+z[2][1])/2,.87)])}});
 for(let i=n-1;i>=0;i-=2)p.push([L(e[i][0][0],bx,.2),L(e[i][0][1],0,.2)]);sh(c,p,f);e.forEach(r=>tap(c,r,4.6,1.4,col));e.forEach(r=>ell(c,r[2][0],r[2][1],2,2,0,'#ffd9d6'));return e}
function enyp(c,t,o={}){const fl=o.flap==null?sin(t*2.4):o.flap,sk=o.skin==null?1:o.skin,gut=o.gut==null?.8:o.gut;
 c.save();c.globalAlpha*=.92;
 veil(c,t+1,PI*.72,PI*1.3,8,27,-fl,rg(c,-40,0,62,'rgba(190,40,80,.75)','rgba(255,110,130,.45)'),'rgba(255,170,170,.8)');
 veil(c,t,-PI*.72,PI*.05,12,56,fl,rg(c,20,-20,86,'rgba(176,24,68,.85)','rgba(236,70,100,.62)','rgba(255,150,150,.4)'),lg(c,0,0,70,-70,'#c73a5e','#ffb3ac'));c.restore();
 const b=sin(t*2.4+1)*1.6,p=[[-64,4],[-56,-20-b],[-32,-36-b],[0,-40],[30,-33],[47,-12],[46,12],[28,31],[-4,39+b],[-36,33+b],[-57,20]];
 sh(c,p,rg(c,-8,-10,72,'rgba(255,152,152,.72)','rgba(231,66,98,.86)','rgba(150,18,66,.95)'),()=>{
  const G=[[40,14],[22,20],[2,12],[-14,-6],[-32,-12],[-44,2],[-34,18],[-16,24],[-4,30]];ln(c,G,15,'rgba(90,8,40,.45)');ln(c,G,9.5*max(.25,gut),'#6d3a2c');ln(c,G,5*max(.2,gut),'#b0714a');ln(c,G.map(q=>[q[0]-1,q[1]-2.4]),1.4,'rgba(255,214,170,.6)');
  for(let i=0;i<5;i++)ln(c,[[-60,-18+i*10],[-10,-30+i*15],[46,-14+i*8]],1.5,'rgba(255,190,180,.24)');
  B(c,`rgba(255,214,206,${.55*sk})`,()=>{for(let i=0;i<70;i++)E(c,-62+R(i)*108,-38+R(i+40)*76,1.1+R(i+3),1.1+R(i+3))});
  soft(c,-12,-27,40,11,'255,240,236',.85,-.05);soft(c,-10,37,46,11,'70,0,50',.55);soft(c,32,-14,12,15,'255,220,214',.45);soft(c,-52,4,7,18,'255,170,180',.5)});
 for(let i=0;i<11;i++){const q=i/10,a=L(-.12,1.15,q),x=2+cos(a)*44,y=sin(a)*33,l=20+sin(i*2.1)*3,s=sin(t*3+i)*3,X=x+cos(a)*l+s*.4,Yy=y+sin(a)*l+s;tap(c,[[x-4,y-2],[L(x,X,.6),L(y,Yy,.6)],[X,Yy]],7,4,i%2?'#ff9d9d':'#e0587a');for(let j=-2;j<=2;j++)ell(c,X+cos(a+j*.65)*4.6,Yy+sin(a+j*.65)*4.6,2.3,2.3,0,'#ffc9bf')}}
function sparks(c,t,fn,n=130){for(let i=0;i<n;i++){const a=R(i+7)*TAU,r=Math.sqrt(R(i+77)),x=-9+cos(a)*r*52,y=sin(a)*r*35,k=fn(x,y,i);if(k>.03)S.glowDot(c,x,y,3+k*5,'120,220,255',min(1,k))}
 for(let i=0;i<34;i++){const q=(i%12)/11,a=L(-PI*.72,PI*.05,q),d=.3+R(i)*.65,x=2+cos(a)*(46+56*d*.9),y=sin(a)*(36+56*d*.9),k=fn(x,y,i);if(k>.03)S.glowDot(c,x,y,2+k*5,'130,230,255',min(1,k))}}
// ---------- 玻璃繩海綿：原點在泥面 ----------
function polyp(c,x,y,k,t,q=1,i=0){c.save();c.translate(x,y);c.scale(q*k,k);tap(c,[[0,1],[5,-1],[9,-4]],7,6,lg(c,0,-6,0,4,'#ffd59a','#d9784a'));for(let j=0;j<7;j++){const a=-1.9+j*.5+sin(t*2+i+j)*.1;ln(c,[[9,-4],[9+cos(a)*5,-4+sin(a)*5],[9+cos(a+.2)*9,-4+sin(a+.2)*9]],1.5,j%2?'#fff0cf':'#ffc07c')}ell(c,10,-4.6,2.2,2.2,0,'#a8432e');c.restore()}
function stalk(c,p,w,n=6){tap(c,p,w*1.25,w,lg(c,-w/2,0,w/2,0,'#f7ffff','#b9dfe0','#5b98a4'));for(let k=0;k<n;k++){const q=[];for(let i=0;i<=24;i++){const f=i/24*(p.length-1),j=min(p.length-2,f|0),e=f-j;q.push([L(p[j][0],p[j+1][0],e)+sin(i*.62+k*TAU/n)*w*.5,L(p[j][1],p[j+1][1],e)])}ln(c,q,w*.09,k%2?'rgba(255,255,255,.75)':'rgba(44,110,128,.5)')}}
function cup(c,t,o={}){// 原點在杯底，高 56
 const b=sin(t*1.4)*.8,p=[[-4,2],[-17,-9],[-30-b,-27],[-31-b,-43],[-23,-53],[0,-56],[23,-53],[31+b,-43],[30+b,-27],[17,-9],[4,2]];
 B(c,'rgba(240,255,255,.6)',()=>{for(let i=0;i<26;i++){const a=-PI*(i/25),x=cos(a)*27,y=-49+sin(a)*5;c.moveTo(x,y);c.lineTo(x*1.12+sin(t+i)*.6,y-7-R(i)*5)}},.7);
 sh(c,p,lg(c,-32,-40,32,-10,'#fbfff4','#d5ede2','#93c3c0','#4d8792'),()=>{
  B(c,'rgba(255,255,255,.6)',()=>{for(let i=-9;i<10;i++){c.moveTo(i*3.3,2);c.quadraticCurveTo(i*6,-28,i*4.4,-58)}},.9);for(let k=0;k<2;k++)B(c,k?'rgba(38,108,120,.32)':'rgba(255,255,255,.5)',()=>{for(let i=k;i<11;i+=2){const y=-3-i*5;c.moveTo(-33,y-3);c.quadraticCurveTo(0,y+8,33,y-3)}},.9);
  B(c,'rgba(20,78,94,.42)',()=>{for(let i=0;i<10;i++)for(let j=0;j<9;j++){const x=-27+j*6.8;if(R(i*9+j)>.35)E(c,x,-6-i*5-x*x*.004,1.3,1.6)}});
  soft(c,-15,-34,11,20,'255,255,255',.85,-.1);soft(c,24,-22,11,28,'14,60,84',.55);soft(c,0,2,22,9,'20,60,80',.5)});
 ell(c,0,-51,25,5.4,0,'#e9fbf2');ell(c,0,-50.4,21,4,0,lg(c,0,-55,0,-46,'#14505e','#4b98a0'))}
function hya(c,t,o={}){const H=o.H||62,B=(o.bend||0)+sin(t*.9)*2.4,p=[];for(let i=0;i<=8;i++){const q=i/8;p.push([B*q*q,-H*q+2])}stalk(c,p,6.5);
 if(o.pol!==false)for(let i=0;i<7;i++){const q=.25+i*.09;polyp(c,B*q*q+(i%2?2:-2),-H*q,.62,t,i%2?1:-1,i)}
 c.save();c.translate(B,-H+2);c.rotate(B*.012);cup(c,t);c.restore()}
// ---------- 圓鱗突吻鱈：原點身體中心 ----------
const GX=[-100,-75,-50,-22,5,30,52,70,86,97],GT=[.8,3,5.4,9,14,20,23,20,14,6],GB=[.8,2.6,4.8,8.4,13,18,20,18,12,6];
function gren(c,t,o={}){const A=o.amp==null?1:o.amp,y=x=>sin(t*4.4+x*.042)*A*11*Math.pow(K((70-x)/170,0,1),1.35),mo=o.mouth||0,F=o.dark?.7:1;
 const strip=(xs,sg,hf)=>{const a=[],b=[];xs.forEach((x,i)=>{const e=y(x),k=hf(i/(xs.length-1));a.push([x,e+sg*3]);b.unshift([x-4,e+sg*(k+R(i)*1.2+sin(t*5+i)*.8)])});return a.concat(b)};
 const X2=[];for(let i=0;i<14;i++)X2.push(18-i*9);
 sh(c,strip(X2,-1,q=>L(16,3,q)),'rgba(118,110,120,.85)');sh(c,strip(X2,1,q=>L(24,4,q)+4*sin(q*PI)),lg(c,0,0,0,26,'#6b6470','#a99a99'));
 for(let i=0;i<30;i++){const x=16-i*3.9,q=i/30;ln(c,[[x,y(x)+4],[x-4,y(x)+L(22,3.4,q)]],.7,'rgba(40,32,50,.5)');if(i%2)ln(c,[[x,y(x)-4],[x-3,y(x)-L(14,3,q)]],.6,'rgba(40,32,50,.4)')}
 sh(c,[[50,-19],[45,-38],[36,-52+sin(t*2)],[31,-40],[27,-26],[24,-15]],lg(c,0,-52,0,-18,'#b3a4a0','#5c5460'));for(let i=0;i<6;i++)ln(c,[[47-i*4,-18],[44-i*2.6,-34],[37-i*1.6,-49+i*4]],.9,'rgba(38,28,46,.55)');
 tap(c,[[52,16],[44,27],[30,34+sin(t*2.4)*3],[14,38+sin(t*2.4-1)*4]],8,1,'#8d8088');
 const p=[];GX.forEach((x,i)=>p.push([x,y(x)-GT[i]]));p.push([101,0]);for(let i=9;i>=0;i--)p.push([GX[i],y(GX[i])+GB[i]+(GX[i]>80?0:0)]);
 sh(c,p,lg(c,0,-24,0,21,'#c9bdb4','#92868a','#5f5564','#39324a'),()=>{
  for(let k=0;k<2;k++)B(c,k?'rgba(24,16,40,.4)':'rgba(255,240,226,.36)',()=>{for(let r=k?3:0;r<(k?10:4);r++)for(let i=0;i<23;i++){const x=-72+i*5.6+(r%2)*2.8,sq=K((x+100)/150,.15,1),Y=y(x)+(-20+r*4.4)*sq,q=3.1*sq+.6;c.moveTo(x+cos(2)*q,Y+sin(2)*q);c.arc(x,Y,q,2,4.3)}},.9);
  soft(c,26,-17,62,7,'255,246,228',.7,.06);soft(c,30,20,70,9,'22,14,44',.6);
  sh(c,[[54,-26],[104,-20],[106,24],[56,24],[50,0]],lg(c,50,0,102,0,'rgba(66,52,72,.35)','rgba(152,128,130,.55)'));ln(c,[[60,-17],[51,-3],[53,10],[64,18]],2,'rgba(30,20,42,.65)');ln(c,[[62,-16],[53.5,-3],[55.5,9],[65,16]],1,'rgba(255,236,222,.4)');
  ln(c,[[98,-3],[84,-13],[64,-13]],1.6,'rgba(255,240,224,.45)');ln(c,[[95,4],[80,7],[64,3]],1.2,'rgba(40,26,50,.4)');for(let i=0;i<7;i++)ell(c,92-i*4.4,5.4+sin(i)*1,1,1,0,'rgba(30,18,44,.55)');soft(c,88,-10,12,5,'255,250,236',.7)});
 if(mo>.03){sh(c,[[91,9],[83,11+mo*2],[70,12],[74,17+mo*9],[86,16+mo*10],[92,11+mo*3]],'#3b1228');sh(c,[[70,14],[74,18+mo*10],[88,17+mo*11],[91,13+mo*8],[86,14+mo*8],[77,15+mo*7]],'#8a7a82')}else ln(c,[[92,9],[82,12],[69,11]],1.8,'#2c1c34');
 tap(c,o.barb||[[78,15+mo*9],[79,23+mo*9],[76+sin(t*3)*2,31+mo*9]],3.2,1.2,'#e7cbb8');ell(c,93.5,-3,1.5,1.1,.4,'#241630');
 ell(c,78,-4,8.8,8.4,0,'#3e3248');ell(c,78,-4,7.5,7.2,0,rg(c,77,-2,8,'#cfeef0','#6fa9bd','#2b4f74'));ell(c,78.6,-4,4.8,4.9,0,'#0a0b18');ell(c,80.6,-6.6,1.8,1.8,0,'#fff');ell(c,76.4,-1.6,.9,.9,0,'rgba(255,255,255,.7)');
 const f=sin(t*2.8)*5;sh(c,[[50,1],[43,-6],[26,-6+f],[16,1+f*1.3],[28,8+f],[44,8]],lg(c,50,0,16,0,'#7a6d78','#d6c4bb'));for(let i=0;i<5;i++)ln(c,[[47,1],[32,-3+i*2.4+f*.7],[20,-2+i*1.7+f*1.2]],.8,'rgba(44,30,52,.5)')}
// ---------- 豎琴海綿：原點在泥面 ----------
function vane(c,t,ex,ey,n,H,tone,o={}){const sw=o.sway||0,C=tone?['#fffdf0','#f4dcc6','#b98aa0']:['#b9b3dc','#8c84bc','#5b5392'],pt=q=>[ex*q,-5+ey*q-sin(q*PI)*3];
 tap(c,[pt(0),pt(.35),pt(.7),pt(1)],7,3.4,lg(c,0,-10,0,4,C[0],C[1],C[2]));const r=[];
 for(let i=0;i<n;i++){const q=(i+.6)/n,b=pt(q),h=H*(1-.16*q*q)*(.97+.05*R(i)),s=sin(t*1.2+i*.35+ex*.01)*2.4+sw,T=[b[0]+s,b[1]-h],M=[b[0]+s*.3,b[1]-h*.5];
  tap(c,[b,M,T],3.8,2.4,C[2]);ln(c,[[b[0]-.5,b[1]],[M[0]-.5,M[1]],[T[0]-.5,T[1]]],1.9,C[0]);B(c,tone?'rgba(255,246,228,.75)':'rgba(190,182,232,.55)',()=>{for(let j=1;j<11;j++){const f=j/11.5,x=L(b[0],T[0],f*f*.7+f*.3),y=b[1]-h*f,l=4.2+sin(j*2.3+i)*1.1;c.moveTo(x-l,y-1.6);c.lineTo(x,y);c.lineTo(x+l,y-1.8)}},.8);
  if(o.swell)ell(c,M[0],M[1],2+o.swell*3.4,2+o.swell*4.4,0,rg(c,M[0]-1,M[1]-2,7,'#fff6cf','#ffb56a','#c25a5c'));
  {const z=o.ball||1;ell(c,T[0],T[1],4.6*z,4.9*z,0,tone?'#c78c92':'#6c64a4');ell(c,T[0]-.4,T[1]-.6,4*z,4.1*z,0,tone?'#f3cfb4':'#a49bd0');ell(c,T[0]-.9,T[1]-1.2,2.9*z,2.9*z,0,tone?'#ffeeda':'#c9c2e8');ell(c,T[0]-1.5,T[1]-2,1.2*z,1.2*z,0,'#fff')};r.push([T,M,b])}return r}
function harp(c,t,o={}){for(let i=0;i<9;i++){const a=PI*(i/8);ln(c,[[0,-4],[cos(a)*16,1],[cos(a)*26,4+R(i)*3]],2,'rgba(230,206,206,.7)')}
 vane(c,t,-62,-11,6,72,0,o);vane(c,t,66,-12,6,70,0,o);const a=vane(c,t,-94,0,9,80,1,o),b=vane(c,t,94,0,9,80,1,o);ell(c,0,-5,8,6,0,rg(c,-2,-8,12,'#fff','#f0d4c4','#a97894'));return a.concat(b)}

// ================= 1 豎琴海綿 =================
SEA.add({id:'harp-sponge',name:'豎琴海綿',latin:'Chondrocladia lyra',depth:3350,range:'3,300–3,500 公尺',size:'寬可達 60 公分、高 40 公分',len:230,move:'sit',tag:'會吃肉的豎琴',
draw(c,t){shadow(c,0,2,100);harp(c,t)},
pages:[
{h:'站著等晚餐',p:'多數海綿靠濾水吃細菌，這種海綿改吃甲殼動物。它把枝條一根根豎起來，排成豎琴的樣子，等海流把小蝦送到面前。',tip:'把小蝦推向琴弦',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.86;back(c,w,h,t,PAL.vio,{y:h*.75,seed:2,bx:.4});
 for(let i=0;i<9;i++){const x=mod(R(i)*w*1.4-t*70*u,w*1.5)-w*.2,y=h*(.12+R(i+4)*.6);ln(c,[[x,y],[x+40*u,y+5*u*sin(t+i)],[x+90*u,y]],1.6*u,'rgba(220,214,255,.2)')}
 if(!s.a){s.a=[];s.n=0;for(let i=0;i<8;i++)s.a.push({x:w*(.55+R(i)*.7),y:h*(.2+R(i+9)*.4),st:0,g:0})}
 const X=w*.42,k=1.95*u;shadow(c,X,gy+3*u,190*u,.5);let tips;at(c,X,gy,k,()=>{tips=harp(c,t,{sway:-2})});
 for(let i=0;i<s.a.length;i++){const a=s.a[i];if(!a.st){let vx=-38*u,vy=sin(t*1.4+i*2)*12*u;if(m.inside){const dx=a.x-m.x,dy=a.y-m.y,D=hypot(dx,dy)||1;if(D<120*u){vx+=dx/D*(130*u-D)*1.5;vy+=dy/D*(130*u-D)*1.5}}a.x+=vx*d;a.y=K(a.y+vy*d,h*.08,gy-20*u);
   if(a.x<-40*u)a.x=w+40*u+R(i+s.n)*w*.3;for(const q of tips){const f=(gy-a.y)/k/80;if(f<1&&f>.12&&abs(a.x-(X+q[1][0]*k))<5*u&&a.x<X+185*u){a.st=1;a.b=(a.x-X)/k;a.g=0;s.n++;break}}}
  else{a.g+=d;a.x=X+(a.b+sin(t*1.2+a.b)*1.2)*k;if(a.g>7){a.st=0;a.x=w*1.1;a.y=h*(.2+R(i+s.n)*.4)}}
  const st=a.st?min(1,a.g*3):0;if(a.st&&a.g<.6)S.glowDot(c,a.x,a.y,34*u,'255,220,150',(1-a.g/.6)*.9);shrimp(c,a.x,a.y,.85*u,a.st?t*max(.1,1.6-a.g*.4):t,PI*0+(a.st?.5*sin(t*max(0,9-a.g*2))*max(0,1-a.g/4):0),a.st?1-K((a.g-5)/2,0,1):1);if(st)for(let j=0;j<4;j++)ln(c,[[a.x-7*u+j*4*u,a.y-7*u],[a.x-3*u+j*3*u,a.y-1*u]],1.4*u,'#fff6e0')}
 snow(c,w,h,t,24,-60,5);badge(c,'黏住 '+s.n+' 隻',w*.84,h*.1,15*u+2)}},
{h:'包起來慢慢吃',p:'枝條上長滿像魔鬼氈的小鉤子，甲殼動物一碰就被勾住。海綿接著長出一層薄膜把獵物整隻包起來，再慢慢消化。它沒有嘴，也沒有胃。',tip:'按住，讓薄膜包上去',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t);s.k=s.k||0;const on=m.inside?m.down:mod(t,9)<6;s.k=K(s.k+d*(on?.28:-.35),0,1);S.bg(c,w,h,['#1a1547','#4a3d86','#8a6a9c','#b98896']);soft(c,w*.3,h*.3,w*.5,h*.5,'255,210,200',.35);soft(c,w*.85,h*.8,w*.4,h*.4,'60,30,120',.5);
 for(let i=0;i<4;i++){const x=w*(.08+i*.29);tap(c,[[x,h*1.1],[x+8*u,h*.5],[x+sin(t+i)*8*u,-20]],26*u,18*u,'rgba(200,170,205,.25)');for(let j=0;j<9;j++)ln(c,[[x-26*u,h*j/8],[x+4*u,h*j/8+8*u],[x+34*u,h*j/8]],2.4*u,'rgba(220,196,225,.2)')}
 const sx=w*.5,q=s.k,hk=(x,y,dir,i)=>{const g=sin(t*1.5+i)*2*u,X=x+dir*34*u,Y=y-12*u+g;ln(c,[[x,y],[x+dir*20*u,y-9*u],[X,Y]],4.5*u,'#f3d6c4');ln(c,[[X,Y],[X+dir*9*u,Y-3*u],[X+dir*9*u,Y+7*u],[X+dir*3*u,Y+8*u]],3*u,'#fff4e2')};
 for(let j=0;j<13;j++)hk(sx-13*u,h*j/12+4*u,-1,j);
 tap(c,[[sx-6*u,h*1.1],[sx,h*.5],[sx+sin(t)*4*u,-30]],48*u,38*u,lg(c,sx-25*u,0,sx+25*u,0,'#fffaf0','#f6d9c8','#c58fa0','#86577f'));for(let j=0;j<40;j++)ell(c,sx+(R(j)-.5)*36*u,h*R(j+50),2.2*u,3.4*u,0,j%2?'rgba(255,255,255,.55)':'rgba(140,70,110,.28)');
 for(let j=0;j<13;j++)hk(sx+15*u,h*j/12-6*u,1,j+5);
 const px=sx+66*u,py=h*.5,wr=(1-q)*sin(t*13)*.13;const dis=K((q-.6)/.4,0,1);if(dis)soft(c,px,py,90*u,60*u,'255,170,90',.5*dis);shrimp(c,px,py,3.5*u*(1-.25*dis),t*(1-q),-.35+wr,1-.72*dis);
 for(let j=0;j<6;j++){const x=px-60*u+j*18*u;ln(c,[[sx+18*u,py-52*u+j*20*u],[x-8*u,py-26*u+j*9*u],[x,py-12*u+j*5*u],[x+7*u,py-18*u+j*5*u]],3*u,'#fff4e2')}
 if(q>.03){const rx=115*u*K(q*1.6,0,1),ry=62*u*K(q*1.6,0,1),p=[];for(let i=0;i<14;i++){const a=i/14*TAU,e=1+.05*sin(t*2+i*2);p.push([sx+10*u+rx*.55+cos(a)*rx*.72*e,py+sin(a)*ry*e])}sh(c,p,lg(c,0,py-ry,0,py+ry,'rgba(255,250,240,.62)','rgba(255,206,190,.4)','rgba(190,100,140,.6)'),()=>{for(let i=0;i<8;i++)ln(c,[[sx,py-50*u+i*14*u],[sx+60*u,py-60*u+i*18*u],[sx+130*u,py-40*u+i*12*u]],1.6*u,'rgba(255,255,255,.35)');soft(c,sx+50*u,py-ry*.62,55*u,12*u,'255,255,255',.95)});for(let i=0;i<9;i++)if(dis)ell(c,px-40*u+R(i)*90*u,py+30*u-mod(t*14+R(i+8)*60,60)*u,3*u*dis,3*u*dis,0,'rgba(255,240,180,.8)')}
 if(!m.inside||!m.down)if(q<.2)S.text(c,'放開我',px+70*u,py-78*u,17*u+2,'#fff');if(q>.95)S.text(c,'消化中',px+20*u,py-92*u,17*u+2,'#ffe7b0');bar(c,w*.08,h*.91,w*.3,14*u,q,'#ffb98a')}},
{h:'把情書丟進海流',p:'枝條頂端的圓球裝著一包包精子。圓球放手，精子包跟著海流漂走，被另一株的枝條接住。受精之後，枝條中段會鼓起來養卵。',tip:'點一下，放出精子包',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.87;back(c,w,h,t,PAL.vio,{y:h*.76,seed:5,bx:.7});if(!s.p){s.p=[];s.c=m.clicks;s.sw=0;s.au=0;s.b=1}
 s.au+=d;s.b=min(1,s.b+d*.5);if(m.clicks>s.c||(!m.inside&&s.au>3.2)){s.c=m.clicks;s.au=0;s.b=.45;for(let i=0;i<9&&s.p.length<60;i++)s.p.push({x:w*.24+(-94+i*22)*1.25*u,y:gy-84*1.25*u,v:.75+R(i+s.p.length)*.6,a:0,on:0})}
 shadow(c,w*.24,gy,130*u);shadow(c,w*.76,gy,130*u);at(c,w*.24,gy,1.25*u,()=>harp(c,t,{sway:3,ball:s.b}));let T;at(c,w*.76,gy,1.25*u,()=>{T=harp(c,t+2,{sway:3,swell:s.sw})});
 for(const p of s.p){p.a+=d;if(!p.on){p.x+=78*u*p.v*d;p.y+=(sin(p.a*2+p.v*9)*20-(p.a<1?12:-9))*u*d;const e=(p.x-w*.76)/(1.25*u);if(e>-85+p.v*90&&e<90&&p.y>gy-104*u){p.on=1;s.sw=min(1,s.sw+.045)}}const f=p.on?max(0,1-(p.z=(p.z||0)+d)/3):1;S.glowDot(c,p.x,p.y,13*u,'255,214,150',.55*f);ell(c,p.x,p.y,4.4*u*f,3.4*u*f,p.a,'#fff6dc');if(!p.on)ln(c,[[p.x-4*u,p.y],[p.x-11*u,p.y+sin(t*6+p.v*9)*3*u],[p.x-18*u,p.y]],1.2*u,'rgba(255,238,206,.7)')}
 s.p=s.p.filter(p=>p.x<w+30&&(p.z||0)<3);if(s.sw>=1){s.fu=(s.fu||0)+d;if(s.fu>6){s.sw=0;s.fu=0}}
 snow(c,w,h,t,22,50,5);if(s.sw>.2)S.text(c,s.sw>=1?'養卵中':'收到了',w*.76,h*.2,18*u+2,'#ffe2ac')}}],
src:[{t:'MBARI：Harp sponge',u:'https://www.mbari.org/animal/harp-sponge/'},{t:'MBARI：新種肉食海綿',u:'https://www.mbari.org/news/scientists-discover-extraordinary-new-carnivorous-sponge/'},{t:'FAO 印度洋深海海綿圖鑑',u:'https://zenodo.org/records/1204881'}]});

// ================= 2 玻璃繩海綿 =================
SEA.add({id:'glass-rope-sponge',name:'玻璃繩海綿',latin:'Hyalonema',depth:4100,range:'約 4,100 公尺（加州外海 M 測站）',size:'同屬海綿可高約 40 公分',len:200,move:'sit',tag:'用玻璃繩把自己種在泥裡',
draw(c,t){shadow(c,2,1,46);at(c,-46,0,.55,()=>hya(c,t+2,{bend:-5}));at(c,48,1,.42,()=>hya(c,t+4,{bend:5,pol:false}));hya(c,t)},
pages:[
{h:'插進泥裡的玻璃',p:'深淵平原到處是軟泥，很難找到硬東西可以抓。玻璃繩海綿長出一大束矽質的長纖維，像繩子一樣擰在一起，下端插進泥裡當錨。',tip:'按住，用機械手拔拔看',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.6,x=w*.5;const on=m.inside?m.down:mod(t,6)>3;s.k=L(s.k||0,on?1:0,min(1,d*(on?2.4:9)));const jit=s.k>.8?sin(t*40)*1.6*u:0,q=s.k;back(c,w,h,t,PAL.ice,{y:gy});
 c.fillStyle=lg(c,0,gy,0,h,'rgba(120,108,84,.0)','rgba(88,78,72,.95)','#33343f');c.fillRect(0,gy+4*u,w,h);for(let i=0;i<5;i++)ln(c,[[0,gy+(32+i*30)*u],[w*.3,gy+(26+i*31+sin(i)*8)*u],[w*.7,gy+(36+i*29)*u],[w,gy+(28+i*31)*u]],2.4*u,'rgba(230,210,170,.12)');for(let i=0;i<50;i++)ell(c,R(i)*w,gy+20*u+R(i+30)*(h-gy),(1+R(i+2)*3)*u,(1+R(i+2)*2)*u,0,i%2?'rgba(240,220,180,.22)':'rgba(10,14,28,.35)');
 const up=q*15*u;soft(c,x,gy+50*u,120*u,90*u,'170,240,235',.35);for(let i=0;i<19;i++){const f=(i-9)/9,D=(92+R(i)*44)*u;ln(c,[[x+f*5*u+jit,gy-up*.5],[x+f*13*u,gy+D*.4-up*.4],[x+f*44*u+sin(i)*7*u,gy+D]],(1.4+R(i))*u,i%3?'rgba(214,248,246,.9)':'rgba(120,196,204,.9)');}
 soft(c,x,gy+4*u,56*u,12*u,'245,226,180',.5+.4*q);if(q>.6)for(let i=0;i<9;i++)soft(c,x+(i-4)*16*u,gy-mod(t*22+R(i)*30,30)*u,13*u,10*u,'214,196,160',.35);
 at(c,x+jit,gy+3*u-up,[1.75*u*(1-.05*q),1.75*u*(1+.1*q)],()=>hya(c,t,{H:62}));
 const cy=L(-20*u,gy-up-62*1.75*u*(1+.1*q)-88*u,K(q*2,0,1)),op=L(1,.3,q);ln(c,[[x+90*u,-20],[x+40*u,cy-40*u],[x+jit,cy-14*u]],13*u,'#c08a2c');ln(c,[[x+88*u,-20],[x+38*u,cy-43*u],[x+jit,cy-17*u]],5*u,'#ffd77c');ell(c,x+jit,cy-10*u,17*u,13*u,0,rg(c,x-4*u,cy-14*u,20*u,'#fff0b8','#e8a436','#8a5520'));for(const e of[-1,1]){ln(c,[[x+jit,cy-4*u],[x+e*(30+op*24)*u+jit,cy+10*u],[x+e*(33+op*20)*u+jit,cy+34*u],[x+e*(22+op*22)*u+jit,cy+44*u]],9*u,'#d79a34');ln(c,[[x+jit,cy-6*u],[x+e*(29+op*24)*u+jit,cy+7*u],[x+e*(31+op*20)*u+jit,cy+30*u]],3*u,'#ffe6a0')}
 snow(c,w,gy,t,20);S.text(c,q>.6?'抓得好緊':'泥巴底下',w*.17,q>.6?h*.2:h*.86,17*u+2,'#fff3d0')}},
{h:'全身都是濾水器',p:'海水從杯壁的小孔流進來，細菌和小浮游生物被留下，濾過的水再從上面的大開口排出去。它不必移動，靠水流過身體就能吃飯。',tip:'移動撒餌，按住加速',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),x=w*.5,k=3.9*u,by=h*.9;back(c,w,h,t,PAL.ice,{y:h*.84,seed:3});if(!s.a){s.a=[];for(let i=0;i<44;i++)s.a.push({x:R(i)*w,y:h*(.15+R(i+5)*.65),o:0,q:R(i+8)});s.e=0}
 const fast=m.inside&&m.down?2.4:1;shadow(c,x,by,90*u,.5);const wx=yy=>{const f=K((by-yy)/k/56,0,1);return (6+26*sin(min(1,f*1.25)*PI/2))*k*.95};
 stalk(c,[[x,by+30*u],[x,by]],24*u);at(c,x,by-2*u,k,()=>{cup(c,t)});
 s.e=max(0,s.e-d*.35);soft(c,x,by-27*k,20*k,20*k,'255,226,130',.55*min(1,s.e));
 for(const p of s.a){if(!p.o){const tx=x,ty=by-(12+p.q*28)*k,dx=tx-p.x,dy=ty-p.y,D=hypot(dx,dy)||1;p.x+=(dx/D*46+sin(t+p.q*30)*10)*u*fast*d;p.y+=(dy/D*34+cos(t+p.q*40)*10)*u*fast*d;if(abs(p.x-x)<wx(p.y)-7*u){p.o=1;p.a=0;s.e=min(1.4,s.e+.16)}ell(c,p.x,p.y,4.2*u,2.6*u,p.q*6+t*.4,p.q>.5?'#ffd27a':'#a9f29a');ell(c,p.x-1*u,p.y-1*u,1.3*u,.9*u,0,'#fff')}
  else{p.a+=d*fast;if(p.a<1.1){const f=p.a/1.1;ell(c,L(p.x,x+(p.q-.5)*60*u,f),L(p.y,by-46*k,f*f),4*u*(1-f),3*u*(1-f),0,'rgba(255,220,120,.9)')}else{const f=(p.a-1.1)/2.2,X=x+(p.q-.5)*(90+190*f)*u,Y=by-51*k-f*110*u;c.beginPath();c.arc(X,Y,(3+4*f)*u,0,TAU);c.strokeStyle=`rgba(214,255,252,${.85*(1-f)})`;c.lineWidth=1.8*u;c.stroke();if(f>=1){p.o=0;const near=m.inside;p.x=near?m.x+(p.q-.5)*60*u:(p.q>.5?w+10:-10);p.y=near?m.y+(R(p.q*99)-.5)*50*u:h*(.2+R(p.q*77+t)*.55)}}}}
 for(const e of[-1,1])for(let i=0;i<3;i++){const y=by-(16+i*12)*k,f=mod(t*.6*fast+i*.3,1),X=x+e*(wx(y)+L(70,14,f)*u);ln(c,[[X+e*13*u,y-7*u],[X,y],[X+e*13*u,y+7*u]],3.4*u,`rgba(230,255,250,${.75*sin(f*PI)})`)}
 S.text(c,'乾淨的水',x+(w<400?0:150*u),h*.09,15*u+2,'#dffcff')}},
{h:'平原上的公寓',p:'在一片軟泥裡，硬梆梆的玻璃柄成了搶手的地基。研究人員在 4,100 公尺深採回 35 根柄上的群落，總共找到 139 類生物。',tip:'點一下，招一位房客',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),x=w*.5,gy=h*.9;back(c,w,h,t,PAL.ice,{y:h*.8,seed:7});if(s.c==null){s.c=m.clicks;s.n=3;s.au=0;s.f=0}s.au+=d;s.f=max(0,s.f-d*1.6);if(m.clicks>s.c||(!m.inside&&s.au>1.1)){s.au=0;s.c=m.clicks;s.n=s.n>=16?1:s.n+1;s.f=1}
 shadow(c,x,gy,110*u,.5);const p=[];for(let i=0;i<=8;i++)p.push([x+sin(t*.8+i*.35)*2.4*u,gy+8*u-i/8*h*.72]);stalk(c,p,40*u,9);at(c,x+sin(t*.8+2.8)*2.4*u,h*.19,2.5*u,()=>{c.scale(1,.82);cup(c,t)});
 for(let i=0;i<s.n;i++){const f=i==s.n-1?1-s.f*s.f:1,e=i%2?1:-1,y=gy-(18+(i*.5+.25)*31)*u,X=x+e*19*u,z=f*(1+.3*sin(f*PI)),ty=i>9?0:i%3;
  soft(c,X+e*14*u,y,40*u,26*u,'255,214,130',.42*f);
  if(ty==0){at(c,X,y+5*u,[e*z*1.9*u,z*1.9*u],()=>polyp(c,0,0,1,t,1,i))}
  else if(ty==1){c.save();c.translate(X,y);c.scale(e*z*u,z*u);ln(c,[[-3,9],[12,10],[20,2],[27,-5]],10,'#c9bfae');ln(c,[[-3,7],[12,8],[19,1],[26,-7]],4,'#fffaf0');for(let j=0;j<5;j++)ln(c,[[4+j*4.6,13-j*j*.7],[3+j*5,5-j*j*.6]],1,'rgba(90,70,80,.45)');for(let j=0;j<9;j++){const a=-1.75+j*.24+sin(t*2.6+j)*.07;ln(c,[[27,-6],[27+cos(a)*12,-6+sin(a)*12],[27+cos(a+.2)*23,-6+sin(a+.2)*23]],2,j%2?'#ff6f7d':'#ffc0b8')}c.restore()}
  else{c.save();c.translate(X+e*9*u,y);c.scale(z*u,z*u);for(let j=0;j<7;j++){const a=j*.95,r=2+j*1.75;ell(c,cos(a)*r*.75,sin(a)*r*.75,3.4+j*.8,3.2+j*.7,a,rg(c,cos(a)*r*.7-2,sin(a)*r*.7-2,9,'#fffdf2','#eccfa4','#a8745c'))}soft(c,-3,-6,6,4,'255,255,255',.7);c.restore()}}
 if(s.f>0&&s.n>1)S.text(c,'搬進來了',x+(s.n%2?-1:1)*(w<400?100:135)*u,gy-(18+((s.n-1)*.5+.25)*31)*u-24*u*(1-s.f),14*u+2,`rgba(255,240,190,${min(1,s.f*2)})`);
 snow(c,w,h,t,22);badge(c,s.n>=16?'一共 139 類':'空房還很多',w*.8,h*.1,14*u+2)}}],
src:[{t:'Beaulieu 2001，Marine Biology',u:'https://link.springer.com/article/10.1007/s002270000500'},{t:'NOAA：玻璃海綿',u:'https://oceanservice.noaa.gov/facts/glass-sponge.html'},{t:'FAO 印度洋深海海綿圖鑑',u:'https://zenodo.org/records/1204881'}]});

// ================= 3 三腳架魚 =================
SEA.add({id:'tripod-fish',name:'三腳架魚',latin:'Bathypterois grallator',depth:4500,range:'878–4,720 公尺',size:'體長最長約 43 公分',len:200,move:'sit',tag:'踩著三根高蹺等吃飯',
draw(c,t){shadow(c,-5,1,72,.4);c.save();c.translate(4,-62);tripod(c,t,1);c.restore()},
pages:[
{h:'自備三根高蹺',p:'兩片腹鰭加上尾鰭下緣，各拉出一根超長的鰭條，最長可到一公尺左右。游泳時鰭條軟軟拖在後面，停下來卻硬得能撐起全身。',tip:'按住，讓牠降落',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.86;const on=m.inside?m.down:mod(t,8)<4.4;s.k=K((s.k||0)+d*(on?1:-1)*.9,0,1);const e=s.k*s.k*(3-2*s.k);s.x=(s.x||0)+d*(1-e)*110*u;back(c,w,h,t,PAL.teal,{y:h*.75,scroll:s.x});const z=2*u,x=w*.52,y=L(h*.36+sin(t*1.6)*8*u,gy-62*z,e);shadow(c,x-10*u,gy+2*u,150*u,.18+.35*e);
 if(e>.75&&e<1)for(const q of[[50,1],[-95,2],[27,3]])for(let i=0;i<4;i++)soft(c,x+q[0]*z+(i-1.5)*13*u,gy-6*u*sin(e*9),15*u,9*u,'220,214,176',.6);
 at(c,x,y,z,()=>tripod(c,t,e));if(e>.95){ln(c,[[x+128*u,gy],[x+128*u,gy-124*u]],2.4*u,'#ffe9ab');for(const q of[0,-124])ln(c,[[x+119*u,gy+q*u],[x+137*u,gy+q*u]],2.4*u,'#ffe9ab')}
 snow(c,w,h,t,30,-14-60*(1-e),8);S.text(c,e>.6?'硬梆梆':'軟趴趴',w*.18,h*.16,20*u+2,e>.6?'#ffe9ab':'#c8f4f2')}},
{h:'用鰭摸晚餐',p:'牠的視力非常差，索性面向海流站好，把長長的胸鰭張開當天線。小型甲殼動物漂過來碰到鰭，牠就知道該張嘴了。',tip:'把小蟲趕到鰭上',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.88,z=2.05*u,x=w*.36,by=gy-62*z;back(c,w,h,t,PAL.teal,{y:h*.78,seed:4,bx:.35});if(!s.a){s.a=[];for(let i=0;i<9;i++)s.a.push({x:w*(.6+R(i)*.7),y:h*(.12+R(i+3)*.5),st:0});s.n=0;s.hit=0;s.eat=0}s.hit=max(0,s.hit-d*1.5);s.eat=max(0,s.eat-d*2.5);
 for(let i=0;i<10;i++){const X=mod(R(i+2)*w*1.4-t*95*u,w*1.4)-w*.2,Y=h*(.1+R(i+6)*.62);ln(c,[[X,Y],[X+35*u,Y+4*u*sin(t*2+i)],[X+85*u,Y]],2*u,'rgba(190,246,244,.22)')}
 shadow(c,x,gy+2*u,150*u,.5);if(s.hit)S.glowDot(c,x+34*z,by-34*z,75*u,'255,226,130',.6*s.hit);at(c,x,by,z,()=>tripod(c,t,1,{hit:s.hit,hi:s.n,eat:s.eat}));
 for(let i=0;i<9;i++){const a=s.a[i];if(!a.st){let vx=-52*u,vy=sin(t*2+i)*14*u;if(m.inside){const dx=a.x-m.x,dy=a.y-m.y,D=hypot(dx,dy)||1;if(D<110*u){vx+=dx/D*(120*u-D)*1.7;vy+=dy/D*(120*u-D)*1.7}}a.x+=vx*d;a.y=K(a.y+vy*d,h*.05,h*.8);const hx=(a.x-x)/z-30,hy=(a.y-by)/z;if(hypot(hx,hy)<56&&hy<-14&&hx>-30){a.st=1;a.q=0;a.x0=a.x;a.y0=a.y;s.hit=1}else if(a.x<-30)a.x=w+30*u+R(i+s.n)*w*.3}else{a.q+=d*1.3;const f=min(1,a.q);a.x=L(a.x0,x+72*z,f)+sin(f*PI)*38*u;a.y=L(a.y0,by+2*z,f)-sin(f*PI)*20*u;if(f>.7)s.eat=1;if(f>=1){a.st=0;s.n++;a.x=w*(1.05+R(i+s.n)*.3);a.y=h*(.12+R(i+s.n*3)*.5)}}
  pod(c,a.x,a.y,1.25*u*(a.st?1-.4*a.q:1),t+i,PI+sin(t*2+i)*.3,a.st?.6:0)}
 if(s.hit>.2)S.text(c,'摸到了',x+34*z,by-66*z+5*u,18*u+2,'#fff0ae');snow(c,w,h,t,24,-70,5);badge(c,'吃到 '+s.n+' 隻',w*.85,h*.1,15*u+2)}},
{h:'碰到誰都可以',p:'深海又黑又空，要遇到同類不容易。三腳架魚每一隻都同時有卵巢和精巢，繁殖時把精子和卵子都放進海水裡，不必挑對方的性別。',tip:'把右邊那隻拉過來',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.88,z=1.18*u;back(c,w,h,t,PAL.teal,{y:h*.78,seed:9,bx:.42});const X1=w*.27,tg=m.inside?K(m.x,w*.6,w*.92):w*(.76-.16*sin(t*.7));s.x=L(s.x==null?w*.84:s.x,tg,min(1,d*3));const mv=min(1,abs(tg-s.x)/(40*u)),near=K((w*.76-s.x)/(w*.13),0,1);s.f=(s.f||0)+d*near;
 shadow(c,X1,gy,90*u);shadow(c,s.x,gy,90*u);at(c,X1,gy-62*z,z,()=>tripod(c,t,1));at(c,s.x,gy-62*z-mv*8*u,[-z,z],()=>tripod(c,t+2,1-.35*mv));
 const sym=(x,y,r,col,ml)=>{c.save();c.translate(x,y);c.lineWidth=r*.3;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.arc(0,0,r*.55,0,TAU);c.stroke();c.beginPath();if(ml){c.moveTo(r*.4,-r*.4);c.lineTo(r,-r);c.moveTo(r*.45,-r);c.lineTo(r,-r);c.lineTo(r,-r*.45)}else{c.moveTo(0,r*.55);c.lineTo(0,r*1.35);c.moveTo(-r*.35,r);c.lineTo(r*.35,r)}c.stroke();c.restore()};
 for(const X of[X1,s.x]){const y=gy-150*z+sin(t*2+X*.001)*4*u;sh(c,[[X-34*u,y],[X-22*u,y-23*u],[X+22*u,y-23*u],[X+34*u,y],[X+22*u,y+23*u],[X,y+24*u],[X-22*u,y+23*u]],'rgba(244,252,246,.93)');ell(c,X,y+32*u,5*u,4*u,0,'rgba(244,252,246,.9)');sym(X-14*u,y-3*u,13*u,'#e25f86',0);sym(X+13*u,y+3*u,13*u,'#2f86b8',1)}
 if(near>.02){const cx=(X1+s.x)/2;soft(c,cx,h*.55,110*u,95*u,'255,190,190',.4*near);for(let i=0;i<54;i++){const q=mod(t*.22+R(i),1),e=i%2?1:-1,sx=e<0?X1-10*u:s.x+10*u,a=R(i+20)*TAU,X=L(sx,cx+cos(a+t*.5)*62*u*R(i+4),min(1,q*1.8)),Y=L(gy-54*z,h*.5+sin(a+t*.5)*62*u*R(i+7),min(1,q*1.8)),al=near*sin(q*PI);c.globalAlpha=al;if(i%3){ell(c,X,Y,2.4*u,1.8*u,a+t*3,'#e4fbff');ln(c,[[X,Y],[X-5*u,Y+sin(t*9+i)*2.5*u],[X-10*u,Y]],1.1*u,'#c8f1ff')}else{ell(c,X,Y,5.6*u,5.6*u,0,rg(c,X-1.5*u,Y-2*u,7*u,'#fff3dc','#ffac8f','#d5586f'))}c.globalAlpha=1}}
 snow(c,w,h,t,22);S.text(c,near>.4?'配對成功':'有人在嗎',w*.5,h*.1,19*u+2,near>.4?'#ffd9cc':'#d5f5f2')}}],
src:[{t:'FishBase：Bathypterois grallator',u:'https://www.fishbase.se/summary/9136'},{t:'Wikipedia：Bathypterois grallator',u:'https://en.wikipedia.org/wiki/Bathypterois_grallator'}]});

// ================= 4 圓鱗突吻鱈 =================
SEA.add({id:'abyssal-grenadier',name:'圓鱗突吻鱈',latin:'Coryphaenoides armatus',depth:4900,range:'282–5,180 公尺',size:'成魚常見 20–40 公分，最長 102 公分',len:280,move:'swim',tag:'聞著味道來吃屍體',
draw(c,t){gren(c,t)},
pages:[
{h:'屍體一到就聞到',p:'成魚靠嗅覺覓食。屍體的氣味被海流拉成一條長長的味道，牠順著找過來。科學家在 4,100 公尺放餌，第一隻平均 15 到 25 分鐘就到。',tip:'拖動餌，牠會跟過來',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t);back(c,w,h,t,PAL.dusk,{y:h*.78,bx:.75});const tx=m.inside?K(m.x,w*.45,w*.9):w*.78,ty=m.inside?K(m.y,h*.2,h*.74):h*(.5+.2*sin(t*.5));if(s.x==null){s.x=-w*.1;s.y=h*.3;s.bx=tx;s.by=ty;s.e=0;s.tr=[];s.a=0;for(let i=0;i<46;i++)s.tr.push({q:i/46,y:ty,x:tx})}s.bx=L(s.bx,tx,min(1,d*5));s.by=L(s.by,ty,min(1,d*5));
 for(const p of s.tr){p.q+=d*.2;if(p.q>1){p.q-=1;p.y=s.by;p.x=s.bx}const X=p.x-p.q*w*.95,Y=p.y+sin(p.q*13-t*1.2)*(10+44*p.q)*u;soft(c,X,Y,(16+46*p.q)*u,(12+26*p.q)*u,'232,196,96',.42*(1-p.q)+.04)}
 const mx=s.bx-128*u,D=hypot(mx-s.x,s.by-s.y),near=D<34*u;s.e=K(s.e+d*(near?1.6:-2),0,1);const v=near?2:1.15;s.x+=(mx-s.x)*min(1,d*v*.7);const zig=near?0:sin(t*2.6)*34*u*min(1,D/(120*u));s.y+=(s.by+zig-s.y)*min(1,d*v);
 // 屍體：一條半剩骨頭的魚
 at(c,s.bx,s.by+sin(t)*2*u,1.15*u,()=>{sh(c,[[-46,0],[-34,-14],[-8,-19],[14,-13],[16,12],[-8,17],[-34,12]],lg(c,0,-20,0,18,'#e6eef0','#9fb4bf','#5d7288'),()=>{soft(c,-20,-11,26,5,'255,255,255',.8)});ln(c,[[10,0],[36,0],[62,1]],4,'#fff4dc');for(let i=0;i<6;i++)ln(c,[[20+i*6.5,-13+i*1.5],[17+i*6.5,0],[20+i*6.5,13-i*1.5]],2.4,'#f7e6c6');sh(c,[[60,0],[80,-15],[74,0],[80,15]],'#b9c6c8');ln(c,[[-32,-10],[-26,-4]],2,'#33445a');ln(c,[[-26,-10],[-32,-4]],2,'#33445a');ln(c,[[-45,3],[-37,5]],1.6,'#33445a')});
 at(c,s.x,s.y,1.12*u,()=>gren(c,t,{amp:near?.5:1.2,mouth:s.e*(.5+.5*sin(t*9))}));if(!near)for(let i=0;i<3;i++){const q=mod(t*.8+i/3,1);c.beginPath();c.arc(s.x+110*u,s.y-3*u,(6+q*22)*u,-.7,.7);c.strokeStyle=`rgba(255,226,130,${.8*(1-q)})`;c.lineWidth=2.4*u;c.stroke()}
 snow(c,w,h,t,24,-40,6);S.text(c,s.e>.4?'開動':'好香',s.x+60*u,s.y-(76*u),18*u+2,'#ffe9a8')}},
{h:'下巴掛著味覺',p:'太靠近時，光用鼻子反而找不準。牠改用下巴那根鬚碰碰泥地，鬚能感覺觸碰，也能嘗味道。成魚的鬚神經約有兩萬條軸突。',tip:'把食物移到鬚旁邊',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.82;const fy=back(c,w,h,t,PAL.dusk,{y:gy-14*u,seed:6,bx:.6});const z=3.5*u,hx=w*.5-78*z,hy=h*.36+sin(t*1.2)*5*u,bx=hx+79*z,by=hy+15*z,fx=m.inside?K(m.x,w*.08,w*.94):w*(.5+.36*sin(t*.8));s.fx=L(s.fx==null?fx:s.fx,fx,min(1,d*6));const D=abs(s.fx-bx),on=K(1-(D-26*u)/(40*u),0,1);s.k=L(s.k||0,on,min(1,d*7));
 for(let i=0;i<5;i++)soft(c,w*(.1+i*.2)+sin(t*.6+i)*22*u,h*(.55+.12*sin(i*2+t*.4)),100*u,46*u,'226,190,92',.17);
 shadow(c,w*.42,gy+16*u,230*u,.5);const rx=K((s.fx-bx)/z,-20,20),ty=(gy-6*u-hy)/z,sw=sin(t*2.2)*13*(1-s.k)+rx*s.k;
 at(c,hx,hy,z,()=>gren(c,t*.6,{amp:.25,mouth:s.k*.75,barb:[[78,15+s.k*7],[79+sw*.2,L(15,ty,.4)],[79+sw*.7,L(15,ty,.75)],[79+sw,ty]]}));
 for(let i=0;i<13;i++){const q=.15+i/15,x=bx+sw*z*q*q,y=L(hy+15*z,gy-6*u,q),k=s.k*(.5+.5*sin(t*11-i*1.1));ell(c,x+(i%2?3:-3)*u,y,2.8*u,2.8*u,0,'#ffc0a2');if(k>.05)S.glowDot(c,x,y,20*u*k,'255,214,110',.8)}
 const bite=s.k*4*u*sin(t*14);ell(c,s.fx,gy+10*u,34*u,8*u,0,'rgba(20,20,30,.35)');shrimp(c,s.fx,gy-8*u+bite*.4,1.8*u,s.k>.4?t*3:t*.4,sin(t*3)*.08*s.k);for(let i=0;i<4;i++)ell(c,s.fx+(i-1.5)*18*u,gy+8*u,13*u,6*u,0,'#83765a');
 snow(c,w,h,t,18,-10,6);if(s.k>.5)S.text(c,'有味道',K(s.fx+92*u,60*u,w-52*u),gy-70*u,20*u+2,'#ffe9a8');else S.text(c,'在哪裡',w*.82,h*.3+sin(t*3)*4*u,20*u+2,'#dfe6e2')}},
{h:'長大就換菜單',p:'小時候牠比較靠眼睛，專吃海底的甲殼類和海參這些小動物。長大後鼻子接手，菜單也換成中層的魚、烏賊這類頭足類，還有海膽。',tip:'左右滑，看牠長大',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.8;back(c,w,h,t,PAL.dusk,{y:gy-20*u,seed:8,bx:.5});const tg=m.inside?K((m.x/w-.12)/.76,0,1):.5-.5*cos(t*.6);s.k=L(s.k==null?0:s.k,tg,min(1,d*4));const k=s.k,z=L(.62,1.72,k)*u,y=h*.4+sin(t*1.3)*6*u,x=w*L(.42,.4,k);
 const J=1-K(k*2.2-.5,0,1),A=K(k*2.2-.9,0,1);
 if(J>0){c.save();c.globalAlpha=J;c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(x+79*z,y-4*z);c.lineTo(x+270*u,y-26*u);c.lineTo(x+270*u,y+130*u);c.closePath();c.fillStyle=lg(c,x+70*z,0,x+270*u,0,'rgba(170,236,255,.45)','rgba(170,236,255,0)');c.fill();c.restore()}
 if(A>0)for(let i=0;i<9;i++){const q=mod(t*.25+i/9,1);soft(c,L(w*.98,x+96*z,q),L(h*.24,y,q)+sin(q*9+t)*13*u,34*u*(1-.5*q),19*u*(1-.5*q),'240,204,100',.5*A*sin(q*PI))}
 at(c,x,y,z,()=>gren(c,t*L(1.5,1,k),{mouth:.35+.35*sin(t*4)}));
 c.globalAlpha=J;for(let i=0;i<4;i++)shrimp(c,w*(.6+i*.1)+sin(t+i)*7*u,gy+(4+i%2*22)*u,1.05*u,t+i,0);at(c,w*.87,gy+34*u,.4*u,()=>pig(c,t,{walk:.3}));c.globalAlpha=A;
 if(A>0){at(c,w*.82,h*.25+sin(t*2)*8*u,[-1.15*u,1.15*u],()=>{// 烏賊
   for(let i=0;i<8;i++)ln(c,[[22,-6+i*1.7],[38,-10+i*2.8+sin(t*4+i)*3],[55,-14+i*4+sin(t*4+i+1)*5]],3,i%2?'#ff9c8f':'#c9486b');sh(c,[[-44,0],[-30,-20],[-16,-10],[-16,10],[-30,20]],'#c9486b');sh(c,[[-46,0],[-20,-12],[14,-11],[28,-7],[28,7],[14,11],[-20,12]],lg(c,0,-13,0,13,'#ffd3bd','#ef6f7c','#8a2c5c'),()=>{for(let i=0;i<20;i++)ell(c,-38+R(i)*60,-10+R(i+5)*20,1.7,1.7,0,'rgba(130,20,70,.5)');soft(c,-8,-8,26,4,'255,255,255',.7)});ell(c,20,1,5.4,5.4,0,'#fff2c8');ell(c,21,1,3.2,3.2,0,'#140c20');ell(c,22,-.4,1.1,1.1,0,'#fff')});
  at(c,w*.8,h*.56+sin(t*2+2)*6*u,[-u,u],()=>{sh(c,[[-30,0],[-46,-12+sin(t*7)*3],[-41,0],[-46,12+sin(t*7)*3]],'#6d97b4');sh(c,[[34,1],[20,-11],[-6,-12],[-32,-2],[-32,3],[-6,11],[20,11]],lg(c,0,-12,0,12,'#e9f7f6','#7eaac4','#30507a'),()=>soft(c,4,-8,24,4,'255,255,255',.9));for(let i=0;i<5;i++)S.glowDot(c,-18+i*9,8,5,'160,230,255',.8);ell(c,23,-2,5,5,0,'#f7f2cf');ell(c,24,-2,3.1,3.1,0,'#0e1020');ell(c,25,-3.2,1,1,0,'#fff')});
  const ux=w*.68,uy=gy+22*u;for(let i=0;i<17;i++){const a=-PI*(i/16);ln(c,[[ux+cos(a)*13*u,uy+sin(a)*10*u],[ux+cos(a)*30*u,uy+sin(a)*27*u]],2.4*u,i%2?'#c96a94':'#8a3f72')}ell(c,ux,uy,17*u,12*u,0,rg(c,ux-4*u,uy-6*u,20*u,'#f3a6bd','#9c4478','#4a1e50'))}
 c.globalAlpha=1;snow(c,w,h,t,20);const X0=w*.14,W=w*.72,Y=h*.93;bar(c,X0,Y-5*u,W,10*u,k,'#ffd27a');ell(c,X0+W*k,Y,11*u,11*u,0,rg(c,X0+W*k-3*u,Y-3*u,14*u,'#fff','#ffc55c','#b5702c'));S.text(c,k<.4?'靠眼睛':k>.6?'靠鼻子':'轉大人',w*.16,h*.12,20*u+2,'#ffe9a8')}}],
src:[{t:'FishBase：Coryphaenoides armatus',u:'https://www.fishbase.se/summary/5127'},{t:'Bailey 等 2007，鬚的味覺與觸覺',u:'https://eprints.gla.ac.uk/4787'},{t:'Priede 等 1994，4,100 公尺放餌實驗',u:'https://doi.org/10.4319/lo.1994.39.2.0279'},{t:'Wikipedia：Abyssal grenadier',u:'https://en.wikipedia.org/wiki/Abyssal_grenadier'}]});

// ================= 5 夢海鼠 =================
SEA.add({id:'swimming-sea-cucumber',name:'夢海鼠',latin:'Enypniastes eximia',depth:5300,range:'標本採到 6,151 公尺深',size:'約 11–25 公分',len:170,move:'drift',tag:'會游泳的透明海參',
draw(c,t){c.save();c.translate(-8,8);c.rotate(-.12+sin(t*1.2)*.05);enyp(c,t);c.restore()},
glow(c,t){c.save();c.translate(-8,8);c.rotate(-.12+sin(t*1.2)*.05);S.glowDot(c,0,0,95,'70,150,255',.18);const q=mod(t*.32,1)*190-50;sparks(c,t,(x,y,i)=>.22+.12*sin(t*2+i)+.8*Math.exp(-Math.pow((hypot(x-50,y+20)-q)/17,2)));c.restore()},
pages:[
{h:'吃飽就起飛',p:'多數海參一輩子趴在海底，夢海鼠卻有一圈像蹼的膜，拍一拍就能離地。牠降落後趕快吞幾口泥，觀察到最長約 64 秒就又飛走。',tip:'按住起飛，放開降落',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.8,z=1.35*u;const on=m.inside?m.down:mod(t,9)<4;if(s.y==null){s.y=h*.4;s.v=0;s.g=.4;s.x=0;s.ph=0}s.v+=(on?-190:95)*u*d;s.v*=1-min(1,d*1.7);s.y+=s.v*d;const fl=gy-38*z,land=s.y>=fl-4*u;if(s.y>fl){s.y=fl;s.v=0}if(s.y<h*.25){s.y=h*.25;s.v=max(0,s.v)}s.g=K(s.g+d*(land?.35:-.05),0.1,1);s.x+=d*(land?4:55)*u;s.ph+=d*(on?7:land?1:2.4);
 back(c,w,h,t,PAL.red,{y:gy-10*u,scroll:s.x});const x=w*.48,al=K((s.y-h*.25)/(fl-h*.25),0,1);shadow(c,x,gy+6*u,L(50,110,al)*u,.2+.4*al);
 if(land)for(let i=0;i<6;i++)soft(c,x+(50+i*12)*u+sin(t*2+i)*6*u,gy-3*u-mod(t*12+i*7,20)*u,16*u,10*u,'214,204,232',.35);
 at(c,x,s.y,z,()=>{c.rotate(land?.28:-.18+s.v*.0012/u);enyp(c,t,{flap:sin(s.ph)*(on?1.5:.7),gut:s.g})});
 if(on)for(let i=0;i<4;i++){const q=mod(t*.9+i/4,1);ln(c,[[x-(70+i*8)*u,s.y+(40+q*60)*u],[x-(40+i*10)*u,s.y+(50+q*60)*u],[x-(10-i*14)*u,s.y+(42+q*60)*u]],2.2*u,`rgba(214,214,255,${.5*(1-q)})`)}
 snow(c,w,h,t,30,-20,on?24:7);S.text(c,land?'趕快吃':on?'起飛':'降落中',w*.83,h*.14,20*u+2,'#ffd5d2');bar(c,w*.06,h*.9,w*.24,13*u,s.g,'#c98658');S.text(c,'肚子',w*.06+w*.12,h*.85,13*u+2,'#ffe3cb')}},
{h:'碰哪裡亮哪裡',p:'牠的凍狀皮膚裡有幾百顆會發光的小顆粒，被碰到才會點亮。輕輕一碰，光就從那個點往外擴散，像水波一樣流過全身。',tip:'輕輕摸牠一下',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),z=2*u,x=w*.47,y=h*.54+sin(t*1.1)*7*u;S.bg(c,w,h,['#050a22','#0c1a48','#1c2a66','#2f2a5e']);soft(c,x,y,w*.45,h*.45,'70,90,200',.4);soft(c,w*.1,h*.9,w*.4,h*.35,'140,50,130',.35);soft(c,w*.95,h*.1,w*.35,h*.3,'30,130,170',.3);
 if(!s.w){s.w=[];s.lt=-9;s.i=0}let px=(m.x-x)/z,py=(m.y-y)/z;if(!m.inside){px=cos(t*1.3)*38;py=sin(t*1.7)*24}const inn=hypot(px/62,py/46)<1;if(inn&&t-s.lt>.75){s.lt=t;s.w.push({x:px,y:py,a:0});if(s.w.length>4)s.w.shift()}for(const q of s.w)q.a+=d;s.w=s.w.filter(q=>q.a<3);
 snow(c,w,h,t,34,-8,6);at(c,x,y,z,()=>{c.globalAlpha=.94;enyp(c,t);c.globalAlpha=1;c.globalCompositeOperation='lighter';if(s.w.length){for(const q of s.w)S.glowDot(c,q.x,q.y,26+q.a*30,'90,200,255',.5*(1-q.a/3));sparks(c,t,(X,Y)=>{let k=.02;for(const q of s.w){const r=hypot(X-q.x,Y-q.y),f=q.a*58;k+=(r<f?.45*Math.exp(-(f-r)/45):0)*(1-q.a/3)+.9*Math.exp(-Math.pow((r-f)/11,2))*(1-q.a/3)}return k},120)}});
 const HX=x+px*z,HY=y+py*z;if(inn||m.inside){ln(c,[[HX+130*u,HY+150*u],[HX+60*u,HY+66*u],[HX+5*u,HY+6*u]],15*u,'rgba(255,224,196,.9)');ell(c,HX+4*u,HY+5*u,8.5*u,8.5*u,0,'#ffe8d4');ell(c,HX+1*u,HY+1*u,4*u,3*u,-.8,'#fff8f0')}
 S.text(c,inn?'亮了':'碰碰看',w*.86,h*.12,20*u+2,'#c4f0ff')}},
{h:'把皮丟給敵人',p:'咬得太用力，牠脆弱的皮會整片脫落，變成一團發光的雲。研究者認為這像防盜警報，讓攻擊者被更大的獵食者看見。在實驗室裡，皮很快就長回來。',tip:'點一下，讓大魚咬牠',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t);back(c,w,h,t,PAL.red,{y:h*.86,seed:3,bx:.65});if(s.q==null){s.q=9;s.c=m.clicks;s.au=2}s.q+=d;s.au+=d;if((m.clicks>s.c&&s.q>1)||(!m.inside&&s.au>8.5)){s.q=0;s.au=0}s.c=m.clicks;const q=s.q,bit=q>.55,b=q-.55,g=bit?K(1-(b-3.6)/2,0,1):0,big=bit?K((b-1)/1.3,0,1)*K((6-b)/1.4,0,1):0;
 // 後方更大的獵食者
 if(big>0){c.save();c.globalAlpha=big;const X=w*L(-.35,.1,big),Y=h*.38;at(c,X,Y,2.9*u,()=>{sh(c,[[92,-6],[70,-38],[20,-52],[-40,-44],[-90,-20],[-90,24],[-30,48],[30,46],[62,34],[84,24],[60,14]],lg(c,-40,0,92,0,'#111a44','#26397a','#4f6cae'));for(let i=0;i<8;i++)sh(c,[[62+i*3.6,13-i*2.3],[66+i*3.4,9.5-i*2.2],[65+i*3.7,18-i*2.3]],'#eef6ff');S.glowDot(c,50,-20,24,'255,220,110',.6);ell(c,50,-20,8.5,8.5,0,'#ffe07a');ell(c,52,-19,4.2,5.4,0,'#0b0c20');ell(c,54,-22,1.6,1.6,0,'#fff')});c.restore()}
 const flee=bit?K(b/2.2,0,1)*K((7.4-b)/1.4,0,1):0,ex=w*L(.7,.87,flee),ey=h*L(.5,.28,flee)+sin(t*1.5)*6*u,sk=bit?K((b-3.5)/3,0,1):1;
 let gx=w*L(.15,.34,K(q/.55,0,1)),gy2=h*.56;if(bit){gx=w*L(.34,.38,min(1,b))+(g>.2?sin(t*17)*3*u:0);if(b>4)gx=w*L(.38,.15,K((b-4)/2.4,0,1))}
 at(c,ex,ey,(w<400?.95:1.05)*u,()=>{c.rotate(-.15-.3*flee);enyp(c,t*(1+flee),{skin:sk,flap:sin(t*(2.4+5*flee))});if(sk<.95){c.globalAlpha=.35*(1-sk);soft(c,-8,0,58,42,'255,228,224',.9);c.globalAlpha=1}});
 at(c,gx,gy2,1.0*u,()=>gren(c,t*(1+g),{mouth:q<.55?1:g*.7}));
 if(g>0){c.save();c.globalCompositeOperation='lighter';const fx=gx+84*u,fy=gy2-2*u;S.glowDot(c,fx,fy,190*u,'60,160,255',.5*g);for(let i=0;i<80;i++){const a=R(i)*TAU,r=Math.sqrt(R(i+33))*(40+60*min(1,b))*u,k=(.45+.45*sin(t*4+i))*g;S.glowDot(c,fx+cos(a+b*.1)*r*(i%3?1:1.5),fy+sin(a+b*.1)*r*.7,(5+R(i+5)*7)*u,'130,228,255',k)}c.restore()}
 snow(c,w,h,t,24);S.text(c,!bit?(q<.55?'咬':'獵人靠近'):b<1?'皮給你':b<4.5?'糟糕被看見':'皮長回來了',w*.5,h*.11,20*u+2,g>.3?'#c4f0ff':'#ffd5d2')}}],
src:[{t:'Robison 1992，JMBA：發光研究',u:'https://cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/bioluminescence-in-the-benthopelagic-holothurian-enypniastes-eximia/2F72BF0FE0787ADD9636CEAEC2D4D3AF'},{t:'GBIF：6,151 公尺採到的標本',u:'https://www.gbif.org/occurrence/6324258953'},{t:'Wikipedia：Enypniastes',u:'https://en.wikipedia.org/wiki/Enypniastes'}]});

// ================= 6 海豬 =================
SEA.add({id:'sea-pig',name:'深海海豬',latin:'Scotoplanes',depth:5700,range:'1,000–6,000 公尺',size:'最長約 17 公分',len:130,move:'sit',tag:'長了一排腿的粉紅海參',
draw(c,t){shadow(c,2,1,82,.42);pig(c,t)},
pages:[
{h:'把肚子撐離爛泥',p:'一般海參的管足短短的，藏在肚子下面。海豬的管足又長又粗，像踩高蹺，把圓滾滾的身體撐在軟泥上方，再一步一步往前走。',tip:'按住，把腿拉長',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.82;const on=m.inside?m.down:mod(t,8)>3.4;s.k=L(s.k||0,on?1:0,min(1,d*3.5));const k=s.k,z=2.1*u;s.x=(s.x||0)+d*k*62*u;s.ph=(s.ph||0)+d*(.8+k*3.4);back(c,w,h,t,PAL.plum,{y:h*.72,scroll:s.x});const x=w*.47;
 for(let i=0;i<14;i++){const X=x-75*u-mod(s.x+i*34*u,480*u);if(X>-20)ell(c,X,gy+(i%2?5:-5)*u,9*u,3.4*u,0,`rgba(40,24,54,${.45*k})`)}
 shadow(c,x,gy+3*u,170*u,.5);at(c,x,gy+(1-k)*17*u,z,()=>pig(c,t,{leg:L(.22,1.12,k),walk:k,ph:s.ph}));
 if(k<.95){c.globalAlpha=1-k;const p=[];for(let i=0;i<=12;i++)p.push([x-200*u+i*33*u,gy-(12+9*sin(i*1.7)+16*sin(i/12*PI))*u]);p.push([x+215*u,gy+50*u],[x,gy+62*u],[x-215*u,gy+50*u]);sh(c,p,lg(c,0,gy-34*u,0,gy+60*u,'#bd9b88','#8d6d70','rgba(110,84,98,0)'));for(let i=0;i<5;i++)ell(c,x+(i-2)*66*u,gy-12*u+sin(t*2+i)*2*u,9*u,4*u,0,'rgba(255,230,210,.35)');c.globalAlpha=1}
 snow(c,w,h,t,26);S.text(c,k>.6?'走得輕鬆':'陷進去了',w*.82,h*.13,20*u+2,'#ffe2dc')}},
{h:'天上掉下來的飯',p:'牠們撥開泥巴，找從上層沉下來的新鮮有機碎屑吃。碰到大餐更熱鬧，沉到海底的鯨魚遺骸旁，曾拍到一大群海豬圍著吃。',tip:'點一下，丟一團食物',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.7;back(c,w,h,t,PAL.plum,{y:gy-26*u,seed:6,bx:.35});if(!s.p){s.p=[];for(let i=0;i<5;i++)s.p.push({x:w*(.08+i*.21),y:gy+(4+[8,62,26,84,44][i])*u,f:1,ph:i});s.f=[];s.c=m.clicks;s.au=2}
 // 鯨骨
 c.save();c.translate(w*.62,gy-14*u);c.scale(u,u);soft(c,0,8,220,26,'20,10,40',.5);for(let i=0;i<9;i++){const x=-60+i*27,H=(92-abs(i-3)*9);tap(c,[[x,-8],[x-16,-H*.6],[x+2,-H],[x+24,-H*.92]],9,4,lg(c,0,-H,0,0,'#efe2d2','#a78fa0'))}ln(c,[[-80,-4],[60,-10],[190,-2]],17,'#b7a0a8');for(let i=0;i<12;i++)ell(c,-76+i*24,-9+abs(i-5)*.6,9,10,0,rg(c,-79+i*24,-13,13,'#fff4e2','#cdb6b2','#85708a'));sh(c,[[-84,2],[-96,-42],[-138,-50],[-190,-22],[-228,4],[-160,8]],lg(c,0,-50,0,8,'#fbeedd','#c9b1b0','#7d6888'),()=>{soft(c,-130,-38,40,9,'255,255,255',.7)});ell(c,-116,-20,12,10,.3,'#3a2850');c.restore();
 s.au+=d;const drop=m.clicks>s.c;if(drop||(!m.inside&&s.au>2.6)){s.au=0;s.f.push({x:drop?K(m.x,w*.08,w*.92):w*(.12+R(t|0)*.76),y:drop?min(m.y,gy):h*.08,g:gy+(18+R((t*3)|0)*70)*u,e:1});if(s.f.length>5)s.f.shift()}s.c=m.clicks;
 for(const f of s.f){f.y=min(f.g,f.y+130*u*d);const r=f.e*u;for(let i=0;i<13;i++)ell(c,f.x+(R(i)-.5)*42*r,f.y+(R(i+4)-.5)*17*r+sin(t*2+i)*u,(4+R(i+8)*7)*r,(3+R(i+8)*4)*r,0,['#9fc06a','#d7d08a','#6f8f5a'][i%3]);soft(c,f.x,f.y-3*u,34*r,16*r,'240,250,180',.35)}
 for(const p of s.p){let b=null,D=1e9;for(const f of s.f)if(f.e>.05){const e=abs(f.x-p.x);if(e<D){D=e;b=f}}let mv=.15;if(b){const dir=b.x>p.x?1:-1;if(D>70*u){p.x+=dir*58*u*d;p.f=dir;mv=1}else if(b.y>=b.g-1){b.e=max(0,b.e-d*.16);p.f=dir}const ty=b.g+((p.ph%3)-1)*13*u;p.y+=(ty-p.y)*min(1,d*.5)}p.g=L(p.g==null?1:p.g,p.f,min(1,d*6));p.w=mv}s.f=s.f.filter(f=>f.e>.06);
 const o=s.p.slice().sort((a,b)=>a.y-b.y);for(const p of o){const z=L(.55,.9,K((p.y-gy)/(90*u),0,1))*u;shadow(c,p.x,p.y+2*u,80*z);at(c,p.x,p.y,[z*(abs(p.g)<.15?.15:p.g),z],()=>pig(c,t+p.ph,{walk:p.w,ph:t*(p.w>.5?8:2)+p.ph}))}
 snow(c,w,h,t,34,-6,14);if(s.f.length)S.text(c,'開飯了',w*.14,h*.13,20*u+2,'#ffe9b8')}},
{h:'肚子底下有房客',p:'平原上沒地方躲，帝王蟹寶寶就抱著海豬走。平均 1.4 公分寬的小蟹，在調查裡有 96% 躲在海參身上，推測是為了避開獵食的魚。',tip:'移動大魚，嚇嚇小蟹',scene(c,w,h,t,m,s){const u=U(w,h),d=DT(s,t),gy=h*.86,z=2*u,x=w*.55;back(c,w,h,t,PAL.plum,{y:h*.76,seed:8,bx:.6});const fx=m.inside?m.x:w*(.5+.62*sin(t*.6)),fy=m.inside?min(m.y,h*.44):h*.2;s.fx=L(s.fx==null?-w*.2:s.fx,fx,min(1,d*2.6));s.fy=L(s.fy==null?h*.2:s.fy,fy,min(1,d*2.6));const v=fx-s.fx;s.dir=L(s.dir||1,v<-6*u?-1:v>6*u?1:(s.dir<0?-1:1),min(1,d*5));const D=hypot(s.fx-x,(s.fy-(gy-60*z))*.8),dg=K(1-(D-150*u)/(110*u),0,1);s.k=L(s.k||0,dg>.35?1:0,min(1,d*6));const k=s.k;
 c.save();c.globalAlpha=.96;at(c,s.fx,s.fy,[1.05*u*(abs(s.dir)<.15?.15:s.dir),1.05*u],()=>gren(c,t,{mouth:dg*.8}));c.restore();
 shadow(c,x,gy+3*u,170*u,.55);
 // 蟹從背上滑到肚子下
 const a=L(0,1,k),cx=x+L(-8,-8,a)*z+sin(a*PI)*-92*z*.9,cy=gy+L(-84,-13,a)*z+(1-k)*sin(t*3)*2*u,under=a>.5;if(under)crab(c,cx+sin(t*22)*1.2*u,cy,1.45*u,t*3,0);
 at(c,x,gy,z,()=>pig(c,t,{walk:.35,leg:1.12}));if(!under)crab(c,cx,cy+2*u,1.7*u,t,1-k);
 if(k>.6){for(const e of[-1,1])ell(c,cx+e*5*u,cy-19*u,4*u,4*u,0,'#fff'),ell(c,cx+e*5*u+K((s.fx-x)/(200*u),-1,1)*1.6*u,cy-20*u,2*u,2.2*u,0,'#1b1024')}
 snow(c,w,h,t,24);S.text(c,k>.5?'躲好別動':'安全了',w*.15,h*.62,20*u+2,k>.5?'#ffd0a6':'#ffe2dc')}}],
src:[{t:'MBARI：Sea pig',u:'https://www.mbari.org/animal/sea-pig/'},{t:'MBARI：搭海豬便車的帝王蟹寶寶',u:'https://www.mbari.org/young-king-crabs-found-hitchhiking-on-sea-pigs/'}]});
})();
