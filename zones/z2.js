// 50–200 公尺：鯨鯊、鬼蝠魟、紅肉丫髻鮫、黑鮪魚、翻車魨、鸚鵡螺
(function(){
const {rnd:R,lerp:L,clamp:C,blob:B,glowDot:G,text:T}=SEA,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot;
/* ───── 共用筆刷 ───── */
const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((k,i)=>g.addColorStop(i/(st.length-1),k));return g};
const rg=(c,x,y,r0,r,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r);st.forEach((k,i)=>g.addColorStop(i/(st.length-1),k));return g};
const tick=(s,t)=>{const d=C(t-(s.last==null?t:s.last),0,.05);s.last=t;return d};
const aim=(s,m,ax,ay,d,k=5)=>{const x=m.inside?m.x:ax,y=m.inside?m.y:ay;if(s.px==null){s.px=x;s.py=y}const q=min(1,d*k);s.px+=(x-s.px)*q;s.py+=(y-s.py)*q};
const ease=(a,b,d,k)=>a+(b-a)*min(1,d*k);
const smooth=(a,b,x)=>{x=C((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(L(v,b[i],k))).join(',')})`;
// 鰭：A 前緣根、T 尖端、E 後緣根
function fin(c,A,q1,Tp,q2,E,c1,c2,n,ray){
 c.beginPath();c.moveTo(A[0],A[1]);c.quadraticCurveTo(q1[0],q1[1],Tp[0],Tp[1]);c.quadraticCurveTo(q2[0],q2[1],E[0],E[1]);c.closePath();
 const mx=(A[0]+E[0])/2,my=(A[1]+E[1])/2;c.fillStyle=lg(c,mx,my,Tp[0],Tp[1],[c1,c1,c2]);c.fill();
 if(n){c.strokeStyle=ray||'rgba(255,255,255,.14)';c.lineWidth=.7;c.beginPath();for(let i=1;i<n;i++){const k=i/n,u=1-k,x=u*u*Tp[0]+2*u*k*q2[0]+k*k*E[0],y=u*u*Tp[1]+2*u*k*q2[1]+k*k*E[1],bx=L(A[0],E[0],k),by=L(A[1],E[1],k);c.moveTo(bx,by);c.quadraticCurveTo((bx+x)/2+(q1[0]-mx)*.12*u,(by+y)/2+(q1[1]-my)*.12*u,x,y)}c.stroke()}
 c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1;c.beginPath();c.moveTo(A[0],A[1]);c.quadraticCurveTo(q1[0],q1[1],Tp[0],Tp[1]);c.stroke()}
const at=(P,x)=>{for(let i=0;i<P.length-1;i++)if(x<=P[i][0]&&x>=P[i+1][0]){const k=(P[i][0]-x)/(P[i][0]-P[i+1][0]||1);return[L(P[i][1],P[i+1][1],k),L(P[i][2],P[i+1][2],k)]}return x>P[0][0]?[P[0][1],P[0][2]]:[P[P.length-1][1],P[P.length-1][2]]};
const hull=(c,P,wv)=>{const q=P.map(p=>[p[0],p[1]+wv(p[0])]);for(let i=P.length-1;i>=0;i--)q.push([P[i][0],P[i][2]+wv(P[i][0])]);B(c,q,true)};
// 沿身體走的筆觸，k＝0 背 1 腹
const rib=(c,P,wv,k,x0,x1,w,col,bow=0)=>{c.beginPath();for(let i=0;i<=12;i++){const x=L(x0,x1,i/12),a=at(P,x),y=L(a[0],a[1],k+bow*sin(i/12*PI))+wv(x);i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()};
function flesh(c,P,wv,st,edge,tex){let a=0,b=0;for(const p of P){a=min(a,p[1]);b=max(b,p[2])}
 hull(c,P,wv);c.fillStyle=lg(c,0,a,0,b,st);c.fill();c.save();c.clip();tex&&tex();
 const x0=P[0][0]-6,x1=P[P.length-1][0]+4;
 rib(c,P,wv,.97,x0,x1,9,'rgba(6,24,48,.13)');rib(c,P,wv,1,x0,x1,5,'rgba(6,24,48,.2)');
 rib(c,P,wv,.13,x0-4,x1+14,5,'rgba(215,240,255,.13)');rib(c,P,wv,.1,x0-10,x1+30,2.2,'rgba(230,248,255,.28)');c.restore();
 hull(c,P,wv);c.strokeStyle=edge;c.lineWidth=1.1;c.stroke()}
function eye(c,x,y,r,ir,pu=.55){c.fillStyle='rgba(5,14,26,.45)';c.beginPath();c.arc(x,y+r*.1,r*1.28,0,TAU);c.fill();c.fillStyle=rg(c,x,y,0,r,[ir[0],ir[0],ir[1]]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 c.fillStyle='#04080f';c.beginPath();c.arc(x+r*.06,y,r*pu,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(x+r*.3,y-r*.36,r*.24,0,TAU);c.fill();c.fillStyle='rgba(170,220,255,.5)';c.beginPath();c.arc(x-r*.3,y+r*.4,r*.15,0,TAU);c.fill()}
/* ───── 背景 ───── */
function sea(c,w,h,t,o){SEA.bg(c,w,h,o.c);const sx=w*(o.sx==null?.5:o.sx),ra=o.ray==null?.16:o.ray;
 if(ra){c.save();c.globalCompositeOperation='lighter';G(c,sx,-h*.12,h*.95,o.sun||'150,225,240',ra*2.1);
  for(let i=0;i<7;i++){const a=(i-3)*.17+.05*sin(t*.23+i*1.9),x=sx+(i-3)*w*.045,W=w*(.025+.035*R(i+3)),l=h*(.75+.35*R(i+9)),bx=x+Math.tan(a)*l;c.fillStyle=lg(c,0,0,0,l,[`rgba(${o.sun||'170,235,245'},${ra*(.55+.45*sin(t*.5+i*2.4))})`,`rgba(${o.sun||'170,235,245'},0)`]);c.beginPath();c.moveTo(x-W,-4);c.lineTo(x+W,-4);c.lineTo(bx+W*3,l);c.lineTo(bx-W*3,l);c.fill()}c.restore()}
 if(o.hill)for(let q=0;q<2;q++){c.beginPath();c.moveTo(0,h);for(let i=0;i<=10;i++){const y=h*(.86+.08*q)-h*.2*(1-q*.45)*R(i*3.3+q*50+(o.seed||0));const x=w*i/10;i?c.quadraticCurveTo(x-w*.06,y-h*.015,x,y):c.lineTo(x,y)}c.lineTo(w,h);c.fillStyle=lg(c,0,h*.62,0,h,[o.hill[q],o.hill[2]]);c.fill()}
 c.fillStyle=o.dust||'rgba(205,240,245,.34)';for(let i=0;i<34;i++){const z=.4+R(i+77),x=((R(i)*1.2*w-t*(o.flow||5)*z)%(w*1.1)+w*1.1)%(w*1.1)-w*.05,y=(R(i+40)*h+t*3*z+sin(t*.6+i)*6)%h;c.beginPath();c.arc(x,y,z*h*.0032,0,TAU);c.fill()}}
function vig(c,w,h,a=.35){c.fillStyle=rg(c,w/2,h*.46,h*.35,w*.72,['rgba(0,8,22,0)',`rgba(0,8,22,${a*.35})`,`rgba(0,8,22,${a})`]);c.fillRect(0,0,w,h)}
function minnow(c,x,y,l,a,t,b='#6f94a8',g='#eaf6f5'){c.save();c.translate(x,y);c.rotate(a);if(cos(a)<0)c.scale(1,-1);const k=sin(t*13+x*.05)*l*.07;c.fillStyle=b;c.beginPath();c.moveTo(-l*.32,0);c.lineTo(-l*.55,-l*.15+k);c.lineTo(-l*.46,k);c.lineTo(-l*.55,l*.15+k);c.fill();
 c.fillStyle=lg(c,0,-l*.14,0,l*.13,[b,b,g,g]);c.beginPath();c.moveTo(l*.5,0);c.quadraticCurveTo(l*.12,-l*.24,-l*.36,k*.5);c.quadraticCurveTo(l*.1,l*.22,l*.5,0);c.fill();c.fillStyle='#0a1622';c.beginPath();c.arc(l*.33,-l*.02,l*.035+.4,0,TAU);c.fill();c.restore()}
// 橈足類，有觸角的小蝦米
function pod(c,x,y,r,a,col){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=col;c.lineWidth=max(.6,r*.16);c.beginPath();c.moveTo(r*.7,0);c.quadraticCurveTo(r*.9,-r*1.1,-r*.4,-r*1.5);c.moveTo(r*.7,0);c.quadraticCurveTo(r*.9,r*1.1,-r*.4,r*1.5);c.moveTo(-r*.8,0);c.lineTo(-r*1.8,-r*.4);c.moveTo(-r*.8,0);c.lineTo(-r*1.8,r*.4);c.stroke();c.fillStyle=col;c.beginPath();c.ellipse(0,0,r,r*.55,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(r*.1,-r*.18,r*.5,r*.16,0,0,TAU);c.fill();c.fillStyle='#c22f2a';c.beginPath();c.arc(r*.62,0,r*.17,0,TAU);c.fill();c.restore()}
const thermo=(c,x,y,h,k,hot)=>{const r=h*.09;c.lineCap='round';c.strokeStyle='rgba(6,24,44,.6)';c.lineWidth=r*1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h);c.stroke();c.fillStyle='rgba(6,24,44,.6)';c.beginPath();c.arc(x,y+h,r*1.35,0,TAU);c.fill();c.strokeStyle='rgba(225,245,255,.35)';c.lineWidth=r*.95;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h);c.stroke();c.strokeStyle=c.fillStyle=hot;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*(1-.94*C(k,.03,1)));c.stroke();c.beginPath();c.arc(x,y+h,r,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(x-r*.35,y+h-r*.35,r*.25,0,TAU);c.fill()};

/* ═════ 鯨鯊 ═════ */
const WP=[[100,-7,5],[95,-11,10],[80,-15.5,14],[60,-19,17],[35,-23,19],[8,-23.5,19.5],[-20,-18,16],[-45,-11,10],[-64,-6,5.5],[-76,-4,4]];
function whale(c,t,o={}){const op=o.mouth||0,sp=o.sp||1.5,A=o.amp||1,wv=x=>A*(.5+4.2*Math.pow((100-x)/176,2))*sin(t*sp+x*.022),y7=wv(-74),yr=cos(t*sp-1.7);
 const P=op>.02?WP.map(p=>{const k=smooth(48,98,p[0])*op;return[p[0],p[1]-k*4,p[2]+k*10]}):WP;
 // 遠側胸鰭
 fin(c,[46,10+wv(46)],[36,26],[14,33+3*sin(t*sp*.7)],[22,20],[27,13+wv(27)],'#24435f','#18314a',0);
 // 尾鰭（左右擺，側看是寬窄變化）
 const kx=.82+.16*yr;c.save();c.translate(-73,y7);c.rotate(-.05*yr);
 fin(c,[4,-4],[-14*kx,-15],[-30*kx,-44],[-15*kx,-19],[-9*kx,-1],'#476c88','#2b4d69',7,'rgba(180,220,240,.12)');
 fin(c,[4,3],[-8*kx,10],[-20*kx,25],[-15*kx,8],[-9*kx,-1],'#41657f','#284862',5,'rgba(180,220,240,.12)');
 c.fillStyle='rgba(232,246,242,.7)';for(let i=0;i<11;i++){c.beginPath();c.arc(-(4+i*2.1)*kx,-7-i*2.9+R(i)*2,.85,0,TAU);c.fill()}c.restore();
 // 背鰭
 const f=wv(-15);fin(c,[2,-21+f],[-12,-32+f],[-23,-43+f],[-20,-28+f],[-24,-15+wv(-24)],'#4c7290','#31536e',7,'rgba(190,225,240,.12)');
 fin(c,[-42,-10+wv(-42)],[-49,-17+wv(-46)],[-55,-20+wv(-52)],[-53,-12+wv(-52)],[-56,-7+wv(-56)],'#4c7290','#31536e',0);
 fin(c,[-24,13+wv(-24)],[-30,21+wv(-28)],[-39,23+wv(-34)],[-34,15+wv(-34)],[-35,11+wv(-35)],'#6d8ca0','#3c5f79',0);
 fin(c,[-49,8+wv(-49)],[-54,14+wv(-52)],[-60,15+wv(-58)],[-57,9+wv(-57)],[-58,6+wv(-58)],'#5f7f95','#3c5f79',0);
 flesh(c,P,wv,['#2c4f6d','#3f6785','#5684a0','#86aabb','#dfeae6','#f3f4ea'],'rgba(12,38,62,.65)',()=>{
  // 皮膚明暗筆觸
  for(let i=0;i<26;i++){const x=90-R(i)*150;rib(c,P,wv,.08+R(i+60)*.5,x,x-18-R(i+20)*22,1.6+R(i+5)*3,i%2?'rgba(20,48,74,.12)':'rgba(140,195,215,.1)')}
  // 三道縱稜
  for(const [k,x1] of [[.2,-40],[.36,-50],[.52,-70]]){rib(c,P,wv,k+.025,62,x1,1.6,'rgba(12,36,60,.4)');rib(c,P,wv,k,62,x1,1.1,'rgba(180,220,232,.42)')}
  // 橫條與斑點棋盤
  c.strokeStyle='rgba(228,244,240,.33)';c.lineWidth=.9;c.beginPath();for(let i=0;i<17;i++){const x=52-i*7.3,a=at(P,x);c.moveTo(x,L(a[0],a[1],.05)+wv(x));c.quadraticCurveTo(x-2,L(a[0],a[1],.35)+wv(x),x+.5,L(a[0],a[1],.62)+wv(x))}c.stroke();
  c.fillStyle='rgba(240,250,244,.9)';c.beginPath();for(let i=0;i<17;i++)for(let j=0;j<6;j++){const x=48.4-i*7.3+(R(i*7+j)-.5)*1.6,k=.09+j*.103,a=at(P,x),y=L(a[0],a[1],k)+wv(x),r=(1.45-.12*j)*(1-i*.022);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}
  for(let i=0;i<70;i++){const x=58+R(i+300)*38,k=.07+R(i+400)*.5,a=at(P,x),y=L(a[0],a[1],k)+wv(x),r=.5+R(i)*.4;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill();
  // 鰓裂
  const gl=.6+op;for(let i=0;i<5;i++){const x=59-i*4.3,a=at(P,x),y=wv(x);c.strokeStyle='rgba(12,34,56,.75)';c.lineWidth=1.1+gl*.7;c.beginPath();c.moveTo(x,L(a[0],a[1],.3)+y);c.quadraticCurveTo(x-3.4,L(a[0],a[1],.55)+y,x-.5,L(a[0],a[1],.8)+y);c.stroke();c.strokeStyle='rgba(190,225,235,.45)';c.lineWidth=.7;c.beginPath();c.moveTo(x-1.8,L(a[0],a[1],.32)+y);c.quadraticCurveTo(x-5,L(a[0],a[1],.55)+y,x-2.2,L(a[0],a[1],.78)+y);c.stroke()}
 });
 // 嘴：長在最前端，又寬又扁
 const y0=wv(97);if(op>.02){c.fillStyle=rg(c,95,y0+3,0,18,['#071523','#10273a','#38566a']);c.beginPath();c.ellipse(96.5,y0+1.5,3+op*4.5,7+op*11,-.05,0,TAU);c.fill();c.strokeStyle='#c7d9d8';c.lineWidth=1.7;c.stroke();c.strokeStyle='rgba(170,150,140,.6)';c.lineWidth=.8;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(92,y0+2+i*5*op);c.lineTo(99,y0+2+i*4.4*op);c.stroke()}}
 else{c.strokeStyle='rgba(14,36,56,.8)';c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(100.5,y0-1);c.quadraticCurveTo(92,y0+4.5,83,y0+3.5);c.stroke();c.strokeStyle='rgba(240,250,245,.5)';c.lineWidth=.9;c.beginPath();c.moveTo(99,y0+1.6);c.quadraticCurveTo(92,y0+6.5,84,y0+5.4);c.stroke()}
 eye(c,83,wv(83)+(op>.02?-3:-1),2.1,['#51402c','#1a1510'],.6);c.fillStyle='rgba(12,34,54,.55)';c.beginPath();c.ellipse(76.5,wv(76)-1,1.3,1.7,0,0,TAU);c.fill();
 // 近側胸鰭
 const pf=4*sin(t*sp*.7+.5);fin(c,[47,14+wv(47)],[40,34+pf*.4],[10,48+pf],[20,29+pf*.4],[25,17+wv(25)],'#5b86a1','#2d506c',9,'rgba(200,232,242,.16)');
 c.fillStyle='rgba(240,250,244,.7)';for(let i=0;i<12;i++){const k=i/12;c.beginPath();c.arc(40-k*24+R(i)*3,20+k*19+R(i+8)*4+pf*k*.8,1-k*.45,0,TAU);c.fill()}}

function whaleEat(c,w,h,t,m,s){const d=tick(s,t);sea(c,w,h,t,{c:['#48b4c4','#1c86a6','#0d5684','#08335c'],sx:.68,ray:.2,hill:['#1a6a8e','#0f4a70','#072c4c'],seed:4,flow:30});
 aim(s,m,w*.4,h*(.48+.12*sin(t*.7)),d,2.6);const hold=m.inside?m.down:sin(t*.9)>-.35;s.o=ease(s.o||0,hold?1:0,d,5);s.v=s.v||0;
 const S=w*.0036,X=w*.38,Y=C(s.py,h*.3,h*.68),mx=X+97*S,my=Y+4*S;
 if(!s.p){s.p=[];for(let i=0;i<110;i++)s.p.push({x:R(i)*w*1.1,y:h*(.1+.8*R(i+200)),z:.6+R(i+9)*.8,a:R(i+5)*TAU,k:0})}
 const drawP=p=>pod(c,p.x,p.y,h*.0085*p.z,PI+.35*sin(t*4+p.a),['#ffc58a','#ffdca8','#ff9f86'][(p.a*10|0)%3]);
 for(const p of s.p){let vx=-w*(.13+.05*p.z),vy=sin(t*2+p.a)*h*.02;const dx=p.x-mx,dy=p.y-my;if(s.o>.4&&dx>-w*.03&&dx<w*.3&&abs(dy)<h*.12+dx*.42){vx*=1.7;vy-=dy*3.6*s.o*(1-dx/(w*.32));if(dx<w*.008&&abs(dy)<h*.085){p.x=w*(1.02+R(p.y+t)*.25);p.y=h*(.08+.84*R(p.a*9+t));s.n=(s.n||0)+1;continue}}
  else if(dx<w*.04&&dx>-w*.62&&abs(p.y-Y)<h*.15)vy+=(p.y<Y?-1:1)*h*.45;p.x+=vx*d;p.y+=vy*d;if(p.x<-20){p.x=w*(1.02+R(p.a+t)*.1);p.y=h*(.08+.84*R(p.a*7+t))}drawP(p)}
 // 被吸進去的水
 if(s.o>.05){c.lineCap='round';for(let i=-3;i<=3;i++){c.strokeStyle=`rgba(215,250,255,${.3*s.o})`;c.lineWidth=h*.006;c.setLineDash([w*.04,w*.03]);c.lineDashOffset=t*w*.32+i*9;c.beginPath();c.moveTo(mx+w*.27,my+i*h*.06);c.quadraticCurveTo(mx+w*.1,my+i*h*.045,mx,my+i*h*.016);c.stroke()}c.setLineDash([])}
 c.save();c.translate(X,Y);c.rotate(.05*sin(t*.7));c.scale(S,S);whale(c,t,{mouth:s.o,sp:2});
 if(s.o>.05){for(let i=0;i<5;i++){const x=55-i*4.3;for(let j=0;j<3;j++){const k=(t*.9+j/3+i*.13)%1;c.strokeStyle=`rgba(205,248,255,${.6*(1-k)*s.o})`;c.lineWidth=1.8*(1-k)+.4;c.beginPath();c.moveTo(x-k*30,2+k*(10+i*3));c.quadraticCurveTo(x-8-k*32,7+k*(13+i*3),x-14-k*36,6+k*(16+i*3));c.stroke()}}}c.restore();
 s.v+=d*s.o*614/3600;T(c,'嘴進水',mx+w*.1,my-h*.17,h*.036,'#fff2d2');T(c,'鰓出水',X+S*20,Y+h*.23,h*.036,'#cff6ff');
 T(c,`濾了 ${s.v.toFixed(1)} 立方公尺`,w*.5,h*.08,h*.05,'#fff');vig(c,w,h,.3)}

const STAR=[[-.62,-.35],[-.22,-.7],[.18,-.28],[.62,-.55],[.5,.22],[-.05,.3],[-.5,.62]],LINK=[[0,1],[1,2],[2,3],[2,4],[2,5],[5,6],[0,5]];
function whaleID(c,w,h,t,m,s){const d=tick(s,t),tx=w*.4,ty=h*.4,r=h*.17;aim(s,m,tx+w*.24*sin(t*.55)*(1-smooth(-.2,.5,sin(t*.55+1))),ty+h*.18*cos(t*.8)*(1-smooth(-.2,.5,sin(t*.55+1))),d,5);
 const near=hyp(s.px-tx,s.py-ty)<r*.6;s.k=ease(s.k||0,near?1:0,d,near?2.4:3);if(m.clicks!==(s.cl||0)){s.cl=m.clicks;s.f=1;s.bad=near?0:1.3}s.f=max(0,(s.f||0)-d*3);s.bad=max(0,(s.bad||0)-d);if(near&&!s.was)s.f=.8;s.was=near;
 const sw=sin(t*.8)*h*.008;
 // 整片鯊魚皮
 c.fillStyle=lg(c,0,0,0,h,['#1c3d5c','#2f5f80','#47809c','#6fa2b2','#c9dcd9','#eef1e6']);c.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){const x=R(i)*w,y=R(i+50)*h*.8+sw,l=w*(.1+.2*R(i+9));c.strokeStyle=i%2?'rgba(14,42,68,.1)':'rgba(170,220,232,.09)';c.lineWidth=h*(.01+.03*R(i+4));c.lineCap='round';c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-h*.02,x+l,y+h*.01);c.stroke()}
 for(const y of [.17,.56]){for(const [o,cl,lw] of [[.012,'rgba(10,34,58,.4)',.02],[0,'rgba(190,228,236,.5)',.011]]){c.strokeStyle=cl;c.lineWidth=h*lw;c.beginPath();c.moveTo(0,h*(y+.04+o)+sw);c.quadraticCurveTo(w*.4,h*(y-.01+o)+sw,w*.8,h*(y+.03+o)+sw);c.stroke()}}
 // 橫條與一般斑點
 for(let i=0;i<9;i++){const x=w*(.03+i*.072);c.strokeStyle='rgba(232,246,240,.26)';c.lineWidth=h*.008;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-w*.018,h*.35,x+w*.004,h*.68+sw);c.stroke()}
 c.fillStyle='rgba(240,250,244,.82)';c.beginPath();for(let i=0;i<9;i++)for(let j=0;j<8;j++){const x=w*(.066+i*.072)+(R(i*9+j)-.5)*w*.03,y=h*(.05+j*.088)+(R(i*5+j*3)-.5)*h*.045+sw;if(hyp(x-tx,y-ty)<r*1.12)continue;const q=h*(.0125+.006*R(i+j*7));c.moveTo(x+q,y);c.ellipse(x,y,q,q*.88,0,0,TAU)}
 for(let i=0;i<90;i++){const x=w*(.8+.2*R(i+700)),y=h*(.03+.6*R(i+800)),q=h*(.004+.005*R(i));if(hyp(x-w*.925,y-h*.4)<h*.085)continue;c.moveTo(x+q,y);c.arc(x,y,q,0,TAU)}c.fill();
 // 鰓裂
 for(let i=0;i<5;i++){const x=w*(.655+i*.031),b=h*.01*sin(t*1.6-i*.4),q=c;q.lineCap='round';q.strokeStyle='rgba(168,210,222,.55)';q.lineWidth=h*.012;q.beginPath();q.moveTo(x-w*.012,h*.22+sw);q.quadraticCurveTo(x-w*.045-b,h*.45+sw,x-w*.012,h*.7+sw);q.stroke();q.strokeStyle='#0d2438';q.lineWidth=h*.016+b*.5;q.beginPath();q.moveTo(x,h*.21+sw);q.quadraticCurveTo(x-w*.032-b,h*.45+sw,x,h*.7+sw);q.stroke()}
 eye(c,w*.925,h*.4+sw,h*.036,['#6a5335','#20170f'],.6);c.strokeStyle='rgba(14,40,62,.5)';c.lineWidth=h*.008;c.beginPath();c.arc(w*.925,h*.4+sw,h*.055,PI*1.1,PI*1.9);c.stroke();
 // 胸鰭
 c.save();c.translate(w*.62,h*.83+sw);c.rotate(.04*sin(t));fin(c,[0,0],[-w*.02,h*.2],[-w*.36,h*.3],[-w*.16,h*.09],[-w*.17,-h*.02],'#6d9bb0','#2c5472',10,'rgba(210,238,244,.25)');c.restore();
 // 對上了：周圍變成夜空
 if(s.k>.01){c.fillStyle=rg(c,tx,ty,r*.6,w*.75,[`rgba(6,14,44,${.35*s.k})`,`rgba(6,12,40,${.82*s.k})`,`rgba(4,8,30,${.92*s.k})`]);c.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=R(i+31)*w,y=R(i+91)*h;if(hyp(x-tx,y-ty)>r*1.1)G(c,x,y,h*.011*(.6+R(i)),'200,220,255',s.k*(.5+.4*sin(t*2+i)))}}
 if(s.k>.05){c.strokeStyle=`rgba(255,226,140,${s.k})`;c.lineWidth=h*.007;LINK.forEach((l,i)=>{const k=C(s.k*8.5-i,0,1);if(!k)return;const a=STAR[l[0]],b=STAR[l[1]];c.beginPath();c.moveTo(tx+a[0]*r,ty+a[1]*r+sw);c.lineTo(tx+L(a[0],b[0],k)*r,ty+L(a[1],b[1],k)*r+sw);c.stroke()})}
 for(let i=0;i<7;i++){const x=tx+STAR[i][0]*r,y=ty+STAR[i][1]*r+sw;if(s.k>.05)G(c,x,y,h*.06,'255,224,150',s.k*.8);c.fillStyle=mix([240,250,244],[255,240,190],s.k);c.beginPath();c.arc(x,y,h*.0165,0,TAU);c.fill()}
 // 觀景窗
 const vw=r*1.35,vh=r*1.1,q=h*.05,col=s.bad?'#ff9a86':s.k>.6?'#ffe28c':'#ffffff';c.strokeStyle='rgba(4,16,30,.5)';for(let z=0;z<2;z++){c.lineWidth=z?h*.009:h*.017;if(z)c.strokeStyle=col;for(const a of [-1,1])for(const b of [-1,1]){const x=s.px+a*vw,y=s.py+b*vh;c.beginPath();c.moveTo(x-a*q,y);c.lineTo(x,y);c.lineTo(x,y-b*q);c.stroke()}}
 // 檔案卡
 const cx=w*.86,cy=h*.8,cw=h*.24,ch=h*.27;c.save();c.translate(cx,cy);c.rotate(.05);c.fillStyle='rgba(3,14,28,.35)';c.fillRect(-cw/2+4,-ch/2+6,cw,ch);c.fillStyle=lg(c,0,-ch/2,0,ch/2,['#fffaf0','#efe2c8']);c.fillRect(-cw/2,-ch/2,cw,ch);c.fillStyle=lg(c,0,-ch*.42,0,ch*.25,['#17365a','#3b6f90']);c.fillRect(-cw*.42,-ch*.42,cw*.84,ch*.64);c.strokeStyle='rgba(255,226,140,.8)';c.lineWidth=1.4;c.beginPath();for(const l of LINK){c.moveTo(STAR[l[0]][0]*cw*.42,STAR[l[0]][1]*ch*.32-ch*.1);c.lineTo(STAR[l[1]][0]*cw*.42,STAR[l[1]][1]*ch*.32-ch*.1)}c.stroke();c.fillStyle='#fff';for(const p of STAR){c.beginPath();c.arc(p[0]*cw*.42,p[1]*ch*.32-ch*.1,h*.007,0,TAU);c.fill()}c.fillStyle='#2b4358';c.font=`700 ${h*.036}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('是我',0,ch*.36);c.restore();
 if(s.k>.75)T(c,'找到了，是同一隻',tx,h*.09,h*.052,'#ffe9a8');else if(s.bad)T(c,'這裡對不上',s.px,s.py-vh-h*.05,h*.045,'#ffc3b3');
 if(s.f>0){c.fillStyle=`rgba(255,255,255,${s.f*.7})`;c.fillRect(0,0,w,h)}}

function whaleUp(c,w,h,t,m,s){const d=tick(s,t);sea(c,w,h,t,{c:['#8fe0d2','#3fb4bd','#17789f','#0a4470','#062a4e'],sx:.35,ray:.24,sun:'210,250,225',flow:4});
 aim(s,m,w*(.5+.22*sin(t*.5)),h*.22,d,4);const hold=m.inside?m.down:sin(t*1.5)>.1;s.o=ease(s.o||0,hold?1:0,d,hold?7:4);
 const X=w*.5,S=h*.0044,mx=X+h*.004,my=h*.205;
 // 水面從下往上看
 const sf=x=>h*.055+h*.012*sin(x/w*19+t*1.6)+h*.008*sin(x/w*37-t*2.2)+s.o*h*.07*Math.exp(-Math.pow((x-mx)/(w*.09),2));
 c.beginPath();c.moveTo(0,0);for(let i=0;i<=40;i++)c.lineTo(w*i/40,sf(w*i/40));c.lineTo(w,0);c.fillStyle=lg(c,0,0,0,h*.13,['#fffbe0','#c9f3e2','#7bd3cd']);c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=h*.008;c.beginPath();for(let i=0;i<=40;i++)c.lineTo(w*i/40,sf(w*i/40));c.stroke();
 // 遠處另一隻
 c.save();c.globalAlpha=.32;c.translate(w*.86,h*.66);c.rotate(-1.35);c.scale(S*.42,S*.42);whale(c,t+2,{sp:1});c.restore();
 if(!s.p){s.p=[];for(let i=0;i<80;i++)s.p.push({x:R(i)*w,y:h*(.12+.3*R(i+9)),a:R(i+3)*TAU,f:i<16?1:0,q:0})}
 const body=()=>{c.save();c.translate(X,h*.62);c.rotate(-PI/2+.06*sin(t*.6));c.scale(S,S);whale(c,t,{mouth:.25+s.o*.85,sp:1.1,amp:.8});c.restore()};body();
 for(let i=0;i<4;i++){const k=(t*(.35+s.o)+i/4)%1;c.strokeStyle=`rgba(240,255,250,${s.o*.65*sin(k*PI)})`;c.lineWidth=h*.006;c.beginPath();c.ellipse(mx,L(sf(mx)+h*.01,my,k),w*.12*(1-k)+h*.05,h*.03*(1-k)+h*.012,0,t*5+i,t*5+i+4.6);c.stroke()}
 let inn=0;for(const p of s.p){const dx=mx-p.x,dy=my-p.y,D=hyp(dx,dy)+1;if(p.q>0){p.q-=d;if(p.q<=0){p.x=R(p.a+t)*w;p.y=h*(.12+.1*R(p.a*3+t))}continue}
  p.x+=(s.px-p.x+cos(p.a+t*.7)*w*.16)*d*.7;p.y+=(h*.2-p.y+sin(p.a*3+t*.9)*h*.1)*d*.9;if(s.o>.3&&D<h*.36){const k=s.o*h*1.1*(1-D/(h*.4));p.x+=(dx/D*k-dy/D*k*.35)*d;p.y+=(dy/D*k+dx/D*k*.35)*d;if(D<h*.05){p.q=.6+R(p.a)*1.6;s.n=(s.n||0)+1;continue}}
  p.f?minnow(c,p.x,p.y,h*.045,Math.atan2(cos(t+p.a),-sin(t+p.a)*2),t,'#4b8298','#fff3cf'):pod(c,p.x,p.y,h*.008,p.a+sin(t*3+p.a),'#ffb27a')}
 // 鰓邊噴水
 for(let i=0;i<14;i++){const q=i%2?1:-1,k=(t*.8+i/7)%1;c.fillStyle=`rgba(225,252,255,${(1-k)*.5*(1-s.o*.4)})`;c.beginPath();c.arc(X+q*(h*.1+k*h*.16),h*(.37+.015*(i%5))+k*h*.1,h*.008*(1-k*.5),0,TAU);c.fill()}
 T(c,hold?'大口吸':'等獵物靠近',w*.17,h*.88,h*.052,'#fff');vig(c,w,h,.28)}

/* ═════ 鬼蝠魟 ═════ */
function manta(c,t,o={}){const sp=o.sp||1.9,f=sin(t*sp),g=sin(t*sp-.9),un=o.un==null?.15:o.un,bl=o.belly,F=-72-17*f,F2=-46-9*g,N=84-20*f,N2=50-12*g,tx=-20+5*g;
 const D=bl?['#f6f4ea','#dfe5e2','#8fa3b2']:['#33485f','#22334a','#16243a'];
 c.strokeStyle=bl?'#7f93a2':'#1b2a3e';c.lineCap='round';c.lineWidth=2.2;c.beginPath();c.moveTo(-46,0);c.quadraticCurveTo(-68,3*sin(t*1.3),-100,5*sin(t*1.3-.9));c.stroke();
 const wing=()=>{c.beginPath();c.moveTo(60,-13);c.bezierCurveTo(44,-34,18,F2-10,tx,F);c.bezierCurveTo(-13,F2,-23,-22,-50,-5);c.lineTo(-50,5);c.bezierCurveTo(-22,26,-16,N2,tx-3,N);c.bezierCurveTo(20,N2+10,46,38,60,14);c.quadraticCurveTo(66,0,60,-13)};
 // 遠側頭鰭
 const lobe=(y,z)=>{c.save();c.translate(59,y);c.scale(1,z);if(un<.5){const k=1-un*.6;fin(c,[-4,-3],[16,-10],[35,-1+1.5*sin(t*2)],[20,2],[-3,6],bl?'#b9c6cb':'#3b526a',bl?'#75899a':'#16263a',0);c.strokeStyle='rgba(190,215,230,.35)';c.lineWidth=1;c.beginPath();for(let i=0;i<4;i++){c.moveTo(6+i*6,-5+i*.9);c.quadraticCurveTo(9+i*6,-1,5+i*6,3-i*.4)}c.stroke()}else{fin(c,[-4,-5],[16,-17],[38,-3+2*sin(t*2)],[30,11],[-2,7],bl?'#d8dfde':'#41586f',bl?'#8398a6':'#1a2b40',6,'rgba(200,225,240,.25)')}c.restore()};
 lobe(-12,1);
 wing();c.fillStyle=rg(c,26,0,6,104,D);c.fill();c.save();c.clip();
 // 翼面肌理
 for(let i=0;i<30;i++){const q=i%2?1:-1,k=R(i),x=42-k*66,e=q>0?N:F;c.strokeStyle=bl?(i%3?'rgba(110,135,150,.12)':'rgba(255,255,255,.3)'):(i%3?'rgba(140,180,205,.1)':'rgba(4,10,22,.22)');c.lineWidth=2+R(i+9)*4;c.beginPath();c.moveTo(x,q*5);c.quadraticCurveTo(x-6,e*.4,L(x,tx,.75),e*(.55+.35*R(i+3)));c.stroke()}
 if(!bl){ // 肩上兩塊白斑，中間留下黑色 T 字
  for(const [q,e] of [[-1,F2],[1,N2]]){c.fillStyle=lg(c,0,q*8,0,e*1.15,['rgba(244,250,250,.96)','rgba(214,230,238,.85)','rgba(170,196,214,0)']);c.beginPath();c.moveTo(40,q*13);c.bezierCurveTo(37,q*24,28,e*.7,12,e*1.06);c.bezierCurveTo(10,e*.8,12,e*.5,9,q*13);c.quadraticCurveTo(24,q*9,40,q*13);c.fill()}
  // 光從上來：遠側翼與脊背受光
  c.strokeStyle='rgba(165,210,232,.33)';c.lineWidth=7;c.beginPath();c.moveTo(58,-15);c.bezierCurveTo(42,-36,16,F2-12,tx,F);c.stroke();c.strokeStyle='rgba(180,220,240,.22)';c.lineWidth=6;c.beginPath();c.moveTo(52,-3);c.quadraticCurveTo(0,-7,-48,0);c.stroke();
  c.strokeStyle='rgba(3,9,20,.4)';c.lineWidth=9;c.beginPath();c.moveTo(-48,6);c.bezierCurveTo(-20,28,-14,N2,tx-3,N);c.stroke();c.strokeStyle='rgba(170,205,225,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(-48,6);c.bezierCurveTo(-20,27,-15,N2,tx-3,N);c.stroke()}
 else{c.strokeStyle='rgba(66,86,106,.6)';c.lineWidth=12;c.beginPath();c.moveTo(-50,6);c.bezierCurveTo(-22,26,-16,N2,tx-3,N);c.moveTo(-50,-6);c.bezierCurveTo(-23,-22,-13,F2,tx,F);c.stroke();for(let i=0;i<5;i++)for(const q of [-1,1]){c.strokeStyle='#5c6d7c';c.lineWidth=1.8;c.beginPath();c.moveTo(38-i*7,q*7);c.quadraticCurveTo(41-i*7,q*13,36-i*7,q*(20-i*1.6));c.stroke()}c.fillStyle='#2b3b4c';for(let i=0;i<9;i++){c.beginPath();c.arc(-6-R(i)*24,(R(i+4)-.5)*22,1+R(i+7)*2.2,0,TAU);c.fill()}}
 c.restore();wing();c.strokeStyle=bl?'rgba(60,85,105,.6)':'rgba(8,18,34,.8)';c.lineWidth=1.1;c.stroke();
 if(!bl){fin(c,[-38,-2],[-46,-10],[-53,-11],[-50,-5],[-50,-1],'#33485f','#16243a',0);}
 // 嘴在最前緣
 c.fillStyle='#060d18';c.beginPath();c.ellipse(62,0,1.6+un*4,11.5,0,0,TAU);c.fill();c.strokeStyle=bl?'#e8ece4':'#8ea6b6';c.lineWidth=1.4;c.beginPath();c.ellipse(62,0,1.6+un*4,11.5,0,-1.45,1.45);c.stroke();
 lobe(13,-1);eye(c,54,19.5,2.5,['#8b7a55','#241d14'],.6);if(bl)eye(c,54,-18,2.2,['#8b7a55','#241d14'],.6)}
// 正面：嘴、頭鰭漏斗
function mantaFace(c,t,un){const f=sin(t*1.7),g=sin(t*1.7-.8),ty=-6-30*f,ey=-12-12*g;
 for(const q of [-1,1]){c.save();c.scale(q,1);
  c.beginPath();c.moveTo(4,-15);c.bezierCurveTo(28,-20,60,ey-9,104,ty);c.bezierCurveTo(70,ey+9,42,18,6,24);c.closePath();c.fillStyle=lg(c,0,-22,0,26,['#52708a','#22364d','#eef0e8','#cfdad9']);c.fill();c.save();c.clip();
  c.strokeStyle='rgba(20,38,58,.8)';c.lineWidth=9;c.beginPath();c.moveTo(4,-15);c.bezierCurveTo(28,-20,60,ey-9,104,ty);c.stroke();for(let i=0;i<9;i++){c.strokeStyle=i%2?'rgba(120,145,160,.25)':'rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(18+i*4,-2+i);c.quadraticCurveTo(44+i*3,ey+4+i*1.6,70+i*3,(ey+ty)/2+4+i*.8);c.stroke()}
  c.restore();c.strokeStyle='rgba(180,220,238,.6)';c.lineWidth=1.3;c.beginPath();c.moveTo(4,-15);c.bezierCurveTo(28,-20,60,ey-9,104,ty);c.stroke();c.restore()}
 // 身體
 c.fillStyle=lg(c,0,-20,0,38,['#3d5870','#f4f2e8','#e6eae4','#8fa6b2']);c.beginPath();c.moveTo(-27,-9);c.bezierCurveTo(-20,-21,20,-21,27,-9);c.bezierCurveTo(26,18,12,36,0,38);c.bezierCurveTo(-12,36,-26,18,-27,-9);c.fill();
 for(const q of [-1,1])for(let i=0;i<5;i++){c.strokeStyle='rgba(80,100,116,.7)';c.lineWidth=1.3;c.beginPath();c.moveTo(q*(5+i*.4),13+i*4);c.quadraticCurveTo(q*(12-i),11+i*4.2,q*(19-i*2.4),14+i*3.9);c.stroke()}
 // 嘴
 const mh=3.2+un*8.5;c.fillStyle=rg(c,0,0,2,24,['#02060d','#0a1826','#294054']);c.beginPath();c.ellipse(0,-2+un*2,21.5,mh,0,0,TAU);c.fill();c.save();c.clip();c.strokeStyle='rgba(214,176,160,.55)';c.lineWidth=1.1;for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(i*1.5,-1);c.lineTo(i*4.4,14);c.stroke()}c.restore();c.strokeStyle='#dbe4e0';c.lineWidth=1.7;c.beginPath();c.ellipse(0,-2+un*2,21.5,mh,0,0,PI);c.stroke();c.strokeStyle='#203449';c.lineWidth=2.4;c.beginPath();c.ellipse(0,-2+un*2,21.5,mh,0,PI,TAU);c.stroke();
 for(const q of [-1,1]){c.save();c.scale(q,1);eye(c,28.5,-7,2.7,['#a08a5c','#2a2116'],.6);
  if(un<.45){const k=1-un;c.fillStyle=lg(c,20,-10,32,24,['#466079','#1b2c42']);c.beginPath();c.moveTo(20,-9);c.bezierCurveTo(32,-8,31,12,25,24*k+3);c.bezierCurveTo(21,14,18,4,20,-9);c.fill();c.strokeStyle='rgba(200,225,238,.5)';c.lineWidth=1;c.beginPath();for(let i=0;i<4;i++){c.moveTo(20.5+i*.4,-3+i*5);c.quadraticCurveTo(25,0+i*5,28-i*.4,-3+i*5)}c.stroke()}
  else{const o=(un-.45)/.55;c.fillStyle=lg(c,18,-10,30,32,['#4d6983','#2a4058','#1a2a40']);c.beginPath();c.moveTo(20,-10);c.bezierCurveTo(L(32,42,o),-6,L(30,39,o),L(20,26,o),L(22,9,o),L(26,33,o));c.bezierCurveTo(L(22,20,o),24,L(24,30,o),12,19,3);c.closePath();c.fill();c.strokeStyle='rgba(200,228,240,.5)';c.lineWidth=1.1;c.beginPath();c.moveTo(20,-10);c.bezierCurveTo(L(32,42,o),-6,L(30,39,o),L(20,26,o),L(22,9,o),L(26,33,o));c.stroke();c.strokeStyle='rgba(180,212,228,.2)';c.beginPath();for(let i=0;i<4;i++){c.moveTo(22+i,-4+i*3);c.quadraticCurveTo(L(30,35,o)-i,8+i*2,L(24,17,o)-i,L(24,30,o)-i)}c.stroke()}c.restore()}}
function mantaFunnel(c,w,h,t,m,s){const d=tick(s,t);sea(c,w,h,t,{c:['#55c1c9','#2590ae','#12608c','#0a3c66'],ray:.22,flow:2,hill:['#1d6f92','#115075','#08304f'],seed:9});
 aim(s,m,w*(.5+.16*sin(t*.6)),h*.44,d,2.5);const on=m.inside?m.down:sin(t*1)>-.1;s.u=ease(s.u||0,on?1:0,d,5);const X=C(s.px,w*.28,w*.72),Y=h*.42+h*.02*sin(t*1.7),S=min(w*.0046,h*.0072);
 if(!s.p){s.p=[];for(let i=0;i<120;i++)s.p.push({x:(R(i)-.5),y:(R(i+99)-.5),z:R(i+5),e:0})}
 const go=(p,front)=>{const pz=1-p.z,k=.25+p.z*1.15;let x=X+p.x*w*(.35+p.z*1.5),y=Y+h*.05+p.y*h*(.3+p.z*1.6);return[x,y,k]};
 // 由近到遠游向嘴巴：z 1→0
 for(const p of s.p){p.z-=d*.3;const fun=abs(p.x)<.36&&abs(p.y)<.36;if(p.z<=0||p.z>1){p.z=1;p.x=R(p.x*99+t)-.5;p.y=R(p.y*77+t)-.5;p.e=0}
  if(s.u>.5&&fun){p.x*=1-d*2.2*(1.15-p.z);p.y*=1-d*2.2*(1.15-p.z)}}
 c.save();c.translate(X,Y);c.rotate((s.px-w/2)/w*.25);c.scale(S,S);mantaFace(c,t,s.u);
 if(s.u>.3){for(let i=0;i<9;i++){const a=PI*.12+i/8*PI*.76,k=(t*.8+i*.31)%1;c.strokeStyle=`rgba(225,252,255,${.6*(s.u-.3)*sin(k*PI)})`;c.lineWidth=1.4;c.beginPath();const r0=66*(1-k)+8,r1=r0+12;c.moveTo(cos(a)*r0*1.1,4+sin(a)*r0*.8);c.lineTo(cos(a)*r1*1.1,4+sin(a)*r1*.8);c.stroke()}}c.restore();
 for(const p of s.p){const [x,y,k]=go(p);if(p.z<.06&&hyp(x-X,y-Y)<S*14)continue;c.globalAlpha=C((1-p.z)*5,0,1)*C(p.z*8,0,1);pod(c,x,y,h*.0088*k,p.x*9+t*.4,p.y>0?'#ffcf94':'#ffad88')}c.globalAlpha=1;
 T(c,s.u>.5?'攤開，圍成漏斗':'捲起，像兩隻角',w*.5,h*.9,h*.054,'#fff');vig(c,w,h,.3)}
function mantaLoop(c,w,h,t,m,s){const d=tick(s,t);sea(c,w,h,t,{c:['#2c86ac','#165f8f','#0c3d6b','#071f42'],sx:.72,ray:.2,flow:3,hill:['#134f78','#0c385c','#061d38'],seed:21});
 aim(s,m,w*.5+w*.04*sin(t*.4),h*.5,d,2);const cx=C(s.px,w*.33,w*.67),cy=C(s.py,h*.42,h*.58),RR=min(w*.24,h*.29);s.v=ease(s.v==null?1.5:s.v,m.down?3.4:1.5,d,3);s.a=(s.a||0)+d*s.v;
 if(!s.p){s.p=[];for(let i=0;i<190;i++){const a=R(i)*TAU,r=Math.sqrt(R(i+50));s.p.push({a,r,q:0})}s.n=0;s.lp=0}
 G(c,cx,cy,RR*1.7,'255,196,130',.3);
 const hx=cx+cos(PI/2-s.a)*RR,hy=cy+sin(PI/2-s.a)*RR,ang=-s.a;let left=0;
 for(const p of s.p){p.q=max(0,p.q-d*.16);p.a+=d*(.12+s.v*.13)*-(1.2-p.r*.5);const x=cx+cos(p.a)*p.r*RR*1.45,y=cy+sin(p.a)*p.r*RR*1.45;const mx=hx+cos(ang)*RR*.5,my=hy+sin(ang)*RR*.5;if(p.q<=0&&hyp(x-mx,y-my)<RR*.24){p.q=1;s.n++}if(p.q<=0){left++;pod(c,x,y,h*.0072*(.8+R(p.a|0)*.5),p.a,p.r>.6?'#ffcb90':'#ffb08a')}}
 // 翻滾軌跡
 for(let i=0;i<26;i++){const a=PI/2-s.a+.35+i*.12,k=1-i/26;c.strokeStyle=`rgba(200,240,255,${k*.3})`;c.lineWidth=h*.05*k;c.lineCap='butt';c.beginPath();c.arc(cx,cy,RR,a,a+.13);c.stroke()}
 const S=RR*.0092;for(const [b,al] of [[1.15,.16],[.6,.26]]){const a=s.a-b*1.35;c.save();c.globalAlpha=al;c.translate(cx+cos(PI/2-a)*RR,cy+sin(PI/2-a)*RR);c.rotate(-a);c.scale(S,S);manta(c,t-b*.5,{un:1});c.restore()}
 c.save();c.translate(hx,hy);c.rotate(ang);c.scale(S,S);manta(c,t,{un:1,sp:2.4,belly:cos(s.a)<-.25});c.restore();
 T(c,`翻了 ${Math.floor(s.a/TAU)} 圈`,w*.5,h*.075,h*.05,'#fff');vig(c,w,h,.4)}
function mantaSieve(c,w,h,t,m,s){const d=tick(s,t),plain=m.clicks%2==1||(!m.inside&&!m.clicks&&t%12>7);if(plain!==s.pl){s.pl=plain;s.clog=0;s.hits=[]}
 s.v=ease(s.v||1,m.down?2:1,d,4);c.fillStyle=lg(c,0,0,0,h,['#6d3340','#a55a58','#7c3b4c','#33192e']);c.fillRect(0,0,w,h);
 G(c,w*.2,h*.2,w*.6,'255,190,160',.35);for(let i=0;i<12;i++){c.strokeStyle='rgba(255,205,185,.1)';c.lineWidth=h*(.02+.03*R(i));c.beginPath();c.moveTo(0,h*(.02+i*.022));c.bezierCurveTo(w*.3,h*(.05+i*.02),w*.6,h*(-.02+i*.025),w,h*(.03+i*.02));c.stroke()}
 const n=6,g=w/n,ly=h*.63,fl=plain?max(.12,1-s.clog/20):1;s.f=(s.f||0)+d*s.v*fl;
 c.fillStyle=lg(c,0,h*.2,0,h,['rgba(90,190,205,.0)','rgba(90,190,205,.42)','rgba(40,130,165,.75)']);c.fillRect(0,0,w,h);
 c.lineCap='round';for(let i=0;i<9;i++){c.strokeStyle='rgba(220,250,255,.24)';c.lineWidth=h*.007;c.setLineDash([w*.09,w*.06]);c.lineDashOffset=-s.f*w*.3-i*37;c.beginPath();c.moveTo(-10,h*(.17+i*.043));c.quadraticCurveTo(w*.5,h*(.15+i*.045),w+10,h*(.17+i*.045));c.stroke()}
 // 穿過縫隙往下的水
 for(let i=0;i<n;i++){const x=g*(i+.98);c.strokeStyle=`rgba(200,244,255,${.45*fl})`;c.lineWidth=h*.008;c.setLineDash([h*.05,h*.04]);c.lineDashOffset=-s.f*h*.45-i*20;for(let j=-1;j<2;j++){c.beginPath();c.moveTo(x-g*.3+j*g*.06,ly-h*.1);c.quadraticCurveTo(x+j*g*.05,ly-h*.03,x+j*g*.07-g*.04,h*1.02);c.stroke()}}c.setLineDash([]);
 if(!s.p){s.p=[];for(let i=0;i<30;i++)s.p.push({x:R(i)*w,y:h*(.2+.3*R(i+8)),vy:0,vx:1,a:R(i)*6,st:0,fl:0})}
 if(plain){c.strokeStyle='#5a5f6c';c.lineWidth=h*.05;c.beginPath();c.moveTo(0,ly+h*.02);c.lineTo(w,ly+h*.02);c.stroke();c.strokeStyle='#b9c2c9';c.lineWidth=h*.012;c.beginPath();c.moveTo(0,ly);c.lineTo(w,ly);c.stroke();c.fillStyle='#17344a';for(let i=0;i<n*3;i++){c.beginPath();c.ellipse(g/3*(i+.5),ly+h*.02,g*.09,h*.034,0,0,TAU);c.fill()}}
 else for(let i=-1;i<n;i++){const x=g*(i+.5);c.save();c.translate(x,ly);c.fillStyle=lg(c,-g*.4,-h*.07,g*.3,h*.3,['#ffd6c0','#d98e84','#7c4358','#452440']);c.beginPath();c.moveTo(-g*.5,-h*.005);c.bezierCurveTo(-g*.4,-h*.085,g*.08,-h*.095,g*.3,-h*.045);c.bezierCurveTo(g*.4,-h*.01,g*.26,h*.045,g*.12,h*.06);c.bezierCurveTo(g*.02,h*.16,g*.04,h*.28,-g*.02,h*.4);c.lineTo(-g*.28,h*.4);c.bezierCurveTo(-g*.2,h*.22,-g*.24,h*.08,-g*.5,-h*.005);c.fill();c.strokeStyle='rgba(255,240,225,.75)';c.lineWidth=h*.008;c.beginPath();c.moveTo(-g*.46,-h*.022);c.bezierCurveTo(-g*.3,-h*.078,g*.08,-h*.085,g*.27,-h*.042);c.stroke();c.strokeStyle='rgba(255,210,195,.22)';c.lineWidth=h*.006;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-g*.2+j*g*.07,-h*.03);c.quadraticCurveTo(-g*.08+j*g*.04,h*.12,-g*.14+j*g*.03,h*.36);c.stroke()}c.restore();
  // 縫隙裡的漩渦
  const vx=x+g*.5,vy=ly+h*.018;c.strokeStyle='rgba(235,254,255,.85)';c.lineWidth=h*.008;c.beginPath();for(let j=0;j<=22;j++){const a=j*.42+s.f*7,r=h*.05*(1-j/26);c.lineTo(vx+cos(a)*r*1.05,vy+sin(a)*r)}c.stroke()}
 for(const p of s.p){if(p.st){p.st-=d;pod(c,p.x,p.y,h*.017,PI/2,'#e2b07a');if(!plain)p.st=0;if(p.st<=0){p.st=0;p.x=-w*.05;p.y=h*.25;p.vy=0}continue}
  p.vy+=h*.5*d*(plain?1.2*fl:1);p.vy=min(p.vy,h*.45);p.x+=w*(.2+.03*sin(p.a))*s.v*d*(plain?.45+.55*fl:1);p.y+=p.vy*d*s.v;p.fl=max(0,p.fl-d*4);const top=plain?ly-h*.012:ly-h*.075;
  if(p.y>top){if(plain){if(s.clog<20){p.st=99;p.y=ly-h*.012-h*.012*R(p.a+p.x);s.clog++;continue}p.vy=-h*.05;p.y=top}else{p.y=top;p.vy=-h*(.34+.14*R(p.x));p.fl=1}}
  if(p.x>w*1.05){p.x=-w*.05;p.y=h*(.2+.2*R(t+p.a));p.vy=0}if(p.fl>0){c.strokeStyle=`rgba(255,244,190,${p.fl})`;c.lineWidth=h*.007;for(let j=0;j<5;j++){const a=PI+.4+j*.58;c.beginPath();c.moveTo(p.x+cos(a)*h*.03,p.y+h*.03+sin(a)*h*.025);c.lineTo(p.x+cos(a)*h*(.03+.03*(1-p.fl)+.012),p.y+h*.03+sin(a)*h*(.05+.02*(1-p.fl)));c.stroke()}}
  pod(c,p.x,p.y,h*.0175,p.vy/h*1.2,'#ffc98d')}
 T(c,plain?(s.clog>14?'塞住了':'普通濾網'):'魟的濾網：彈開',w*.5,h*.085,h*.055,plain?'#ffd0c0':'#fff');if(!plain)T(c,'往喉嚨 →',w*.88,h*.33,h*.038,'#fff3cf');vig(c,w,h,.35)}

/* ═════ 紅肉丫髻鮫 ═════ */
const HP=[[72,-8,7],[58,-12.5,11],[38,-17,14],[15,-18.5,14.5],[-10,-14,11.5],[-35,-8.5,7.5],[-58,-4.5,4.2],[-70,-3,3]];
function hammer(c,t,o={}){const sp=o.sp||2.6,A=o.amp||1,wv=x=>A*(.6+5*Math.pow((90-x)/160,2))*sin(t*sp+x*.03),y7=wv(-68),r=cos(t*sp-2),gc=o.gill==null?1:o.gill;
 // 遠側胸鰭
 fin(c,[36,8+wv(36)],[29,20],[12,27],[19,15],[22,10+wv(22)],'#5a5f60','#3c4448',0);
 const kx=.84+.15*r;c.save();c.translate(-67,y7);fin(c,[3,-3],[-14*kx,-12],[-34*kx,-42],[-17*kx,-16],[-9*kx,0],'#8b8d85','#54605f',8,'rgba(255,250,230,.12)');fin(c,[3,2.5],[-6*kx,8],[-15*kx,20],[-13*kx,6],[-9*kx,0],'#878a83','#4d5859',5,'rgba(255,250,230,.12)');c.restore();
 // 高聳的第一背鰭
 fin(c,[26,-16+wv(26)],[14,-36+wv(16)],[1,-51+wv(8)],[7,-29+wv(6)],[2,-15+wv(2)],'#96968c','#5b6664',9,'rgba(255,250,230,.14)');
 fin(c,[-44,-6.5+wv(-44)],[-50,-13+wv(-48)],[-56,-14+wv(-54)],[-54,-8+wv(-54)],[-61,-4+wv(-60)],'#8b8d85','#5b6664',0);
 fin(c,[-42,6+wv(-42)],[-49,14+wv(-46)],[-56,16+wv(-52)],[-53,8+wv(-53)],[-60,4+wv(-60)],'#b5b3a5','#6b7674',0);
 fin(c,[-14,11+wv(-14)],[-19,18+wv(-17)],[-26,19+wv(-23)],[-23,12+wv(-23)],[-26,9+wv(-26)],'#c9c5b4','#7b8582',0);
 flesh(c,HP,wv,['#59635f','#7f857d','#a3a294','#c9c4b0','#f1ecdc','#faf6ea'],'rgba(38,50,54,.7)',()=>{for(let i=0;i<30;i++){const x=74-R(i)*125;rib(c,HP,wv,.06+R(i+60)*.5,x,x-14-R(i+20)*24,1+R(i+5)*2.6,i%2?'rgba(40,56,60,.12)':'rgba(255,246,214,.12)')}
  rib(c,HP,wv,.56,54,-66,4,'rgba(246,240,222,.35)');rib(c,HP,wv,.45,46,-66,.8,'rgba(50,64,66,.4)');
  for(let i=0;i<5;i++){const x=48-i*4.2,a=at(HP,x),y=wv(x);c.strokeStyle='rgba(34,44,50,.8)';c.lineWidth=.9+gc*1.5;c.beginPath();c.moveTo(x,L(a[0],a[1],.36)+y);c.quadraticCurveTo(x-2-gc*2,L(a[0],a[1],.58)+y,x-.6,L(a[0],a[1],.82)+y);c.stroke();if(gc>.3){c.strokeStyle='rgba(206,106,96,.6)';c.lineWidth=gc;c.beginPath();c.moveTo(x-.4,L(a[0],a[1],.44)+y);c.quadraticCurveTo(x-2-gc*2,L(a[0],a[1],.58)+y,x-.9,L(a[0],a[1],.75)+y);c.stroke()}}});
 // 槌頭：從斜上方看，遠端縮短
 const hy=wv(78),sw=2.5*sin(t*sp*.8);c.save();c.translate(76,hy+sw*.5);c.rotate(sw*.015);
 const HD=()=>{c.beginPath();c.moveTo(-18,-7);c.bezierCurveTo(-10,-10,-7,-20,-4,-28);c.bezierCurveTo(-2,-33,5,-32,6,-27);c.bezierCurveTo(8,-23,12,-19,14,-14);c.quadraticCurveTo(17,-11,17,-7);c.quadraticCurveTo(15,-4.5,17,-1);c.bezierCurveTo(20,6,17,14,12,22);c.quadraticCurveTo(12,26,9,31);c.bezierCurveTo(5,38,-4,37,-5,31);c.bezierCurveTo(-6,22,-9,12,-18,8);c.closePath()};
 HD();c.fillStyle=lg(c,2,-32,-1,38,['#6d766f','#939489','#aeab9b','#8a8c84','#666f6d']);c.fill();c.save();c.clip();c.strokeStyle='rgba(255,250,226,.4)';c.lineWidth=5;c.beginPath();c.moveTo(4,-30);c.quadraticCurveTo(13,-18,15,-7);c.quadraticCurveTo(14,-4,16,1);c.quadraticCurveTo(17,14,8,30);c.stroke();c.strokeStyle='rgba(36,50,54,.3)';c.lineWidth=6;c.beginPath();c.moveTo(-18,8);c.bezierCurveTo(-8,14,-6,24,-5,34);c.stroke();
  for(let i=0;i<7;i++){c.strokeStyle='rgba(48,60,62,.13)';c.lineWidth=2;c.beginPath();c.moveTo(-14+i*2,-4+i);c.quadraticCurveTo(0+i,4+i*2,2+i*.6,24);c.stroke()}
  c.fillStyle='rgba(38,46,50,.55)';for(let i=0;i<26;i++){const y=-22+i*1.95;c.beginPath();c.arc(11.5-Math.pow((y-1)/14,2)*2.2-R(i)*4.5,y,.55,0,TAU);c.fill()}c.restore();
 HD();c.strokeStyle='rgba(38,50,54,.75)';c.lineWidth=1.1;c.stroke();
 c.fillStyle='rgba(30,38,44,.7)';c.beginPath();c.ellipse(10.5,24,1,2.4,.4,0,TAU);c.fill();c.beginPath();c.ellipse(6.5,-24,.8,1.8,-.4,0,TAU);c.fill();
 eye(c,3,34,3.2,['#f2d469','#8a6320'],.5);eye(c,1,-30.5,2.2,['#e4c868','#7c5a20'],.5);c.restore();
 const pf=3*sin(t*sp*.6);fin(c,[38,11+wv(38)],[32,28+pf*.3],[8,40+pf],[18,24+pf*.3],[20,12+wv(20)],'#a3a295','#525e60',9,'rgba(255,250,230,.16)')}
// 正上方俯視
function hammerTop(c,t,o={}){const sp=o.sp||2.8,wv=x=>(1+11*Math.pow((92-x)/190,1.7))*sin(t*sp+x*.032),hs=sin(t*sp*.8)*(o.sweep==null?.12:o.sweep);
 const W=[[76,7],[60,11],[40,14.5],[18,15],[-5,12],[-30,8],[-55,4.5],[-74,2.4],[-98,.6]];
 for(const q of [-1,1]){const y=wv(36);fin(c,[42,q*12+y],[33,q*30+y],[10,q*46+y+2*sin(t*2)],[18,q*24+y],[20,q*12+y],'#8f9086','#566260',8,'rgba(255,250,230,.13)');fin(c,[-20,q*8+wv(-20)],[-27,q*15+wv(-24)],[-34,q*17+wv(-30)],[-31,q*8+wv(-30)],[-33,q*6+wv(-33)],'#8f9086','#566260',0)}
 const pa=()=>{const q=W.map(p=>[p[0],-p[1]+wv(p[0])]);for(let i=W.length-1;i>=0;i--)q.push([W[i][0],W[i][1]+wv(W[i][0])]);B(c,q,true)};pa();c.fillStyle=lg(c,0,-16,0,16,['#59655f','#9a9a8e','#b5b1a0','#83867e','#4d5958']);c.fill();c.save();c.clip();for(let i=0;i<22;i++){const x=70-R(i)*130,q=(R(i+5)-.5)*22;c.strokeStyle=i%2?'rgba(40,55,58,.13)':'rgba(255,248,220,.13)';c.lineWidth=2;c.beginPath();c.moveTo(x,q+wv(x));c.lineTo(x-24,q*.8+wv(x-24));c.stroke()}c.strokeStyle='rgba(255,250,226,.3)';c.lineWidth=3;c.beginPath();for(let i=0;i<=12;i++){const x=72-i*13;c.lineTo(x,wv(x)-2)}c.stroke();c.restore();pa();c.strokeStyle='rgba(36,48,52,.6)';c.lineWidth=1;c.stroke();
 for(let i=0;i<5;i++)for(const q of [-1,1]){c.strokeStyle='rgba(36,46,50,.6)';c.lineWidth=1.1;const x=56-i*3.6;c.beginPath();c.moveTo(x,q*7.5+wv(x));c.quadraticCurveTo(x-2,q*10+wv(x),x-1,q*13+wv(x));c.stroke()}
 fin(c,[30,-1+wv(30)],[14,-4+wv(14)],[0,1.5+wv(0)],[12,3+wv(12)],[30,1+wv(30)],'#747c75','#4b5756',0);fin(c,[-74,-1+wv(-74)],[-84,-3+wv(-86)],[-100,wv(-100)],[-86,3+wv(-86)],[-74,1+wv(-74)],'#747c75','#4b5756',0);
 c.save();c.translate(74,wv(74));c.rotate(hs);const hd=()=>{c.beginPath();c.moveTo(-14,-9);c.bezierCurveTo(-4,-12,-4,-26,-6,-38);c.bezierCurveTo(-6,-45,2,-46,5,-40);c.quadraticCurveTo(11,-27,14,-17);c.quadraticCurveTo(13,-14,16,-11);c.quadraticCurveTo(18,-6,19,-3);c.quadraticCurveTo(16,0,19,3);c.quadraticCurveTo(18,6,16,11);c.quadraticCurveTo(13,14,14,17);c.quadraticCurveTo(11,27,5,40);c.bezierCurveTo(2,46,-6,45,-6,38);c.bezierCurveTo(-4,26,-4,12,-14,9);c.closePath()};hd();c.fillStyle=lg(c,-10,0,20,0,['#68736d','#a5a496','#c6c1ac']);c.fill();c.save();c.clip();c.fillStyle='rgba(38,46,50,.55)';for(let i=0;i<44;i++){const y=(i-21.5)*1.7;c.beginPath();c.arc(13-abs(y)*.24-R(i)*6,y,.6,0,TAU);c.fill()}
 if(o.zap){c.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const y=(i-7.5)*4.6;G(c,11-abs(y)*.24,y,5,'150,235,255',o.zap*(.5+.5*sin(t*17+i*2)))}}c.restore();hd();c.strokeStyle='rgba(36,48,52,.7)';c.lineWidth=1.1;c.stroke();eye(c,-1,-43,2.6,['#f2d469','#8a6320'],.5);eye(c,-1,43,2.6,['#f2d469','#8a6320'],.5);c.restore()}
function stingray(c,x,y,r,a,al,t){c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;c.strokeStyle='#6d4d30';c.lineCap='round';c.lineWidth=r*.09;c.beginPath();c.moveTo(-r*.7,0);c.quadraticCurveTo(-r*1.3,r*.25*sin(t*3),-r*2,r*.2*sin(t*3-1));c.stroke();const f=.08*sin(t*8);c.fillStyle=rg(c,r*.1,-r*.15,0,r*1.1,['#d9ab74','#a97a4b','#6f4c2e']);c.beginPath();c.moveTo(r,0);c.bezierCurveTo(r*.7,-r*.4,r*.2,-r*(1+f),-r*.15,-r*(1+f));c.bezierCurveTo(-r*.4,-r*.6,-r*.7,-r*.3,-r*.8,0);c.bezierCurveTo(-r*.7,r*.3,-r*.4,r*.6,-r*.15,r*(1+f));c.bezierCurveTo(r*.2,r*(1+f),r*.7,r*.4,r,0);c.fill();c.fillStyle='rgba(255,232,180,.55)';for(let i=0;i<14;i++){c.beginPath();c.arc((R(i+2)-.5)*r*1.1,(R(i+30)-.5)*r*1.2,r*.05*(.6+R(i)),0,TAU);c.fill()}for(const q of [-1,1])eye(c,r*.45,q*r*.2,r*.1,['#ffe07a','#6b4a16'],.5);c.restore()}
function hamSense(c,w,h,t,m,s){const d=tick(s,t);if(!s.r){s.r=[{x:.72,y:.27,a:.5},{x:.3,y:.7,a:2.4},{x:.8,y:.76,a:-2}].map(p=>({...p,k:0,go:0}));s.n=0}
 // 沙地
 c.fillStyle=lg(c,0,0,w*.5,h,['#8fc5b8','#cdbf92','#a89a74','#587c7c']);c.fillRect(0,0,w,h);G(c,w*.35,h*.25,w*.55,'255,250,210',.34);c.lineCap='round';for(let i=0;i<24;i++){const y=h*(i/22);for(const [o,k] of [[0,'rgba(96,78,48,.2)'],[.012,'rgba(255,247,212,.26)']]){c.strokeStyle=k;c.lineWidth=h*.011;c.beginPath();c.moveTo(-5,y+h*o);c.bezierCurveTo(w*.3,y+h*(.05*sin(i*1.3)+o),w*.65,y+h*(.05*cos(i*1.7)+o),w+5,y+h*(.03+o));c.stroke()}}
 for(let i=0;i<16;i++){const x=R(i+61)*w,y=R(i+81)*h,r=h*(.006+.013*R(i));c.fillStyle='rgba(50,48,36,.3)';c.beginPath();c.ellipse(x+r*.5,y+r*.6,r*1.2,r*.8,0,0,TAU);c.fill();c.fillStyle=lg(c,x,y-r,x,y+r,['#fbeed2','#9b8261']);c.beginPath();c.ellipse(x,y,r*1.2,r*.85,R(i)*3,0,TAU);c.fill()}
 aim(s,m,w*(.52+.36*sin(t*.55)),h*(.5+.3*sin(t*.9+.6)),d,2.4);if(s.hx==null){s.hx=s.px-60;s.hy=s.py;s.an=0}let da=Math.atan2(s.py-s.hy,s.px-s.hx)-s.an;da=Math.atan2(sin(da),cos(da));const D=hyp(s.px-s.hx,s.py-s.hy),S=h*.0034;if(D>h*.05)s.an+=da*min(1,d*2.6);const v=min(D*1.6,w*.4);s.hx+=cos(s.an)*v*d;s.hy+=sin(s.an)*v*d;
 let z=0;for(const p of s.r){if(p.go>0){p.go+=d;const k=p.go;if(k<1.8)stingray(c,p.x*w+cos(p.a)*k*k*w*.22,p.y*h+sin(p.a)*k*k*w*.22,h*.085,p.a,1-smooth(1.2,1.8,k),t*2);for(let i=0;i<12;i++){const a=i/12*TAU,q=h*(.05+.12*min(1,k*1.5));c.fillStyle=`rgba(214,196,150,${.5*C(1.6-k,0,1)})`;c.beginPath();c.arc(p.x*w+cos(a)*q,p.y*h+sin(a)*q*.8,h*(.02+.03*min(k,1)),0,TAU);c.fill()}if(k>4)p.go=0,p.k=0;continue}
  const di=hyp(p.x*w-s.hx,p.y*h-s.hy),near=C(1.25-di/(h*.26),0,1);p.k=C(p.k+d*(near>.35?near*.75:-.5),0,1);z=max(z,near);
  const x=p.x*w,y=p.y*h,r=h*.085;c.save();c.translate(x,y);c.rotate(p.a);c.fillStyle='rgba(126,106,70,.28)';c.beginPath();c.ellipse(r*.04,r*.1,r*1.12,r*1.1,0,0,TAU);c.fill();c.fillStyle='rgba(232,216,170,.45)';c.beginPath();c.ellipse(-r*.06,-r*.05,r*1.02,r*.98,0,0,TAU);c.fill();c.restore();eye(c,x+cos(p.a+.35)*r*.5,y+sin(p.a+.35)*r*.5,r*.075,['#ffe07a','#6b4a16'],.5);eye(c,x+cos(p.a-.35)*r*.5,y+sin(p.a-.35)*r*.5,r*.075,['#ffe07a','#6b4a16'],.5);
  if(p.k>.03)stingray(c,x,y,r,p.a,p.k*.95,t*.4);
  for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;c.strokeStyle=`rgba(20,120,170,${near*(1-k)*.9})`;c.lineWidth=h*.007;c.beginPath();for(let j=0;j<=36;j++){const a=j/36*TAU,q=r*(.8+k*1.4)+sin(j*4+t*20)*r*.055;c.lineTo(x+cos(a)*q,y+sin(a)*q)}c.stroke()}
  if(p.k>=1){p.go=.001;s.n++}}
 // 影子與鯊魚
 c.save();c.translate(s.hx,s.hy);c.rotate(s.an);c.scale(S,S);c.translate(-74,0);c.fillStyle='rgba(40,52,48,.26)';c.beginPath();c.ellipse(10,24,82,14,0,0,TAU);c.ellipse(80,24,12,42,0,0,TAU);c.fill();
 const sx=c.createLinearGradient(80,0,170,0);sx.addColorStop(0,`rgba(120,230,255,${.22+z*.35})`);sx.addColorStop(1,'rgba(120,230,255,0)');c.fillStyle=sx;c.beginPath();c.moveTo(84,-44);c.quadraticCurveTo(150,-52,150,0);c.quadraticCurveTo(150,52,84,44);c.fill();hammerTop(c,t,{zap:.25+z*.75,sweep:.17});c.restore();
 T(c,s.n?`掃出 ${s.n} 隻`:'沙底下藏了誰',w*.5,h*.08,h*.052,'#fff');vig(c,w,h,.28)}
function hamEyes(c,w,h,t,m,s){const d=tick(s,t);c.fillStyle=lg(c,0,0,0,h,['#0f6f8e','#0d5178','#0b375e','#082345']);c.fillRect(0,0,w,h);for(let i=0;i<22;i++){const x=R(i)*w,y=R(i+20)*h;G(c,x+w*.02*sin(t*.3+i),y,h*(.06+.1*R(i+7)),'90,190,210',.13)}
 const cx=w*.5,cy=h*.55,S=h*.0032,ey=cy-74*S;aim(s,m,cx+w*.36*sin(t*.62),ey+h*.02-h*.3*cos(t*.62),d,5);
 const a=Math.atan2(s.px-cx,-(s.py-ey)),lim=16*PI/180,Lft=a<lim||a>PI-.09,Rgt=a>-lim||a<-PI+.09,both=Lft&&Rgt;s.l=ease(s.l||0,Lft?1:0,d,8);s.r=ease(s.r||0,Rgt?1:0,d,8);
 // 兩眼視野扇形，各自越過中線 16 度，前方重疊 32 度
 const RR=max(w,h);c.save();c.globalCompositeOperation='lighter';for(const [q,k,col] of [[-1,s.l,'70,190,255'],[1,s.r,'255,150,70']]){const x=cx+q*43*S;c.fillStyle=rg(c,x,ey,0,h*.72,[`rgba(${col},${.22+.3*k})`,`rgba(${col},${.1+.16*k})`,`rgba(${col},0)`]);c.beginPath();c.moveTo(x,ey);const a0=-PI/2-q*lim,a1=PI/2+q*.09;q>0?c.arc(x,ey,RR,a0,a1):c.arc(x,ey,RR,a0,a1,true);c.fill()}c.restore();
 c.save();c.translate(cx,cy);c.rotate(-PI/2);c.scale(S,S);hammerTop(c,t,{sp:2,sweep:.02});c.restore();
 for(const [q,k,col] of [[-1,s.l,'90,200,255'],[1,s.r,'255,165,80']]){G(c,cx+q*43*S,ey,h*.09*(.4+k),col,k*.9);if(k>.1){c.strokeStyle=`rgba(${col},${k*.75})`;c.lineWidth=h*.006;c.setLineDash([h*.02,h*.016]);c.lineDashOffset=t*h*.12;c.beginPath();c.moveTo(cx+q*43*S,ey);c.lineTo(s.px,s.py);c.stroke();c.setLineDash([])}}
 const vx=s.px-(s.ox==null?s.px:s.ox),vy=s.py-(s.oy==null?s.py:s.oy);s.ox=s.px;s.oy=s.py;if(hyp(vx,vy)>.25)s.fa=Math.atan2(vy,vx);if(both){G(c,s.px,s.py,h*.13,'255,250,200',.7);for(const q of [-1,1]){c.globalAlpha=.4;minnow(c,s.px+q*h*.013,s.py,h*.14,s.fa||0,t,q<0?'#48b9ff':'#ff9b48','#fff');c.globalAlpha=1}}
 minnow(c,s.px,s.py,h*.135,s.fa||0,t,'#4f7f95','#fff6dc');
 T(c,both?'兩眼都看到，有距離感':Lft?'左眼看到':'右眼看到',w*.5,h*.93,h*.052,both?'#fff2a8':Lft?'#a9e2ff':'#ffc996');if(both&&s.py<ey)T(c,'重疊 32°',cx+w*.15,h*.12,h*.042,'#fff2a8');vig(c,w,h,.35)}
function hamDive(c,w,h,t,m,s){const d=tick(s,t);aim(s,m,w*.5,h*(.5-.36*cos(t*.55)),d,2.2);const k=C((s.py-h*.16)/(h*.62),0,1);s.k=k;const hold=m.inside?m.down:k>.3;s.g=ease(s.g==null?1:s.g,hold?0:1,d,6);
 s.tp=s.tp==null?1:C(s.tp+d*(k>.35?(s.g>.5?-.5*k:-.012):.45*s.g),.02,1);
 const c1=mix([72,180,196],[18,56,104],k),c2=mix([26,120,160],[8,24,62],k),c3=mix([10,66,112],[4,8,30],k);sea(c,w,h,t,{c:[c1,c2,c3],ray:.22*(1-k*.93),sx:.3,flow:26,hill:k>.2?[mix([26,110,140],[12,36,76],k),mix([14,72,106],[8,24,54],k),mix([8,40,70],[3,8,26],k)]:null,seed:33});
 if(k>.55)for(let i=0;i<7;i++){const x=((R(i+7)*w*1.3-t*30)%(w*1.2)+w*1.2)%(w*1.2)-w*.1,y=h*(.18+.68*R(i+17));c.save();c.globalAlpha=(k-.55)*2;c.translate(x,y);c.rotate(-.2);c.fillStyle='#e58d86';c.beginPath();c.ellipse(0,0,h*.032,h*.011,0,0,TAU);c.fill();c.beginPath();c.moveTo(h*.02,0);c.lineTo(h*.043,-h*.016);c.lineTo(h*.043,h*.016);c.fill();c.strokeStyle='#e9a39a';c.lineWidth=h*.004;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-h*.028,0);c.quadraticCurveTo(-h*.045,h*.012*sin(t*3+j),-h*.066,(j-1.5)*h*.009);c.stroke()}c.restore()}
 const X=w*.5,Y=h*.47,S=w*.0034;c.save();c.translate(X,Y);c.rotate(C((s.py-(s.oy||s.py))*.03,-.3,.3));s.oy=ease(s.oy==null?s.py:s.oy,s.py,d,3);c.scale(S,S);hammer(c,t,{gill:s.g,sp:2.2});
 // 體溫
 c.save();hull(c,HP,x=>(.6+5*Math.pow((90-x)/160,2))*sin(t*2.2+x*.03));c.clip();c.globalCompositeOperation='source-atop';const tw=.55+.45*sin(t*2);G(c,10,0,64,'255,120,50',.95*s.tp);G(c,-28,0,34,'255,150,60',.5*s.tp);c.globalCompositeOperation='source-over';c.fillStyle=`rgba(50,120,220,${.5*(1-s.tp)})`;c.fillRect(-80,-40,170,80);c.restore();
 if(s.g>.3&&k>.25)for(let i=0;i<15;i++){const q=(t*.7+i*.067)%1,x=48-(i%5)*4.2-q*46,y=5+(i%5)*2-q*(14+i%4*5)+3*sin(q*9+i);c.fillStyle=`rgba(255,${150-q*60|0},70,${(1-q)*.75*s.tp*s.g})`;c.beginPath();c.arc(x,y,1.6+q*4.5,0,TAU);c.fill()}
 c.restore();thermo(c,w*.075,h*.3,h*.42,s.tp,s.tp>.5?'#ff7a45':'#4aa8ff');T(c,'體溫',w*.075,h*.235,h*.036);
 T(c,s.g<.5?'鰓裂閉緊，熱留著':k>.3?'鰓開著，熱跑掉了':'回到暖水，換氣',w*.5,h*.9,h*.054,s.g<.5?'#ffe0a8':k>.3?'#ffb6a6':'#d9fbff');T(c,k>.7?'又深又冷':k>.3?'水越來越冷':'溫暖的上層',w*.5,h*.085,h*.042,'#d3f0ff');vig(c,w,h,.35)}

/* ═════ 黑鮪魚 ═════ */
const TP=[[100,-1,2],[92,-6,5.5],[75,-15,13],[52,-23,21],[25,-27,26],[0,-25,25],[-25,-18,18],[-48,-9.5,9.5],[-66,-3.6,3.6],[-78,-2.2,2.2]];
const tw=(t,sp,A=1)=>x=>A*(.15+5.5*Math.pow(C((55-x)/135,0,1),2))*sin(t*sp+x*.035);
function tuna(c,t,o={}){const sp=o.sp||6,fo=o.fold||0,wv=tw(t,sp,o.amp||1),y7=wv(-77),r=cos(t*sp-2.6);
 fin(c,[48,14],[40,24],[24,30+fo*-8],[34,20],[36,15],'#1d3552','#12253d',0);
 // 新月尾
 const kx=.86+.14*r;c.save();c.translate(-75,y7);c.rotate(.05*sin(t*sp-2.6));c.fillStyle=lg(c,0,-40,0,40,['#22405e','#35597a','#1a2f49','#35597a','#1c3550']);c.beginPath();c.moveTo(5,-2.5);c.bezierCurveTo(-7*kx,-9,-16*kx,-24,-26*kx,-41);c.bezierCurveTo(-18*kx,-20,-13*kx,-8,-12*kx,0);c.bezierCurveTo(-13*kx,8,-18*kx,20,-26*kx,41);c.bezierCurveTo(-16*kx,24,-7*kx,9,5,2.5);c.fill();c.strokeStyle='rgba(170,210,235,.35)';c.lineWidth=1;c.stroke();c.restore();
 // 第一背鰭：會收進溝裡
 const h1=L(20,1.5,fo);c.fillStyle=lg(c,0,-46,0,-22,['#54738f','#2b4866','#1c3350']);c.beginPath();c.moveTo(42,-24);c.quadraticCurveTo(38,-26-h1*.9,33,-27-h1);c.quadraticCurveTo(22,-27-h1*.6,8,-26-h1*.18);c.lineTo(6,-24);c.fill();if(fo<.9){c.strokeStyle='rgba(200,225,240,.4)';c.lineWidth=.8;c.beginPath();for(let i=0;i<9;i++){const x=40-i*4,k=i/9;c.moveTo(x,-25);c.lineTo(x-5+k*2,-26-h1*(i?1-k*.85:.6))}c.stroke()}
 // 第二背鰭與臀鰭：鐮刀形
 const w0=wv(-8);fin(c,[2,-24],[-10,-34+w0],[-19,-47+w0],[-15,-31+w0],[-16,-20+wv(-16)],'#2f4d6b','#6c5a3c',5);fin(c,[-4,23],[-15,33+w0],[-24,46+w0],[-20,30+w0],[-21,18+wv(-21)],'#8ba0ad','#8c7440',5);
 for(let i=0;i<8;i++){const x=-24-i*5.6,a=at(TP,x),y=wv(x),z=4.8-i*.35;c.fillStyle='#f4cb3e';c.strokeStyle='rgba(40,40,30,.7)';c.lineWidth=.6;for(const q of [0,1]){c.beginPath();const b=a[q]+y+(q?-.6:.6),dy=q?1:-1;c.moveTo(x+1.8,b);c.quadraticCurveTo(x-1,b+dy*z*.6,x-4,b+dy*z);c.lineTo(x-2.4,b);c.closePath();c.fill();c.stroke()}}
 flesh(c,TP,wv,['#0d2140','#16375e','#2c5f8a','#a6c3d0','#e9f2f2','#c3d3da','#f0f3ee'],'rgba(8,24,46,.75)',()=>{
  // 金屬亮帶
  rib(c,TP,wv,.4,96,-70,3,'rgba(90,170,215,.45)');rib(c,TP,wv,.49,92,-70,3.4,'rgba(238,250,255,.6)',.03);rib(c,TP,wv,.62,86,-60,5,'rgba(255,255,255,.3)',.05);
  for(let i=0;i<34;i++){const x=80-R(i)*130;rib(c,TP,wv,.05+R(i+60)*.3,x,x-12-R(i+20)*20,1+R(i+5)*2,i%2?'rgba(6,18,40,.22)':'rgba(90,150,195,.2)')}
  c.lineWidth=1;for(let i=0;i<15;i++){const x=44-i*6.4,a=at(TP,x);c.strokeStyle=`rgba(250,255,255,${i%2?.42:.22})`;c.beginPath();c.moveTo(x,L(a[0],a[1],.6)+wv(x));c.quadraticCurveTo(x-2.4,L(a[0],a[1],.74)+wv(x),x-1,L(a[0],a[1],.9)+wv(x));c.stroke()}
  // 鰓蓋
  c.strokeStyle='rgba(20,44,70,.65)';c.lineWidth=1.5;c.beginPath();c.moveTo(63,-15);c.bezierCurveTo(52,-7,52,8,65,16);c.stroke();c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(61,-15);c.bezierCurveTo(50,-7,50,8,63,17);c.stroke();c.strokeStyle='rgba(30,56,80,.35)';c.lineWidth=1.1;c.beginPath();c.moveTo(72,-11);c.bezierCurveTo(65,-4,65,6,74,11);c.stroke()});
 rib(c,TP,wv,.5,-54,-76,3,'#1d3553');rib(c,TP,wv,.38,-55,-74,1,'rgba(180,215,235,.6)');
 c.strokeStyle='rgba(16,34,56,.85)';c.lineWidth=1.4;c.beginPath();c.moveTo(100,.8);c.quadraticCurveTo(90,3.6,82,6.4);c.stroke();eye(c,81,-2.6,3.6,['#f3f6ee','#7f98a6'],.6);
 const p=fo;fin(c,[54,2],[L(45,43,p),L(12,2,p)],[L(27,20,p),L(20,5,p)],[L(39,33,p),L(13,7,p)],[48,8],'#2b4c6e','#162c48',6,'rgba(200,225,240,.25)')}
function tunaHeat(c,w,h,t,m,s){const d=tick(s,t),on=m.inside?m.down:sin(t*.8)>-.25;s.v=ease(s.v||.4,on?1:.25,d,3);s.q=ease(s.q||0,on?1:.15,d,.55);s.f=(s.f||0)+d*(.4+s.v);
 c.fillStyle=lg(c,0,0,w,0,['#0c4f7e','#1c3f70','#5b2747','#a5312f','#d9502f']);c.fillRect(0,0,w,h);G(c,w*1.02,h*.62,w*.55*(.6+.4*s.q),'255,170,70',.35+.5*s.q);
 // 肌肉束
 for(let i=0;i<13;i++){const y=h*(.3+i*.056),b=h*.012*sin(t*7*(.3+s.v)+i*.5)*s.v;c.strokeStyle=i%2?'rgba(255,150,110,.28)':'rgba(110,18,30,.35)';c.lineWidth=h*.028;c.beginPath();c.moveTo(w*.77,y);c.quadraticCurveTo(w*.88,y+b*2-h*.02,w*1.02,y+b);c.stroke()}
 for(let i=0;i<24;i++)G(c,w*.24*R(i),h*(.28+.7*R(i+5)),h*.05*R(i+9),'120,210,255',.3);
 // 上方小鮪魚：熱的紅肌
 c.fillStyle=lg(c,0,0,0,h*.27,['#2f9fb9','#17678f','#0d426a']);c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.25);c.quadraticCurveTo(w*.5,h*.3,0,h*.25);c.fill();c.strokeStyle='rgba(220,248,255,.25)';c.lineWidth=2;for(let i=0;i<9;i++){const x=w-((t*w*(.12+s.v*.4)*(1+R(i))+R(i+3)*w)%(w*1.2)),y=h*(.03+.2*R(i+13));c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.07*(.4+s.v),y);c.stroke()}
 c.save();c.translate(w*.5,h*.135);c.scale(h*.0021,h*.0021);s.tf=(s.tf||0)+d*(3+s.v*10);tuna(c,s.tf/6,{sp:6});c.globalCompositeOperation='lighter';G(c,12,0,38,'255,110,30',.25+.7*s.q);G(c,-16,0,24,'255,110,30',.6*s.q);c.restore();
 // 動靜脈並排
 const n=6,y0=h*.35,g=h*.1,x0=w*.12,x1=w*.86;for(let i=0;i<n;i++){const y=y0+i*g,vein=i%2,wy=x=>y+sin(x/w*7+i*.4)*h*.012,p=()=>{c.beginPath();for(let j=0;j<=20;j++){const x=L(-w*.03,w*1.03,j/20);c.lineTo(x,wy(x))}};c.lineCap='butt';
  p();c.strokeStyle='rgba(20,6,24,.5)';c.lineWidth=h*.083;c.stroke();const k=s.q;c.strokeStyle=vein?lg(c,x0,0,x1,0,['#3b86d6','#8a5ab0','#ff8a3a','#ffb04a']):lg(c,x0,0,x1,0,['#2f7fd8','#6e5fc0',mix([120,100,190],[255,122,60],k),mix([150,90,150],[255,160,70],k)]);p();c.lineWidth=h*.07;c.stroke();p();c.save();c.translate(0,-h*.017);c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=h*.013;p();c.stroke();c.restore();
  for(let j=0;j<11;j++){const u=((j/11+s.f*.16*(vein?-1:1)+i*.03)%1+1)%1,x=u*w,hot=vein?smooth(.05,.75,u):smooth(.2,.9,u)*k;c.save();c.translate(x,wy(x)+(R(j+i*9)-.5)*h*.018);c.rotate(sin(t*2+j)*.5);c.fillStyle=mix([176,206,255],[255,232,150],hot);c.beginPath();c.ellipse(0,0,h*.017,h*.0125,0,0,TAU);c.fill();c.fillStyle=mix([70,112,200],[222,92,44],hot);c.beginPath();c.ellipse(0,0,h*.0085,h*.006,0,0,TAU);c.fill();c.restore()}}
 // 熱從靜脈跳到動脈
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const v=1+2*(i%3),u=(t*(.5+s.v*.5)+R(i))%1,dir=i%2?1:-1,x=w*(.24+.56*R(i+22)),y=y0+v*g+dir*u*g;if(y>y0+5.4*g)continue;G(c,x,y,h*.026,'255,170,60',sin(u*PI)*(.35+.65*s.q));}c.restore();
 T(c,'鰓那頭：冷',w*.14,h*.93,h*.042,'#bfe4ff');T(c,'肌肉那頭：熱',w*.84,h*.93,h*.042,'#ffe0a6');T(c,`比海水高 ${Math.round(20*s.q)}°C`,w*.5,h*.93,h*.05,'#fff');vig(c,w,h,.25)}
function tunaFold(c,w,h,t,m,s){const d=tick(s,t),on=m.inside?m.down:sin(t*.9)>0;s.k=ease(s.k||0,on?1:0,d,6);s.v=ease(s.v||.4,on?1:.4,d,1.6);s.f=(s.f||0)+d*s.v;s.g=ease(s.g==null?1:s.g,on?0:1,d,.8);
 sea(c,w,h,s.f*4,{c:['#3fb0cc','#1b7cae','#0f4f86','#0a2f5e'],ray:.17,sx:.4,flow:60});aim(s,m,w*.4,h*(.5+.05*sin(t)),d,2);const X=w*.42,Y=C(s.py,h*.38,h*.64),S=w*.0034;
 for(let i=0;i<20;i++){const x=w*1.1-((s.f*w*1.5*(.6+R(i))+R(i+3)*w*1.3)%(w*1.3)),y=h*R(i+13),l=w*.18*s.v;c.strokeStyle=lg(c,x,0,x+l,0,['rgba(225,250,255,.45)','rgba(225,250,255,0)']);c.lineWidth=h*.005;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()}
 // 沙丁魚逃
 for(let i=0;i<16;i++){const a=R(i)*TAU,q=R(i+6);minnow(c,w*(.89+.1*s.g)+cos(a+t*.6)*w*.055*q-w*.03,Y+sin(a*2+t*1.3)*h*.15*q,h*.062,(R(i+4)-.5)*.5+.2*sin(t*5+i),t*1.6,'#3d7592','#f4fbf2')}
 // 流線
 const flow=(q,o)=>{c.beginPath();for(let i=0;i<=30;i++){const x=L(1.75,-1.8,i/30),b=Math.exp(-x*x*1.6);let y=q*(o+b*(27-o*.32)*(1+.12*b));if(x<.35)y+=(1-s.k)*sin(i*1.5+s.f*22+o)*C(.35-x,0,1)*13;c.lineTo(X+x*100*S,Y+y*S)}c.stroke()};c.lineCap='round';for(const q of [-1,1])for(const o of [9,20,33]){c.strokeStyle=`rgba(${L(255,200,s.k)|0},${L(215,250,s.k)|0},${L(190,255,s.k)|0},.6)`;c.lineWidth=h*.007;c.setLineDash([w*.06,w*.022]);c.lineDashOffset=-s.f*w*.8;flow(q,o)}c.setLineDash([]);
 // 沒收鰭時的亂流漩渦
 if(s.k<.95)for(let i=0;i<9;i++){const u=(s.f*.9+i/9)%1,q=i%2?1:-1,x=X+(24-u*150)*S,y=Y+q*(46+u*12+R(i)*10)*S,r=h*.052*(.35+u*.8),al=(1-s.k)*sin(u*PI);c.strokeStyle=`rgba(255,240,225,${al*.85})`;c.lineWidth=h*.008;c.beginPath();for(let j=0;j<18;j++){const a=j*.5*q-s.f*9,z=r*(1-j/20);c.lineTo(x+cos(a)*z,y+sin(a)*z)}c.stroke()}
 c.save();c.translate(X,Y);c.rotate(-.02);c.scale(S,S);s.tf=(s.tf||0)+d*(4+s.v*9);tuna(c,s.tf/6,{sp:6,fold:s.k});c.restore();
 T(c,s.k>.5?'鰭收平，水滑過去':'鰭豎著，水打轉',w*.5,h*.1,h*.056,s.k>.5?'#d6fbff':'#ffe2cf');vig(c,w,h,.3)}
function tunaDive(c,w,h,t,m,s){const d=tick(s,t);aim(s,m,w*.5,h*(.5-.34*cos(t*.5)),d,2);const k=C((s.py-h*.14)/(h*.7),0,1);s.c=ease(s.c||0,k,d,.9);s.hh=ease(s.hh||0,k,d,2.4);
 // 熱像儀視角
 c.fillStyle=lg(c,0,0,0,h,[mix([74,190,150],[30,46,140],k),mix([30,130,150],[24,20,104],k),mix([24,80,140],[14,6,56],k)]);c.fillRect(0,0,w,h);for(let i=0;i<14;i++){const y=((R(i)*h*1.3-k*h*1.1-t*4)%(h*1.3)+h*1.3)%(h*1.3)-h*.15;c.strokeStyle=`rgba(${k>.5?'110,120,255':'150,255,205'},.11)`;c.lineWidth=h*(.03+.05*R(i+4));c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+h*.06*sin(t*.4+i),w*.7,y-h*.06*sin(t*.5+i),w,y);c.stroke()}
 const X=w*.52,Y=h*.42,S=w*.0033;
 // 對照：普通魚，跟海水同溫
 const cold=[mix([70,190,140],[52,60,170],s.hh),mix([150,230,150],[96,110,214],s.hh)];for(let i=0;i<4;i++)minnow(c,w*(.26+.17*i)+w*.015*sin(t+i),h*(.79+.05*sin(i*2.1)),h*.105,.05*sin(t*2+i),t*.6,cold[0],cold[1]);
 G(c,X,Y,w*.4,'255,120,60',.26);c.save();c.translate(X,Y);c.rotate(C((s.py-(s.oy==null?s.py:s.oy))*.012,-.28,.28));s.oy=ease(s.oy==null?s.py:s.oy,s.py,d,2);c.scale(S,S);tuna(c,t,{sp:5,fold:.4});const wv=tw(t,5);
 c.save();hull(c,TP,wv);c.clip();c.fillStyle=lg(c,0,-28,0,28,[mix([90,110,190],[70,40,160],k),'#c9345c','#ff9a34','#e8453f',mix([90,120,190],[70,40,160],k)]);c.globalAlpha=.86;c.fillRect(-90,-40,200,80);c.globalAlpha=1;c.globalCompositeOperation='lighter';const pu=.8+.2*sin(t*5);G(c,8,0,46,'255,190,60',.8*pu);G(c,-28,0,28,'255,130,40',.55*pu);c.globalCompositeOperation='source-over';
  for(let i=0;i<18;i++){const x=52-i*6;c.strokeStyle='rgba(255,240,170,.28)';c.lineWidth=1;c.beginPath();c.moveTo(x-4,-22+wv(x));c.lineTo(x+3,wv(x));c.lineTo(x-4,22+wv(x));c.stroke()}c.restore();
 // 心臟跟著變冷
 const b=1+.14*Math.pow(abs(sin(t*L(5,2,s.hh))),3);c.save();c.translate(51,11);c.scale(b,b);G(c,0,0,15,'10,10,40',.65);c.fillStyle=mix([255,160,80],[88,168,255],s.hh);c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-11,-1,-6,-9,0,-3.5);c.bezierCurveTo(6,-9,11,-1,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(-3,-2.4,1.3,0,TAU);c.fill();c.restore();eye(c,81,-2.6,3.6,['#ffe9b0','#c2542f'],.6);c.restore();
 // 熱像儀外框與色階
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;for(const a of [0,1])for(const e of [0,1]){const x=w*(a?.965:.035),y=h*(e?.95:.05),q=h*.06;c.beginPath();c.moveTo(x+(a?-q:q),y);c.lineTo(x,y);c.lineTo(x,y+(e?-q:q));c.stroke()}
 c.fillStyle=lg(c,0,h*.25,0,h*.62,['#fff0a0','#ff8a30','#c9345c','#5a3bb0','#26206e']);c.fillRect(w*.925,h*.25,w*.02,h*.37);T(c,'熱',w*.935,h*.205,h*.036);T(c,'冷',w*.935,h*.665,h*.036);
 T(c,k>.55?'水冰了，身體還是熱的':'暖水層',w*.5,h*.095,h*.052);if(s.hh>.55)T(c,'只有心臟變冷',X+S*51,Y+S*48,h*.04,'#a9d6ff');T(c,'普通魚：跟海水同溫',w*.5,h*.93,h*.038,'#d5e2ff')}

/* ═════ 翻車魨 ═════ */
const MB=[[91,1],[84,-13],[66,-30],[38,-44],[4,-51],[-30,-49],[-56,-41],[-68,-20],[-71,4],[-67,27],[-54,43],[-26,51],[8,50],[42,41],[68,26],[85,12],[91,6]];
function mola(c,t,o={}){const sp=o.sp||2.2,am=o.amp||1,f=sin(t*sp)*am,g=sin(t*sp-.8)*am,cv=o.clav==null?1:o.clav,tn=o.tint;
 const F=(q)=>{const y=q*47;c.save();c.translate(-34,y);c.transform(1,0,-q*f*-.16,1-.1*abs(f)*.6,0,0);c.fillStyle=lg(c,0,0,-14,q*46,['#8da0a8','#64798a','#3f566c']);c.beginPath();c.moveTo(20,-q*6);c.bezierCurveTo(13,q*12,0,q*32,-13+g*5,q*46);c.quadraticCurveTo(-21+g*5,q*47,-20+g*3,q*38);c.bezierCurveTo(-18,q*20,-20,q*4,-25,-q*8);c.closePath();c.fill();c.strokeStyle='rgba(220,235,240,.28)';c.lineWidth=1;c.beginPath();for(let i=0;i<8;i++){const x=15-i*5;c.moveTo(x,-q*2);c.quadraticCurveTo(x*.4-5,q*20,-15+g*5+(3-i)*.7,q*(43-i*1.4))}c.stroke();c.strokeStyle='rgba(235,248,250,.5)';c.lineWidth=1.3;c.beginPath();c.moveTo(19,-q*2);c.bezierCurveTo(13,q*12,0,q*32,-13+g*5,q*46);c.stroke();c.restore()};F(-1);F(1);
 // 舵鰭：波浪邊
 if(cv>0){c.fillStyle=lg(c,-60,0,-92,0,['#94a6ad','#7a8e9b','#50677b']);c.beginPath();c.moveTo(-52,-44);const N=8;for(let i=0;i<=N;i++){const a=-1.32+i/N*2.64,rx=(17+7*cv)+3*sin(i*1.2+t*sp-1),x=-60-cos(a)*rx,y=sin(a)*46;const a2=-1.32+(i+.5)/N*2.64;if(i<N)c.quadraticCurveTo(x-1,y,-60-cos(a2)*(rx+3.5),sin(a2)*46);else c.lineTo(x,y)}c.lineTo(-52,45);c.closePath();c.fill();c.strokeStyle='rgba(225,238,242,.25)';c.lineWidth=1;c.beginPath();for(let i=0;i<11;i++){const a=-1.1+i*.22;c.moveTo(-62,sin(a)*43);c.lineTo(-61-cos(a)*21,sin(a)*45)}c.stroke()}
 B(c,MB,true);c.fillStyle=lg(c,10,-52,0,52,['#5e7484','#8ea1a9','#c3cbc8','#e6e4d8','#b7bdb8','#7f919b']);c.fill();c.save();c.clip();
 // 粗砂紙般的皮與斑塊
 for(let i=0;i<30;i++){const x=85-R(i)*155,y=(R(i+40)-.5)*96,r=5+R(i+9)*13;G(c,x,y,r,i%3?'244,244,232':'62,86,104',i%3?.32:.22)}
 c.fillStyle='rgba(248,250,242,.6)';for(let i=0;i<54;i++){c.beginPath();c.ellipse(70-R(i+100)*138,-44+R(i+140)*70,.7+R(i)*1.9,.6+R(i+3)*1.2,R(i)*3,0,TAU);c.fill()}
 c.fillStyle='rgba(54,76,94,.35)';for(let i=0;i<44;i++){c.beginPath();c.arc(76-R(i+200)*146,(R(i+240)-.5)*92,.5+R(i)*1.1,0,TAU);c.fill()}
 c.strokeStyle='rgba(60,82,98,.22)';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-50+i*3,-38+i*16);c.quadraticCurveTo(-10,-34+i*17,30,-24+i*13);c.stroke()}
 c.strokeStyle='rgba(240,250,250,.38)';c.lineWidth=7;c.beginPath();c.moveTo(82,-13);c.quadraticCurveTo(40,-46,-10,-49);c.quadraticCurveTo(-40,-49,-58,-39);c.stroke();c.strokeStyle='rgba(30,52,74,.25)';c.lineWidth=11;c.beginPath();c.moveTo(78,22);c.quadraticCurveTo(30,54,-30,52);c.stroke();
 if(tn){c.fillStyle=tn;c.fillRect(-100,-60,200,120)}c.restore();B(c,MB,true);c.strokeStyle='rgba(48,70,88,.6)';c.lineWidth=1.2;c.stroke();
 c.strokeStyle='rgba(70,92,106,.45)';c.lineWidth=1.6;c.beginPath();c.moveTo(-60,-38);c.quadraticCurveTo(-69,2,-59,40);c.stroke();
 // 鰓孔、胸鰭、臉
 c.fillStyle='rgba(34,48,62,.75)';c.beginPath();c.ellipse(38,-1,2.4,5,.1,0,TAU);c.fill();const pf=sin(t*5)*.35;c.save();c.translate(33,1);c.rotate(.15+pf*.4);c.scale(.75+.25*cos(t*5),1);fin(c,[1,-6],[-10,-17],[-20,-10],[-24,3],[0,7],'#93a5ad','#566d80',7,'rgba(235,245,248,.35)');c.restore();
 eye(c,65,-9,o.happy?0.01:5.6,['#e8d9a4','#6b5836'],.62);if(o.happy){c.strokeStyle='#22303e';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.arc(65,-7,5,PI*1.12,PI*1.88);c.stroke()}else{c.strokeStyle='rgba(60,80,94,.5)';c.lineWidth=1.2;c.beginPath();c.arc(65,-9,8.4,PI*1.05,PI*1.75);c.stroke()}
 const mo=o.eat||0;c.fillStyle='#f3ead4';c.beginPath();c.ellipse(90,3.5,4,5.4+mo*2,0,0,TAU);c.fill();c.fillStyle='#3a2430';c.beginPath();c.ellipse(92,3.8,2.4,2.8+mo*2.8+.4*sin(t*2),0,0,TAU);c.fill();c.strokeStyle='rgba(84,92,96,.7)';c.lineWidth=1.2;c.beginPath();c.arc(89,3.8,8,1.9,4.4);c.stroke()}
function siph(c,x,y,l,t,sd,a=1){c.save();c.globalAlpha=a;c.lineCap='round';const P=[];for(let i=0;i<=10;i++)P.push([x+sin(t*.8+i*.55+sd)*l*.07,y+i*l*.1]);G(c,x,y+l*.45,l*.5,'120,210,255',.2);c.strokeStyle='rgba(255,196,170,.8)';c.lineWidth=l*.02;B(c,P);c.stroke();for(let i=0;i<=10;i++){const p=P[i];if(i<4){c.fillStyle='rgba(210,245,255,.55)';for(const q of [-1,1]){c.beginPath();c.ellipse(p[0]+q*l*.042,p[1],l*.05,l*.036,q*.5,0,TAU);c.fill()}c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(p[0]-l*.05,p[1]-l*.013,l*.009,0,TAU);c.fill()}else{c.strokeStyle='rgba(255,170,150,.55)';c.lineWidth=l*.009;for(const q of [-1,1]){c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]+q*l*.06,p[1]+l*.03,p[0]+q*l*(.07+.02*sin(t*2+i)),p[1]+l*.13);c.stroke()}G(c,p[0],p[1],l*.05,'255,190,150',.75)}}c.restore()}
function molaWarm(c,w,h,t,m,s){const d=tick(s,t);aim(s,m,w*.45,h*(.5-.33*cos(t*.5)),d,1.8);const Y=C(s.py,h*.24,h*.78),k=C((Y-h*.24)/(h*.54),0,1);s.w=C((s.w==null?1:s.w)+d*(k>.5?-.16*k:.42*(1-k)),0,1);
 sea(c,w,h,t,{c:['#ffe9a8','#7fdccb','#2a9db8','#10527f','#0a2a58','#071638'],ray:.24,sx:.62,sun:'255,240,180',flow:5});G(c,w*.62,-h*.02,h*.34,'255,244,190',.9);
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=h*.008;c.beginPath();for(let i=0;i<=40;i++)c.lineTo(w*i/40,h*.045+h*.01*sin(i*.7+t*1.6)+h*.006*sin(i*1.5-t*2));c.stroke();
 if(!s.f){s.f=[];for(let i=0;i<6;i++)s.f.push({x:w*(.24+.135*i),y:h*(.66+.08*R(i+3)),q:0});s.n=0}
 const S=h*.0025,X=C(s.px,w*.3,w*.72),mx=X+92*S,my=Y+4*S;let ea=0;for(let i=0;i<6;i++){const p=s.f[i];p.q=max(0,p.q-d*.22);const D=hyp(p.x-mx,p.y+h*.06-my);if(p.q<=0&&D<h*.13){ea=1;p.e=(p.e||0)+d;if(p.e>.35){p.q=1;p.e=0;s.n++}}if(p.q<.5)siph(c,p.x,p.y+h*.02*sin(t*.7+i),h*.19,t,i*2,1-p.q*2)}
 s.ea=ease(s.ea||0,ea?1:.1,d,8);G(c,X,Y,h*.4,s.w>.5?'255,214,130':'90,150,255',.22);c.save();c.translate(X,Y);c.rotate(C((Y-(s.oy==null?Y:s.oy))*.012,-.4,.4)-(1-smooth(0,.16,k))*.1);s.oy=ease(s.oy==null?Y:s.oy,Y,d,2);c.scale(S,S);mola(c,t,{eat:s.ea,tint:s.w>.5?`rgba(255,190,80,${(s.w-.5)*.42})`:`rgba(50,110,220,${(.5-s.w)*.75})`,sp:2.6});c.restore();
 if(s.w<.4)for(let i=0;i<3;i++){c.strokeStyle=`rgba(200,230,255,${(.4-s.w)*1.8})`;c.lineWidth=h*.006;for(const q of [-1,1]){c.beginPath();const x=X+q*h*(.31+.02*i)+sin(t*26)*2;c.moveTo(x,Y-h*.07+i*h*.05);c.quadraticCurveTo(x+q*h*.015,Y-h*.055+i*h*.05,x,Y-h*.04+i*h*.05);c.stroke()}}
 thermo(c,w*.93,h*.26,h*.42,s.w,s.w>.5?'#ff8a3d':'#58acff');T(c,'體溫',w*.93,h*.2,h*.036);T(c,k<.3?'曬暖了再下去':s.w<.3?'冷到了，快上去':k>.6?'開飯：管水母':'出發找吃的',w*.45,h*.93,h*.054,'#fff');vig(c,w,h,.22)}
function molaGrow(c,w,h,t,m,s){const d=tick(s,t);aim(s,m,w*(.5-.36*cos(t*.5)),h*.5,d,3);const k=C((s.px-w*.14)/(w*.72),0,1);s.v=ease(s.v||1,m.down?2.6:1,d,3);s.f=(s.f||0)+d*s.v;
 sea(c,w,h,t,{c:['#ffd9b0','#f0a99a','#7e8fb8','#2f5f92','#123a68'],ray:.13,sx:.8,sun:'255,235,200',flow:12,hill:['#5a7aa8','#36598c','#17365f'],seed:52});
 const S=h*L(.0016,.0033,smooth(0,1,k)),X=w*.5,Y=h*.47,tail=1-smooth(.12,.62,k);
 // 後方渦流
 for(let i=0;i<6;i++){const u=(s.f*.35+i/6)%1,q=i%2?1:-1;c.strokeStyle=`rgba(255,248,235,${sin(u*PI)*.5*smooth(.4,.8,k)*(s.v-.4)})`;c.lineWidth=h*.007;c.beginPath();for(let j=0;j<16;j++){const a=j*.5*q+t*3*q,z=h*.05*(.5+u)*(1-j/18);c.lineTo(X-(95+u*70)*S+cos(a)*z,Y+q*(46+u*18)*S+sin(a)*z)}c.stroke()}
 c.save();c.translate(X,Y);c.rotate(.035*sin(s.f*2.2));
 c.scale(S,S);
 if(tail>.02){const q=sin(t*7)*6*tail;c.save();c.translate(-66,2);c.scale(.25+tail*.95,.3+tail*.9);c.fillStyle=lg(c,0,0,-44,0,['#8fa2aa','#ffd59a','#f49a62']);c.beginPath();c.moveTo(8,-12);c.bezierCurveTo(-12,-12,-26,-26+q,-44,-31+q);c.quadraticCurveTo(-34,q,-44,31+q);c.bezierCurveTo(-26,26+q,-12,12,8,12);c.fill();c.strokeStyle='rgba(255,250,235,.55)';c.lineWidth=1.2;c.beginPath();for(let i=-4;i<=4;i++){c.moveTo(-4,i*2.4);c.quadraticCurveTo(-20,i*4+q*.4,-38,i*6.6+q)}c.stroke();c.restore()}
 mola(c,s.f,{sp:3.4,amp:.5+k*.8,clav:smooth(.3,.8,k)});
 if(k>.75)for(const q of [-1,1]){const a=sin(s.f*3.4);c.strokeStyle=`rgba(255,250,225,${(k-.75)*3.4})`;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.arc(-46,q*70,25,q>0?1.0:-1.9,q>0?1.9:-1.0);c.stroke();const e=a>0?1:-1,an=q>0?(e>0?1.0:1.9):(e>0?-1.0:-1.9),x=-46+cos(an)*25,y=q*70+sin(an)*25;c.beginPath();c.moveTo(x-e*5,y-5);c.lineTo(x+e*2,y);c.lineTo(x-e*5,y+5);c.stroke()}c.restore();
 // 成長滑軌
 const bx=w*.14,bw=w*.72,by=h*.86;c.lineCap='round';c.strokeStyle='rgba(8,28,54,.45)';c.lineWidth=h*.022;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+bw,by);c.stroke();c.strokeStyle=lg(c,bx,0,bx+bw,0,['#ffd59a','#d3e4e4']);c.lineWidth=h*.011;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+bw*k,by);c.stroke();G(c,bx+bw*k,by,h*.06,'255,240,200',.7);c.fillStyle='#fffaf0';c.beginPath();c.arc(bx+bw*k,by,h*.021,0,TAU);c.fill();T(c,'剛孵出不久',bx,by+h*.066,h*.036);T(c,'長大',bx+bw,by+h*.066,h*.036);
 T(c,k<.25?'這時還有小尾鰭':k<.66?'尾鰭停在原地沒長':'改用上下兩片鰭划',w*.5,h*.085,h*.054);vig(c,w,h,.22)}
function gull(c,x,y,S,t,fly,pk){c.save();c.translate(x,y);c.scale(S,S);const f=sin(t*9)*fly;if(fly<.4){c.strokeStyle='#f0a04a';c.lineWidth=2;c.beginPath();c.moveTo(-3,10);c.lineTo(-3,20);c.moveTo(4,10);c.lineTo(4,20);c.stroke()}
 if(fly>.4){c.fillStyle='#9fb0bf';c.beginPath();c.moveTo(6,-4);c.bezierCurveTo(0,-18-f*16,-6,-28-f*20,-20,-34-f*22);c.bezierCurveTo(-18,-20-f*8,-14,-8,-10,0);c.fill()}
 c.fillStyle=lg(c,0,-12,0,13,['#ffffff','#f4f6f6','#b9c9d6']);c.beginPath();c.moveTo(-34,2);c.bezierCurveTo(-18,-12,4,-15,15,-9);c.bezierCurveTo(20,4,4,14,-8,12);c.bezierCurveTo(-20,10,-28,6,-34,2);c.fill();
 const hx=16+pk*11,hy=-15+pk*20;c.lineWidth=12;c.lineCap='round';c.strokeStyle='#fbfcfb';c.beginPath();c.moveTo(8,-4);c.quadraticCurveTo(14+pk*5,-12+pk*6,hx,hy);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(hx,hy,8,0,TAU);c.fill();c.save();c.translate(hx,hy);c.rotate(pk*1.0);c.fillStyle='#f5b63a';c.beginPath();c.moveTo(6,-3);c.quadraticCurveTo(17,-3,19,3);c.quadraticCurveTo(11,3,6,3.4);c.fill();c.fillStyle='#d9492f';c.beginPath();c.arc(14,1.6,1.3,0,TAU);c.fill();eye(c,2.5,-2,1.9,['#f8e27a','#9a7a28'],.55);c.restore();
 c.fillStyle=lg(c,-20,-10,-10,10,['#aebdca','#7f93a6']);if(fly>.4){c.beginPath();c.moveTo(8,-6);c.bezierCurveTo(4,-20-f*18,-2,-34-f*24,-12,-44-f*26);c.bezierCurveTo(-18,-28-f*10,-20,-10,-14,2);c.fill();c.fillStyle='#27323e';c.beginPath();c.moveTo(-12,-44-f*26);c.lineTo(-7,-34-f*20);c.lineTo(-16,-28-f*13);c.fill()}else{c.beginPath();c.moveTo(6,-8);c.bezierCurveTo(-8,-13,-26,-4,-40,2);c.bezierCurveTo(-24,9,-4,8,6,-8);c.fill();c.fillStyle='#27323e';c.beginPath();c.moveTo(-26,0);c.lineTo(-42,2);c.lineTo(-27,5);c.fill()}c.restore()}
function molaSpa(c,w,h,t,m,s){const d=tick(s,t);if(!s.b){s.b=[];for(let i=0;i<9;i++)s.b.push({x:-50+R(i+3)*98,y:-30+R(i+13)*56,q:0});s.n=0;s.k=0;s.pk=0}
 // 天空
 c.fillStyle=lg(c,0,0,0,h*.46,['#6fc3e6','#bfe6ea','#fff0c9','#ffd9a4']);c.fillRect(0,0,w,h*.5);G(c,w*.8,h*.16,h*.4,'255,248,205',.95);c.fillStyle='#fffdf0';c.beginPath();c.arc(w*.8,h*.16,h*.05,0,TAU);c.fill();for(let i=0;i<5;i++){const x=((R(i)*w*1.3+t*4)%(w*1.3))-w*.15,y=h*(.08+.2*R(i+4));for(let j=0;j<4;j++)G(c,x+j*w*.04,y+R(j+i)*h*.02,h*.07*(.7+R(i+j)),'255,255,255',.7)}
 c.fillStyle=lg(c,0,h*.38,0,h,['#8fd8d2','#35a6b8','#15709a','#0b426f']);c.beginPath();c.moveTo(0,h);for(let i=0;i<=30;i++)c.lineTo(w*i/30,h*.4+h*.008*sin(i*.9+t*1.4));c.lineTo(w,h);c.fill();
 c.lineCap='round';for(let i=0;i<34;i++){const y=h*(.42+.55*R(i+4)),x=R(i)*w+w*.02*sin(t*.7+i),l=w*(.02+.06*(y/h-.35));c.strokeStyle=i%3?'rgba(255,250,215,.32)':'rgba(8,70,110,.25)';c.lineWidth=h*.007;c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-h*.008,x+l,y);c.stroke()}
 const X=w*.5,Y=h*.63+h*.012*sin(t*1.2),S=w*.0037,sy=.56;s.jy=ease(s.jy||0,s.pk>.3?1:0,d,9);
 c.fillStyle='rgba(6,60,96,.35)';c.beginPath();c.ellipse(X-w*.01,Y+h*.055,S*96,S*40,0,0,TAU);c.fill();
 const cl=s.b.filter(b=>b.q<=0).length;c.save();c.translate(X,Y);c.rotate(-.05+.025*sin(t*1.2));c.scale(S,S*sy);mola(c,t,{sp:1.3,amp:.6,happy:s.pk>.2||cl<3});
 // 寄生蟲
 for(const b of s.b){if(b.q>0){b.q-=d;if(b.q>9){const k=10-b.q;c.strokeStyle=`rgba(255,250,200,${1-k})`;c.lineWidth=2;for(let i=0;i<6;i++){const a=i/6*TAU;c.beginPath();c.moveTo(b.x+cos(a)*(5+k*8),b.y+sin(a)*(8+k*12));c.lineTo(b.x+cos(a)*(9+k*12),b.y+sin(a)*(13+k*17));c.stroke()}}continue}
  c.save();c.translate(b.x,b.y);c.scale(1,1.6);c.strokeStyle='#5c2132';c.lineWidth=1.6;c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-8,3*sin(t*5+b.x),-13,2*sin(t*5+b.x-1));c.moveTo(-2,1);c.quadraticCurveTo(-7,4+3*sin(t*5+b.x),-12,5);c.stroke();c.fillStyle=rg(c,1,-1,0,5,['#ffb0a0','#c94a56','#7d2438']);c.beginPath();c.ellipse(1,0,5,3.6,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(3,-1.4,1,0,TAU);c.fill();c.restore()}c.restore();
 // 水漫過邊緣
 c.strokeStyle='rgba(240,255,252,.75)';c.lineWidth=h*.008;for(let i=0;i<3;i++){c.globalAlpha=.75-i*.24;c.beginPath();c.ellipse(X-w*.005,Y+h*.012,S*(99+i*9+3*sin(t*1.5+i)),S*(37+i*6),-.05,.15,PI-.2);c.stroke()}c.globalAlpha=1;
 // 海鷗
 let tg=s.b.find(b=>b.q<=0)||s.b[0];aim(s,m,X+tg.x*S-h*.06,Y+tg.y*S*sy-h*.02,d,m.inside?6:2.6);let best=null,bd=h*.095;for(const b of s.b)if(b.q<=0){const D=hyp(X+b.x*S-s.px-h*.05,Y+b.y*S*sy-s.py-h*.01);if(D<bd){bd=D;best=b}}
 if(best&&s.pk<=0){s.pk=1;s.t=best}if(s.pk>0){s.pk-=d*2.6;if(s.pk<.5&&s.t){s.t.q=10;s.t=null;s.n++}}const on=s.py>h*.42;gull(c,s.px,s.py-h*.045,h*.0031,t,on?0:1,s.pk>0?sin(C(s.pk,0,1)*PI):0);
 if(!on)gull(c,w*.13,h*.2,h*.0016,t+1,1,0);T(c,cl?`挑掉 ${s.n} 隻`:'清爽了',w*.5,h*.92,h*.054)}

/* ═════ 鸚鵡螺 ═════ */
const NX=-28,NY=-14,nr=f=>82*Math.exp(-.175*f),np=(f,k=1)=>[NX+cos(.87+f)*nr(f)*k,NY+sin(.87+f)*nr(f)*k];
function shellPath(c){c.beginPath();for(let i=0;i<=42;i++){const p=np(5.05*i/42);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}const a=np(5.05),b=np(0);c.bezierCurveTo(a[0]+4,a[1]+18,b[0]-20,b[1]-34,b[0],b[1]);c.closePath()}
const FL=[];for(let i=0;i<17;i++)FL.push(1.35+i*.235);
function shell(c,t){shellPath(c);c.fillStyle=rg(c,-46,-34,6,92,['#fffdf4','#fbf1de','#ecd9bd','#b99a80']);c.fill();c.save();c.clip();
 // 生長線
 c.strokeStyle='rgba(150,110,80,.17)';c.lineWidth=.8;for(let i=0;i<40;i++){const f=.08+i*.125,a=np(f),b=np(f+.55,.62),e=np(f+.75,.16);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(b[0],b[1],e[0],e[1]);c.stroke()}
 // 火焰紋
 FL.forEach((f,i)=>{const w0=.075+.035*R(i),len=.2+.3*R(i+5)+(i%3==0?.12:0),a=np(f-w0,1.02),b=np(f+w0,1.02),q1=np(f+.16,.8),q2=np(f+.34,.78),e=np(f+.42,1-min(.86,len+.32));c.fillStyle=lg(c,a[0],a[1],e[0],e[1],['#8e3a1f','#b9552b','#d98a50']);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(q1[0],q1[1],e[0],e[1]);c.quadraticCurveTo(q2[0],q2[1],b[0],b[1]);c.fill()});
 // 臍部暗凹
 G(c,NX+3,NY+2,15,'70,40,30',.65);c.strokeStyle='rgba(120,74,50,.5)';c.lineWidth=1.4;c.beginPath();for(let i=0;i<=14;i++){const p=np(5.4+i*.4);c.lineTo(p[0],p[1])}c.stroke();
 // 光影
 c.strokeStyle='rgba(60,34,44,.22)';c.lineWidth=15;c.beginPath();for(let i=0;i<=20;i++){const p=np(.1+i*.12,.95);c.lineTo(p[0],p[1])}c.stroke();G(c,-52,-42,30,'255,255,250',.75);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.lineCap='round';c.beginPath();for(let i=0;i<=12;i++){const p=np(2.7+i*.1,.86);c.lineTo(p[0],p[1])}c.stroke();
 c.restore();shellPath(c);c.strokeStyle='rgba(96,52,36,.7)';c.lineWidth=1.3;c.stroke()}
const SP=.3,F0=1.75,NC=26;
function cell(c,i){const f=F0+i*SP,g=f+SP;c.beginPath();let p=np(f);c.moveTo(p[0],p[1]);for(let j=1;j<=3;j++){p=np(f+SP*j/3);c.lineTo(p[0],p[1])}const q=np(g+.28,.62),e=np(g+TAU*.985);c.quadraticCurveTo(q[0],q[1],e[0],e[1]);for(let j=2;j>=0;j--){p=np(f+TAU*.985+SP*j/3);c.lineTo(p[0],p[1])}const q2=np(f+.28,.62),b=np(f);c.quadraticCurveTo(q2[0],q2[1],b[0],b[1]);c.closePath()}
function shellCut(c,t,o){shellPath(c);c.fillStyle=lg(c,-80,-60,20,50,['#fff6e8','#e7cdb8','#8c5f58']);c.fill();c.save();c.clip();
 // 住室
 c.fillStyle=rg(c,10,14,4,64,['#d98a72','#a4524e','#5d2b3c']);c.beginPath();const a=np(F0);c.moveTo(a[0],a[1]);const q=np(F0+.28,.62),e=np(F0+TAU*.985);c.quadraticCurveTo(q[0],q[1],e[0],e[1]);c.lineTo(40,-30);c.lineTo(60,70);c.lineTo(0,75);c.closePath();c.fill();
 for(let i=NC-1;i>=0;i--){cell(c,i);const p=np(F0+i*SP+.2,.7),r=nr(F0+i*SP);c.fillStyle=rg(c,p[0]-r*.1,p[1]-r*.1,0,r*.6,['#fffdf6','#ffe9dc','#cfd8ee','#a99ac4']);c.fill();const lv=C((o.fill||0)*7-i,0,1);if(lv>.01&&i<8){c.save();c.clip();const R0=r*.42;c.fillStyle='rgba(38,150,205,.82)';const y=p[1]+R0*(1-2*lv);c.beginPath();c.moveTo(p[0]-60,p[1]+60);for(let j=0;j<=10;j++)c.lineTo(p[0]-60+j*12,y+sin(t*3+j+i)*.9);c.lineTo(p[0]+60,p[1]+60);c.fill();c.fillStyle='rgba(215,250,255,.6)';c.fillRect(p[0]-60,y-.8,120,1.4);c.restore();cell(c,i)}c.strokeStyle='#a8705a';c.lineWidth=max(.4,1.7-i*.06);c.stroke()}
 // 體管
 c.lineCap='round';for(const [w0,col] of [[4.2,'#7d2f2a'],[2.6,'#ff9a5a']]){c.beginPath();for(let i=0;i<=46;i++){const f=F0-.12+i*.14,p=np(f,.62);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.strokeStyle=col;c.lineWidth=w0;c.stroke()}
 if(o.pump>.05)for(let i=0;i<9;i++){const u=(t*.7+i/9)%1,p=np(F0+2.2*(1-u),.62);c.fillStyle=`rgba(150,235,255,${o.pump})`;c.beginPath();c.arc(p[0],p[1],1.8,0,TAU);c.fill()}
 c.restore();shellPath(c);c.strokeStyle='#8a4a34';c.lineWidth=3;c.stroke();c.strokeStyle='rgba(255,240,220,.75)';c.lineWidth=1;c.stroke()}
function tentacle(c,x,y,a,l,w,t,ph,col,hi){const b=sin(t*1.7+ph)*.28,g=sin(t*1.7+ph-1.2)*.5,x1=x+cos(a)*l*.45,y1=y+sin(a)*l*.45,x2=x+cos(a+b)*l*.78,y2=y+sin(a+b)*l*.78,x3=x+cos(a+b*.7+g*.35)*l,y3=y+sin(a+b*.7+g*.35)*l;c.lineCap='round';for(let k=0;k<2;k++){c.strokeStyle=k?hi:col;c.lineWidth=k?w*.36:w;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x1,y1,x2,y2,x3,y3);c.stroke()}}
function naut(c,t,o={}){const ex=o.ext==null?.55:o.ext,br=sin(t*2.4);
 // 後排觸手
 for(let i=0;i<13;i++){const a=-.55+i/12*1.75+.08*sin(i*3);tentacle(c,30+R(i)*5,4+i*2.1,a,(24+R(i+4)*20)*(.6+ex*.75),3.4,t,i*1.3,'#a86a55','rgba(255,214,190,.55)')}
 // 漏斗
 c.fillStyle=lg(c,20,34,46,50,['#f4d8c4','#b77a68']);c.beginPath();c.moveTo(14,32);c.quadraticCurveTo(36,32,44+br*2,42);c.lineTo(41+br*2,50+br);c.quadraticCurveTo(26,50,16,46);c.fill();c.strokeStyle='rgba(100,50,46,.5)';c.lineWidth=1;c.stroke();c.fillStyle='#4b2430';c.beginPath();c.ellipse(42.5+br*2,46+br*.5,2,4.4+br*.6,-.25,0,TAU);c.fill();
 // 臉
 c.fillStyle=lg(c,0,-20,20,46,['#d9a588','#f3dcc8','#c89078']);c.beginPath();c.moveTo(-4,-26);c.bezierCurveTo(28,-24,46,-4,43,16);c.bezierCurveTo(42,32,30,44,14,48);c.lineTo(-6,40);c.fill();
 o.cut?shellCut(c,t,o):shell(c,t);
 // 頭巾：蓋住殼口的硬皮
 c.fillStyle=lg(c,10,-36,30,6,['#d2733f','#a84a28','#6f2c20']);const hd=()=>{c.beginPath();c.moveTo(-3,-31);c.bezierCurveTo(14,-41,38,-30,49,-8);c.bezierCurveTo(52,0,45,5,38,3);c.bezierCurveTo(28,-3,20,-2,13,1);c.bezierCurveTo(4,-6,-1,-18,-3,-31)};hd();c.fill();c.save();c.clip();c.fillStyle='rgba(255,226,190,.55)';for(let i=0;i<26;i++){c.beginPath();c.ellipse(R(i+1)*50,-34+R(i+31)*36,.8+R(i)*1.7,.7+R(i+2)*1.1,.5,0,TAU);c.fill()}c.strokeStyle='rgba(255,222,180,.5)';c.lineWidth=4;c.beginPath();c.moveTo(0,-32);c.bezierCurveTo(16,-39,36,-28,46,-9);c.stroke();c.restore();hd();c.strokeStyle='rgba(74,26,22,.7)';c.lineWidth=1.2;c.stroke();
 // 針孔眼：沒有水晶體
 c.fillStyle='rgba(80,34,34,.4)';c.beginPath();c.ellipse(24,13,11,10.4,0,0,TAU);c.fill();c.fillStyle=rg(c,21,9,1,11,['#fff3df','#e0b594','#9a604e']);c.beginPath();c.ellipse(24,12.4,9.6,9.2,0,0,TAU);c.fill();c.strokeStyle='rgba(96,48,42,.7)';c.lineWidth=1.1;c.stroke();c.fillStyle='#1a0c14';c.beginPath();c.ellipse(26,12.4,3.1,3.7,0,0,TAU);c.fill();c.strokeStyle='#1a0c14';c.lineWidth=1.3;c.beginPath();c.moveTo(26,15);c.lineTo(25,21);c.stroke();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(20.6,8.4,1.9,0,TAU);c.fill();
 for(let i=0;i<11;i++){const a=-.4+i/10*1.45;tentacle(c,37-abs(i-4)*.6,5+i*2.7,a,(30+R(i+44)*26)*(.5+ex*.85),3.8,t,i*1.9+.7,'#d99a7c','rgba(255,240,222,.75)')}}
function reefWall(c,w,h,t,cs,sd){for(let q=0;q<2;q++){c.beginPath();c.moveTo(q?w:0,0);for(let i=0;i<=12;i++){const y=h*i/12,x=w*(.05+.1*R(i*2.7+sd+q*40)+.1*Math.pow(i/12,3));c.lineTo(q?w-x:x,y)}c.lineTo(q?w:0,h);c.fillStyle=lg(c,q?w:0,0,q?w*.8:w*.2,0,cs);c.fill();for(let i=0;i<9;i++){const y=h*(.12+.1*i),x=w*(.02+.06*R(i+sd+q*9));c.strokeStyle='rgba(180,225,235,.1)';c.lineWidth=h*.012;c.lineCap='round';c.beginPath();c.moveTo(q?w-x:x,y);c.lineTo(q?w-x-w*.04:x+w*.04,y+h*.03);c.stroke()}}}
function nautFloat(c,w,h,t,m,s){const d=tick(s,t),on=m.inside?m.down:sin(t*.75)>0;s.p=ease(s.p||0,on?1:0,d,5);s.f=C((s.f==null?.75:s.f)+d*(on?-.27:.2),.04,1);
 sea(c,w,h,t,{c:['#2d86ac','#1c4f8c','#27306e','#1a1746'],ray:.14,sx:.4,flow:3});reefWall(c,w,h,t,['#141a42','#1d3466','rgba(38,84,134,.9)'],3);
 const S=min(h*.0042,w*.0031),Y=ease(s.y==null?h*.5:s.y,h*L(.36,.64,s.f),d,1.7);s.y=Y;const X=w*.5+w*.01*sin(t*.7);
 G(c,X-S*28,Y-S*14,h*.46,'255,216,186',.2);
 for(let i=0;i<10;i++){const u=(t*.5+i/10)%1,up=on?1:-1;c.strokeStyle=`rgba(220,245,255,${.3*sin(u*PI)})`;c.lineWidth=h*.006;const x=X+(R(i)-.5)*S*230,y=Y+up*(S*70+u*h*.14);c.beginPath();c.moveTo(x,y);c.lineTo(x,y+up*h*.045);c.stroke()}
 c.save();c.translate(X,Y);c.rotate(.05*sin(t*.9));c.scale(S,S);naut(c,t,{cut:1,fill:s.f,pump:s.p,ext:.4});if(s.p>.1)for(let i=0;i<9;i++){const u=(t*.8+i/9)%1;c.fillStyle=`rgba(150,230,255,${(1-u)*s.p*.9})`;c.beginPath();c.arc(48+u*52,46+u*17+4*sin(i*2),2.8*(1-u*.4),0,TAU);c.fill()}c.restore();
 T(c,on?'把水抽掉，變輕':'水滲回來，變重',w*.5,h*.085,h*.055,on?'#ffe9c6':'#bfe9ff');vig(c,w,h,.4)}
function nautCrush(c,w,h,t,m,s){const d=tick(s,t),cyc=(t*.115)%1;aim(s,m,w*.5,h*(cyc<.75?L(.12,.93,smooth(0,.75,cyc)):L(.93,.12,smooth(.75,1,cyc))),d,3);const k=C((s.py-h*.12)/(h*.76),0,1),dep=k*900;
 const st=C((dep-430)/330,0,1);if(dep>800&&!s.x){s.x=.001;s.f=1}if(s.x){s.x+=d;if(dep<560&&s.x>1.1){s.x=0}}s.f=max(0,(s.f||0)-d*2.2);
 sea(c,w,h,t,{c:[mix([64,160,190],[24,28,74],k),mix([28,92,148],[14,12,46],k),mix([20,44,98],[7,4,24],k)],ray:.2*(1-k),flow:3,dust:'rgba(200,225,255,.3)'});reefWall(c,w,h,t,[mix([28,50,92],[10,8,28],k),mix([32,76,126],[16,18,52],k),mix([48,110,156],[24,30,74],k)],11);
 const sh=s.x?0:st*st*h*.008,X=w*.5+sin(t*41)*sh,Y=h*.5+cos(t*37)*sh,S=h*.0041;
 // 海水從四面八方壓來
 for(let i=0;i<14;i++){const a=i/14*TAU+.1,q=(t*.9+R(i))%1,r=S*(150-q*32-st*12);c.save();c.translate(X-S*12+cos(a)*r*1.25,Y+sin(a)*r);c.rotate(a+PI);c.fillStyle=`rgba(${st>.6?'255,150,130':'180,225,255'},${(.18+.62*k)*sin(q*PI)})`;c.beginPath();const z=h*(.022+.024*k);c.moveTo(z*1.2,0);c.lineTo(-z*.2,-z*.65);c.lineTo(0,-z*.22);c.lineTo(-z*1.5,-z*.2);c.lineTo(-z*1.5,z*.2);c.lineTo(0,z*.22);c.lineTo(-z*.2,z*.65);c.fill();c.restore()}
 G(c,X-S*20,Y,h*.36,'255,225,200',.2*(1-k*.5));
 if(!s.x){c.save();c.translate(X+S*26,Y+S*10);const q=1-st*.03;c.scale(S*q,S*q);c.fillStyle=lg(c,-10,-20,30,40,['#8a5648','#3a1c2c']);c.beginPath();const a=np(5.05),b=np(0);c.moveTo(a[0],a[1]);c.quadraticCurveTo(30,6,b[0],b[1]);c.lineTo(-20,30);c.fill();shell(c,t);if(st>.1){c.save();shellPath(c);c.clip();c.lineCap='round';for(let i=0;i<9;i++){const g=C(st*9.5-i,0,1);if(!g)continue;let f=.9+R(i+3)*3.6,r=.98;c.strokeStyle='#3a1420';c.lineWidth=1.8;c.beginPath();let p=np(f,r);c.moveTo(p[0],p[1]);for(let j=1;j<=6*g;j++){f+=(R(i*7+j)-.45)*.17;r-=.09;p=np(f,r);c.lineTo(p[0],p[1])}c.stroke()}c.restore()}c.restore()}
 else{const e=s.x,o=e<.1?1-e*8:.2+.8*smooth(.1,1.6,e);for(let i=0;i<40;i++){const a=R(i)*TAU,r=S*(16+R(i+5)*60)*o*(1+min(e,3)*.32),x=X+cos(a)*r*1.15,y=Y+sin(a)*r+min(e,5)*min(e,5)*h*.012*(.5+R(i)),z=S*(5+R(i+9)*9);c.save();c.translate(x,y);c.rotate(R(i+2)*6+e*(R(i+3)-.5)*3);c.fillStyle=i%3==0?'#b9552b':i%3==1?'#fbf1de':'#d9c4e0';c.beginPath();c.moveTo(-z*.7,-z*.4);c.quadraticCurveTo(0,-z*.8,z*.8,-z*.2);c.lineTo(z*.3,z*.5);c.lineTo(-z*.5,z*.3);c.fill();c.strokeStyle='rgba(80,40,40,.6)';c.lineWidth=1;c.stroke();c.restore()}
  for(let i=0;i<22;i++){const u=min(1,e*.55),y=Y-u*h*(.3+.4*R(i))+R(i+8)*h*.1;c.strokeStyle=`rgba(225,245,255,${(1-u)*.9})`;c.lineWidth=1.6;c.beginPath();c.arc(X+(R(i+4)-.5)*S*140*(.4+u),y,h*(.006+.014*R(i)),0,TAU);c.stroke()}c.strokeStyle=`rgba(255,255,255,${C(1-e*1.6,0,1)})`;c.lineWidth=h*.012;c.beginPath();c.arc(X,Y,h*(.05+e*.7),0,TAU);c.stroke()}
 // 深度尺
 const rx=w*.915,ry=h*.12,rh=h*.76;c.strokeStyle='rgba(5,14,36,.5)';c.lineCap='round';c.lineWidth=h*.03;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx,ry+rh);c.stroke();c.strokeStyle=lg(c,0,ry,0,ry+rh,['#8fe6ea','#5a9ee0','#a75ab0','#ff5a4a']);c.lineWidth=h*.014;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx,ry+rh);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(rx,ry+rh*k,h*.022,0,TAU);c.fill();T(c,`${Math.round(dep/10)*10} 公尺`,rx-h*.05,ry+rh*k,h*.044,'#fff','right');
 // 活的那隻不下去
 c.save();c.translate(w*.13,h*.2+h*.012*sin(t)-k*h*.03);c.scale(h*.0011,h*.0011);naut(c,t,{ext:.3});c.restore();if(k>.45)T(c,'我不去',w*.13,h*.34,h*.036,'#ffe7c9');
 T(c,s.x?'殼爆了':st>.35?'開始裂了':'把空殼往下拉',w*.5,h*.94,h*.055,s.x?'#ffc3b0':'#fff');if(s.f>0){c.fillStyle=`rgba(255,246,232,${s.f*.75})`;c.fillRect(0,0,w,h)}vig(c,w,h,.35)}
function nautSmell(c,w,h,t,m,s){const d=tick(s,t);sea(c,w,h,t,{c:['#14507a','#123a68','#1a2350','#120f30'],ray:.07,sx:.7,flow:4,hill:['#1c3a66','#142a52','#0a1230'],seed:71});
 aim(s,m,w*(.68+.16*cos(t*.45)),h*(.45+.2*sin(t*.8)),d,5);if(!s.q){s.q=[];for(let i=0;i<46;i++)s.q.push({x:-99,y:0,a:1});s.i=0;s.tm=0;s.x=w*.26;s.y=h*.55;s.n=0;s.e=0}
 s.tm+=d;const rate=m.down?.035:.1;while(s.tm>rate){s.tm-=rate;const p=s.q[s.i++%46];p.x=s.px;p.y=s.py;p.a=0;p.r=R(s.i)}
 for(const p of s.q){p.a+=d*.24;if(p.a>=1)continue;p.x-=w*.11*d*(.7+p.r*.6);p.y+=sin(t*1.5+p.r*9)*h*.03*d;G(c,p.x,p.y,h*(.03+.09*p.a),'255,176,90',.42*(1-p.a)*min(1,p.a*12))}
 const S=min(h*.0025,w*.0017),mx=s.x+62*S,my=s.y+16*S,D=hyp(s.px-mx,s.py-my),sm=C(1.35-D/(w*.42),0,1);s.e=ease(s.e,sm,d,3);const jet=.5+.5*sin(t*4);
 if(!(s.eat>0)){s.x+=C(s.px-S*68-s.x,-w*.12,w*.12)*d*(.5+sm*1.3)*(.6+jet*.7);s.y+=C(s.py-S*16-s.y,-h*.14,h*.14)*d*(.5+sm*1.3)*(.6+jet*.7)}else s.eat-=d;s.x=C(s.x,w*.18,w*.8);if(D<S*26&&!(s.eat>0)&&!(s.cd>0)){s.eat=1.5;s.cd=2.6;s.n++}s.cd=max(0,(s.cd||0)-d);
 // 噴水推進
 for(let i=0;i<7;i++){const u=(t*1.1+i/7)%1;c.fillStyle=`rgba(200,240,255,${(1-u)*.4})`;c.beginPath();c.arc(s.x+S*(46+u*30),s.y+S*(47+u*18),S*(2+u*3),0,TAU);c.fill()}
 // 餌：一隻蝦
 c.save();c.translate(s.px,s.py);const z=h*.0021*(s.eat>0?.6+.4*abs(sin(t*9)):1);c.rotate(-.2+.1*sin(t*2));c.scale(z,z);G(c,0,0,46,'255,190,110',.5);c.strokeStyle='#ffc4a0';c.lineWidth=1.4;c.lineCap='round';c.beginPath();for(let i=0;i<6;i++){c.moveTo(12-i*6,8);c.lineTo(10-i*6+2*sin(t*6+i),19)}c.moveTo(24,-4);c.quadraticCurveTo(44,-20,30,-36);c.moveTo(24,-2);c.quadraticCurveTo(52,-10,54,-28);c.stroke();c.fillStyle=lg(c,0,-14,0,14,['#ff9c74','#ff7a58','#ffd9bd']);c.beginPath();c.moveTo(30,-2);c.bezierCurveTo(18,-16,-10,-16,-24,-2);c.bezierCurveTo(-34,8,-34,18,-40,24);c.lineTo(-26,24);c.bezierCurveTo(-20,10,-8,10,10,10);c.quadraticCurveTo(24,8,30,-2);c.fill();c.strokeStyle='rgba(170,50,40,.55)';c.beginPath();for(let i=0;i<5;i++){c.moveTo(6-i*7,-11+i*1.5);c.quadraticCurveTo(2-i*7,0,5-i*7,9)}c.stroke();eye(c,21,-4,2.6,['#333','#000'],.7);c.restore();
 G(c,s.x,s.y,S*150,'255,210,180',.14);c.save();c.translate(s.x,s.y);c.rotate(C((s.py-s.y)/h*.6,-.3,.3)+.03*jet);c.scale(S,S);naut(c,t*(1+s.e),{ext:.1+s.e*1.25+(s.eat>0?-.4:0)});c.restore();
 T(c,s.eat>0?'抓到了':sm>.45?'聞到了，觸手伸長':'拿蝦子在牠面前晃',w*.5,h*.085,h*.054,'#ffe7c9');vig(c,w,h,.4)}

/* ═════ 登記 ═════ */
SEA.add({id:'whale-shark',name:'鯨鯊',latin:'Rhincodon typus',depth:62,range:'海面到 1,900 公尺',size:'最長估計約 20 公尺',len:420,move:'swim',tag:'背上的斑點是身分證',draw(c,t){whale(c,t)},
 pages:[{h:'張嘴就是濾水機',p:'世界上最大的魚，主食卻是小小的浮游生物。嘴裡有 20 片濾墊，水從鰓流走，食物留下來。體長約 6 公尺的個體，估計每小時能濾掉 614 立方公尺的海水。',tip:'按住張嘴，上下移動',scene:whaleEat},
 {h:'用星圖認魚',p:'每隻鯨鯊的斑點排列都不一樣。研究人員拿哈伯望遠鏡比對星空的演算法來改造，把斑點當成星星比對。潛水客拍一張照片，就能幫忙認出是哪一隻。',tip:'移動鏡頭對準斑點',scene:whaleID},
 {h:'站著吃飯',p:'食物很密的時候，鯨鯊可以停下來，把身體豎直，頭朝上一口一口吸。海水帶著浮游生物和小魚灌進嘴裡，再從鰓裂排出去，不用往前游也吃得到。',tip:'按住大口吸',scene:whaleUp}],
 src:[{t:'Florida Museum：Whale Shark',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/whale-shark/'},{t:'Motta 等 2010，濾食量研究',u:'https://pubmed.ncbi.nlm.nih.gov/20817493/'},{t:'Scientific American：星空演算法認鯨鯊',u:'https://www.scientificamerican.com/podcast/episode/astronomy-tool-helps-id-sharks/'},{t:'NASA：Whale shark spots',u:'https://science.nasa.gov/image-detail/whalesharka615rightambercook'}]});

SEA.add({id:'giant-manta',name:'鬼蝠魟',latin:'Mobula birostris',depth:88,range:'海面到 1,000 公尺以上',size:'翼展最寬約 8 公尺',len:360,move:'swim',tag:'一邊翻跟斗一邊吃',draw(c,t){manta(c,t)},
 pages:[{h:'頭上的不是角',p:'嘴邊那兩片叫頭鰭。游泳時捲成細細的一條，看起來像角。吃飯時攤開，圍成 O 字形的漏斗，把帶著浮游生物的海水往嘴裡送，嘴巴同時張到最大。',tip:'按住攤開頭鰭',scene:mantaFunnel},
 {h:'原地翻跟斗',p:'遇到一團濃濃的浮游生物，鬼蝠魟會張著嘴連續翻跟斗，一圈接一圈，在同一片水裡來回濾食。這是牠們的吃飯招式之一，為的是一次多吃到一點。',tip:'按住加速翻滾',scene:mantaLoop},
 {h:'不會塞住的濾網',p:'鰓上的濾片會在縫隙裡造出小漩渦。浮游生物撞上濾片就彈回水流，一路送往喉嚨，連比縫隙還小的也留得住。食物不黏在網上，所以濾網很不容易塞。',tip:'點一下換普通濾網',scene:mantaSieve}],
 src:[{t:'NOAA Fisheries：Giant Manta Ray',u:'https://www.fisheries.noaa.gov/species/giant-manta-ray'},{t:'Florida Museum：Manta Ray',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/manta-ray/'},{t:'Science Advances 2018：彈跳式過濾研究',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6157963/'},{t:'AIP Inside Science',u:'https://www.aip.org/inside-science/manta-rays-filter-water-in-way-never-previously-seen'}]});

SEA.add({id:'scalloped-hammerhead',name:'紅肉丫髻鮫',latin:'Sphyrna lewini',depth:112,range:'海面到 1,000 公尺以上',size:'最長約 3.4 公尺',len:300,move:'swim',tag:'整顆頭都是探測器',draw(c,t){hammer(c,t)},
 pages:[{h:'把沙子掃一遍',p:'槌頭上布滿感電小孔，能察覺獵物身體發出的微弱電場。頭越寬，一次掃過的海底就越寬。魚躲在沙子底下一動也不動，還是會被找到。',tip:'帶牠掃過沙地',scene:hamSense},
 {h:'眼睛長在兩端',p:'兩隻眼睛隔這麼開，反而看得更立體。研究測到左右眼在正前方的視野重疊約 32 度，是尖頭鯊魚的三倍左右。頭再左右擺一擺，連身後也看得到。',tip:'帶小魚繞著牠游',scene:hamEyes},
 {h:'憋氣潛進冷水',p:'鯊魚用鰓呼吸，鰓一開，體溫也跟著散掉。研究發現牠衝進又深又冷的水裡時，身體一路保持溫暖，推測是把鰓裂閉起來。平均一次憋氣約 17 分鐘。',tip:'往下潛，按住閉鰓',scene:hamDive}],
 src:[{t:'Florida Museum：Scalloped Hammerhead',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/scalloped-hammerhead/'},{t:'ScienceDaily：憋氣保暖研究',u:'https://www.sciencedaily.com/releases/2023/05/230511164453.htm'},{t:'ScienceDaily：槌頭鯊的視野',u:'https://www.sciencedaily.com/releases/2009/11/091127101034.htm'},{t:'SICB：Function of the Cephalofoil',u:'https://sicb.org/abstracts/function-of-the-hammerhead-shark-cephalofoil/'}]});

SEA.add({id:'pacific-bluefin-tuna',name:'黑鮪魚',latin:'Thunnus orientalis',depth:136,range:'海面到 1,000 公尺以上',size:'最長約 3 公尺',len:280,move:'swim',tag:'血是溫的魚',draw(c,t){tuna(c,t)},
 pages:[{h:'把熱回收再利用',p:'每擺一次尾巴，肌肉就發熱。熱血流向鰓之前，先貼著冷血的血管走一段，把熱交還給要流進身體的血。靠這套網子，體溫最多能比海水高 20°C。',tip:'按住用力擺尾',scene:tunaHeat},
 {h:'連鰭都能收起來',p:'黑鮪魚的身體像一顆魚雷，中間粗、兩頭尖。衝刺時牠把鰭折平，貼在身上，海水就順順滑過去。短時間能游到每小時約 29 公里，追捕成群的小魚。',tip:'按住把鰭收平',scene:tunaFold},
 {h:'身體熱，心臟冷',p:'潛進冷水時，肌肉還是暖的，隨時能衝刺。心臟就沒這麼好命，它收到的是剛從鰓流回來的冷血，溫度會跟著海水往下掉，卻還是一下一下繼續跳。',tip:'上下移動改變深度',scene:tunaDive}],
 src:[{t:'NOAA Fisheries：Pacific Bluefin Tuna',u:'https://www.fisheries.noaa.gov/species/pacific-bluefin-tuna'},{t:'Ocean Tracks：Bluefin Tuna',u:'https://oceantracks.org/node/450'},{t:'ScienceDaily：鮪魚的心臟',u:'https://www.sciencedaily.com/releases/2015/02/150205083040.htm'}]});

SEA.add({id:'ocean-sunfish',name:'翻車魨',latin:'Mola mola',depth:163,range:'海面到 1,515 公尺',size:'紀錄最長約 3.3 公尺',len:270,move:'swim',tag:'看起來少了半條魚',draw(c,t){mola(c,t)},
 pages:[{h:'下樓吃飯，上樓取暖',p:'翻車魨白天主要在 100 到 200 公尺深的冷水裡找管水母吃，吃著吃著體溫就往下掉。等身體變冷，牠便游回海面待一陣子，暖了再下去吃下一輪。',tip:'上下移動帶牠覓食',scene:molaWarm},
 {h:'尾巴沒有跟著長',p:'剛孵出的翻車魨有尾鰭，可是身體一直長，尾鰭沒有跟上，最後變成一片圓圓的舵鰭，用來轉彎。往前游靠的是背鰭和臀鰭，兩片一起左右划，像搖櫓。',tip:'左右拖，看牠長大',scene:molaGrow},
 {h:'躺平等鳥來',p:'翻車魨身上常有寄生蟲。牠會側躺在海面上，海鳥飛下來停在旁邊，一隻一隻啄掉。研究船上的人就看過信天翁這樣做，等於有鳥幫牠做全身清潔。',tip:'帶海鷗去啄蟲',scene:molaSpa}],
 src:[{t:'Nakamura 等 2015，研究資料',u:'https://datadryad.org/dataset/doi:10.5061/dryad.84393'},{t:'華盛頓大學：Mola mola',u:'https://interactiveoceans.washington.edu/05/2023/mola-mola/'},{t:'FishBase：Mola mola',u:'https://www.fishbase.se/summary/Mola-mola.html'},{t:'National Geographic Kids：Mola',u:'https://kids.nationalgeographic.com/animals/fish/facts/mola'}]});

SEA.add({id:'chambered-nautilus',name:'鸚鵡螺',latin:'Nautilus pompilius',depth:191,range:'約 100–700 公尺',size:'殼寬約 13–23 公分',len:130,move:'drift',tag:'自己調浮力的潛水艇',draw(c,t){naut(c,t)},
 pages:[{h:'殼裡有三十幾個房間',p:'鸚鵡螺只住最外面那一間，後面三十幾個氣室裝的多半是氣體。一條叫體管的活組織穿過每一間，把水抽出去就變輕，讓水回來就變重。這件事做得很慢。',tip:'按住把水抽掉',scene:nautFloat},
 {h:'深到殼會爆',p:'殼裡裝著氣體，越深，海水壓得越用力。實驗發現活鸚鵡螺的殼大約在 750 到 900 公尺深會向內爆裂。所以牠再怎麼會調浮力，也有不能去的地方。',tip:'把空殼往下拉',scene:nautCrush},
 {h:'用觸手聞味道',p:'牠有九十多條觸手，沒有吸盤，卻能在水裡聞到食物的氣味。找到方向後，牠從漏斗噴水，推著自己前進。牠吃魚也吃蝦蟹，還會撿死掉的動物來吃。',tip:'拿蝦子引牠過來',scene:nautSmell}],
 src:[{t:'NOAA Fisheries：Chambered Nautilus',u:'https://www.fisheries.noaa.gov/species/chambered-nautilus'},{t:'Australian Museum：Chambered Nautilus',u:'https://australian.museum/learn/animals/molluscs/chambered-nautilus/'},{t:'Wikipedia：Nautilus',u:'https://en.wikipedia.org/wiki/Nautilus'},{t:'Dunstan 等 2011，PLoS ONE',u:'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0016311'}]});
})();
