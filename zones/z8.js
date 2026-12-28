// z8 海溝 6,000–10,935 公尺
(function(){
const S=SEA,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,R=S.rnd,C=S.clamp,L=S.lerp;
// ───── 小工具 ─────
const lg=(c,x0,y0,x1,y1,...k)=>{const g=c.createLinearGradient(x0,y0,x1,y1);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g};
const rg=(c,x,y,r,...k)=>{const g=c.createRadialGradient(x,y,0,x,y,r);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g};
const ell=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),r,0,TAU)};
const tick=(s,t)=>{const d=s.last===undefined?.016:C(t-s.last,0,.05);s.last=t;return d};
const near=(s,m,w,h,t,ax,ay)=>{const tx=m.inside?m.x:ax,ty=m.inside?m.y:ay;if(s.px===undefined){s.px=tx;s.py=ty}s.px+=(tx-s.px)*.16;s.py+=(ty-s.py)*.16};
const clicked=(s,m)=>{const n=m.clicks-(s.cl===undefined?m.clicks:s.cl);s.cl=m.clicks;return n>0};
const fs=(w,h,k)=>Math.max(11,k*Math.min(w/640,h/420));
const line=(c,p,col,lw)=>{S.blob(c,p,false);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()};
// 海溝的水：深藍到紫黑，加一盞從上方照下來的燈
function water(c,w,h,t,lx=.5,a='#0d3044',b='#0a1c33',d='#150f24'){
 S.bg(c,w,h,[a,b,d]);
 const x=w*lx;c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<3;i++){const k=.16+.13*i,sw=sin(t*.25+i)*w*.02;c.fillStyle=lg(c,0,0,0,h,'rgba(120,205,215,.13)','rgba(80,150,190,0)');c.beginPath();c.moveTo(x-w*.05,-5);c.lineTo(x+w*.05,-5);c.lineTo(x+w*k+sw,h);c.lineTo(x-w*k+sw,h);c.fill()}
 c.restore()}
function snow(c,w,h,t,n=46,a=.5){for(let i=0;i<n;i++){const z=.4+R(i+9)*.9,x=(R(i)*w+sin(t*.4+i)*9+w)%w,y=(R(i+50)*h+t*9*z)%h;c.fillStyle=`rgba(214,232,236,${a*z*.55})`;ell(c,x,y,1.5*z*w/640+.4,1.1*z*w/640+.4,i);c.fill()}}
// 海底軟泥：三層丘、亮邊、顆粒
function mud(c,w,h,y,sx=0,k=['#8b7a6d','#5a4a4b','#2a2030']){
 const f=(x,q)=>sin((x+sx*q)/w*7+q*3)*h*.013+sin((x+sx*q)/w*17+q)*h*.006;
 for(let q=1;q<=3;q++){const y0=y-h*.045*(3-q);c.beginPath();c.moveTo(0,h);for(let i=0;i<=26;i++){const x=w*i/26;c.lineTo(x,y0+f(x,q))}c.lineTo(w,h);c.closePath();
  c.globalAlpha=q==3?1:.5+.15*q;c.fillStyle=lg(c,0,y0-h*.02,0,h,...(q==3?k:[k[1],k[2],k[2]]));c.fill();c.globalAlpha=1}
 for(let i=0;i<90;i++){const d=R(i+300),yy=y+h*.02+d*d*(h-y),x=((R(i)*w*1.2-sx*3)%(w*1.2)+w*1.2)%(w*1.2)-w*.1;c.fillStyle=i%3?`rgba(20,12,24,.32)`:`rgba(235,214,190,.28)`;ell(c,x,yy,(1+d*3)*w/640,(.6+d*1.2)*w/640);c.fill()}}
const vig=(c,w,h,a=.55)=>{const g=c.createRadialGradient(w/2,h*.5,h*.35,w/2,h*.5,w*.68);g.addColorStop(0,'rgba(4,4,16,0)');g.addColorStop(1,`rgba(4,4,16,${a})`);c.fillStyle=g;c.fillRect(0,0,w,h)};
const eye=(c,x,y,r,iris='#1b2036')=>{ell(c,x,y,r*1.5,r*1.5);c.fillStyle='rgba(120,70,90,.35)';c.fill();ell(c,x,y,r,r);c.fillStyle=rg(c,x-r*.2,y+r*.3,r*1.1,'#4a587c',iris,'#070914');c.fill();ell(c,x+r*.3,y-r*.38,r*.33,r*.33);c.fillStyle='#fff';c.fill();ell(c,x-r*.35,y+r*.4,r*.15,r*.15);c.fillStyle='rgba(255,255,255,.6)';c.fill()};

// ───── 獅子魚 ─────
// 身體輪廓：u 0=吻端 1=尾尖
const sfX=u=>96-196*u,sfW=(u,t)=>{const k=C((u-.28)/.72,0,1);return k*k*15*sin(u*7-t*4.2)};
const sfT=u=>{const a=C(u/.2,0,1);return 27*Math.sqrt(1-(1-a)*(1-a))*Math.pow(1-u,.95)*1.14+1.2},sfB=(u,f)=>{const a=C(u/.16,0,1);return (24+f*13*Math.exp(-Math.pow((u-.36)/.15,2)))*Math.sqrt(1-(1-a)*(1-a))*Math.pow(1-u,1.25)*1.2+1.1};
function sfPath(c,t,f,g=0){const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push([sfX(u),sfW(u,t)-sfT(u)-g])}for(let i=20;i>0;i--){const u=i/20;p.push([sfX(u),sfW(u,t)+sfB(u,f)+g])}S.blob(c,p,true)}
function sfFin(c,t,up,al=1){const a=up?.24:.42,p=[],q=[],e=1;for(let i=0;i<=16;i++){const u=L(a,e,i/16),k=sin(PI*Math.pow(i/16,.62)),y=sfW(u,t);const b=up?y-sfT(u)+2:y+sfB(u,.3)-2;p.push([sfX(u),b]);q.push([sfX(u)-6*k-(i==16?7:0),b+(up?-1:1)*(k*(up?15:12)+1.5+sin(u*26-t*6)*1.3)])}
 S.blob(c,p.concat(q.reverse()),true);c.fillStyle=lg(c,0,up?-42:0,0,up?0:36,...(up?['rgba(255,238,240,.75)','rgba(238,158,170,.5)']:['rgba(222,130,150,.5)','rgba(250,214,222,.62)']));c.globalAlpha=al;c.fill();
 c.strokeStyle='rgba(168,82,108,.42)';c.lineWidth=.55;c.beginPath();q.reverse();for(let i=1;i<16;i++)for(let j=0;j<2;j++){const k=j/2,n=Math.min(i+1,16);c.moveTo(L(p[i][0],p[n][0],k),L(p[i][1],p[n][1],k));c.lineTo(L(q[i][0],q[n][0],k),L(q[i][1],q[n][1],k))}c.stroke();c.globalAlpha=1}
function pect(c,t,x,y,s,al){c.save();c.translate(x,y);c.scale(s,s);c.rotate(.28+sin(t*2.1)*.16);const n=13,p=[[0,-8]];for(let i=0;i<=n;i++){const a=2.62-i/n*1.75,r=(i<9?34-Math.abs(i-3)*2.2:19+(i-9)*4)+sin(t*4-i*.6)*1.8;p.push([cos(a)*r,sin(a)*r-4])}p.push([5,3]);S.blob(c,p,true);c.globalAlpha=al;c.fillStyle=lg(c,0,-6,-12,36,'#f5b3b8','rgba(255,220,222,.86)','rgba(255,240,240,.62)');c.fill();c.strokeStyle='rgba(172,80,108,.55)';c.lineWidth=.8;c.beginPath();for(let i=1;i<=n;i++){c.moveTo(-1,-3);c.quadraticCurveTo(p[i][0]*.5+2,p[i][1]*.5,p[i][0]*.96,p[i][1]*.96)}c.stroke();c.strokeStyle='rgba(255,250,248,.6)';c.lineWidth=.9;S.blob(c,p.slice(1,n+2),false);c.stroke();c.globalAlpha=1;c.restore()}
function snail(c,t,o={}){const f=o.full||0,mo=o.mouth||0;c.lineJoin='round';
 c.save();pect(c,t+.6,38,4,.72,.55);c.restore();sfFin(c,t,true);sfFin(c,t,false);
 sfPath(c,t,f);c.fillStyle=lg(c,0,-32,0,32+f*8,'#fff5ef','#fbd3ce','#ec9fa5','#c46f86');c.fill();
 c.save();sfPath(c,t,f);c.clip();
 // 透出來的內臟
 c.fillStyle=rg(c,30,11,27,'rgba(222,86,88,.75)','rgba(214,84,96,.45)','rgba(214,84,96,0)');c.fillRect(-10,-20,70,60);
 ell(c,16,14+f*4,24+f*7,11+f*8,-.08);c.fillStyle=lg(c,0,4,0,30+f*8,'rgba(255,238,206,.9)','rgba(226,150,116,.8)');c.fill();
 if(f>0)for(let i=0;i<9*f;i++){ell(c,2+R(i)*32,10+R(i+20)*14+f*3,3.6,2.1,R(i+4)*3);c.fillStyle='rgba(222,120,60,.65)';c.fill()}
 ell(c,18,11+f*2,19+f*5,3.2,-.1);c.fillStyle='rgba(255,255,246,.4)';c.fill();
 // 肌節
 c.lineWidth=.8;for(let i=0;i<30;i++){const u=.4+i*.0195,x=sfX(u),y=sfW(u,t),a=sfT(u),b=sfB(u,f);c.strokeStyle=`rgba(188,88,112,${.34*(1-u*.5)})`;c.beginPath();c.moveTo(x-3,y-a);c.lineTo(x+3,y-a*.35);c.lineTo(x-2,y+1);c.lineTo(x+3,y+b*.5);c.lineTo(x-3,y+b);c.stroke()}
 const sp=[];for(let i=0;i<12;i++){const u=.34+i*.058;sp.push([sfX(u),sfW(u,t)])}line(c,sp,'rgba(255,246,238,.5)',2.2);
 // 頭部暗部、亮部
 c.fillStyle=lg(c,0,8,0,32,'rgba(150,50,90,0)','rgba(128,42,86,.42)');c.fillRect(-100,6,200,40);
 c.fillStyle=rg(c,66,-17,34,'rgba(255,255,255,.85)','rgba(255,250,244,.35)','rgba(255,250,244,0)');c.fillRect(20,-40,80,50);
 const hl=[];for(let i=0;i<14;i++){const u=.1+i*.06;hl.push([sfX(u),sfW(u,t)-sfT(u)*.76])}line(c,hl,'rgba(255,255,255,.55)',2.6);
 // 皮膚細點
 for(let i=0;i<60;i++){const u=.05+R(i)*.75;ell(c,sfX(u),sfW(u,t)+L(-sfT(u),sfB(u,f),R(i+70)),.5+R(i+3)*.6,.5);c.fillStyle=i%2?'rgba(255,255,255,.4)':'rgba(170,64,96,.28)';c.fill()}
 // 鰓蓋
 c.strokeStyle='rgba(168,64,90,.6)';c.lineWidth=1.3;c.beginPath();c.moveTo(48,-15);c.quadraticCurveTo(38,-5,45,5);c.stroke();c.fillStyle=rg(c,53,0,13,'rgba(232,92,104,.45)','rgba(232,92,104,0)');c.fillRect(38,-16,30,32);
 c.restore();
 // 嘴、頰、感覺孔
 if(mo>.03){ell(c,92,8,4+mo*4,3+mo*12,-.06);c.fillStyle=rg(c,91,8,14,'#31091f','#7d2844','#e08a95');c.fill();c.strokeStyle='#ffdcd8';c.lineWidth=2;c.stroke()}
 else{c.strokeStyle='#a34a66';c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(94,6);c.quadraticCurveTo(84,13,72,9.5);c.stroke();c.strokeStyle='rgba(255,240,236,.8)';c.lineWidth=1;c.beginPath();c.moveTo(92,9.5);c.quadraticCurveTo(84,15.5,73,12.3);c.stroke()}
 for(let i=0;i<6;i++){ell(c,87-i*7,16+i*.9-(i==0?2:0),1.1,.8);c.fillStyle='rgba(148,52,86,.6)';c.fill()}
 ell(c,87,-5,1.5,1);c.fillStyle='rgba(150,60,90,.7)';c.fill();
 ell(c,66,3,6,3.6);c.fillStyle='rgba(244,110,120,.3)';c.fill();eye(c,74,-7,3.9);
 pect(c,t,41,7,1,.95)}
function bones(c,t){ // 透視鏡底下的骨架
 c.lineCap='round';const B='rgba(208,246,255,.95)';
 sfPath(c,t,0);c.fillStyle='rgba(90,190,225,.2)';c.fill();c.strokeStyle='rgba(140,220,245,.55)';c.lineWidth=.8;c.stroke();
 for(let i=0;i<34;i++){const u=.33+i*.0195,x=sfX(u),y=sfW(u,t),r=2.6*(1.15-u);ell(c,x,y,1.45,r);c.fillStyle=B;c.fill();c.strokeStyle='rgba(185,236,252,.7)';c.lineWidth=.65;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x-3,y-sfT(u)*.6,x-7,y-sfT(u)*.98);c.moveTo(x,y+r);c.quadraticCurveTo(x-3,y+sfB(u,0)*.6,x-7,y+sfB(u,0)*.98);c.stroke()}
 // 頭骨：兩片薄板，中間留縫
 const pl=(p)=>{S.blob(c,p,true);c.fillStyle=lg(c,0,-28,0,10,'rgba(236,252,255,.95)','rgba(130,205,232,.65)');c.fill();c.strokeStyle='rgba(240,254,255,.9)';c.lineWidth=.7;c.stroke()};
 pl([[84,-13],[74,-22],[63,-25],[62,-19],[66,-14],[76,-11]]);pl([[53,-26],[41,-25],[33,-18],[33,-8],[42,-5],[50,-10],[52,-18]]);pl([[64,-2],[54,-3],[44,1],[42,10],[50,14],[60,10]]);
 for(let i=0;i<9;i++){ell(c,38+R(i)*13,-22+R(i+8)*14,1.3,.9,R(i)*3);c.fillStyle='rgba(20,70,110,.45)';c.fill()}
 c.strokeStyle=B;c.lineWidth=2.4;c.beginPath();c.moveTo(91,1);c.quadraticCurveTo(80,2,68,3);c.moveTo(90,10);c.quadraticCurveTo(76,17,57,12);c.stroke();ell(c,74,-7,6.4,6);c.strokeStyle='rgba(220,250,255,.9)';c.lineWidth=1.3;c.stroke();
 for(let i=0;i<9;i++){c.beginPath();c.moveTo(92-i*3,2.6);c.lineTo(91-i*3,5);c.moveTo(90-i*3,10.5+i*.4);c.lineTo(90-i*3,8.2+i*.4);c.lineWidth=.7;c.stroke()}
 for(let i=0;i<12;i++){const a=2.6-i*.13;c.beginPath();c.moveTo(40,8);c.lineTo(40+cos(a)*32,8+sin(a)*30);c.lineWidth=.8;c.strokeStyle='rgba(185,236,252,.75)';c.stroke()}
 const p=.55+.45*sin(t*4);S.glowDot(c,57.5,-22,17,'255,190,90',.75*p);line(c,[[61,-27],[57,-24],[59,-19],[55,-14],[57,-9]],`rgba(255,214,120,${.5+.5*p})`,1.6)}

// ───── 端足類 ─────
const HG={hi:'#fff3d0',a:'#f7cf8c',b:'#dd8f52',d:'#8d4534',leg:'#e5a566',eye:'#7d2c2a',bend:.95,th:25,an:30,lg:1};
const AL={hi:'#ffffff',a:'#eff0ee',b:'#c3c9d6',d:'#6c718f',leg:'#d9dce4',eye:'#a8412f',bend:.62,th:23,an:62,lg:1.32};
function amph(c,t,K,o={}){const N=14,P=[],w0=o.walk||1;let x=0,y=0,st=o.len||13.2,bend=K.bend+(o.curl||0)+sin(t*1.7)*.035;
 for(let i=0;i<=N;i++){const s=i/N,f=(s-.42)*2*bend+(s>.78?-(s-.78)*2.2:0);P.push([x,y,f,K.th*(.62+.55*sin(PI*C(s*.95+.12,0,1)))*(s>.72?1-(s-.72)*1.9:1)]);x-=cos(f)*st*(s>.8?.72:1);y+=sin(f)*st*.92}
 let mx=0,my=1e9;for(const p of P){mx+=p[0];my=Math.min(my,p[1])}mx/=P.length;c.save();c.translate(-mx+3,-my-24);c.lineCap='round';c.lineJoin='round';
 const at=(i,k)=>{const p=P[i];return[p[0]-sin(p[2])*p[3]*k,p[1]-cos(p[2])*p[3]*k]};
 const leg=(i,dir,len,ph,far,bas)=>{const b=at(i,-.62),q=sin(t*4*w0+ph)*.2,G=K.lg*len,a1=PI/2-dir*(.5+q),x1=b[0]+cos(a1)*G*.38,y1=b[1]+sin(a1)*G*.38,a2=PI/2-dir*(-.35+q*.5),x2=x1+cos(a2)*G*.4,y2=y1+sin(a2)*G*.4,a3=PI/2-dir*(.42-q),x3=x2+cos(a3)*G*.36,y3=y2+sin(a3)*G*.36;
  const col=far?K.d:K.leg;c.globalAlpha=far?.75:1;if(bas){ell(c,(b[0]+x1)/2,(b[1]+y1)/2,G*.25,G*.16,a1);c.fillStyle=lg(c,b[0],b[1],x1,y1,far?K.d:K.a,far?K.d:K.b);c.fill()}
  c.strokeStyle=col;c.lineWidth=G*.12;c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(x1,y1);c.stroke();c.lineWidth=G*.085;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.lineWidth=G*.05;c.beginPath();c.moveTo(x2,y2);c.quadraticCurveTo(x2+(x3-x2)*.6-dir*1.5,y2+(y3-y2)*.5,x3,y3);c.stroke();
  if(!far){c.strokeStyle=K.hi;c.globalAlpha=.65;c.lineWidth=G*.025;c.beginPath();c.moveTo(x1-1,y1);c.lineTo(x2-1,y2);c.stroke()}c.globalAlpha=1};
 // 遠側腳
 for(let i=0;i<5;i++)leg(2+i*1.4|0,i<2?1:-1,30+(i>2?6:0),i*1.1+2,true,i>2);
 // 尾肢與尾節
 for(let j=0;j<3;j++){const b=at(N-j,-.1),f=P[N-j][2],l=(23-j*3)*(K===AL?1.15:1),a=PI-f-.1-j*.3+sin(t*2+j)*.05;for(const q of [-.1,.12]){S.blob(c,[[b[0],b[1]-2],[b[0]+cos(a+q)*l*.55,b[1]+sin(a+q)*l*.55-2],[b[0]+cos(a+q)*l,b[1]+sin(a+q)*l],[b[0]+cos(a+q)*l*.5,b[1]+sin(a+q)*l*.5+2.4],[b[0],b[1]+2]],true);c.fillStyle=lg(c,b[0],b[1],b[0]-l,b[1]+4,K.b,K.a);c.fill();c.strokeStyle=K.d;c.globalAlpha=.5;c.lineWidth=.5;c.stroke();c.globalAlpha=1}}
 // 腹肢划水
 for(let i=8;i<=10;i++)for(let j=0;j<2;j++){const b=at(i,-.7),a=PI/2+.35+sin(t*9-i*.9+j*.4)*.5;const l=21;c.strokeStyle=j?K.leg:K.d;c.lineWidth=2.6;c.beginPath();c.moveTo(b[0],b[1]);const ex=b[0]+cos(a)*l*.5,ey=b[1]+sin(a)*l*.5;c.lineTo(ex,ey);c.stroke();c.lineWidth=.6;c.globalAlpha=.75;c.beginPath();for(let q=-3;q<=3;q++){c.moveTo(ex,ey);c.lineTo(ex+cos(a+q*.14)*l*.75,ey+sin(a+q*.14)*l*.75)}c.stroke();c.globalAlpha=1}
 // 觸角
 const hd=P[0];for(let j=0;j<4;j++){const far=j%2,l=K.an*(j<2?1:.72),sw=sin(t*2.3+j*1.4),y0=hd[1]+(j<2?-6:0);line(c,[[hd[0]+12,y0],[hd[0]+12+l*.35,y0-l*(j<2?.2:-.04)+sw*2],[hd[0]+12+l*.72,y0-l*(j<2?.18:-.18)+sw*4],[hd[0]+12+l,y0+l*(j<2?.03:.42)+sw*7]],far?K.d:K.leg,j<2?1.9:1.6);line(c,[[hd[0]+9,y0],[hd[0]+12+l*.25,y0-l*(j<2?.15:-.03)+sw]],far?K.d:K.a,3.6)}
 // 體節，由尾往頭疊
 for(let i=N-1;i>=0;i--){const a=at(i,1),b=at(i+1,1.02),d=at(i+1,-.78),e=at(i,-.78),md=[(a[0]+b[0])/2-sin(P[i][2])*2.6,(a[1]+b[1])/2-cos(P[i][2])*2.6];
  c.beginPath();c.moveTo(a[0]+1.5,a[1]);c.quadraticCurveTo(md[0],md[1],b[0]-2.4,b[1]+.4);c.quadraticCurveTo(b[0]-3.4,(b[1]+d[1])/2,d[0]-1.5,d[1]);c.quadraticCurveTo((d[0]+e[0])/2,Math.max(d[1],e[1])+2.5,e[0]+1.5,e[1]);c.closePath();
  c.fillStyle=lg(c,a[0],a[1],e[0],e[1],K.hi,K.a,K.b,K.d);c.globalAlpha=o.clear?.42:1;c.fill();c.globalAlpha=.55;c.strokeStyle=K.d;c.lineWidth=.8;c.beginPath();c.moveTo(b[0]-2.4,b[1]+.4);c.quadraticCurveTo(b[0]-3.4,(b[1]+d[1])/2,d[0]-1.5,d[1]);c.stroke();
  c.globalAlpha=.85;c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();const h1=at(i,.8),h2=at(i+1,.82);c.moveTo(h1[0]-2,h1[1]);c.lineTo(h2[0]+2,h2[1]);c.stroke();c.globalAlpha=1;
  for(let j=0;j<4;j++){const k=R(i*7+j)*1.3-.6,q=at(i,k);ell(c,q[0]-R(i+j)*9,q[1]+2,.7,.55);c.fillStyle=j%2?'rgba(255,255,255,.55)':'rgba(110,50,50,.22)';c.fill()}}
 // 基節板
 for(let i=7;i>=1;i--){const p=at(i,-.28),big=i<5?1:.72,hh=18*big,ww=8.6;c.save();c.translate(p[0]-2,p[1]);c.rotate(-P[i][2]*.45);c.beginPath();c.moveTo(-ww*.8,-4);c.lineTo(ww*.8,-4);c.quadraticCurveTo(ww*1.1,hh*.7,ww*.3,hh);c.quadraticCurveTo(-ww*.9,hh*1.05,-ww,hh*.5);c.closePath();c.fillStyle=lg(c,0,-4,0,hh,K.a,K.b);c.globalAlpha=o.clear?.4:1;c.fill();c.strokeStyle=K.d;c.globalAlpha=.55;c.lineWidth=.7;c.stroke();c.globalAlpha=.55;c.strokeStyle='#fff';c.lineWidth=.9;c.beginPath();c.moveTo(ww*.7,0);c.quadraticCurveTo(ww*.8,hh*.6,ww*.25,hh*.86);c.stroke();c.globalAlpha=1;c.restore()}
 for(let i=0;i<5;i++)leg([2,3,5,6,7][i],i<2?1:-1,31+(i>2?7:0),i*1.15,false,i>1);
 // 頭
 const hx=hd[0]+5,hy=hd[1];S.blob(c,[[hx-8,hy-K.th*.66],[hx+5,hy-K.th*.55],[hx+12,hy-6],[hx+12,hy+5],[hx+5,hy+K.th*.52],[hx-8,hy+K.th*.52]],true);c.fillStyle=lg(c,0,hy-18,0,hy+16,K.hi,K.a,K.b,K.d);c.fill();c.strokeStyle=K.d;c.globalAlpha=.45;c.lineWidth=.8;c.stroke();c.globalAlpha=1;
 // 口器
 for(let j=0;j<3;j++){const a=1.15+j*.32+sin(t*6+j)*.13;c.strokeStyle=j==1?K.a:K.b;c.lineWidth=3.2-j*.5;c.beginPath();c.moveTo(hx+6-j*4,hy+9);c.lineTo(hx+6-j*4+cos(a)*9,hy+9+sin(a)*9);c.stroke()}
 S.blob(c,[[hx+4,hy-8],[hx+8,hy-5],[hx+7,hy+3],[hx+3,hy+6],[hx+1,hy-1]],true);c.fillStyle=lg(c,0,hy-8,0,hy+6,K.eye,'#2b0f18');c.fill();ell(c,hx+5.2,hy-4.2,1.4,1.7);c.fillStyle='#fff';c.fill();ell(c,hx+4,hy+2,.8,.8);c.fillStyle='rgba(255,210,180,.7)';c.fill();
 ell(c,hx,hy-K.th*.42,6,2.3,.15);c.fillStyle='rgba(255,255,255,.6)';c.fill();
 if(o.after)o.after(c,P,at,hx,hy);c.restore()}
// 遠看的小鉤蝦，便宜畫法
function mini(c,x,y,s,a,t,K=HG,al=1){c.save();c.translate(x,y);c.rotate(a);if(cos(a)<0)c.scale(1,-1);c.scale(s,s);c.globalAlpha=al;c.strokeStyle=K.leg;c.lineWidth=1.1;c.lineCap='round';const q=sin(t*14)*1.6;c.beginPath();for(let i=0;i<5;i++){c.moveTo(4-i*3,2);c.lineTo(5-i*3.4+(i<2?1.6:-1.6),7+(i%2?q:-q)*.5)}c.moveTo(9,0);c.quadraticCurveTo(13,-4,16,-1+q*.4);c.moveTo(9,1);c.quadraticCurveTo(13,1,14,4);c.moveTo(-9,4);c.lineTo(-14,6);c.stroke();
 c.beginPath();c.moveTo(10,1);c.quadraticCurveTo(8,-5,0,-5.4);c.quadraticCurveTo(-8,-5,-11,4);c.quadraticCurveTo(-4,3.4,0,4);c.quadraticCurveTo(7,5,10,1);c.fillStyle=K.b;c.fill();c.beginPath();c.moveTo(9,-.4);c.quadraticCurveTo(7,-4.4,0,-4.8);c.quadraticCurveTo(-7,-4.4,-10,2.4);c.quadraticCurveTo(-3,-1,3,.2);c.closePath();c.fillStyle=K.hi;c.fill();c.strokeStyle=K.d;c.globalAlpha=al*.45;c.lineWidth=.6;c.beginPath();for(let i=0;i<4;i++){c.moveTo(4-i*3.4,-4.6);c.lineTo(3.4-i*3.6,3)}c.stroke();c.globalAlpha=al;ell(c,7.4,-1,1.2,1.3);c.fillStyle='#4a1520';c.fill();ell(c,7.8,-1.5,.45,.45);c.fillStyle='#fff';c.fill();c.restore()}

// ───── 巨型單細胞 ─────
function xeno(c,t,o={}){ // 泥沙黏成的褶葉球，底部 y=0
 const g=o.grow===undefined?1:o.grow;c.lineCap='round';
 for(let i=0;i<16;i++){const s=i%2?1:-1,x=s*(34+R(i)*44),l=16+R(i+5)*20;line(c,[[x*.8,-5],[x+s*l*.5,-3-sin(t+i)*2.5],[x+s*l,-1+sin(t*.8+i)*1.5]],'rgba(255,226,170,.5)',.9)}
 ell(c,0,0,88*g,6);c.fillStyle='rgba(14,8,18,.5)';c.fill();
 const F=o.F||13;
 for(let r=0;r<3;r++)for(let i=0;i<F-r*3;i++){const n=F-r*3,k=n<2?0:i/(n-1)*2-1,a=k*(1.32-r*.16),len=(94-r*19)*g*(.86+R(i+r*20)*.2)*(1-.12*Math.abs(k)),wd=(17+R(i+r*9)*7)*g,bx=k*28*g,by=-3;c.save();c.translate(bx,by);c.rotate(a+sin(t*.7+i)*.008);
  const p=[[-4,0]];const m=7;for(let q=0;q<=m;q++){const u=q/m*PI;p.push([-cos(u)*wd*(1+.16*sin(q*3.1+i)),-len*.62-sin(u)*len*.38+(q%2?3.2:-2.4)])}p.push([4,0]);S.blob(c,p,true);
  const sh=.5+.5*(1-r/2.5);c.fillStyle=lg(c,0,-len,0,0,r?'#f2dcb4':'#cfae86',r?'#c09468':'#8f6b52',r?'#7b5444':'#54383c','#2f2030');c.fill();c.strokeStyle='rgba(58,32,38,.6)';c.lineWidth=1;c.stroke();
  // 褶脊與孔
  c.lineWidth=1.3;for(let q=-2;q<=2;q++){c.strokeStyle=q%2?'rgba(66,38,40,.42)':'rgba(255,236,196,.4)';c.beginPath();c.moveTo(q*1.2,-len*.12);c.quadraticCurveTo(q*wd*.24,-len*.5,q*wd*.38,-len*.88);c.stroke()}
  S.blob(c,p.slice(1,m+2).map(z=>[z[0]*.9,z[1]*.965]),false);c.strokeStyle='rgba(255,246,218,.72)';c.lineWidth=1.7;c.stroke();
  for(let q=0;q<13;q++){const u=.3+R(q+i*13+r)*.62,xx=(R(q*3+i)*1.5-.75)*wd*u;ell(c,xx,-len*u,1+R(q)*1.1,.8+R(q+2)*.7,q);c.fillStyle=['rgba(255,248,224,.85)','rgba(60,34,40,.6)','rgba(214,150,92,.9)','rgba(150,166,170,.75)'][q&3];c.fill()}
  c.restore()}
 c.fillStyle=rg(c,-26,-82*g,60,'rgba(255,250,228,.3)','rgba(255,250,228,0)');ell(c,-20,-66*g,60*g,42*g);c.fill()}

// ───── 海溝海參 Elpidia ─────
function cuke(c,t,o={}){const wk=o.walk===undefined?.6:o.walk,mud=o.gut===undefined?.8:o.gut;c.lineCap='round';c.lineJoin='round';
 ell(c,-4,0,84,4);c.fillStyle='rgba(12,6,20,.4)';c.fill();
 const foot=(x,ph,far)=>{const s=sin(t*3*wk+ph),lift=Math.max(0,cos(t*3*wk+ph))*6*(wk>.1?1:0),fx=x+s*9*(wk>.1?1:.2),bot=-lift;c.globalAlpha=far?.65:1;S.blob(c,[[x-9,-24],[x-7+(fx-x)*.4,-12-lift*.4],[fx-7,bot-3],[fx-6,bot],[fx+8,bot],[fx+8,bot-4],[x+7+(fx-x)*.4,-12-lift*.4],[x+9,-24]],true);c.fillStyle=lg(c,x-9,0,x+10,0,far?'#8c7fae':'#a792c4',far?'#b3a5cc':'#f3e9f6',far?'#8c7fae':'#c6b2d8');c.fill();c.strokeStyle='rgba(98,70,130,.45)';c.lineWidth=.9;c.stroke();c.strokeStyle='rgba(120,90,150,.35)';c.lineWidth=.7;c.beginPath();for(let i=0;i<3;i++){c.moveTo(L(x,fx,i/3)-6,-15+i*4-lift*.5);c.lineTo(L(x,fx,i/3)+6,-15+i*4-lift*.5)}c.stroke();c.globalAlpha=1};
 for(let i=0;i<4;i++)foot(-58+i*33,i*1.5+1.7,true);
 const br=1+sin(t*1.4)*.018,pap=(x,y,l,a,far)=>{const sw=sin(t*1.3+x)*.1;line(c,[[x,y],[x+cos(a+sw)*l*.5,y+sin(a+sw)*l*.5],[x+cos(a+sw*2)*l,y+sin(a+sw*2)*l]],far?'#a99bc6':'#d9c9e6',far?5:6.4);if(!far)line(c,[[x-1,y],[x-1.4+cos(a+sw)*l*.5,y+sin(a+sw)*l*.5],[x-1+cos(a+sw*2)*l*.95,y+sin(a+sw*2)*l*.95]],'rgba(255,255,255,.75)',1.8)};
 pap(44,-56,23,-1.15,true);pap(16,-62,20,-1.4,true);
 const B=[[-86,-26],[-80,-44],[-56,-60*br],[-18,-68*br],[24,-66*br],[58,-55*br],[78,-38],[80,-24],[66,-17],[20,-15],[-40,-15],[-76,-17]];S.blob(c,B,true);c.fillStyle=lg(c,0,-70,0,-12,'#fffdfb','#ecdff0','#bfa8d2','#7f69a4');c.fill();
 c.save();S.blob(c,B,true);c.clip();
 // 透出來的腸子裝滿泥
 const gp=[[72,-28],[46,-33],[10,-45],[-32,-47],[-46,-36],[-20,-29],[10,-29],[14,-22],[-30,-21],[-84,-27]];line(c,gp,'rgba(104,62,84,.55)',13);line(c,gp,'rgba(150,102,88,.9)',9);c.save();c.setLineDash([5,9]);c.lineDashOffset=t*7*(mud+.2);line(c,gp,'rgba(74,44,52,.75)',6.5);c.restore();c.setLineDash([]);line(c,gp.map(p=>[p[0],p[1]-3]),'rgba(255,226,206,.4)',1.8);
 c.fillStyle=lg(c,0,-70,0,-30,'rgba(255,255,255,.62)','rgba(255,255,255,0)');c.fillRect(-95,-75,190,45);c.fillStyle=lg(c,0,-34,0,-12,'rgba(86,54,130,0)','rgba(70,42,116,.5)');c.fillRect(-95,-34,190,25);
 // 骨片：皮膚裡的細十字
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.7;c.beginPath();for(let i=0;i<54;i++){const x=-82+R(i)*160,y=-66+R(i+60)*48,a=R(i+9)*3,l=2+R(i+2)*1.6;c.moveTo(x-cos(a)*l,y-sin(a)*l);c.lineTo(x+cos(a)*l,y+sin(a)*l);c.moveTo(x+sin(a)*l*.6,y-cos(a)*l*.6);c.lineTo(x-sin(a)*l*.6,y+cos(a)*l*.6)}c.stroke();c.restore();
 line(c,[[-70,-47],[-40,-60],[0,-63],[36,-59]],'rgba(255,255,255,.85)',3.4);S.blob(c,B,true);c.strokeStyle='rgba(110,80,146,.5)';c.lineWidth=1.1;c.stroke();
 pap(52,-52,26,-1.0);pap(26,-60,23,-1.3);pap(-4,-62,17,-1.55);
 for(let i=0;i<4;i++)foot(-66+i*36,i*1.5,false);
 // 口部觸手：短柄、花瓣狀盤
 for(let i=0;i<7;i++){const k=i/6,a=1.9-k*1.75,q=sin(t*5*(o.eat===undefined?.7:o.eat)+i*1.1)*4,x=77+cos(a)*(14+k*5),y=-22+Math.abs(sin(a))*13+Math.max(0,q)*(i%2?1:.6)*.6;const yy=Math.min(-3,y);line(c,[[72,-24],[76+cos(a)*6,-20+sin(a)*5],[x,yy]],i%2?'#c9b2d8':'#e9dcf0',5);for(let j=0;j<5;j++){const b=j/5*TAU;ell(c,x+cos(b)*3.6,yy+sin(b)*2.3,2.3,1.8);c.fillStyle=j<3?'#f0d3dc':'#fff0f0';c.fill()}}}

// ───── 有孔蟲三種造型（單位約 100） ─────
function rese(c,t,n=5){c.lineCap='round'; // 一節一節的軟殼
 for(let i=0;i<n;i++){const k=(i-(n-1)/2)*24,r=12+i*1.7+sin(t*1.5+i)*.4,y=sin(i*.9)*4;ell(c,k,y,r*1.13,r);c.fillStyle=rg(c,k-3,y-5,r*1.5,'rgba(255,238,188,.95)','rgba(226,150,72,.86)','rgba(122,56,34,.92)');c.fill();c.strokeStyle='rgba(92,40,30,.75)';c.lineWidth=1.3;c.stroke();
  for(let j=0;j<9;j++){const a=R(i*9+j)*TAU+t*.12*(j%2?1:-1),q=r*.65*R(j+i*5);ell(c,k+cos(a)*q,y+sin(a)*q,1.7+R(j)*1.3,1.5);c.fillStyle=j%3?'rgba(120,52,30,.6)':'rgba(255,244,206,.7)';c.fill()}ell(c,k-r*.3,y-r*.5,r*.45,r*.18,-.4);c.fillStyle='rgba(255,255,255,.8)';c.fill()}}
function node(c,t){const p=[[-60,2],[-40,-6],[0,-9],[36,-7],[56,-3],[56,3],[36,7],[0,9],[-40,6]];S.blob(c,p,true);c.fillStyle=lg(c,0,-9,0,9,'#fff0c2','#dc9a4c','#7f3f25');c.fill();c.strokeStyle='rgba(88,40,28,.7)';c.lineWidth=1.1;c.stroke();c.strokeStyle='rgba(110,52,30,.6)';c.lineWidth=.9;for(let i=0;i<9;i++){const x=-42+i*11.5;c.beginPath();c.moveTo(x,-6.5);c.quadraticCurveTo(x+4,0,x,6.5);c.stroke()}line(c,[[-48,-3.6],[0,-6],[44,-4]],'rgba(255,255,255,.75)',1.8);line(c,[[-60,2],[-78,3]],'#a8612f',1.6)}
function allo(c,t,r=30){c.lineCap='round';for(let i=0;i<22;i++){const a=i/22*TAU+.1*sin(t*.5+i),l=r*(1.5+R(i)*.95+sin(t*.8+i)*.1),b=a+sin(t*.7+i*2)*.16;line(c,[[cos(a)*r*.9,sin(a)*r*.9],[cos(b)*l*.8,sin(b)*l*.8],[cos(a+.06)*l,sin(a+.06)*l]],'rgba(255,226,176,.6)',.9);const u=(t*.3+R(i+4))%1,q=r+(l-r)*u;ell(c,cos(L(a,b,u))*q,sin(L(a,b,u))*q,1.1,1.1);c.fillStyle='rgba(255,250,226,.9)';c.fill()}
 ell(c,0,0,r,r*.96);c.fillStyle=rg(c,-r*.25,-r*.3,r*1.4,'#fff5d2','#eeb365','#b5622f','#5e2824');c.fill();c.strokeStyle='rgba(255,232,186,.75)';c.lineWidth=1.6;c.stroke();for(let i=0;i<24;i++){const a=R(i)*TAU+t*.1,q=r*.78*Math.sqrt(R(i+30));ell(c,cos(a)*q,sin(a)*q,r*.07*(1+R(i+7)),r*.07);c.fillStyle=i%3?'rgba(120,48,30,.5)':'rgba(255,246,206,.65)';c.fill()}ell(c,r*.2,r*.12,r*.26,r*.24);c.fillStyle='rgba(116,44,60,.6)';c.fill();ell(c,-r*.36,-r*.5,r*.32,r*.14,-.6);c.fillStyle='rgba(255,255,255,.85)';c.fill()}
const germ=(c,x,y,a,s,t,col)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.lineCap='round';c.strokeStyle=col;c.globalAlpha=.55;c.lineWidth=.8;c.beginPath();c.moveTo(-6,0);c.bezierCurveTo(-10,sin(t*9+x)*4,-13,-sin(t*9+x)*4,-18,sin(t*9+x)*3);c.stroke();c.globalAlpha=1;c.lineWidth=6.4;c.beginPath();c.moveTo(-4,0);c.lineTo(4,0);c.stroke();c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=1.5;c.beginPath();c.moveTo(-3.6,-1.5);c.lineTo(3,-1.5);c.stroke();ell(c,2.5,.8,1,1);c.fillStyle='rgba(20,30,50,.7)';c.fill();c.restore()};
function petri(c,x,y,w,h,t){c.fillStyle=lg(c,0,0,0,h,'#255a63','#1b3a56','#33244c');c.fillRect(x,y,w,h);for(let i=0;i<34;i++){const px=x+R(i)*w,py=y+R(i+40)*h,r=(6+R(i+3)*20)*w/640;ell(c,px+sin(t*.3+i)*4,py,r,r*.7,i);c.fillStyle=i%2?'rgba(120,190,180,.07)':'rgba(20,16,44,.16)';c.fill()}}

// ───── 大象（壓力的比喻） ─────
function eleph(c,t){c.lineCap='round';const g=lg(c,0,-90,0,0,'#c9cfdb','#8f97ad','#555a78');for(const x of [-30,18]){c.fillStyle='#5b607c';c.fillRect(x+9,-34,17,33)}line(c,[[-46,-56],[-56,-44],[-55,-30]],'#6d7390',3);S.blob(c,[[-48,-50],[-38,-78],[0,-86],[30,-76],[38,-48],[30,-28],[-6,-24],[-40,-28]],true);c.fillStyle=g;c.fill();for(const x of [-42,6]){S.blob(c,[[x,-38],[x+20,-38],[x+20,-12],[x+22,0],[x-2,0],[x,-12]],true);c.fillStyle=g;c.fill();for(let i=0;i<3;i++){ell(c,x+3+i*7,-2.4,2.6,2);c.fillStyle='#f1e6da';c.fill()}}
 S.blob(c,[[22,-78],[42,-90],[62,-80],[68,-60],[56,-46],[34,-46]],true);c.fillStyle=g;c.fill();const s=sin(t*2)*5;const tr=[[63,-62],[72,-46],[72,-28],[80+s,-16],[90+s,-22]];line(c,tr,'#7a819b',13);line(c,tr.map(p=>[p[0]-2,p[1]-2]),'#a6adc0',7);line(c,[[56,-50],[64,-42],[74,-42]],'#fff6e4',4);S.blob(c,[[26,-84],[10,-84+sin(t*3)*3],[2,-62],[14,-42],[32,-50],[38,-68]],true);c.fillStyle=lg(c,0,-86,0,-42,'#d9b9c4','#8c84a2');c.fill();c.strokeStyle='#666c88';c.lineWidth=1.4;c.stroke();eye(c,53,-70,2.8);line(c,[[-36,-74],[0,-82],[20,-77]],'rgba(255,255,255,.55)',3)}

// ═════ 1 獅子魚 ═════
SEA.add({id:'mariana-snailfish',name:'馬里亞納獅子魚',latin:'Pseudoliparis swirei',depth:7500,range:'6,198–8,178 公尺',size:'標準體長可超過 22 公分',len:200,move:'swim',tag:'軟趴趴的海溝霸主',
draw(c,t){snail(c,t)},
pages:[
{h:'大象踩著也不變形',p:'八千公尺的水壓，像一頭大象站在你的大拇指上，蛋白質會被壓到走樣。獅子魚體內存了很多氧化三甲胺，這種小分子會撐住蛋白質，讓它繼續工作。',tip:'按住加壓，點一下叫保鑣',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),cx=w*.5;s.g=s.g===undefined?0:s.g;if(clicked(s,m))s.g=Math.min(12,s.g+4);if(!m.inside)s.g=(t%9)>4.5?12:0;
 const P=m.inside?(m.down?1:.12):.5-.5*cos(t*TAU/4.5);s.P=L(s.P||0,P,1-Math.exp(-d*5));s.gv=L(s.gv||0,s.g,1-Math.exp(-d*4));const guard=s.gv/12,cr=s.P*(1-guard*.94);
 S.bg(c,w,h,['#3a1836','#7a2c4b','#b2505a']);for(let i=0;i<13;i++){const y=h*(i/12);line(c,[[-10,y],[w*.3,y+sin(i+t*.3)*12*k],[w*.7,y-sin(i*2+t*.2)*14*k],[w+10,y]],i%2?'rgba(255,170,150,.13)':'rgba(48,8,40,.2)',(10+R(i)*16)*k)}
 S.glowDot(c,cx,h*.62,w*.36,'255,205,150',.42);
 const top=h*.37+s.P*h*.09+cr*h*.09,sh=cr*sin(t*50)*2*k;
 // 保鑣環：小分子
 const N=22,y0=h*.68,A=[],pr=52*k;for(let i=0;i<N;i++){const u=i/(N-1),a=u*TAU*2.4,r=pr*(.45+.6*u);const fx=cos(a)*r*1.5,fy=sin(a)*r*.95,qx=(R(i+4)-.5)*w*.52,qy=pr*.62+(R(i+20)-.5)*pr*.7;A.push([cx+L(fx,qx,cr)+sin(t*2+i)*2*k+sh,y0+L(fy,qy,cr)+cos(t*2.3+i)*2*k])}
 line(c,A,'rgba(70,14,52,.55)',17*k);line(c,A,'#f2c45e',10*k);line(c,A.map(p=>[p[0]-1.5*k,p[1]-2.4*k]),'rgba(255,248,206,.75)',3*k);
 A.forEach((p,i)=>{const r=(12+R(i)*4)*k,co=[['#fff1b8','#f0a93e','#9c4a22'],['#ffe0d4','#ef7d63','#8e2b43'],['#d9fbe9','#58c3a0','#1d6470']][i%3];ell(c,p[0],p[1],r,r*(1-cr*.28));c.fillStyle=rg(c,p[0]-r*.3,p[1]-r*.4,r*1.5,...co);c.fill();ell(c,p[0]-r*.32,p[1]-r*.45,r*.3,r*.18,-.5);c.fillStyle='rgba(255,255,255,.8)';c.fill()});
 // 主珠有臉
 {const p=A[N-1],r=24*k;ell(c,p[0],p[1],r,r*(1-cr*.3));c.fillStyle=rg(c,p[0]-r*.3,p[1]-r*.4,r*1.6,'#fff6c8','#f7b748','#a4501f');c.fill();for(const e of [-1,1]){if(cr>.45){c.strokeStyle='#58203a';c.lineWidth=2.6*k;c.beginPath();c.moveTo(p[0]+e*11*k,p[1]-7*k);c.lineTo(p[0]+e*4*k,p[1]-3*k);c.lineTo(p[0]+e*11*k,p[1]+1*k);c.stroke()}else eye(c,p[0]+e*7*k,p[1]-3*k,3.4*k)}c.strokeStyle='#58203a';c.lineWidth=2.4*k;c.beginPath();if(cr>.45)c.arc(p[0],p[1]+13*k,5*k,PI,TAU);else c.arc(p[0],p[1]+4*k,6*k,.2,PI-.2);c.stroke()}
 for(let i=0;i<12;i++){const on=C(s.gv-i,0,1);if(on<=0)continue;const a=i/12*TAU+t*.5,rx=L(w*.7,w*.235,on),ry=L(h*.7,h*.17,on),x=cx+cos(a)*rx,y=y0+sin(a)*ry;S.glowDot(c,x,y,26*k,'120,240,255',.5);for(let q=0;q<3;q++){const b=q/3*TAU+a;ell(c,x+cos(b)*8*k,y+sin(b)*8*k,5*k,5*k);c.fillStyle='#d6f7ff';c.fill()}ell(c,x,y,9*k,9*k);c.fillStyle=rg(c,x-3*k,y-3*k,13*k,'#f0ffff','#48c4e6','#14608e');c.fill();ell(c,x+3*k,y-9*k,4.4*k,4.4*k);c.fillStyle='#ff7566';c.fill()}
 // 壓板＋大象
 c.fillStyle=lg(c,0,top-16*k,0,top+8*k,'#dff7ff','#5aa3c4','#1e4a73');c.beginPath();c.roundRect?c.roundRect(cx-w*.33,top-14*k,w*.66,20*k,9*k):c.rect(cx-w*.33,top-14*k,w*.66,20*k);c.fill();c.save();c.translate(cx-8*k,top-13*k);const es=1.42*k;c.scale(es*(1+s.P*.05),es*(1-s.P*.07));eleph(c,t);c.restore();
 vig(c,w,h,.5);if(guard>.7&&s.P>.7)S.text(c,'撐住了',w*.17,h*.45,fs(w,h,22),'#bff4ff')}},
{h:'頭骨有一道縫',p:'用電腦斷層掃描看，牠的骨頭又薄又沒有完全硬化，多半還是軟骨，頭骨也沒有整個閉合。這道開口讓腦袋裡外的壓力可以互相平衡。',tip:'移動透視鏡找裂縫',
scene(c,w,h,t,m,s){const k=Math.min(w/640,h/420);near(s,m,w,h,t,w*(.56+.2*sin(t*.6)),h*(.46+.08*cos(t*.9)));water(c,w,h,t,.6,'#1b5266','#12304f','#1b1236');snow(c,w,h,t,40);mud(c,w,h,h*.9);
 const sc=w/222,X=w*.47,Y=h*.5;c.save();c.translate(X,Y);c.scale(sc,sc);snail(c,t);c.restore();vig(c,w,h,.45);
 const r=h*.235+(m.down?h*.07:0),x=s.px,y=s.py;c.save();ell(c,x,y,r,r);c.clip();c.fillStyle=rg(c,x,y,r,'#124a70','#0a2a50','#060f2c');c.fillRect(x-r,y-r,r*2,r*2);c.strokeStyle='rgba(120,210,240,.12)';c.lineWidth=1;c.beginPath();for(let i=-6;i<=6;i++){c.moveTo(x+i*r/6,y-r);c.lineTo(x+i*r/6,y+r);c.moveTo(x-r,y+i*r/6);c.lineTo(x+r,y+i*r/6)}c.stroke();c.translate(X,Y);c.scale(sc,sc);bones(c,t);c.restore();
 const gx=X+57.5*sc,gy=Y-20*sc,hit=Math.hypot(gx-x,gy-y)<r*.75;
 ell(c,x,y,r+5*k,r+5*k);c.strokeStyle='#5a3b2e';c.lineWidth=15*k;c.stroke();c.strokeStyle=lg(c,x-r,y-r,x+r,y+r,'#ffe9b0','#c98a3c','#6d3c22','#e4b264');c.lineWidth=10*k;c.stroke();c.beginPath();c.arc(x,y,r*.88,3.5,4.4);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=5*k;c.lineCap='round';c.stroke();
 if(hit)S.text(c,'沒閉合',gx,Math.max(16*k,gy-26*k),fs(w,h,21),'#ffe08a')}},
{h:'張嘴就有外送',p:'牠抓小蝦不用追，嘴巴猛一張，水和獵物就一起被吸進去。海溝的地形會讓食物往下集中，又沒有更大的魚來搶，牠就成了這裡的頭號獵人。',tip:'帶蝦群靠近魚嘴',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);near(s,m,w,h,t,w*(.72+.13*sin(t*.8)),h*(.42+.18*sin(t*1.1)));if(!s.q){s.q=[];for(let i=0;i<30;i++)s.q.push({x:w*(.6+R(i)*.5),y:h*R(i+9),vx:0,vy:0,e:0});s.f=0;s.mo=0;s.y=h*.45}
 water(c,w,h,t,.68,'#17566a','#0f3150','#1d1436');snow(c,w,h,t,40);mud(c,w,h,h*.86);
 const sc=w/290,fx=w*.31;s.y+=(C(s.py,h*.25,h*.66)-s.y)*d*1.4;const mx=fx+93*sc,my=s.y+8*sc;let any=m.down;for(const q of s.q)if(q.x>mx-5&&q.x-mx<w*.17&&Math.abs(q.y-my)<h*.13)any=true;s.mo=L(s.mo,any?1:0,1-Math.exp(-d*(any?13:5)));s.f=Math.max(0,s.f-d*.045);
 if(s.mo>.2){c.save();c.lineCap='round';for(let i=0;i<9;i++){const u=1-(t*1.9+i/9)%1,a=(i%5-2)*.2;c.strokeStyle=`rgba(190,240,255,${.5*s.mo*u})`;c.lineWidth=2.4*k;const r=w*.24*u+8*k;c.beginPath();c.moveTo(mx+cos(a)*r,my+sin(a)*r);c.quadraticCurveTo(mx+cos(a)*r*.8,my+sin(a)*r*.62,mx+cos(a)*r*.65,my+sin(a)*r*.5);c.stroke()}c.restore()}
 c.save();c.translate(fx,s.y);c.scale(sc,sc);c.rotate(C((s.py-s.y)/h,-.2,.2)*.5);snail(c,t,{full:s.f,mouth:s.mo});c.restore();
 s.q.forEach((q,i)=>{const a=i*2.4+t*(.6+R(i)*.7),r=(24+R(i+3)*66)*k,dx=mx-q.x,dy=my-q.y,D=Math.hypot(dx,dy);if(s.mo>.3&&dx<6&&D<w*.21){q.vx+=dx/D*1700*k*d*4;q.vy+=dy/D*1700*k*d*4;if(D<17*k){q.x=w*1.06;q.y=h*(.15+R(i+t)*.6);q.vx=q.vy=0;s.f=Math.min(1,s.f+.09)}}else{q.vx+=(s.px+cos(a)*r-q.x)*d*5;q.vy+=(s.py+sin(a)*r*.7-q.y)*d*5}q.vx*=.92;q.vy*=.92;q.x+=q.vx*d*3;q.y+=q.vy*d*3;q.y=Math.min(q.y,h*.88);mini(c,q.x,q.y,(1.0+R(i+7)*.5)*k,Math.atan2(q.vy,q.vx||.1)*.5+(q.vx<0?PI:0),t+i)});vig(c,w,h,.45);
 if(s.f>.8)S.text(c,'好飽',fx+20*k,s.y-52*sc,fs(w,h,22),'#ffe3b0')}}],
src:[{t:'華盛頓大學新聞',u:'https://www.washington.edu/news/2017/11/28/theres-a-deeper-fish-in-the-sea/'},{t:'FishBase',u:'https://fishbase.se/summary/68464'},{t:'Wang 等 2019：形態與基因體研究',u:'https://www.vliz.be/imisdocs/publications/ocrd/328641.pdf'},{t:'Phys.org：TMAO 與魚的深度極限',u:'https://phys.org/news/2014-03-marine-fish-dont-deeper-blue.html'}]});

// ═════ 2 海溝鉤蝦 ═════
const sugar=(c,x,y,r,g=1)=>{S.glowDot(c,x,y,r*2.6,'255,214,96',.55*g);c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+cos(i*PI/3)*r,y+sin(i*PI/3)*r);c.closePath();c.fillStyle=lg(c,x,y-r,x,y+r,'#fffbe0','#ffcf58','#e78b2c');c.fill();c.strokeStyle='#fff4c0';c.lineWidth=r*.16;c.stroke()};
function logW(c,x,y,l,r,a){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=lg(c,0,-r,0,r,'#c98d57','#8b5433','#40222a');c.beginPath();c.moveTo(0,-r);c.lineTo(l,-r*.92);c.quadraticCurveTo(l+r*.5,0,l,r*.95);c.lineTo(0,r);c.fill();c.strokeStyle='rgba(50,24,24,.5)';c.lineWidth=r*.08;for(let i=0;i<5;i++){c.beginPath();c.moveTo(r*.3,-r*.7+i*r*.36);c.bezierCurveTo(l*.3,-r*.8+i*r*.4,l*.6,-r*.55+i*r*.33,l,-r*.65+i*r*.33);c.stroke()}ell(c,0,0,r*.42,r);c.fillStyle=rg(c,0,0,r,'#f7d9a0','#d9a265','#9a6239');c.fill();for(let i=1;i<4;i++){ell(c,0,0,r*.1*i,r*.25*i);c.strokeStyle='rgba(122,66,36,.6)';c.stroke()}ell(c,l*.62,-r*.5,r*.32,r*.17);c.fillStyle='#4b2928';c.fill();c.restore()}
SEA.add({id:'hirondellea-gigas',name:'海溝鉤蝦',latin:'Hirondellea gigas',depth:9600,range:'6,770–10,897 公尺',size:'體長 2–5 公分',len:92,move:'swim',tag:'把木頭變成糖的蝦',
draw(c,t){amph(c,t,HG)},
pages:[
{h:'三小時抓到 185 隻',p:'2009 年，研究人員把四個誘捕籠沉到挑戰者深淵，深度 10,897 公尺，籠裡各放一片鯖魚。短短三個小時，就抓到 185 隻鉤蝦。',tip:'按住放餌，點一下搖籠子',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),bx=w*.5,by=h*.8,bw=w*.27,bh=h*.4;if(!s.q){s.q=[];for(let i=0;i<185;i++){const a=R(i)*TAU;s.q.push({x:bx+cos(a)*w*.75,y:h*.35-Math.abs(sin(a))*h*.6,vx:0,vy:0,on:0,hx:bx+(R(i+3)*2-1)*bw*.84,hy:by-6*k-R(i+8)*bh*(.16+.62*i/185)})}s.n=0;s.sh=0}
 s.n=m.inside?C(s.n+(m.down?75:9)*d,0,185):Math.min(185,(t*28)%260);if(clicked(s,m))s.sh=1;s.sh*=Math.exp(-d*2.2);
 water(c,w,h,t,.5,'#165064','#0f2c4b','#1c1230');snow(c,w,h,t,40);mud(c,w,h,h*.8);c.save();c.translate(sin(t*38)*s.sh*9*k,0);
 c.strokeStyle='#d7c48e';c.lineWidth=3*k;c.beginPath();c.moveTo(bx,0);c.lineTo(bx,by-bh-14*k);c.stroke();ell(c,bx,by+4*k,bw*1.1,11*k);c.fillStyle='rgba(8,4,16,.5)';c.fill();
 const box=()=>{c.beginPath();c.moveTo(bx-bw,by);c.lineTo(bx-bw,by-bh*.8);c.quadraticCurveTo(bx-bw,by-bh,bx-bw*.75,by-bh);c.lineTo(bx+bw*.75,by-bh);c.quadraticCurveTo(bx+bw,by-bh,bx+bw,by-bh*.8);c.lineTo(bx+bw,by);c.closePath()};box();c.fillStyle=lg(c,0,by-bh,0,by,'rgba(170,230,240,.26)','rgba(60,130,160,.2)');c.fill();
 // 鯖魚片
 c.save();c.translate(bx,by-bh*.5);c.rotate(sin(t)*.05);S.blob(c,[[-62*k,2*k],[-30*k,-20*k],[24*k,-19*k],[60*k,-3*k],[28*k,15*k],[-30*k,16*k]],true);c.fillStyle=lg(c,0,-20*k,0,16*k,'#2f6f86','#8fc4c6','#f3e4da','#e09a93');c.fill();c.strokeStyle='rgba(12,42,66,.75)';c.lineWidth=3*k;for(let i=0;i<7;i++){c.beginPath();c.moveTo((-34+i*12)*k,-17*k);c.quadraticCurveTo((-28+i*12)*k,-11*k,(-33+i*12)*k,-5*k);c.stroke()}line(c,[[-44*k,-7*k],[0,-13*k],[40*k,-9*k]],'rgba(255,255,255,.5)',2.6*k);c.restore();S.glowDot(c,bx,by-bh*.5,bw*.9,'255,196,120',.16+(m.down?.14:0));
 const N=s.n|0;for(let i=0;i<185;i++){const q=s.q[i],on=i<N,a=i*2.1+t*(1+R(i));let tx,ty;if(on){tx=q.hx+cos(a)*4*k+(R(i+t*20|0)-.5)*s.sh*60*k;ty=q.hy+sin(a*1.3)*3*k-s.sh*R(i)*bh*.4}else{const rr=w*(.36+R(i+2)*.22);tx=bx+cos(i*2.4+t*.25)*rr;ty=h*.36+sin(i*2.4+t*.25)*h*.26;if(i>N+34){continue}}const e=1-Math.exp(-d*(on?2.6:1.5));const ox=q.x;q.x+=(tx-q.x)*e;q.y+=(ty-q.y)*e;q.a=q.x<ox-.05?PI:q.x>ox+.05?0:q.a||0;mini(c,q.x,q.y,(1.05+R(i+5)*.5)*k,q.a+sin(a)*.4,t+i)}
 box();c.strokeStyle='rgba(206,246,252,.85)';c.lineWidth=4*k;c.stroke();c.lineWidth=1.2*k;c.strokeStyle='rgba(206,246,252,.3)';c.beginPath();for(let i=1;i<9;i++){c.moveTo(bx-bw+i*bw/4.5,by-bh);c.lineTo(bx-bw+i*bw/4.5,by)}c.stroke();line(c,[[bx-bw*.9,by-bh*.2],[bx-bw*.91,by-bh*.75]],'rgba(255,255,255,.7)',5*k);
 for(const e of [-1,1]){c.beginPath();c.moveTo(bx+e*bw*1.02,by-bh*.76);c.lineTo(bx+e*bw*.68,by-bh*.56);c.lineTo(bx+e*bw*.68,by-bh*.45);c.lineTo(bx+e*bw*1.02,by-bh*.24);c.closePath();c.fillStyle=lg(c,bx+e*bw,0,bx+e*bw*.68,0,'rgba(255,214,120,.85)','rgba(206,120,60,.6)');c.fill()}c.restore();vig(c,w,h,.45);S.text(c,N+' 隻',w*.5,h*.1,fs(w,h,30),'#ffe3a4')}},
{h:'木屑也能當點心',p:'牠肚子裡有一種少見的酵素，能把木頭的纖維素直接剪成葡萄糖，在高壓下活性還會變強。從陸地漂來、沉到海溝的樹枝，都成了甜食。',tip:'把木頭拖到牠嘴邊',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),sc=w/268,X=w*.38,Y=h*.42;near(s,m,w,h,t,w*(.86-.13*(.5+.5*sin(t*.9))),h*.52);s.f=s.f===undefined?.3:s.f;s.l=s.l===undefined?1:s.l;water(c,w,h,t,.4,'#1c5563','#13304c','#241636');snow(c,w,h,t,36);mud(c,w,h,h*.87);
 const mx=X+82*sc,my=Y+6*sc,lx=Math.max(s.px,mx+2*k),ly=s.py,cl=lx-mx<w*.07&&Math.abs(ly-my)<h*.19;if(cl){s.f=Math.min(1,s.f+d*.42);s.l-=d*.28;if(s.l<.12)s.l=1}else{s.f=Math.max(.08,s.f-d*.07);s.l=Math.min(1,s.l+d*.3)}
 S.glowDot(c,X-10*sc,Y,w*.36,'255,190,84',.1+.4*s.f);c.save();c.translate(X,Y);c.scale(sc,sc);
 amph(c,t,HG,{clear:1,after(c,P,at){const g=[];for(let i=0;i<=11;i++)g.push(at(i,.12+.16*sin(i*1.1)));line(c,g,'rgba(120,44,40,.6)',17);line(c,g,'rgba(255,226,170,.85)',12.5);line(c,g,'rgba(214,132,78,.6)',9);for(let j=0;j<17;j++){const u=((j/17+t*.07)%1)*10.9,i=u|0,f=u-i,x=L(g[i][0],g[i+1][0],f),y=L(g[i][1],g[i+1][1],f),wood=u<4.2;if(j/17>s.f+.12)continue;if(wood){c.save();c.translate(x,y);c.rotate(j+t);c.fillStyle='#7a4528';c.fillRect(-4,-2,8,4);c.fillStyle='#d79a5e';c.fillRect(-4,-2,8,1.4);c.restore()}else sugar(c,x,y+sin(t*4+j)*1.2,3.5)}
 // 酵素剪刀
 const q=g[4],o=.35+.3*sin(t*9);c.lineCap='round';for(const e of [-1,1]){c.save();c.translate(q[0],q[1]-1);c.rotate(e*o+PI);c.strokeStyle='#7af0d6';c.lineWidth=2.6;c.beginPath();c.moveTo(-8,0);c.lineTo(9,0);c.stroke();ell(c,-10.5,0,3.2,2.6);c.lineWidth=1.9;c.stroke();c.restore()}}});c.restore();
 logW(c,lx,ly,w*.3*s.l+12*k,h*.075,sin(t*1.3)*.05);if(cl)for(let i=0;i<16;i++){const u=(t*2.2+R(i))%1,a=R(i+5)*TAU;c.save();c.translate(lx+cos(a)*50*k*u-14*k*u,ly+sin(a)*42*k*u);c.rotate(a+t*3);c.fillStyle=i%2?'#f0c27e':'#a8663a';c.globalAlpha=1-u;c.fillRect(-4*k,-2*k,8*k,4*k);c.restore()}
 for(let i=0;i<7*s.f;i++){const u=(t*.35+i/7)%1;c.globalAlpha=1-u;sugar(c,X-78*sc+sin(i*3+t)*12*k,Y+6*sc-u*h*.34,(8+R(i)*4)*k);c.globalAlpha=1}vig(c,w,h,.4);if(s.f>.9)S.text(c,'葡萄糖',X-20*sc,h*.09,fs(w,h,22),'#ffe08a')}},
{h:'鋁盔甲懸案',p:'2019 年有研究說牠披著一層鋁盔甲。2022 年另一組人換了更嚴謹的電子顯微鏡條件重測，沒找到鋁，訊號比較像溴，集中在剛毛和胃裡的小牙齒。',tip:'按住調高能量重測',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),sc=w/300,X=w*.5,Y=h*.33;near(s,m,w,h,t,w*(.5+.25*sin(t*.7)),h*.35);const T=m.inside?(m.down?1:0):(t%7>3?1:0);s.e=L(s.e||0,T,1-Math.exp(-d*2.6));const e=s.e;
 S.bg(c,w,h,['#23344f','#1b2947','#2d1d42']);c.strokeStyle='rgba(140,190,230,.09)';c.lineWidth=1;c.beginPath();for(let i=0;i<20;i++){c.moveTo(w*i/19,0);c.lineTo(w*i/19,h*.68);c.moveTo(0,h*i/27);c.lineTo(w,h*i/27)}c.stroke();S.glowDot(c,X,Y,w*.42,'110,170,230',.28);
 const bm=s.px;c.fillStyle=lg(c,0,0,0,h*.6,`rgba(${L(120,255,e)|0},${L(230,170,e)|0},255,.5)`,'rgba(130,200,255,0)');c.beginPath();c.moveTo(bm-7*k,0);c.lineTo(bm+7*k,0);c.lineTo(bm+42*k,h*.64);c.lineTo(bm-42*k,h*.64);c.fill();
 c.save();c.translate(X,Y);c.scale(sc,sc);amph(c,t*.6,HG,{after(c,P,at,hx,hy){if(e<.98){c.globalAlpha=(1-e)*.9;for(let i=12;i>=0;i--){const a=at(i,1.13),b=at(i+1,1.13),q=at(i+1,.0),r=at(i,.0);c.beginPath();c.moveTo(a[0]+2,a[1]-e*30);c.lineTo(b[0]-2,b[1]-e*30);c.lineTo(q[0]-2,q[1]-e*30);c.lineTo(r[0]+2,r[1]-e*30);c.closePath();c.fillStyle=lg(c,a[0],a[1],r[0],r[1],'#ffffff','#b9c8d8','#66788f','#cfdbe6');c.fill();c.strokeStyle='#4c5b74';c.lineWidth=.9;c.stroke();ell(c,(a[0]+r[0])/2-5,L(a[1],r[1],.3)-e*30,1.3,1.3);c.fillStyle='#465570';c.fill()}c.globalAlpha=1}
  if(e>.05){const g=at(2,.05),pu=.75+.25*sin(t*5);S.glowDot(c,g[0],g[1],22,'255,120,60',e*pu);for(let i=0;i<7;i++){const a=i/7*TAU;c.beginPath();c.moveTo(g[0]+cos(a-.25)*8,g[1]+sin(a-.25)*8);c.lineTo(g[0]+cos(a)*2.4,g[1]+sin(a)*2.4);c.lineTo(g[0]+cos(a+.25)*8,g[1]+sin(a+.25)*8);c.fillStyle=`rgba(255,214,130,${e})`;c.fill()}S.glowDot(c,hx+5,hy+15,15,'255,120,60',e*pu);c.strokeStyle=`rgba(255,206,120,${e})`;c.lineWidth=.9;c.beginPath();for(let i=0;i<9;i++){c.moveTo(hx+8-i*1.8,hy+14);c.lineTo(hx+13-i*2.2,hy+22)}c.stroke()}}});c.restore();
 // 訊號圖
 const y0=h*.93,x0=w*.12,x1=w*.88;c.fillStyle=lg(c,0,h*.68,0,h,'rgba(10,14,34,.86)','rgba(24,14,44,.94)');c.fillRect(0,h*.68,w,h*.32);const pk=(x)=>h*.17*Math.exp(-Math.pow((x-.2)/.028,2))+e*h*.13*Math.exp(-Math.pow((x-.78)/.024,2))+h*.012*(1+sin(x*90+t*6)*sin(x*37))+h*.03*Math.exp(-x*3);c.beginPath();c.moveTo(x0,y0);for(let i=0;i<=120;i++)c.lineTo(L(x0,x1,i/120),y0-pk(i/120));c.lineTo(x1,y0);c.closePath();c.fillStyle=lg(c,x0,0,x1,0,'#8fd8f4','#7f8fe0','#ff9a56');c.fill();c.strokeStyle='#f4fbff';c.lineWidth=1.6*k;c.stroke();
 S.text(c,e<.5?'鋁？':'是溴',L(x0,x1,.2)+58*k,h*.79,fs(w,h,20),e<.5?'#dcebf8':'#ffbe86');if(e>.5)S.text(c,'溴',L(x0,x1,.78)-34*k,h*.83,fs(w,h,20),'#ffbe86');vig(c,w,h,.3)}}],
src:[{t:'PLOS ONE 2012：分解木屑的酵素',u:'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0042727'},{t:'PLOS ONE 2022：沒有鋁盔甲，有溴',u:'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272032'},{t:'PLOS ONE 2019：鋁盔甲假說',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6449124/'},{t:'Frontiers 2022：棲息深度',u:'https://www.frontiersin.org/articles/10.3389/fmars.2022.824640/full'}]});

// ═════ 3 超巨型端足類 ═════
const LAND=[[[-17,15],[-6,35],[10,37],[32,31],[43,12],[51,11],[40,-15],[32,-28],[19,-34],[12,-17],[9,4],[-8,5]],[[-9,38],[-2,48],[8,54],[12,66],[28,71],[60,69],[100,76],[140,72],[178,66],[160,58],[140,53],[128,38],[121,30],[108,20],[104,9],[98,16],[88,22],[78,8],[72,20],[58,25],[48,30],[36,36],[26,40],[12,44]],[[-165,62],[-155,70],[-120,70],[-85,70],[-65,58],[-56,50],[-70,43],[-81,30],[-97,26],[-90,16],[-79,9],[-95,16],[-108,24],[-122,37],[-126,50],[-145,60]],[[-79,8],[-62,10],[-50,0],[-35,-7],[-40,-22],[-56,-36],[-66,-46],[-70,-54],[-75,-48],[-71,-30],[-71,-18],[-81,-5]],[[114,-22],[122,-17],[131,-12],[136,-14],[142,-11],[147,-20],[153,-28],[149,-38],[138,-35],[129,-32],[116,-34]]];
SEA.add({id:'alicella-gigantea',name:'超巨型端足類',latin:'Alicella gigantea',depth:6700,range:'3,890–8,931 公尺',size:'最長約 34 公分',len:220,move:'swim',tag:'最長 34 公分的鉤蝦',
draw(c,t){amph(c,t,AL,{len:14.6})},
pages:[
{h:'旁邊那隻不是寶寶',p:'有些端足類連 1 公釐都不到，牠卻能長到約 34 公分，比一把文具尺還長，是世界最大的端足類。誘餌一放，小蝦忙著吃，巨影就從後面走出來。',tip:'按住餌料，等大傢伙來',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);near(s,m,w,h,t,w*.72,h*.7);const T=m.inside?(m.down?1:.12):.5-.5*cos(t*.75);s.a=L(s.a||0,T,1-Math.exp(-d*1.8));const a=s.a;water(c,w,h,t,.72,'#1a4d62','#0f2947','#1a1230');snow(c,w,h,t,44);
 for(let i=0;i<5;i++){const x=w*(i*.26-.05),y=h*(.6+R(i)*.08);S.blob(c,[[x-w*.16,h],[x-w*.1,y],[x+w*.02,y-h*.07],[x+w*.13,y+h*.03],[x+w*.19,h]],true);c.fillStyle=lg(c,0,y-h*.07,0,h,'rgba(52,62,92,.75)','rgba(20,16,38,.9)');c.fill()}mud(c,w,h,h*.78);
 const bx=C(s.px,w*.62,w*.86),by=h*.79;ell(c,bx,by+6*k,58*k,9*k);c.fillStyle='rgba(10,5,18,.5)';c.fill();
 c.save();c.translate(bx,by-10*k);S.blob(c,[[-50*k,2*k],[-26*k,-19*k],[18*k,-18*k],[44*k,-4*k],[60*k,-17*k],[56*k,2*k],[62*k,15*k],[42*k,6*k],[8*k,14*k],[-32*k,13*k]],true);c.fillStyle=lg(c,0,-20*k,0,15*k,'#3e7a8e','#a7cbcb','#f2d9ce');c.fill();eye(c,-36*k,-4*k,4*k);line(c,[[-24*k,-13*k],[0,-15*k],[24*k,-10*k]],'rgba(255,255,255,.6)',3*k);c.restore();
 for(let i=0;i<20;i++){const run=C(a*1.6-.55,0,1),q=i*2.4+t*(.9+R(i)),r=(20+R(i)*48+run*(90+R(i+4)*140))*k,x=bx+cos(q)*r,y=Math.min(h*.86,by-14*k+sin(q)*r*.5-run*20*k);mini(c,x,y,(.95+R(i+8)*.35)*k*1.05,cos(q+PI/2)<0?PI:0,t*(1+run)+i)}
 // 巨影
 const sc=w/245,gx=L(-w*.42,bx-w*.36,a),gy=h*.5+sin(t*2.2)*4*k;ell(c,gx-10*k,h*.86,w*.33,12*k);c.fillStyle=`rgba(8,4,16,${.55*a})`;c.fill();c.save();c.translate(gx,gy);c.scale(sc,sc);amph(c,t,AL,{len:14.6,walk:1.2});c.restore();
 // 尺
 if(a>.55){const q=C((a-.55)*3,0,1),rw=w*.66,x0=gx-rw*.56,y=h*.9;c.globalAlpha=q;c.fillStyle=lg(c,0,y,0,y+22*k,'#ffe9a4','#e8a944','#b26d2c');c.fillRect(x0,y,rw,22*k);c.strokeStyle='#5f3420';c.lineWidth=1.3*k;c.beginPath();for(let i=0;i<=34;i++){const x=x0+rw*i/34;c.moveTo(x,y);c.lineTo(x,y+(i%5?7:12)*k)}c.stroke();S.text(c,'34 公分',x0+rw*.5,y+12*k,fs(w,h,15),'#fff');c.globalAlpha=1}vig(c,w,h,.5)}},
{h:'稀有？只是沒遇到',p:'以前很少看到牠，大家以為牠稀有。2025 年研究整理了 75 個地點、195 筆紀錄，再加上基因比對，估計牠可能住在全世界約 59% 的海底。',tip:'拖曳轉地球，按住點亮',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),r=h*.36,X=w*.5,Y=h*.52;S.bg(c,w,h,['#0b1838','#20285a','#3c2358']);for(let i=0;i<70;i++){const q=.4+.6*Math.abs(sin(t*.8+i));ell(c,R(i)*w,R(i+80)*h,(.6+R(i+3)*1.2)*k+.3,(.6+R(i+3)*1.2)*k+.3);c.fillStyle=`rgba(255,244,220,${.55*q})`;c.fill()}
 if(s.ox===undefined){s.ox=m.x;s.lo=170;s.l=0}if(m.inside){s.lo-=C(m.x-s.ox,-30,30)*.45}else s.lo+=d*16;s.ox=m.x;s.l=L(s.l,m.inside?(m.down?1:.25):.5-.5*cos(t*.8),1-Math.exp(-d*2));
 // 抱著地球的端足類
 c.save();c.translate(X-r*.18,Y-r*.72);c.scale(r/64,r/64);c.rotate(-.06+sin(t)*.02);amph(c,t,AL,{len:14.6,curl:.32});c.restore();
 S.glowDot(c,X,Y,r*1.35,'90,190,255',.35);ell(c,X,Y,r,r);c.fillStyle=rg(c,X-r*.35,Y-r*.4,r*1.5,'#63c6de','#1f7aa8','#123a74','#0a1746');c.fill();c.save();ell(c,X,Y,r,r);c.clip();
 const pj=(lo,la)=>{const a=(lo+s.lo)*PI/180,b=la*PI/180,z=cos(b)*cos(a);return[X+r*cos(b)*sin(a),Y-r*sin(b),z]};
 const lit=s.l*.59;for(let i=0;i<330;i++){const la=Math.asin(R(i+500)*1.8-.9)*180/PI,lo=R(i+900)*360,p=pj(lo,la);if(p[2]<.05)continue;const on=R(i+77)<lit;if(on){ell(c,p[0],p[1],7.5*k*p[2]+1,7.5*k*p[2]+1);c.fillStyle='rgba(255,214,120,.3)';c.fill();ell(c,p[0],p[1],3*k*p[2]+.6,3*k*p[2]+.6);c.fillStyle='#fff2c2';c.fill()}else{ell(c,p[0],p[1],1.8*k,1.8*k);c.fillStyle='rgba(170,226,240,.3)';c.fill()}}
 for(const L0 of LAND){const q=[];let vis=0;for(const v of L0){let p=pj(v[0],v[1]);if(p[2]<0){const l=Math.hypot(p[0]-X,p[1]-Y)||1;p=[X+(p[0]-X)/l*r*1.02,Y+(p[1]-Y)/l*r*1.02,p[2]]}else vis++;q.push(p)}if(vis<2)continue;S.blob(c,q,true);c.fillStyle=lg(c,0,Y-r,0,Y+r,'#e3dba0','#9dba72','#4f7f5c');c.fill();c.strokeStyle='rgba(255,246,206,.6)';c.lineWidth=2*k;c.stroke()}
 ell(c,X,Y+r*1.02,r*1.5,r*.32);c.fillStyle='rgba(226,240,248,.85)';ell(c,X,Y+r*1.03,r*.62,r*.13);c.fill();ell(c,X,Y-r*1.03,r*.4,r*.1);c.fill();c.fillStyle=lg(c,X-r,Y-r,X+r,Y+r,'rgba(255,255,255,.22)','rgba(10,10,50,0)','rgba(6,4,34,.72)');c.fillRect(X-r,Y-r,r*2,r*2);c.restore();ell(c,X-r*.42,Y-r*.56,r*.26,r*.12,-.65);c.fillStyle='rgba(255,255,255,.32)';c.fill();
 // 抓著的爪
 for(let i=0;i<4;i++){const a=-2.25+i*.42,x=X+cos(a)*r,y=Y+sin(a)*r;line(c,[[x-6*k,y-22*k],[x+3*k,y-5*k],[x-2*k,y+15*k+sin(t*3+i)*2*k]],'#8d92aa',8*k);line(c,[[x-7*k,y-22*k],[x+1*k,y-5*k],[x-3*k,y+13*k]],'#f3f4f6',4*k)}
 S.text(c,'約 '+Math.round(lit*100)+'%',w*.86,h*.86,fs(w,h,34),'#ffe08a')}},
{h:'深海蝦上了菜單',p:'夏威夷曾有人在黑腳信天翁的胃裡發現牠。鳥當然潛不到海溝，研究者推測，牠身體裡油脂很多，會往上漂，才讓鳥有機會吃到。',tip:'按住灌油脂，讓牠浮上去',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),sy=h*.3;if(s.y===undefined){s.y=.92;s.st=0;s.o=.2}near(s,m,w,h,t,w*(.52+.12*sin(t*.5)),h*.6);const press=m.inside?m.down:true;s.o=C(s.o+(press?.7:-.4)*d,.1,1);
 S.bg(c,w,sy,['#ffb37a','#ffd9a0','#fff0c8']);const G=lg(c,0,sy,0,h,'#54c1bd','#1c7f9d','#14406f','#171a42','#140d28');c.fillStyle=G;c.fillRect(0,sy,w,h-sy);S.glowDot(c,w*.8,h*.17,h*.3,'255,250,214',.95);for(let i=0;i<5;i++){const x=((i*.27*w+t*5)%(w*1.3))-w*.12,y=h*(.06+R(i)*.12);for(let j=0;j<4;j++){ell(c,x+j*24*k,y+sin(j*2)*4*k,30*k,11*k);c.fillStyle='rgba(255,246,232,.42)';c.fill()}}
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=w*(.1+i*.17)+sin(t*.4+i)*12*k;c.fillStyle=lg(c,0,sy,0,h*.72,'rgba(190,255,236,.2)','rgba(120,220,230,0)');c.beginPath();c.moveTo(x,sy);c.lineTo(x+34*k,sy);c.lineTo(x-10*k,h*.72);c.lineTo(x-70*k,h*.72);c.fill()}c.restore();snow(c,w,h,t,0);
 for(let i=0;i<36;i++){ell(c,R(i)*w,sy+((R(i+9)*h+t*7)%(h-sy)),1.4*k,1.2*k);c.fillStyle='rgba(240,250,250,.4)';c.fill()}
 // 波面
 const wv=x=>sy+sin(x/w*14+t*1.6)*4*k+sin(x/w*31-t)*2*k;c.beginPath();for(let i=0;i<=40;i++)c.lineTo(w*i/40,wv(w*i/40));c.strokeStyle='rgba(255,255,240,.85)';c.lineWidth=3*k;c.stroke();
 if(s.st==0){s.y=C(s.y-(s.o-.28)*.42*d,0,.93);if(s.y<=.015){s.st=1;s.q=0}}else{s.q+=d*.55;if(s.q>1.5){s.st=0;s.y=.93;s.o=.1}}
 const X=C(s.px,w*.25,w*.75),Y=L(wv(X)+16*k,h*1.0-26*k,s.y),sc=.92*k*(.95+.1*s.o),got=s.st==1&&s.q>.62;
 // 信天翁
 const q=s.st?C(s.q/.62,0,1):0,ex=s.st&&s.q>.62?(s.q-.62)/.88:0,ax=s.st?L(w*.16,X-46*k,q)+ex*w*.75:w*(.2+.06*sin(t*.5)),ay=s.st?L(h*.13,wv(X)-10*k,q*q)-ex*h*.3:h*(.135+.025*sin(t*.9)),fl=sin(t*(s.st?9:2.4))*(s.st?20:9);
 if(!got||1){const dr=()=>{c.save();c.translate(X,Y);c.rotate(PI+.25+sin(t*1.2)*.08);c.scale(sc,sc);amph(c,t*.15,AL,{len:14.6,walk:.2});for(let i=0;i<8;i++){const x=-50+i*13,y=-14+sin(i*2)*8;ell(c,x,y,5*s.o+2,4*s.o+1.6);c.fillStyle='rgba(255,208,86,.72)';c.fill();ell(c,x-1.5,y-1.5,1.5,1);c.fillStyle='rgba(255,255,236,.9)';c.fill()}c.restore()};if(!got){for(let i=0;i<9*s.o;i++){const u=(t*.7+R(i))%1;ell(c,X+(R(i+5)-.5)*110*k,Y-u*70*k,(2.5+R(i)*3)*k,(3+R(i)*3)*k);c.fillStyle=`rgba(255,216,110,${.7*(1-u)})`;c.fill()}dr()}}
 c.save();c.translate(ax,ay);c.scale(1.05*k,1.05*k);c.rotate(s.st&&!got?.35:-.06);line(c,[[-8,-2],[-34,-26-fl*.6],[-92,-30-fl]],'#4a3b46',9);S.blob(c,[[-52,2],[-30,-9],[10,-12],[34,-8],[40,0],[22,10],[-20,11]],true);c.fillStyle=lg(c,0,-12,0,11,'#8a7278','#5b4752','#33283a');c.fill();S.blob(c,[[28,-10],[44,-16],[54,-9],[50,1],[34,3]],true);c.fillStyle=lg(c,0,-16,0,3,'#94797c','#5c4650');c.fill();S.blob(c,[[50,-12],[64,-9],[73,-5],[74,2],[69,-1],[52,-2]],true);c.fillStyle=lg(c,0,-12,0,2,'#5b5866','#2c2836');c.fill();ell(c,52,-8,3,6);c.fillStyle='rgba(255,250,240,.85)';c.fill();eye(c,45,-9,2.6);S.blob(c,[[12,-8],[-6,-16-fl*.3],[-48,-28-fl],[-108,-14-fl*1.4],[-60,-13-fl*.8],[-14,2]],true);c.fillStyle=lg(c,0,-36,0,4,'#a78a88','#6b5560','#352a3c');c.fill();c.strokeStyle='rgba(255,236,214,.4)';c.lineWidth=1.3;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-10-i*12,-4-i*1.8-fl*.14*i);c.lineTo(-20-i*12,-15-i*1.6-fl*.15*i);c.stroke()}ell(c,-50,3,9,4);c.fillStyle='#f6ece2';c.fill();
 if(got){c.save();c.translate(80,10);c.rotate(1.1);c.scale(.55,.55);amph(c,t,AL,{len:14.6});c.restore()}c.restore();if(s.st&&s.q>.5&&s.q<1.1)for(let i=0;i<12;i++){const u=C((s.q-.5)/.6,0,1),a=-PI*R(i);ell(c,X+cos(a)*70*k*u,sy+sin(a)*80*k*u*(1-u*.7),4*k*(1-u)+.5,5*k*(1-u)+.5);c.fillStyle='rgba(240,255,255,.85)';c.fill()}}}],
src:[{t:'西澳大學新聞 2025',u:'https://www.uwa.edu.au/news/article/2025/may/study-finds-deep-sea-giant-may-inhabit-more-than-half-the-worlds-oceans'},{t:'Wikipedia：Alicella（附原始文獻）',u:'https://en.wikipedia.org/wiki/Alicella'},{t:'Wikipedia：Amphipoda',u:'https://en.wikipedia.org/wiki/Amphipoda'}]});

// ═════ 4 巨型單細胞 ═════
SEA.add({id:'xenophyophore',name:'巨型單細胞生物',latin:'Xenophyophorea',depth:10350,range:'約 500–10,641 公尺',size:'單一細胞常超過 10 公分',len:130,move:'sit',tag:'一顆細胞比拳頭大',
draw(c,t){xeno(c,t)},
pages:[
{h:'一顆細胞蓋一棟樓',p:'牠從頭到尾只有一顆細胞，卻有很多個細胞核。牠伸出細長的偽足抓住身邊的泥沙，用自己分泌的膠一粒一粒黏起來，蓋成又大又脆的殼。',tip:'按住撒沙，看牠蓋房子',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),X=w*.5,Y=h*.78;near(s,m,w,h,t,w*(.5+.32*sin(t*.9)),h*.16);if(!s.g){s.g=[];s.n=0;s.b=26;s.k=0}
 s.k+=d;const pour=m.inside?m.down:t%11<8;if(pour&&s.k>.035&&s.g.length<70){s.k=0;s.n++;s.g.push({x:s.px+(R(s.n)-.5)*46*k,y:s.py,v:20+R(s.n+3)*40,i:s.n,c:0})}if(!m.inside&&t%11>10.6)s.b=26;
 water(c,w,h,t,.5,'#1d5362','#152f4c','#2a1935');snow(c,w,h,t,30);mud(c,w,h,h*.79);
 // 每粒沙在殼上的位子：扇形褶葉
 const M=210,pos=i=>{const u=Math.sqrt((i+4)/M),a=(R(i*3+1)-.5)*2.7,fold=1+.13*sin(a*11);return[X+sin(a)*u*178*k*fold,Y+6*k-cos(a)*u*232*k*fold*.98]};
 const gr=C(s.b/M,0,1),H=Math.sqrt(gr);S.glowDot(c,X,Y-70*k*H,(80+150*H)*k,'255,170,120',.4);
 // 細胞質主幹
 for(let j=0;j<9;j++){const a=(j-4)*.3,l=(46+176*H)*k;const p=[[X+(j-4)*3*k,Y]];for(let q=1;q<=4;q++)p.push([X+sin(a+sin(q*2+j)*.1)*l*q/4,Y-cos(a)*l*q/4+sin(t*1.5+q+j)*2*k]);line(c,p,'#a63f5c',(14-Math.abs(j-4))*k);line(c,p,'#ff9d8c',(8-Math.abs(j-4)*.6)*k);line(c,p.map(z=>[z[0]-1.5*k,z[1]-1]),'rgba(255,240,214,.6)',2*k)}
 const B=s.b|0;for(let i=0;i<B;i++){const p=pos(i),r=(9+R(i+40)*8)*k,co=[['#fff2cf','#cf9e68','#74473a'],['#e8c79c','#a5714f','#532f35'],['#dfe6e2','#8fa0a4','#46485c'],['#ffd9a0','#d98b4a','#803d2c']][i&3];c.save();c.translate(p[0],p[1]);c.rotate(R(i)*3);c.beginPath();c.moveTo(-r,-r*.2);c.lineTo(-r*.4,-r*.8);c.lineTo(r*.6,-r*.66);c.lineTo(r,r*.1);c.lineTo(r*.3,r*.78);c.lineTo(-r*.7,r*.6);c.closePath();c.fillStyle=lg(c,-r*.4,-r,r*.3,r,...co);c.fill();c.strokeStyle='rgba(54,24,34,.55)';c.lineWidth=1*k;c.stroke();c.restore()}
 // 細胞核從縫裡閃
 for(let i=0;i<14*H;i++){const p=pos(i*13%Math.max(1,B)),r=5*k;S.glowDot(c,p[0],p[1],r*3,'255,150,190',.4+.25*sin(t*2+i));ell(c,p[0],p[1],r,r);c.fillStyle='#ffd0da';c.fill();ell(c,p[0]+r*.2,p[1]+r*.1,r*.45,r*.45);c.fillStyle='#b2395f';c.fill()}
 let arm=0;s.g=s.g.filter(g=>{const top=pos(B),D=Math.hypot(top[0]-g.x,top[1]-g.y),rr=(210*H+90)*k;if(!g.c&&Math.hypot(g.x-X,g.y-Y)<rr+30*k)g.c=1;if(g.c){g.T=g.T||pos(Math.min(M-1,B+(g.i%9)));g.x+=(g.T[0]-g.x)*d*3.2;g.y+=(g.T[1]-g.y)*d*3.2;if(arm++<14){const q=[[X+(g.x-X)*.25,Y-40*k*H],[(X+g.x)/2+sin(t*3+g.i)*10*k,(Y+g.y)/2-14*k],[g.x,g.y]];line(c,q,'rgba(255,186,166,.8)',3*k)}if(Math.hypot(g.T[0]-g.x,g.T[1]-g.y)<7*k){s.b=Math.min(M,s.b+1);return false}}else{g.y+=g.v*d*2.6*k;g.x+=sin(t*2+g.i)*.4;if(g.y>h*.9)return false}
  ell(c,g.x,g.y,6*k,4.6*k,g.i);c.fillStyle=['#f3d7a4','#c58b5b','#c9d4d2'][g.i%3];c.fill();ell(c,g.x-1.5*k,g.y-1.6*k,2*k,1.3*k);c.fillStyle='rgba(255,255,255,.7)';c.fill();return true});
 S.glowDot(c,s.px,s.py,34*k,'255,226,170',pour?.5:.2);vig(c,w,h,.42);if(s.b>=M-1)S.text(c,'完工',X,h*.1,fs(w,h,24),'#ffe2a8')}},
{h:'重金屬收藏家',p:'牠抓住水裡飄來的顆粒時，也把裡面的重金屬留了下來。體內累積的鉛、鈾、汞濃度很高，牠還是活得好好的，推測對這些毒性很有抵抗力。',tip:'攪動水流，把金屬送過去',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),X=w*.5,Y=h*.86;near(s,m,w,h,t,w*(.5+.34*cos(t)),h*(.4+.24*sin(t*1.4)));if(!s.q){s.q=[];for(let i=0;i<34;i++)s.q.push({x:R(i)*w,y:R(i+9)*h*.7,vx:0,vy:0});s.c=[.2,.2,.2]}S.bg(c,w,h,['#0f4a52','#16324e','#2d1a42']);snow(c,w,h,t,40);S.glowDot(c,s.px,s.py,80*k,'140,240,230',m.down?.4:.18);mud(c,w,h,h*.86);
 const q0=(s.c[0]+s.c[1]+s.c[2])/3;S.glowDot(c,X,Y-90*k,w*.36,'160,255,120',.12+.5*q0);c.save();c.translate(X,Y);c.scale(2.05*k,2.05*k);xeno(c,t);c.restore();
 const co=['150,176,224','176,255,92','236,240,246'];for(let i=0;i<48;i++){const j=i%3,a=(R(i+3)-.5)*2.4,r=(40+R(i+20)*128)*k;if(R(i+61)>s.c[j])continue;const x=X+sin(a)*r,y=Y-14*k-cos(a)*r;S.glowDot(c,x,y,(13+4*sin(t*3+i))*k,co[j],.9)}
 const nm=['鉛','鈾','汞'],cg=[['#e4edff','#7f95c8','#364574'],['#fbffd0','#a8dc3e','#3f7a2c'],['#ffffff','#bcc6d4','#5c6680']];
 s.q.forEach((p,i)=>{const j=i%3,dx=p.x-s.px,dy=p.y-s.py,D=Math.hypot(dx,dy)+1;if(D<120*k){const f=(m.down?-420:300)*d;p.vx+=(dx/D*.2-dy/D)*f+(X-p.x)*d*1.6;p.vy+=(dy/D*.2+dx/D)*f+(Y-90*k-p.y)*d*1.6}p.vx+=sin(t+i)*4*d;p.vy+=(9-p.vy*.4)*d;p.vx*=.985;p.vy*=.985;p.x+=p.vx*d*2;p.y+=p.vy*d*2;if(p.x<-20)p.x=w+18;if(p.x>w+20)p.x=-18;if(p.y<0)p.vy+=4;
  const near0=Math.hypot(p.x-X,(p.y-(Y-80*k))*1.05)<118*k;if(near0||p.y>h*.92){if(near0)s.c[j]=Math.min(1,s.c[j]+.05);p.x=R(i+t)*w;p.y=-10-R(i)*60*k;p.vx=p.vy=0}const r=(12+R(i+5)*3)*k;ell(c,p.x,p.y,r,r*.92);c.fillStyle=rg(c,p.x-r*.35,p.y-r*.4,r*1.5,...cg[j]);c.fill();ell(c,p.x-r*.35,p.y-r*.45,r*.3,r*.18,-.5);c.fillStyle='rgba(255,255,255,.9)';c.fill();if(i<9)S.text(c,nm[j],p.x,p.y+1,Math.max(9,12*k),'#fff')});for(let j=0;j<3;j++)s.c[j]=Math.max(.12,s.c[j]-d*.018);
 // 指針
 const gx=w*.13,gy=h*.2,gr=46*k;ell(c,gx,gy,gr,gr);c.fillStyle=rg(c,gx-8*k,gy-12*k,gr*1.4,'#fff8e2','#e7cf9d','#8d6843');c.fill();c.strokeStyle='#5d3c34';c.lineWidth=5*k;c.stroke();c.lineWidth=8*k;for(let i=0;i<3;i++){c.beginPath();c.arc(gx,gy+4*k,gr*.68,PI+i*PI/3+.06,PI+(i+1)*PI/3-.06);c.strokeStyle=['#6fae7d','#e9b445','#d8533f'][i];c.stroke()}const na=PI+C(q0+sin(t*14)*.02,0,1)*PI;c.strokeStyle='#3a1f2b';c.lineWidth=3.4*k;c.beginPath();c.moveTo(gx,gy+4*k);c.lineTo(gx+cos(na)*gr*.7,gy+4*k+sin(na)*gr*.7);c.stroke();ell(c,gx,gy+4*k,5*k,5*k);c.fillStyle='#3a1f2b';c.fill();vig(c,w,h,.35)}},
{h:'整棟租給鄰居',p:'泥沙殼上全是皺褶和洞，在光禿禿的深海平原上就像一棟公寓。等足類、多毛類、線蟲住在裡面，陽隧足趴在旁邊，還有獅子魚把卵產在殼裡。',tip:'移到窗口敲門，點一下留燈',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),X=w*.5,Y=h*.92;near(s,m,w,h,t,w*(.5+.2*sin(t*.7)),h*(.52+.2*cos(t*.5)));if(!s.o){s.o=[0,0,0,0,0,0];s.k=[0,0,0,0,0,0]}water(c,w,h,t,.3,'#1c4c62','#142a4a','#251636');snow(c,w,h,t,36);mud(c,w,h,h*.9);c.save();c.translate(X,Y);c.scale(w/262,h/111);xeno(c,t,{F:15});c.restore();
 const W=[[.36,.6],[.5,.33],[.645,.6],[.38,.8],[.51,.62],[.63,.8]],N=['等足類','多毛類','陽隧足','線蟲','魚卵','橈足類'],R0=h*.105,ck=clicked(s,m);let lab=-1;
 for(let i=0;i<6;i++){const x=w*W[i][0],y=h*W[i][1],D=Math.hypot(s.px-x,s.py-y),hov=D<R0*1.15;if(hov){lab=i;if(ck)s.k[i]=!s.k[i]}s.o[i]=L(s.o[i],hov||s.k[i]?1:0,1-Math.exp(-d*7));const o=s.o[i];
  const p=[];for(let j=0;j<9;j++){const a=j/9*TAU;p.push([x+cos(a)*R0*(1+.09*sin(j*2.7+i)),y+sin(a)*R0*(.9+.09*cos(j*3.1+i))])}S.blob(c,p,true);c.fillStyle=lg(c,0,y-R0,0,y+R0,'#f4dcb0','#7a5040');c.lineWidth=12*k;c.strokeStyle=lg(c,0,y-R0,0,y+R0,'#fbe8c2','#c29268','#7a4c40');c.stroke();c.fillStyle=rg(c,x,y+R0*.2,R0*1.2,`rgb(${L(46,255,o)|0},${L(24,206,o)|0},${L(42,122,o)|0})`,`rgb(${L(34,206,o)|0},${L(16,108,o)|0},${L(38,62,o)|0})`,'#2a1428');c.fill();if(o>.1)S.glowDot(c,x,y,R0*1.7,'255,200,110',.35*o);
  c.save();S.blob(c,p,true);c.clip();c.translate(x,y+(1-o)*R0*1.25);const q=R0/30;c.scale(q,q);c.lineCap='round';
  if(i==0){for(let j=0;j<7;j++)for(const e of [-1,1]){line(c,[[-15+j*5,2],[-17+j*5,12*1],[-20+j*5+sin(t*6+j)*2,17]],'#9d7a9a',1.5)}for(let j=7;j>=0;j--){ell(c,-17+j*5,0,5,9-Math.abs(j-4)*.8);c.fillStyle=lg(c,0,-9,0,9,'#fff0f4','#d3a3c2','#7c5482');c.fill();c.strokeStyle='rgba(90,50,90,.5)';c.lineWidth=.7;c.stroke()}ell(c,21,1,6,6.5);c.fillStyle=lg(c,0,-6,0,7,'#fff3f4','#c793b4');c.fill();eye(c,23,-1,2.1);line(c,[[25,-3],[32,-12],[38,-10+sin(t*3)*3]],'#c79ab8',1.3)}
  if(i==1){const a=[];for(let j=0;j<=14;j++)a.push([-34+j*4,sin(j*.7-t*4)*7+2]);for(let j=0;j<a.length;j++)line(c,[[a[j][0],a[j][1]-9],[a[j][0]-2,a[j][1]],[a[j][0],a[j][1]+10]],'#ffe6b4',1);line(c,a,'#8f2f3f',11);line(c,a,'#e8674f',8);line(c,a.map(z=>[z[0],z[1]-2]),'#ffc49a',2.4);const z=a[14];ell(c,z[0],z[1],6,5.6);c.fillStyle='#f17d5e';c.fill();eye(c,z[0]+2,z[1]-2,1.8)}
  if(i==2){for(let j=0;j<5;j++){const b=j/5*TAU-1.57+sin(t)*.06,v=[];for(let q=0;q<7;q++)v.push([cos(b+sin(q*.7+t*2+j)*.18)*q*6,2+sin(b+sin(q*.7+t*2+j)*.18)*q*5]);line(c,v,'#7d3f34',6);line(c,v,'#f0a35c',4);c.save();c.setLineDash([1,3]);line(c,v,'#fff0cc',4.6);c.restore();c.setLineDash([])}ell(c,0,2,9,8);c.fillStyle=rg(c,-3,-2,12,'#ffe9b8','#ea9450','#8b4030');c.fill();for(const e of [-3,3])eye(c,e,1,1.5)}
  if(i==3)for(let j=0;j<4;j++){const v=[];for(let q=0;q<9;q++)v.push([-22+q*5.4,-12+j*8+sin(q*.9-t*5+j*2)*3.6]);line(c,v,'#a8936f',3.2);line(c,v,'#fff7dc',1.8)}
  if(i==4)for(let j=0;j<14;j++){const ex=-20+(j%5)*10+(j/5|0)*4,ey=14-(j/5|0)*10,r=6.4;ell(c,ex,ey,r,r);c.fillStyle=rg(c,ex-2,ey-2,r*1.4,'#fffbe8','#ffd09a','#df7f62');c.fill();line(c,[[ex-3,ey+1],[ex,ey+3+sin(t*4+j)],[ex+3,ey]],'#a8485a',1.3);ell(c,ex+2.6,ey-1.4,1.3,1.3);c.fillStyle='#2a1228';c.fill();ell(c,ex-2.6,ey-3,1.4,.9);c.fillStyle='#fff';c.fill()}
  if(i==5)for(let j=0;j<3;j++){c.save();c.translate(-14+j*14,-6+(j%2)*12+Math.abs(sin(t*5+j))*-5);for(const e of [-1,1])line(c,[[3,-6],[12*e,-8+sin(t*5)*2],[17*e,-1]],'#ffb48e',1.3);S.blob(c,[[-5,-6],[0,-10],[5,-6],[4,3],[1,10],[-1,10],[-4,3]],true);c.fillStyle=lg(c,-5,0,5,0,'#ffe6cc','#f08a62','#a8443e');c.fill();ell(c,0,-6,1.8,1.8);c.fillStyle='#d2182c';c.fill();ell(c,.6,-6.6,.6,.6);c.fillStyle='#fff';c.fill();line(c,[[-1,10],[-3,16]],'#ffb48e',1);line(c,[[1,10],[3,16]],'#ffb48e',1);c.restore()}
  c.restore();if(o<.5){eye(c,x-6*k,y,2.6*k);eye(c,x+6*k,y,2.6*k)}}
 vig(c,w,h,.4);S.glowDot(c,s.px,s.py,40*k,'255,240,190',.35);if(lab>=0)S.text(c,N[lab],w*W[lab][0],h*W[lab][1]-R0*1.35,fs(w,h,20),'#ffeec4')}}],
src:[{t:'Scripps 海洋研究所',u:'https://scripps.ucsd.edu/news/scientists-id-giant-amoebas-extreme-deep'},{t:'Wikipedia：Xenophyophorea（附原始文獻）',u:'https://en.wikipedia.org/wiki/Xenophyophorea'}]});

// ═════ 5 海溝海參 ═════
SEA.add({id:'elpidia-atakama',name:'阿塔卡馬海溝海參',latin:'Elpidia atakama',depth:8074,range:'6,894–8,074 公尺有紀錄',size:'同屬多種最長約 1–3 公分',len:105,move:'sit',tag:'用水管腳散步的海參',
draw(c,t){cuke(c,t)},
pages:[
{h:'跑一跑，停下來吃',p:'2011 年發表的縮時攝影，第一次拍到牠活著的樣子，地點在 8,074 公尺深。牠趕路時每小時走約 11 個身長，進食時慢到約 5 個，兩種節奏輪流來。',tip:'按住趕路，放開吃飯',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);const run=m.inside?m.down:t%6<3;s.v=L(s.v===undefined?.5:s.v,run?1:.1,1-Math.exp(-d*4));s.x=(s.x||0)+s.v*170*k*d;s.p=(s.p||0)+d*(.5+s.v*2.4);water(c,w,h,t,.5,'#1e5063','#14304d','#291a3c');
 for(let i=0;i<6;i++){const x=((i*w*.28-s.x*.25)%(w*1.6)+w*1.6)%(w*1.6)-w*.3,y=h*(.5+R(i)*.09);S.blob(c,[[x-w*.2,h],[x-w*.1,y+h*.06],[x,y],[x+w*.12,y+h*.07],[x+w*.24,h]],true);c.fillStyle=lg(c,0,y,0,h*.85,'rgba(70,82,116,.6)','rgba(30,22,52,.8)');c.fill()}snow(c,w,h,t,38);mud(c,w,h,h*.77,s.x/3);
 const X=w*.47,Y=h*.84,sc=w/300;
 // 腳印與碎屑
 for(let i=0;i<12;i++){const x=X-30*sc-((s.x*1.0+i*34*k)%(w*.75));for(const e of [0,1]){ell(c,x+e*12*k,Y+(6+e*9)*k,9*k,3.2*k);c.fillStyle='rgba(28,14,30,.5)';c.fill();ell(c,x+e*12*k,Y+(8+e*9)*k,8*k,1.3*k);c.fillStyle='rgba(240,214,190,.3)';c.fill()}}
 for(let i=0;i<9;i++){const x=((i*w*.17-s.x)%(w*1.5)+w*1.5)%(w*1.5);if(x<X+88*sc)continue;for(let j=0;j<5;j++){ell(c,x+(R(i*5+j)-.5)*34*k,Y+(R(i+j*3)-.4)*12*k,(4+R(j)*3)*k,2.6*k,j);c.fillStyle=['#b7c67a','#e2c98a','#7d9a68'][j%3];c.fill()}}
 if(s.v>.5)for(let i=0;i<9;i++){const u=(t*1.4+i/9)%1;ell(c,X-66*sc-u*90*k,Y-u*34*k*R(i),(6+18*u)*k,(5+12*u)*k);c.fillStyle=`rgba(196,170,158,${.34*(1-u)*s.v})`;c.fill()}
 c.save();c.translate(X,Y);c.scale(sc,sc);c.rotate(-s.v*.03);cuke(c,s.p*2.2,{walk:1,eat:s.v<.5?.9:.1});c.restore();
 // 縮時相機框
 c.strokeStyle='rgba(235,250,250,.8)';c.lineWidth=3*k;const a=w*.045,b=h*.06,l=34*k;c.beginPath();for(const[x,y,e,f]of[[a,b,1,1],[w-a,b,-1,1],[a,h-b,1,-1],[w-a,h-b,-1,-1]]){c.moveTo(x+e*l,y);c.lineTo(x,y);c.lineTo(x,y+f*l)}c.stroke();ell(c,a+22*k,b+23*k,6*k,6*k);c.fillStyle=t%1<.6?'#ff5a4c':'#71262e';c.fill();
 const cx=w*.84,cy=h*.2,r=36*k,ha=s.x/(170*k)*5;ell(c,cx,cy,r,r);c.fillStyle=rg(c,cx-9*k,cy-11*k,r*1.4,'#fffdf0','#e4d2ae','#9a7a62');c.fill();c.strokeStyle='#4c3344';c.lineWidth=4*k;c.stroke();c.lineCap='round';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+sin(ha)*r*.74,cy-cos(ha)*r*.74);c.moveTo(cx,cy);c.lineTo(cx+sin(ha/12)*r*.45,cy-cos(ha/12)*r*.45);c.stroke();S.text(c,s.v>.5?'趕路':'吃飯',w*.5,h*.13,fs(w,h,24),s.v>.5?'#ffd79a':'#d8f4c0');vig(c,w,h,.35)}},
{h:'海底的吸泥車',p:'牠吃的就是泥。嘴邊一圈觸手把海底表層的泥塞進嘴裡，腸子留下有機碎屑，剩下的再排出來。量過速度，牠處理泥的效率跟淺一點的親戚差不多。',tip:'帶牠去找綠色碎屑',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420),sc=w/330,Y=h*.8;near(s,m,w,h,t,w*(.55+.3*sin(t*.55)),h*.7);if(!s.f){s.f=[];for(let i=0;i<64;i++)s.f.push({x:R(i)*w,a:1});s.x=w*.4;s.g=.4;s.dir=1;s.po=[];s.pk=0}
 water(c,w,h,t,.5,'#205766','#193350','#2f1c40');snow(c,w,h,t,40);mud(c,w,h,h*.76,0,['#a08a74','#6b5350','#322234']);
 const dx=s.px-s.x;if(Math.abs(dx)>w*.09)s.dir=dx>0?1:-1;const v=C(dx-s.dir*w*.2,-w*.16,w*.16);if(Math.abs(v)>4)s.x+=v*d*1.1;s.x=C(s.x,w*.22,w*.78);const mx=s.x+s.dir*90*sc;
 s.f.forEach((f,i)=>{if(f.a>0&&Math.abs(f.x-mx)<24*k){f.a-=d*4;if(f.a<=0){s.g=Math.min(1,s.g+.05);s.pk++;if(s.pk>4){s.pk=0;s.po.push({x:s.x-s.dir*92*sc,i:s.po.length});if(s.po.length>16)s.po.shift()}}}else if(f.a<=0){f.a-=d;if(f.a<-6){f.a=1;f.y=-1}}if(f.y<0)f.y=Math.min(0,f.y+d*.6);if(f.a<=0)return;const y=Y+(R(i+7)*22-2)*k+(f.y||0)*h*.8;ell(c,f.x,y,(7+R(i)*5)*k*f.a,(4+R(i+2)*2)*k*f.a,R(i)*3);c.fillStyle=['#9fd06c','#d7e08a','#5fa36c'][i%3];c.fill();ell(c,f.x-2*k,y-1.5*k,2.4*k,1.2*k);c.fillStyle='rgba(255,255,226,.7)';c.fill()});
 for(const p of s.po)for(let j=0;j<4;j++){ell(c,p.x+sin(j*2+p.i)*5*k,Y+(9-j*4.5)*k,(9-j*1.5)*k,4*k);c.fillStyle=lg(c,0,Y-10*k,0,Y+12*k,'#c3a48c','#6b4746');c.fill()}
 c.save();c.translate(s.x,Y);c.scale(s.dir*sc,sc*(1+s.g*.05));cuke(c,t,{walk:C(Math.abs(v)/40,.12,1.1),eat:1.3,gut:s.g+.4});c.restore();
 // 吸入的泥流
 for(let i=0;i<12;i++){const u=(t*1.6+i/12)%1,x=mx+s.dir*(26*(1-u)-8*u)*k+sin(i*5)*8*k,y=Y+4*k-u*24*sc;ell(c,x,y,4*k*(1.1-u),3*k*(1.1-u));c.fillStyle=i%2?'rgba(164,214,112,.9)':'rgba(120,86,76,.9)';c.fill()}
 vig(c,w,h,.35);S.glowDot(c,s.px,s.py,44*k,'214,255,170',.3)}},
{h:'地震是送餐鈴',p:'海溝像一個 V 形漏斗，上面掉下來的有機碎屑往谷底集中，地震一搖，斜坡上的泥也可能整片滑下來。谷底食物多，海參正是海溝最主要的大型居民。',tip:'點一下搖出山崩',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);if(!s.q){s.q=[];for(let i=0;i<150;i++)s.q.push({x:R(i)*w,y:R(i+5)*h*.6,v:0,s:0});s.e=0;s.f=.3;s.lt=0}if(clicked(s,m)||(!m.inside&&t-s.lt>4.5)){s.e=1;s.lt=t}if(m.down)s.e=Math.max(s.e,.6);s.e*=Math.exp(-d*1.1);
 S.bg(c,w,h,['#1e6377','#163a5c','#22194a']);const sh=sin(t*47)*s.e*7*k;c.save();c.translate(sh,cos(t*39)*s.e*4*k);
 const B=h*.84,g=x=>{const u=Math.abs(x/w-.5)*2;return u<.27?B:B-Math.pow((u-.27)/.73,.88)*h*.72+sin(x/w*41)*h*.012};
 for(let i=0;i<7;i++){const y=(t*26+i*h/7)%h;c.fillStyle='rgba(180,230,230,.05)';ell(c,w*.5+sin(i+t*.3)*30*k,y,w*.2,3*k);c.fill()}
 for(let q=0;q<3;q++){c.beginPath();c.moveTo(-20,h+20);c.lineTo(-20,g(0)-(2-q)*h*.07);for(let i=0;i<=48;i++){const x=w*i/48;c.lineTo(x,g(x)-(2-q)*h*.055*C(Math.abs(x/w-.5)*4-.5,0,1)+sin(i*(1.7+q))*h*.012*(q<2?1:.4))}c.lineTo(w+20,h+20);c.closePath();c.fillStyle=lg(c,0,h*.05,0,h,...[['#4d6a86','#2b3560','#1d1840'],['#6d7690','#453c66','#251a40'],['#b09a88','#74586a','#3a2446']][q]);c.fill()}
 c.lineWidth=2.4*k;for(let j=1;j<7;j++){c.strokeStyle=j%2?'rgba(255,226,196,.17)':'rgba(30,12,44,.28)';c.beginPath();for(let i=0;i<=48;i++){const x=w*i/48,y=g(x)+j*h*.045;c.lineTo(x,y+sin(i*.8+j)*4*k)}c.stroke()}
 for(const p of s.q){const i=s.q.indexOf(p);const G0=g(p.x);if(p.y<G0-3*k){p.y+=(24+s.e*40)*d*k*(1+R(i));p.x+=sin(t+i)*.25;p.v=0}else{const e=p.x<w*.5?1:-1,fl=Math.abs(p.x/w-.5)*2<.27;p.v=L(p.v,fl?0:(8+s.e*260)*k,d*3);p.x+=e*p.v*d*(.6+R(i)*.7);p.y=g(p.x)-R(i+3)*s.e*22*k*(fl?0:1);if(fl){p.s+=d;s.f=Math.min(1,s.f+d*.012);if(p.s>2+R(i)*4){p.s=0;p.x=R(i+t)*w;p.y=-5}}}const r=(2.6+R(i+2)*3.6)*k;ell(c,p.x,p.y,r,r*.8);c.fillStyle=['#e8cf9a','#a9c97a','#c99a78','#f3e6c8'][i&3];c.fill()}
 if(s.e>.12)for(let i=0;i<26;i++){const e=i%2?1:-1,u=(t*.7+R(i))%1,x=w*(.5+e*(.5-.38*u)),y=g(x);ell(c,x,y-14*k*sin(u*PI),(18+26*u)*k,(12+16*u)*k);c.fillStyle=`rgba(206,176,156,${.3*s.e*(1-u*.6)})`;c.fill()}
 s.f=Math.max(.22,s.f-d*.03);const n=2+Math.round(s.f*9);for(let i=0;i<n;i++){const row=i%3,x=w*(.385+R(i*3+1)*.025+(i*.618%1)*.24),y=B+(8+row*20)*k,sc=(.34+row*.06)*k*1.25,b=i%2?1:-1;c.save();c.translate(x+sin(t*.3+i)*8*k,y);c.scale(b*sc,sc);cuke(c,t+i*2,{walk:.7});c.restore()}c.restore();vig(c,w,h,.4);if(s.e>.35)S.text(c,'開飯',w*.5+sh,h*.12,fs(w,h,28),'#ffe2a0')}}],
src:[{t:'Jamieson 等 2011（摘要）',u:'https://marineinfo.org/id/publication/256212'},{t:'BCO-DMO 海溝生態計畫（夏威夷大學）',u:'https://www.bco-dmo.org/award/536457'},{t:'Scripps 標本館：Elpidia atakama',u:'https://sioapps.ucsd.edu/collections/bi/catalog/E918/?idx=37694'},{t:'Ogawa 等 2020：同屬體長比較',u:'https://www.jstage.jst.go.jp/article/specdiv/25/2/25_250207/_article/-char/en'},{t:'WHOI：海溝',u:'https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/seafloor-below/ocean-trenches/'}]});

// ═════ 6 挑戰者深淵有孔蟲 ═════
const cocco=(c,x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(1,.82);ell(c,0,0,r,r);c.fillStyle=rg(c,-r*.3,-r*.3,r*1.5,'#ffffff','#dcefee','#86aebb');c.fill();c.strokeStyle='rgba(74,120,142,.6)';c.lineWidth=r*.06;c.beginPath();for(let i=0;i<18;i++){const b=i/18*TAU;c.moveTo(cos(b)*r*.42,sin(b)*r*.42);c.lineTo(cos(b+.2)*r*.96,sin(b+.2)*r*.96)}c.stroke();ell(c,0,0,r*.4,r*.4);c.fillStyle='#6f9fb2';c.fill();c.strokeStyle='#f4fdff';c.lineWidth=r*.1;c.stroke();c.beginPath();c.moveTo(-r*.3,0);c.lineTo(r*.3,0);c.moveTo(0,-r*.3);c.lineTo(0,r*.3);c.stroke();c.restore()};
SEA.add({id:'challenger-foram',name:'挑戰者深淵有孔蟲',latin:'Resigella 與 Nodellum 等',depth:10896,range:'10,896 公尺採到',size:'小於 0.5 公釐',len:150,move:'sit',tag:'住在地球最深的泥裡',
draw(c,t){const Y=-98;c.save();ell(c,0,Y,93,93);c.clip();c.fillStyle=rg(c,-20,Y-26,130,'#4fa39c','#28606f','#27325e','#1b1236');c.fillRect(-100,-200,200,200);for(let i=0;i<30;i++){ell(c,R(i)*190-95,Y+R(i+20)*180-90,3+R(i+4)*8,2+R(i)*5,i);c.fillStyle=i%2?'rgba(170,230,210,.1)':'rgba(20,10,40,.18)';c.fill()}
 for(let i=0;i<11;i++)germ(c,(R(i)*170-85)+sin(t*.6+i)*7,Y+R(i+30)*150-75+cos(t*.5+i)*5,R(i)*6+sin(t*.4+i)*.5,.8,t,i%2?'#8fe0c2':'#c9a2ec');
 c.save();c.translate(28,Y-30);allo(c,t,25);c.restore();c.save();c.translate(-22,Y+31);c.rotate(-.22+sin(t*.5)*.04);c.scale(1.06,1.06);rese(c,t,5);c.restore();c.save();c.translate(-46,Y-34);c.rotate(-.75+sin(t*.4)*.05);c.scale(.62,.62);node(c,t);c.restore();
 c.fillStyle=lg(c,0,Y-93,0,Y+93,'rgba(255,255,255,.14)','rgba(10,6,40,.32)');c.fillRect(-100,-200,200,200);c.restore();ell(c,0,Y,94,94);c.strokeStyle='#4b2f33';c.lineWidth=8;c.stroke();c.strokeStyle=lg(c,-70,Y-80,70,Y+80,'#fff0bd','#c98d42','#7a4529','#e9bd70');c.lineWidth=5;c.stroke();c.beginPath();c.arc(0,Y,84,3.55,4.35);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=4.5;c.lineCap='round';c.stroke()},
pages:[
{h:'對焦！最深的居民',p:'科學家從 10,896 公尺深的海底取回泥巴，在裡面找到幾百隻有孔蟲。牠們是單細胞生物，大多不到半公釐，得靠顯微鏡才看得清。',tip:'左右移動來對焦',
scene(c,w,h,t,m,s){const k=Math.min(w/640,h/420);near(s,m,w,h,t,w*(.5+.42*sin(t*.8)),h*.5);const f=s.px/w-.5,b=Math.min(1,Math.max(0,Math.abs(f)-.05)*2.6),X=w*.5,Y=h*.5,r=h*.455;S.bg(c,w,h,['#2a1c33','#1c1830','#120e20']);for(let i=0;i<8;i++){c.save();c.translate(X,Y);c.rotate(i*PI/4+f*2.4);c.fillStyle='rgba(255,206,140,.05)';c.fillRect(-w,-9*k,w*2,18*k);c.restore()}
 c.save();ell(c,X,Y,r,r);c.clip();petri(c,X-r,Y-r,r*2,r*2,t);S.glowDot(c,X-r*.2,Y-r*.3,r*1.2,'200,250,226',.32);
 const world=()=>{for(let i=0;i<20;i++)germ(c,X+(R(i)*2-1)*r*.92+sin(t*.6+i)*10*k,Y+(R(i+30)*2-1)*r*.9+cos(t*.5+i)*8*k,R(i)*6+sin(t*.4+i)*.6,1.1*k,t,['#8fe6c4','#cfa6f0','#ffd08a'][i%3]);c.save();c.translate(X+r*.36,Y-r*.36);c.scale(k*1.55,k*1.55);allo(c,t,30);c.restore();c.save();c.translate(X-r*.16,Y+r*.36);c.rotate(-.18+sin(t*.5)*.04);c.scale(k*1.9,k*1.9);rese(c,t,5);c.restore();c.save();c.translate(X-r*.46,Y-r*.34);c.rotate(-.7);c.scale(k*1.3,k*1.3);node(c,t);c.restore()};
 if(b<.03)world();else{const n=5;for(let i=0;i<n;i++){const a=i/n*TAU,q=b*30*k;c.save();c.globalAlpha=1;c.translate(cos(a)*q,sin(a)*q);const g=c.globalAlpha;ghost(c,X,Y,r,k,t,.36);c.restore()}c.fillStyle=`rgba(70,140,140,${b*.28})`;c.fillRect(X-r,Y-r,r*2,r*2)}
 c.restore();ell(c,X,Y,r+5*k,r+5*k);c.strokeStyle='#0c0815';c.lineWidth=22*k;c.stroke();c.strokeStyle=lg(c,X-r,Y-r,X+r,Y+r,'#fff0bd','#c98d42','#6e3d28','#e9bd70');c.lineWidth=11*k;c.stroke();c.beginPath();c.arc(X,Y,r*.93,3.5,4.3);c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=7*k;c.lineCap='round';c.stroke();
 // 調焦輪
 const kx=w*.91,ky=h*.8,kr=34*k;c.save();c.translate(kx,ky);c.rotate(f*9);for(let i=0;i<14;i++){c.rotate(TAU/14);c.fillStyle='#8d5a34';c.fillRect(-4*k,-kr-5*k,8*k,12*k)}ell(c,0,0,kr,kr);c.fillStyle=rg(c,-9*k,-9*k,kr*1.4,'#ffe9ae','#cf9144','#6d3d28');c.fill();ell(c,0,-kr*.55,4*k,4*k);c.fillStyle='#4c2a26';c.fill();c.restore();if(b<.03)S.text(c,'清楚了',w*.1+8*k,h*.12,fs(w,h,20),'#ffe6a8')}},
{h:'天上掉下來的建材',p:'有些有孔蟲會用撿來的碎片蓋殼。牠們的殼裡有顆石藻小圓盤溶掉後的痕跡，表示這些來自陽光海面的碎片，能一路沉到將近一萬一千公尺。',tip:'按住讓小圓盤往下沉',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);near(s,m,w,h,t,w*(.5+.1*sin(t)),h*.4);s.z=s.z===undefined?0:s.z;s.hold=s.hold||0;const go=m.inside?m.down:true;if(s.z>=1){s.hold+=d;if(s.hold>4.5&&(go||!m.inside)){s.z=0;s.hold=0}}else s.z=Math.min(1,s.z+(go?.24:.02)*d);const z=s.z,D=z*10896,q=Math.pow(1-z,2.6);
 const mix=(a,b,e)=>`rgb(${L(a[0],b[0],e)|0},${L(a[1],b[1],e)|0},${L(a[2],b[2],e)|0})`,e=1-q;S.bg(c,w,h,[mix([150,238,226],[24,46,78],e),mix([52,170,190],[20,30,62],e),mix([22,104,150],[44,24,58],e)]);
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=w*(.05+i*.18)+sin(t*.5+i)*16*k;c.fillStyle=lg(c,0,0,0,h,`rgba(255,255,220,${.35*q})`,'rgba(200,255,240,0)');c.beginPath();c.moveTo(x,0);c.lineTo(x+44*k,0);c.lineTo(x-20*k,h);c.lineTo(x-120*k,h);c.fill()}c.restore();
 const off=z*h*9;for(let i=0;i<46;i++){const y=((R(i)*h*1.2-off*(.5+R(i+4))-t*6)%(h*1.2)+h*1.2)%(h*1.2)-h*.1,l=(go&&z<1?26:3)*k*(.5+R(i+4));c.strokeStyle='rgba(236,252,250,.35)';c.lineWidth=(1+R(i)*1.6)*k;c.lineCap='round';c.beginPath();c.moveTo(R(i+9)*w,y);c.lineTo(R(i+9)*w,y-l);c.stroke()}
 // 活顆石藻在上層
 if(z<.14){const y=h*.42-z*h*7;for(let j=0;j<3;j++){const x=w*(.24+j*.27),yy=y+sin(t+j*2)*8*k+(j==1?-60*k:0),r=36*k;ell(c,x,yy,r,r);c.fillStyle=rg(c,x-8*k,yy-9*k,r*1.4,'#e6ffc2','#74c274','#2f7a68');c.fill();for(let i=0;i<13;i++){const a=i/13*TAU+t*.2,rr=i%3?r*.86:r*.42;cocco(c,x+cos(a)*rr,yy+sin(a)*rr,13*k,a)}}}
 // 沉落的主角
 const gy=h*.86-(1-C((z-.86)/.14,0,1))*-h*.8,land=C((z-.86)/.14,0,1);if(z>.8){c.save();c.translate(0,(1-land)*h*.7);mud(c,w,h,h*.8);S.glowDot(c,w*.5,h*.62,w*.3,'255,186,110',.4);
  c.save();c.translate(w*.5,h*.64);c.scale(3.1*k,3.1*k);rese(c,t,5);const n=z>=1?Math.min(26,s.hold*12+3):2;for(let i=0;i<n;i++){const g=i%5,rr=12+g*1.7,a=R(i+3)*TAU,kx=(g-2)*24;c.globalAlpha=.9;cocco(c,kx+cos(a)*rr*.72,sin(g*.9)*4+sin(a)*rr*.68,4.2,a);c.globalAlpha=1}for(let i=0;i<10;i++){const a=-PI*(i+.5)/10,l=20+R(i)*20;line(c,[[cos(a)*54,sin(a)*12],[cos(a)*(58+l*.5),sin(a)*(18+l*.6)+sin(t*2+i)*2],[cos(a)*(56+l),sin(a)*(20+l)]],'rgba(255,220,170,.65)',.9)}eye(c,53,1,2.6);c.restore();c.restore()}
 for(let i=0;i<7;i++){const x=L(w*(.5+(R(i)-.5)*.34)+(s.px-w*.5)*.4,w*(.5+(R(i)-.5)*.5),land)+sin(t*2+i*2)*10*k,y=L(h*.42+(R(i+4)-.5)*h*.36,h*.6,land*land),r=(i==0?30:15+R(i)*10)*k*(1-.55*land);if(z>=1)continue;cocco(c,x,y,r,t*.9+i)}
 vig(c,w,h,.15+.3*z);const by=h*.12,bh=h*.76;c.strokeStyle='rgba(8,24,44,.55)';c.lineWidth=9*k;c.lineCap='round';c.beginPath();c.moveTo(w*.94,by);c.lineTo(w*.94,by+bh);c.stroke();c.strokeStyle=lg(c,0,by,0,by+bh,'#c9fff0','#4aa6d8','#c98ae6');c.lineWidth=5*k;c.stroke();cocco(c,w*.94,by+bh*z,12*k,t);S.text(c,Math.round(D).toLocaleString('en-US')+' 公尺',w*.05,h*.1,fs(w,h,22),'#fff','left')}},
{h:'最深處反而更忙',p:'在挑戰者深淵的泥裡，微生物比附近六千公尺深的地方更多，用掉氧氣的速度也快一倍。海溝就像天然的陷阱，會接住從上面落下來的沉積物。',tip:'按住撒下海洋雪',
scene(c,w,h,t,m,s){const d=tick(s,t),k=Math.min(w/640,h/420);if(!s.b){s.b=[[],[]];s.f=.4;for(let i=0;i<60;i++)s.b[i%2].push({u:R(i),y:R(i+9),p:0});s.o=[0,0]}s.f=L(s.f,m.inside?(m.down?1:.25):.6+.4*sin(t*.9),1-Math.exp(-d*2));S.bg(c,w,h,['#2a4a63','#22305a','#38204c']);for(let i=0;i<9;i++){c.fillStyle='rgba(255,255,255,.03)';ell(c,R(i)*w,R(i+5)*h,90*k,60*k);c.fill()}
 for(let j=0;j<2;j++){const x=w*(j?.53:.06),bw=w*.41,y=h*.16,bh=h*.76,my=y+bh*.44,rate=j?2:1;const box=()=>{c.beginPath();c.roundRect?c.roundRect(x,y,bw,bh,22*k):c.rect(x,y,bw,bh)};
  c.save();box();c.clip();c.fillStyle=lg(c,0,y,0,y+bh,...(j?['#214a78','#2c2f68','#1c1238']:['#2f7f95','#2a5478','#1e1c40']));c.fillRect(x,y,bw,bh);
  // 海洋雪：海溝收到較多
  for(let i=0;i<(j?44:18)*(.35+s.f*.65);i++){const u=(t*(.16+R(i)*.12)+R(i+3))%1,fx=j?L(x+R(i+7)*bw,x+bw*(.3+R(i+7)*.4),u*.7):x+R(i+7)*bw;ell(c,fx+sin(t*2+i)*5*k,y+u*(my-y+12*k),(3+R(i)*3.4)*k,(2.4+R(i+2)*2.4)*k,i+t);c.fillStyle=['#fff4d0','#d9e69a','#f0c79a'][i%3];c.fill()}
  c.beginPath();c.moveTo(x,y+bh);for(let i=0;i<=16;i++){const q=i/16;c.lineTo(x+bw*q,my+sin(i*.9+j)*4*k+(j?-Math.pow(Math.abs(q-.5)*2,2)*40*k+12*k:0))}c.lineTo(x+bw,y+bh);c.closePath();c.fillStyle=lg(c,0,my-20*k,0,y+bh,'#b59a80','#7a5654','#3b2440');c.fill();for(let i=0;i<46;i++){ell(c,x+R(i+j*50)*bw,my+18*k+R(i+80)*bh*.52,(3+R(i)*7)*k,(2+R(i+3)*4)*k,i);c.fillStyle=i%2?'rgba(250,220,184,.18)':'rgba(40,16,40,.3)';c.fill()}
  // 微生物追氧氣泡
  const N=j?30:13;for(let i=0;i<N;i++){const b=s.b[j][i],sp=(.5+s.f)*(j?1.25:.8);b.p+=d*sp*(.35+R(i+4)*.3);if(b.p>1){b.p=0;s.o[j]++}const gx=x+bw*(.07+.86*((b.u+i*.618)%1)),gy=my+26*k+R(i*3+j+2)*bh*.45,a=i*2+t*.7,px=gx+cos(a)*7*k,py=gy+sin(a)*5*k,ox=gx+cos(a+.0)*7*k+cos(a)*(34*(1-b.p)+8)*k,oy=gy+sin(a)*(28*(1-b.p)+7)*k,r=5.4*k*(b.p>.86?(1-b.p)/.14:1);ell(c,ox,oy,r,r);c.fillStyle=rg(c,ox-r*.3,oy-r*.3,r*1.4+.1,'#ffffff','#93e4ff','#3a93d0');c.fill();if(b.p>.86)S.glowDot(c,px,py,20*k,'255,224,130',.7);germ(c,px,py,a,1.5*k,t+i,['#8ff0c0','#ffb58a','#d9a8f6'][i%3])}
  c.fillStyle=lg(c,x,0,x+bw,0,'rgba(255,255,255,.2)','rgba(255,255,255,0)','rgba(10,4,30,.25)');c.fillRect(x,y,bw,bh);c.restore();box();c.strokeStyle='rgba(222,248,252,.85)';c.lineWidth=4*k;c.stroke();line(c,[[x+15*k,y+34*k],[x+14*k,y+bh*.36]],'rgba(255,255,255,.65)',6*k);S.text(c,j?'10,900 公尺':'6,000 公尺',x+bw/2,h*.085,fs(w,h,20),j?'#ffe0a2':'#d3f3f6')}
 // 氧氣消耗表
 const cx=w*.5,cy=h*.52;ell(c,cx,cy,27*k,27*k);c.fillStyle=rg(c,cx-7*k,cy-8*k,38*k,'#fff6cf','#f4b14c','#a5522d');c.fill();c.strokeStyle='#55283a';c.lineWidth=3*k;c.stroke();S.text(c,'×2',cx,cy+1*k,fs(w,h,20),'#fff')}}],
src:[{t:'NERC 典藏：Todo 等 2005 Science',u:'https://nora.nerc.ac.uk/id/eprint/115227/'},{t:'NERC 典藏：Gooday 等 2008',u:'https://nora.nerc.ac.uk/id/eprint/159185/'},{t:'Phys.org：深淵裡蓋房子',u:'https://phys.org/news185103221.html'},{t:'Glud 等 2013 Nature Geoscience',u:'https://www.nature.com/articles/ngeo1773'},{t:'NBC News：最深處的微生物',u:'https://www.nbcnews.com/news/all/microbes-thrive-deepest-spot-earth-flna1c8911947'},{t:'NBC News：最深海的新生物',u:'https://www.nbcnews.com/id/wbna6908077'},{t:'NBC News',u:'https://www.nbcnews.com/id/wbna6908077'}]});
// 失焦的疊影
function ghost(c,X,Y,r,k,t,a){c.globalAlpha=a;const D=(x,y,q,col)=>{ell(c,x,y,q,q*.9);c.fillStyle=rg(c,x,y,q,col,col.replace(/[\d.]+\)$/,'.45)'),col.replace(/[\d.]+\)$/,'0)'));c.fill()};D(X+r*.36,Y-r*.36,r*.42,'rgba(255,196,110,.95)');for(let i=0;i<5;i++)D(X-r*.16+(i-2)*46*k,Y+r*.36-(i-2)*8*k,r*.21,'rgba(240,160,84,.95)');for(let i=0;i<4;i++)D(X-r*.46+(i-1.5)*24*k,Y-r*.34-(i-1.5)*20*k,r*.12,'rgba(236,176,100,.95)');for(let i=0;i<20;i++)D(X+(R(i)*2-1)*r*.92,Y+(R(i+30)*2-1)*r*.9,14*k,['rgba(143,230,196,.8)','rgba(207,166,240,.8)','rgba(255,208,138,.8)'][i%3])}
})();
