// 海面到 50 公尺
(function(){
const S=SEA,R=S.rnd,lp=S.lerp,cl=S.clamp,blob=S.blob,GD=S.glowDot,TX=S.text,BG=S.bg,PI=Math.PI,T2=PI*2,sin=Math.sin,cos=Math.cos;
/* ---------- 共用畫法 ---------- */
const stops=(g,st)=>{for(let i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g};
const LG=(c,x0,y0,x1,y1,st)=>stops(c.createLinearGradient(x0,y0,x1,y1),st);
const RG=(c,x,y,r,st,fx=x,fy=y)=>stops(c.createRadialGradient(fx,fy,0,x,y,r),st);
const tick=(s,t)=>{const d=s.last==null?0:cl(t-s.last,0,.05);s.last=t;return d};
const mix=(a,b,k)=>`rgb(${lp(a[0],b[0],k)|0},${lp(a[1],b[1],k)|0},${lp(a[2],b[2],k)|0})`;
const mx=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k),lp(a[2],b[2],k)];
const W0=[255,255,255],K0=[20,14,30];
const sm=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
const circ=(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,T2)};
const dot=(c,x,y,r,f)=>{if(!(r>0))return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,T2);c.fill()};
const oval=(c,x,y,a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,T2);c.fill()};
const line=(c,p,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';blob(c,p,false);c.stroke()};
// 沿曲線的漸細管子
const tube=(c,p,hw)=>{const n=p.length,A=[],B=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=typeof hw=='function'?hw(i/(n-1),i):hw[i];A.push([p[i][0]+dy*w,p[i][1]-dx*w]);B.push([p[i][0]-dy*w,p[i][1]+dx*w])}blob(c,A.concat(B.reverse()),true)};
// 扇形鰭
const fan=(c,x,y,a0,a1,len,n,fill,ray,lw=1,bend=0)=>{const P=[];for(let i=0;i<=n;i++){const k=i/n,a=lp(a0,a1,k),r=len(k);P.push([x+cos(a)*r,y+sin(a)*r,x+cos(a-bend)*r*.55,y+sin(a-bend)*r*.55])}
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(P[0][2],P[0][3],P[0][0],P[0][1]);for(let i=1;i<=n;i++){const p=P[i-1],q=P[i];c.quadraticCurveTo(lp((p[0]+q[0])/2,x,.05),lp((p[1]+q[1])/2,y,.05),q[0],q[1])}c.quadraticCurveTo(P[n][2],P[n][3],x,y);c.closePath();c.fillStyle=fill;c.fill();
 if(ray){c.strokeStyle=ray;c.lineWidth=lw;c.lineCap='round';c.beginPath();for(const p of P){c.moveTo(x,y);c.quadraticCurveTo(p[2],p[3],p[0],p[1])}c.stroke()}return P};
const fishPath=(c,xs,top,bot,w)=>{const p=[];for(let i=0;i<xs.length;i++)p.push([xs[i],w(xs[i])-top[i]]);for(let i=xs.length-1;i>=0;i--)p.push([xs[i]-.5,w(xs[i])+bot[i]]);blob(c,p,true)};
const eye=(c,x,y,r,iris,rim)=>{dot(c,x,y,r*1.18,rim||'rgba(20,25,35,.55)');dot(c,x,y,r,iris);dot(c,x,y,r*.62,'#070a12');dot(c,x-r*.05,y+r*.45,r*.3,'rgba(255,255,255,.14)');dot(c,x+r*.22,y-r*.3,r*.27,'#fff');dot(c,x-r*.3,y+r*.2,r*.12,'rgba(255,255,255,.75)')};
/* ---------- 共用景 ---------- */
const rays=(c,w,h,t,a=.13,n=6)=>{c.save();c.globalCompositeOperation='lighter';c.fillStyle=LG(c,0,0,0,h*.95,[0,`rgba(190,245,255,${a})`,1,'rgba(120,220,255,0)']);for(let i=0;i<n;i++){const x=w*(R(i+3)*1.2-.05+.03*sin(t*.3+i*2)),q=w*(.03+.06*R(i+9)),sk=w*.16;c.globalAlpha=.55+.45*sin(t*.5+i*1.7);c.beginPath();c.moveTo(x,-5);c.lineTo(x+q,-5);c.lineTo(x+q*2.6-sk,h);c.lineTo(x-sk-q,h);c.fill()}c.restore()};
const motes=(c,w,h,t,n=26,col='rgba(225,250,255,.5)')=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const x=((R(i)*w+t*(4+6*R(i+50)))%w+w)%w,y=((R(i+20)*h+sin(t*.5+i)*8)%h+h)%h;circ(c,x,y,.6+1.6*R(i+70))}c.fill()};
const bubbles=(c,x,y,h,t,n,r,sd=0)=>{for(let i=0;i<n;i++){const k=(t*.22+R(i+sd))%1,X=x+sin(t*2+i*2+k*8)*r*2+(R(i+sd+5)-.5)*r*8,Y=y-k*h,q=r*(.4+R(i+sd+8)*.8)*(.6+k*.6);c.fillStyle=`rgba(210,245,255,${.16*(1-k)})`;c.beginPath();c.arc(X,Y,q,0,T2);c.fill();c.strokeStyle=`rgba(235,252,255,${.75*(1-k)})`;c.lineWidth=Math.max(.7,q*.16);c.stroke();dot(c,X-q*.35,Y-q*.35,q*.2,`rgba(255,255,255,${.9*(1-k)})`)}};
const hump=(c,w,h,y,amp,sd,c1,c2)=>{const p=[[-20,h+20]];for(let i=0;i<=11;i++)p.push([w*i/11+(i==0?-20:i==11?20:0),y-amp*(R(sd+i)*.9+.35*sin(i*1.3+sd))]);p.push([w+20,h+20]);blob(c,p,true);c.fillStyle=LG(c,0,y-amp,0,h,[0,c1,1,c2]);c.fill()};
const reef=(c,w,h,y,t)=>{hump(c,w,h,y-h*.13,h*.13,2,'rgba(48,142,170,.55)','rgba(20,90,125,.4)');
 // 遠方的軟珊瑚與桌形珊瑚剪影
 for(let i=0;i<7;i++){const x=w*(.03+.155*i+.05*R(i+5)),b=y-h*(.05+.1*R(i+6)),q=h*(.05+.05*R(i+7));c.strokeStyle='rgba(28,108,140,.65)';c.lineCap='round';c.lineWidth=q*.2;c.beginPath();if(i%2){c.moveTo(x,b+q);c.lineTo(x,b);c.moveTo(x-q,b-q*.1);c.quadraticCurveTo(x,b+q*.12,x+q,b-q*.16)}else for(let j=-2;j<=2;j++){c.moveTo(x,b+q);c.quadraticCurveTo(x+j*q*.3,b,x+j*q*.42+sin(t+i+j)*2,b-q*(1-.13*Math.abs(j)))}c.stroke()}
 hump(c,w,h,y-h*.03,h*.09,31,'rgba(32,112,138,.9)','rgba(12,64,92,.9)')};
const sand=(c,w,h,y,t,a='#e8d5a4',b='#8d8463')=>{const p=[[-20,h+20]];for(let i=0;i<=8;i++)p.push([w*i/8+(i==0?-20:i==8?20:0),y+h*.018*sin(i*1.4+1)]);p.push([w+20,h+20]);blob(c,p,true);c.fillStyle=LG(c,0,y-4,0,h,[0,a,1,b]);c.fill();c.save();c.clip();
 c.lineCap='round';for(let i=0;i<9;i++){const yy=y+(h-y)*(.12+.1*i),x0=w*(R(i+3)*.8-.1),q=w*(.2+.25*R(i+7));c.strokeStyle=i%2?'rgba(110,90,55,.18)':'rgba(255,248,215,.33)';c.lineWidth=1.5+i*.4;c.beginPath();c.moveTo(x0,yy);c.bezierCurveTo(x0+q*.3,yy-5,x0+q*.6,yy+6,x0+q,yy-1);c.stroke()}
 c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,250,200,.13)';c.lineWidth=2.5;for(let i=0;i<9;i++){const x=w*(i/8),yy=y+(h-y)*(.2+.6*R(i+13));c.beginPath();c.moveTo(x-w*.08,yy+sin(t*1.1+i)*4);c.quadraticCurveTo(x,yy-9+sin(t*1.4+i*2)*6,x+w*.08,yy+cos(t+i)*4);c.stroke()}c.restore();
 for(let i=0;i<14;i++){const x=w*R(i+41),yy=y+(h-y)*(.12+.8*R(i+42)),r=(1.5+3.5*R(i+43))*w/640;oval(c,x+r*.3,yy+r*.4,r*1.2,r*.7,0,'rgba(70,58,40,.3)');oval(c,x,yy,r,r*.7,0,['#f7e9c8','#c79b7c','#a8a08c'][i%3])}};
const rock=(c,x,y,rx,ry,sd,a,b)=>{const p=[];for(let i=0;i<13;i++){const q=i/13*T2,r=.86+.26*R(sd+i);p.push([x+cos(q)*rx*r,y+sin(q)*ry*r])}blob(c,p,true);c.fillStyle=LG(c,x-rx*.2,y-ry,x+rx*.3,y+ry,[0,a,1,b]);c.fill();c.save();c.clip();
 for(let i=0;i<16;i++){const q=R(sd+i+20)*T2,d=Math.sqrt(R(sd+i+40)),r=rx*(.05+.13*R(sd+i+60)),X=x+cos(q)*rx*d,Y=y+sin(q)*ry*d;oval(c,X,Y,r,r*.6,0,'rgba(20,14,35,.16)');oval(c,X-r*.2,Y-r*.3,r*.75,r*.35,0,'rgba(255,235,210,.14)')}c.restore()};
const cloud=(c,x,y,r,a='#fff',b='#b9d3e6')=>{const o=[[-1.5,.1,.55],[-.8,-.25,.8],[0,-.45,1],[.85,-.2,.78],[1.5,.12,.5]];c.fillStyle=b;c.beginPath();for(const q of o)circ(c,x+q[0]*r,y+q[1]*r+r*.16,q[2]*r*.75);c.fill();c.fillStyle=a;c.beginPath();for(const q of o)circ(c,x+q[0]*r-r*.05,y+q[1]*r-r*.06,q[2]*r*.66);c.fill()};
const wave=(x,t,w,a)=>a*(sin(x/w*11+t*1.6)*.55+sin(x/w*23-t*2.1)*.28+sin(x/w*5+t*.7)*.5);
const seaFront=(c,w,h,y,t,sc,st,amp)=>{const n=26;c.beginPath();c.moveTo(-5,h+5);for(let i=0;i<=n;i++){const x=w*i/n;c.lineTo(x,y+wave(x+sc,t,w,amp))}c.lineTo(w+5,h+5);c.closePath();c.fillStyle=LG(c,0,y-amp,0,h,st);c.fill();c.lineWidth=Math.max(1.6,h*.006);c.strokeStyle='rgba(240,255,255,.75)';c.beginPath();for(let i=0;i<=n;i++){const x=w*i/n,yy=y+wave(x+sc,t,w,amp);i?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()};
const drops=(s,x,y,n,v,seed)=>{for(let i=0;i<n;i++){const q=R(seed+i*3.7);s.push([x,y,(R(seed+i)-.6)*v,-(.35+q)*v,.9])}};
const runDrops=(c,A,d,r,g)=>{for(let i=A.length-1;i>=0;i--){const p=A[i];p[0]+=p[2]*d;p[1]+=p[3]*d;p[3]+=g*d;p[4]-=d;if(p[4]<=0){A.splice(i,1);continue}}c.fillStyle='rgba(240,253,255,.9)';c.beginPath();for(const p of A)circ(c,p[0],p[1],r*(.4+p[4]));c.fill()};
const pill=(c,x,y,w,h,k,col)=>{c.fillStyle='rgba(5,25,42,.5)';c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill();if(k>.02){c.fillStyle=col;c.beginPath();c.roundRect(x+2,y+2,Math.max(h-4,(w-4)*cl(k,0,1)),h-4,(h-4)/2);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.roundRect(x+4,y+3,Math.max(2,(w-10)*cl(k,0,1)),(h-4)*.3,2);c.fill()}};
const sex=(c,x,y,r,f)=>{c.strokeStyle='rgba(4,18,34,.6)';for(let i=0;i<2;i++){c.lineWidth=r*(i?.3:.62);if(i)c.strokeStyle=f?'#ff9cc0':'#8fd6ff';c.lineCap='round';c.beginPath();c.arc(x,y,r*.6,0,T2);if(f){c.moveTo(x,y+r*.6);c.lineTo(x,y+r*1.6);c.moveTo(x-r*.42,y+r*1.12);c.lineTo(x+r*.42,y+r*1.12)}else{c.moveTo(x+r*.43,y-r*.43);c.lineTo(x+r*1.15,y-r*1.15);c.moveTo(x+r*.6,y-r*1.15);c.lineTo(x+r*1.15,y-r*1.15);c.lineTo(x+r*1.15,y-r*.6)}c.stroke()}};
const thermo=(c,x,y,h,k,marks)=>{const r=h*.045;c.fillStyle='rgba(5,25,42,.55)';c.beginPath();c.roundRect(x-r*1.5,y-r*1.6,r*3,h+r*3.4,r*1.5);c.fill();c.fillStyle='rgba(240,252,255,.9)';c.beginPath();c.roundRect(x-r*.75,y,r*1.5,h,r*.75);c.fill();const col=mix([60,160,235],[242,66,48],k);dot(c,x,y+h,r*1.45,col);c.fillStyle=col;c.beginPath();c.roundRect(x-r*.45,y+h*(1-k)*.94+2,r*.9,h*k*.94+r,r*.4);c.fill();dot(c,x-r*.45,y+h-r*.4,r*.35,'rgba(255,255,255,.7)');for(const m of marks||[]){const yy=y+h*(1-m[0])*.94;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x+r*.9,yy);c.lineTo(x+r*2.2,yy);c.stroke();TX(c,m[1],x+r*2.7,yy,h*.075,'#fff','left')}};

/* ================= 飛魚 ================= */
const flyfish=(c,t,op=1,amp=5,f=9)=>{const w=x=>sin(t*f+x*.045)*amp*Math.pow((98-x)/190,2);
 const wing=(x,y,sg,L,dark)=>{const a0=sg<0?lp(-PI+.08,-PI*.5-.38,op):lp(PI-.06,PI*.5+.42,op),a1=sg<0?-PI+.06:PI-.04;const g=RG(c,x,y,L,dark?[0,'rgba(26,62,104,.95)',.5,'rgba(48,104,150,.86)',1,'rgba(120,188,214,.62)']:[0,'rgba(38,84,134,.98)',.45,'rgba(76,150,192,.9)',1,'rgba(190,236,244,.72)']);
  fan(c,x,y,a0,a1,k=>L*(1-.62*Math.pow(k,.8))*(k<.06?.96:1),13,g,dark?'rgba(14,38,74,.55)':'rgba(18,54,96,.6)',.9,.13*sg);c.lineWidth=2.6;c.strokeStyle=dark?'#1c4674':'#2b659c';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a0-.13*sg)*L*.55,y+sin(a0-.13*sg)*L*.55,x+cos(a0)*L*.96,y+sin(a0)*L*.96);c.stroke()};
 wing(44,-7,-1,92,1);wing(-14,w(-14)-3,-1,36,1);
 // 尾鰭（下葉較長）
 const ty=w(-66),tt=w(-100)*1.3;for(const q of [[-97,-24],[-106,33]]){c.beginPath();c.moveTo(-60,ty-(q[1]<0?4:-1));c.quadraticCurveTo(-78,ty+q[1]*.35,q[0],tt+q[1]);c.quadraticCurveTo(-84,tt+q[1]*.32,-74,ty+1);c.quadraticCurveTo(-68,ty+3,-60,ty+4);c.closePath();c.fillStyle=LG(c,-60,0,-104,0,[0,'#2a5f92',1,'#8cc6dc']);c.fill();c.strokeStyle='rgba(16,48,86,.55)';c.lineWidth=.9;c.beginPath();for(let i=0;i<4;i++){c.moveTo(-64,ty);c.quadraticCurveTo(-80,ty+q[1]*(.2+.06*i),lp(-80,q[0],1-i*.2),tt+q[1]*(1-i*.2))}c.stroke()}
 fan(c,-34,w(-34)-7,-PI*.62,-PI+.1,k=>18*(1-.4*k),6,'rgba(70,130,170,.85)','rgba(18,54,96,.5)',.8);fan(c,-38,w(-38)+6,PI*.62,PI-.1,k=>14*(1-.4*k),5,'rgba(170,215,228,.8)','rgba(18,54,96,.4)',.8);
 fishPath(c,[97,88,66,34,0,-36,-66],[0,6.5,11.5,14,12.5,8.5,4],[3,7.5,12,13.5,11.5,7.5,4],w);c.fillStyle=LG(c,0,-15,0,15,[0,'#123a72',.3,'#2f78b8',.5,'#a8dcee',.68,'#f1fbff',1,'#a9c5d6']);c.fill();c.save();c.clip();
 c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=.8;c.beginPath();for(let i=0;i<22;i++)for(let j=0;j<4;j++){const x=56-i*5.4+(j%2)*2.7,y=w(x)-8+j*4.4;c.moveTo(x,y-2.4);c.quadraticCurveTo(x-3,y,x,y+2.4)}c.stroke();
 c.lineWidth=3;c.strokeStyle='rgba(200,246,255,.55)';c.beginPath();c.moveTo(84,-5);for(let x=70;x>-64;x-=14)c.lineTo(x,w(x)-7.6*(1-Math.abs(x)/130));c.stroke();
 c.fillStyle='rgba(20,50,90,.2)';c.beginPath();c.ellipse(20,16,80,5,0,0,T2);c.fill();
 c.strokeStyle='rgba(20,60,100,.55)';c.lineWidth=1.5;c.beginPath();c.arc(70,0,12,PI*.62,PI*1.4);c.stroke();c.restore();
 c.strokeStyle='rgba(14,40,74,.8)';c.lineWidth=1.3;c.beginPath();c.moveTo(97,1.5);c.quadraticCurveTo(91,4.5,87,3.5);c.stroke();
 eye(c,79,-2.5,6,'#e8f4f2','#1a4a80');
 wing(-14,w(-14)+7,1,34,0);wing(46,3,1,88,0)};
const dolphinfish=(c,t,mouth=0)=>{const w=x=>sin(t*7+x*.04)*9*Math.pow((100-x)/190,2);const xs=[93,91,80,52,14,-32,-68],tp=[4,20,32,33,26,15,5],bt=[6,13,20,22,18,11,5];
 const ty=w(-70),tt=w(-104);for(const s of [-1,1]){c.beginPath();c.moveTo(-60,ty+4*s);c.quadraticCurveTo(-80,ty+12*s,-110,tt+42*s);c.quadraticCurveTo(-92,tt+12*s,-76,ty);c.closePath();c.fillStyle=LG(c,-60,0,-108,0,[0,'#9bb93a',1,'#e6d24a']);c.fill()}
 const D=[],A=[];for(let i=0;i<=12;i++){const k=i/12,x=lp(74,-62,k);D.push([x-6,w(x)-lp(34,5,Math.pow(k,1.2))-17*sin(PI*Math.min(1,k*.8+.2))+sin(t*7+i)*1.4])}D.push([-62,w(-62)-4],[0,w(0)-20],[70,-24]);blob(c,D,true);c.fillStyle=LG(c,0,-55,0,-10,[0,'#2a7fd8',1,'#0d4b86']);c.fill();c.strokeStyle='rgba(6,40,90,.45)';c.lineWidth=1;c.beginPath();for(let i=0;i<13;i++){c.moveTo(D[i][0]+6,D[i][1]+18);c.lineTo(D[i][0],D[i][1]+1)}c.stroke();
 for(let i=0;i<=6;i++){const x=lp(4,-60,i/6);A.push([x-4,w(x)+lp(20,5,i/6)+10*(1-i/7)])}A.push([-60,w(-60)+4],[4,w(4)+14]);blob(c,A,true);c.fillStyle='#c9c04a';c.fill();
 fishPath(c,xs,tp,bt,w);c.fillStyle=LG(c,0,-34,0,24,[0,'#0c6d88',.25,'#1fa28a',.5,'#9ecb3c',.72,'#f3d945',1,'#e9e6a4']);c.fill();c.save();c.clip();c.fillStyle='rgba(20,95,190,.75)';c.beginPath();for(let i=0;i<46;i++){const x=84-R(i)*150,y=w(x)-14+R(i+60)*32;circ(c,x,y,1+R(i+9)*1.5)}c.fill();
 c.strokeStyle='rgba(230,255,190,.5)';c.lineWidth=4;c.beginPath();c.moveTo(86,-18);c.quadraticCurveTo(40,-31,-50,w(-50)-9);c.stroke();c.strokeStyle='rgba(20,80,70,.45)';c.lineWidth=2;c.beginPath();c.arc(56,0,20,PI*.65,PI*1.35);c.stroke();c.restore();
 fan(c,38,8,PI*.62,PI*.94,k=>30-8*k,7,'rgba(240,220,90,.92)','rgba(90,110,30,.5)',1);
 if(mouth>.05){c.beginPath();c.moveTo(95,1);c.lineTo(72,7);c.quadraticCurveTo(80,12+mouth*8,90,10+mouth*10);c.closePath();c.fillStyle='#5b1c2c';c.fill()}else{c.strokeStyle='#1b5a50';c.lineWidth=1.8;c.beginPath();c.moveTo(94,5);c.quadraticCurveTo(84,9,74,6);c.stroke()}
 eye(c,71,-4,6,'#f7e46a','#16604f')};
const frigate=(c,t,fl)=>{const a=sin(t*4)*.25;for(const s of [0,1]){c.save();c.translate(10,-4);c.rotate(s?-.1:.22);c.beginPath();c.moveTo(14,2);c.quadraticCurveTo(8,-40-20*a,-22,-52-30*a);c.quadraticCurveTo(-48,-56-46*a,-92,-34-70*a);c.quadraticCurveTo(-46,-36-34*a,-26,-26);c.quadraticCurveTo(-20,-8,-18,4);c.closePath();c.fillStyle=s?LG(c,0,-60,0,6,[0,'#49506e',1,'#141826']):'#0f1320';c.fill();if(s){c.strokeStyle='rgba(150,165,205,.35)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<7;i++){c.moveTo(4-i*4,-6-i*2);c.quadraticCurveTo(-8-i*7,-28-14*a,-24-i*9,-40-(18+i*7)*a-i*-1.5)}c.stroke()}c.restore()}
 for(const s of [-1,1]){c.beginPath();c.moveTo(-40,0);c.lineTo(-100,-4+s*13);c.lineTo(-54,6);c.closePath();c.fillStyle='#161a29';c.fill()}
 blob(c,[[60,-6],[46,-13],[10,-10],[-50,-2],[-52,4],[0,12],[40,8]],true);c.fillStyle=LG(c,0,-12,0,12,[0,'#454c69',1,'#10131f']);c.fill();oval(c,38,9,13,9,.2,RG(c,38,9,14,[0,'#ff6a55',1,'#b3192a'],35,5));c.lineWidth=3;c.lineCap='round';c.strokeStyle='#cfd6dc';c.beginPath();c.moveTo(60,-6);c.lineTo(90,-1);c.quadraticCurveTo(95,0,93,6);c.stroke();dot(c,54,-6,2.6,'#fff');dot(c,54.6,-6,1.7,'#000')};
const at=(c,x,y,k,fn,r=0,fx=1)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k*fx,k);fn();c.restore()};

S.add({id:'flying-fish',name:'飛魚',latin:'Cheilopogon suttoni',depth:2,range:'0–20 公尺',size:'可達 30 公分（不含尾鰭）',len:130,move:'school',tag:'被追到直接離開海',
 draw(c,t){flyfish(c,t,.82+.14*sin(t*1.3),5,8)},
 pages:[
 {h:'尾巴當馬達',p:'快衝出水面時，飛魚只把尾鰭較長的下葉留在水裡，像船尾馬達一樣猛打，估計最快每秒可達 50 下。速度夠了，張開的胸鰭就把牠托離海面。',tip:'按住，幫牠加速',
  scene(c,w,h,t,m,s){const d=tick(s,t),y0=h*.6,u=w/640;s.v=s.v==null?.2:s.v;s.sc=s.sc||0;s.fly=s.fly||0;s.D=s.D||[];const on=m.inside?m.down:(t%6)<4.2;
   if(s.fly>0){s.fly-=d;if(s.fly<=0){s.v=.25;drops(s.D,w*.45,y0,26,h*.75,t)}}else{s.v=cl(s.v+(on?.42:-.4)*d,0,1);if(s.v>=1)s.fly=2.4}
   s.sc+=d*w*(.15+s.v*.75);const air=s.fly>0?sin(PI*cl(s.fly/2.4,0,1)):0;
   c.fillStyle=LG(c,0,0,0,y0,[0,'#2f8fd0',.55,'#8fd3ea',1,'#ffeec4']);c.fillRect(0,0,w,y0+h*.05);GD(c,w*.8,h*.2,h*.42,'255,240,180',.9);dot(c,w*.8,h*.2,h*.06,'#fffbe2');
   for(let i=0;i<3;i++)cloud(c,((w*(.2+.42*i)-s.sc*.08)%(w*1.3)+w*1.3)%(w*1.3)-w*.12,h*(.13+.09*(i%2)),h*(.055+.02*i));
   c.fillStyle='rgba(74,142,168,.85)';c.beginPath();for(let i=0;i<4;i++){const x=((w*(.3*i)-s.sc*.12)%(w*1.4)+w*1.4)%(w*1.4)-w*.2;c.moveTo(x-w*.13,y0);c.quadraticCurveTo(x-w*.03,y0-h*(.1+.05*(i%2)),x,y0-h*.09);c.quadraticCurveTo(x+w*.06,y0-h*.08,x+w*.13,y0)}c.fill();
   seaFront(c,w,h,y0-h*.03,t*.7,s.sc*.5,[0,'#3aa6bf',1,'#1b6f98'],h*.012);
   seaFront(c,w,h,y0+h*.015,t,s.sc,[0,'#36b0c4',.3,'#1880a6',1,'#07395f'],h*.018);
   c.save();c.beginPath();c.rect(0,y0+h*.05,w,h);c.clip();c.translate(0,y0*.95);rays(c,w,h*.45,t,.16,5);c.restore();motes(c,w,h*.35,t,0);
   // 水裡的同伴
   for(let i=0;i<4;i++){const x=((w*(.1+.31*i)-s.sc*.35*(.6+.2*i))%(w*1.3)+w*1.3)%(w*1.3)-w*.15;c.globalAlpha=.5;at(c,x,h*(.78+.05*(i%3)),u*.32,()=>flyfish(c,t+i,.1,8,12));c.globalAlpha=1}
   const k=sm((s.v-.25)/.5),fx=w*.46,fy=lp(y0+h*.13,y0-h*.075,k)-air*h*.27,rot=-(.06+.22*k)*(1-air*.75)-(s.fly>1.2?.15*air:0),q=u*1.35;
   // 尾巴劃出的水痕
   if(k>.4&&!s.fly){const tx=fx-q*92,ty=y0+h*.01;for(let i=0;i<15;i++){const a=1-i/15,x=tx-i*w*.035-(s.sc%(w*.035)),z=(Math.floor(s.sc/(w*.035))+i)%2?1:-1;c.strokeStyle=`rgba(240,254,255,${a*.85})`;c.lineWidth=2.4*a*u+.5;c.beginPath();c.ellipse(x,ty+z*h*.013,w*.02*(1+i*.07),h*.009*(1+i*.07),0,0,T2);c.stroke()}
    if(R(Math.floor(t*30))>.35)drops(s.D,tx,ty,2,h*.5,t*7)}
   if(air>0){oval(c,fx,y0+h*.05,w*.12*(1-air*.4),h*.012,0,`rgba(4,40,70,${.4-.2*air})`)}
   at(c,fx,fy,q,()=>flyfish(c,t,.12+.88*sm((s.v-.35)/.35),lp(8,17,s.v)*(1-air),lp(9,34,s.v)*(s.fly>0?0:1)+(s.fly>0?3:0)),rot);
   if(fy>y0-h*.1&&!s.fly){c.fillStyle='rgba(40,160,190,.3)';c.beginPath();c.moveTo(0,h);for(let i=0;i<=20;i++)c.lineTo(w*i/20,y0+h*.03+wave(w*i/20+s.sc,t,w,h*.014));c.lineTo(w,h);c.fill()}
   runDrops(c,s.D,d,2.6*u,h*1.6);
   pill(c,w*.05,h*.9,w*.42,h*.045,s.fly>0?1:s.v,LG(c,w*.05,0,w*.47,0,[0,'#6fe0ff',1,'#ffd45a']));TX(c,s.fly>0?'離水起飛':'擺尾 '+Math.round(s.v*50)+' 下／秒',w*.05,h*.845,h*.045,'#fff','left')}},
 {h:'碰一下再飛',p:'單次滑翔可達 200 公尺。快掉下來時，牠把尾巴伸進水裡再打幾下，就能接著滑下一段。這樣連著接力，紀錄可以到 400 公尺。',tip:'貼近水面就點一下',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,y0=h*.7;if(s.y==null){s.y=.75;s.vy=0;s.d=0;s.D=[];s.n=m.clicks;s.sc=0;s.end=0;s.dip=0;s.best=0}
   const click=m.clicks!=s.n;s.n=m.clicks;if(s.end>0){s.end-=d;if(s.end<=0){s.y=.5;s.vy=.45;s.d=0}}
   else{s.vy-=.42*d;s.y+=s.vy*d;s.d+=d*30;s.sc+=d*w*.55;if((click||(!m.inside&&s.y<.17))&&s.y<.42&&s.vy<.1){s.vy=.56;s.y=Math.max(s.y,.08);s.dip=.4;drops(s.D,w*.3,y0,18,h*.6,t)}if(s.y<=0||s.d>=400){s.win=s.d>=400;s.end=1.9;s.d=Math.min(400,s.d);drops(s.D,w*.42,y0,40,h*.9,t)}}
   s.dip=Math.max(0,s.dip-d);
   c.fillStyle=LG(c,0,0,0,y0,[0,'#3b3f8f',.35,'#c0567f',.7,'#ff9f5e',1,'#ffe2a0']);c.fillRect(0,0,w,y0+4);GD(c,w*.68,y0-h*.06,h*.6,'255,225,140',.95);dot(c,w*.68,y0-h*.07,h*.1,'#fff3c0');
   for(let i=0;i<4;i++)cloud(c,((w*(.35*i)-s.sc*.06)%(w*1.4)+w*1.4)%(w*1.4)-w*.2,h*(.12+.1*(i%3)),h*(.05+.015*(i%2)),'#ffc59b','#a5557f');
   seaFront(c,w,h,y0-h*.035,t*.6,s.sc*.4,[0,'#d9825f',.3,'#7c5a8c',1,'#2a2c66'],h*.01);
   c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){c.fillStyle=`rgba(255,215,130,${.32-.03*i})`;const q=w*(.09-.006*i)*(1+.3*sin(t*3+i));c.fillRect(w*.68-q,y0-h*.025+i*h*.012,q*2,h*.005)}c.restore();
   // 浮標：每 50 公尺
   for(let i=0;i<=8;i++){const x=w*.42+(i*50-s.d)*w*.0125;if(x<-40||x>w+40)continue;const b=y0+h*.045+sin(t*2+i)*3;c.strokeStyle='#5a2036';c.lineWidth=3*u;c.beginPath();c.moveTo(x,b);c.lineTo(x,b-h*.13);c.stroke();c.fillStyle=i==8?'#ffe066':'#ff6a5e';c.beginPath();c.moveTo(x,b-h*.13);c.quadraticCurveTo(x+w*.025,b-h*.135+sin(t*5+i)*3,x+w*.05,b-h*.115);c.lineTo(x,b-h*.085);c.fill();oval(c,x,b,w*.02,h*.02,0,'#ffb08a');oval(c,x,b+h*.006,w*.02,h*.013,0,'#c1435a');TX(c,String(i*50),x,b-h*.165,h*.038,'#fff6d8')}
   const fy=y0-h*.02-s.y*h*.5,q=u*1.15,fx=w*.42,un=s.end>0;
   seaFront(c,w,h,y0+h*.05,t,s.sc,[0,'#b8688a',.25,'#5a4c93',1,'#161a4e'],h*.016);
   if(!un){oval(c,fx,y0+h*.085,w*.1*(1.2-s.y*.6),h*.012,0,`rgba(20,10,50,${.45-.25*s.y})`);const low=s.y<.42&&s.vy<.1;if(low){c.strokeStyle=`rgba(255,240,170,${.55+.35*sin(t*14)})`;c.lineWidth=3*u;c.beginPath();c.ellipse(fx-q*80,y0+h*.07,w*.05,h*.018,0,0,T2);c.stroke()}
    at(c,fx,fy,q,()=>flyfish(c,t,1,s.dip>0?17:2,s.dip>0?34:3),cl(-s.vy*.5,-.3,.25)-(s.dip>0?.12:0));c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.5*u;c.beginPath();for(let i=0;i<5;i++){const y=fy+(i-2)*h*.035,x=fx-q*120-((t*w*.7+i*70)%(w*.14));c.moveTo(x,y);c.lineTo(x-w*.06,y)}c.stroke()}
   else{for(let i=0;i<3;i++){const r=(1.9-s.end)*w*.12-i*w*.04;if(r>0){c.strokeStyle='rgba(255,240,225,.6)';c.lineWidth=2.5*u;c.beginPath();c.ellipse(fx,y0+h*.09,r,r*.2,0,0,T2);c.stroke()}}if(s.win)for(let i=0;i<26;i++){const a=R(i)*T2,r=(1.9-s.end)*w*.24*(.4+R(i+3));dot(c,fx+cos(a)*r,h*.32+sin(a)*r*.6+(1.9-s.end)*h*.06,4*u,['#ffe066','#7fe8ff','#ff8fb0'][i%3])}}
   runDrops(c,s.D,d,2.8*u,h*1.7);TX(c,Math.round(s.d)+' 公尺',w*.5,h*.1,h*.08,s.win&&un?'#ffe066':'#fff')}},
 {h:'上下都是嘴',p:'鮪魚、旗魚、鬼頭刀都愛吃牠，飛出水面能讓追兵撲空。可是空中還有軍艦鳥等著，剛躲開下面的大嘴，又得提防上面的鳥嘴。',tip:'在水裡、天上追追看',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,y0=h*.46;if(!s.F){s.F=[];for(let i=0;i<6;i++)s.F.push({x:w*(.15+.14*i),y:y0+h*(.12+.07*(i%4)),vy:0,air:0});s.D=[];s.px=w*.1;s.py=h*.8;s.bx=w*.9;s.by=h*.12;s.f1=1;s.f2=-1}
   const ph=t%11,ax=m.inside?m.x:w*(.5+.38*sin(t*.75)),ay=m.inside?m.y:(ph<6?h*.7:h*.2),wet=ay>y0;
   const go=(x,y,tx,ty,k)=>[x+(tx-x)*Math.min(1,d*k),y+(ty-y)*Math.min(1,d*k)];let ox=s.px;[s.px,s.py]=go(s.px,s.py,wet?ax:w*.08,wet?cl(ay,y0+h*.12,h*.92):h*.86,3.2);if(Math.abs(s.px-ox)>.4)s.f1=s.px>ox?1:-1;ox=s.bx;[s.bx,s.by]=go(s.bx,s.by,wet?w*.88:ax,wet?h*.1:cl(ay,h*.08,y0-h*.08),3);if(Math.abs(s.bx-ox)>.4)s.f2=s.bx>ox?1:-1;
   c.fillStyle=LG(c,0,0,0,y0,[0,'#3f9ddb',1,'#d8f3ee']);c.fillRect(0,0,w,y0+6);cloud(c,w*.2+sin(t*.1)*20,h*.13,h*.06);cloud(c,w*.62+sin(t*.08)*20,h*.09,h*.045);
   seaFront(c,w,h,y0,t,0,[0,'#4fd0d2',.18,'#1f98ba',.6,'#0d5f90',1,'#06345c'],h*.014);c.save();c.beginPath();c.rect(0,y0,w,h);c.clip();c.translate(0,y0);rays(c,w,h*.6,t,.2,7);motes(c,w,h*.54,t,24);c.restore();
   s.F.forEach((f,i)=>{const dx=f.x-s.px,near=wet&&Math.abs(dx)<w*.24,nb=!wet&&Math.abs(f.x-s.bx)<w*.26,ty=near?y0-h*(.1+.055*(i%3)):y0+h*(.13+.075*((i*2)%5))+(nb?h*.06:0),was=f.y<y0;f.y+=(ty-f.y)*Math.min(1,d*(near?6:4));f.x+=(f.y<y0?w*.3:w*.1)*d;if(f.x>w*1.1)f.x=-w*.1;const now=f.y<y0;if(now!=was)drops(s.D,f.x,y0,14,h*.5,t+i);const sl=cl((ty-f.y)/(h*.2),-1,1);f.o=(f.o||0)+((now?1:.12)-(f.o||0))*Math.min(1,d*7);f.r=(f.r||0)+(sl*.6-(f.r||0))*Math.min(1,d*9);at(c,f.x,f.y,u*.56,()=>flyfish(c,t+i*.7,f.o,now?2:8,now?3:15),f.r)});
   const mo=s.F.some(f=>Math.hypot(f.x-s.px,f.y-s.py)<w*.22)?1:0;s.mo=(s.mo||0)+(mo-(s.mo||0))*Math.min(1,d*8);at(c,s.px,s.py,u*(wet?1.35:.8),()=>dolphinfish(c,t,s.mo),0,s.f1);at(c,s.bx,s.by,u*(wet?.6:.95),()=>frigate(c,t),0,s.f2);
   runDrops(c,s.D,d,2.4*u,h*1.6);TX(c,wet?'鬼頭刀來了':'軍艦鳥來了',w*.5,h*.94,h*.05)}}],
 src:[{t:'National Geographic: Flying Fish',u:'https://www.nationalgeographic.com/animals/fish/facts/flying-fish'},{t:'FishBase: Cheilopogon suttoni',u:'https://fishbase.se/summary/5121'},{t:'Wikipedia: Flying fish',u:'https://en.wikipedia.org/wiki/Flying_fish'},{t:'Encyclopedia.com: Flying Fish（擺尾次數）',u:'https://www.encyclopedia.com/plants-and-animals/animals/vertebrate-zoology/flying-fish'},{t:'Wikipedia: Mahi-mahi（鬼頭刀的食物）',u:'https://en.wikipedia.org/wiki/Mahi-mahi'}]});

/* ================= 綠蠵龜 ================= */
const flip=(c,x,y,a,L,wd,bend,far)=>{const p=[];for(let i=0;i<=8;i++){const k=i/8,q=a+bend*k*k;p.push([x+cos(q)*L*k,y+sin(q)*L*k])}tube(c,p,k=>wd*(k>.98?.12:(.62+.55*sin(PI*Math.pow(k,.62)))*(1-.6*k)));c.fillStyle=LG(c,x,y-wd,x+cos(a)*L,y+sin(a)*L,far?[0,'#58714f',1,'#33503f']:[0,'#dfd19a',.6,'#c3b981',1,'#8f9468']);c.fill();c.save();c.clip();
 for(let i=0;i<9;i++)for(let j=-1;j<=1;j++){const k=(i+.7+(j?.35:0))/9.6,q=a+bend*k*k,X=x+cos(q)*L*k-sin(q)*j*wd*.62*(1-.45*k),Y=y+sin(q)*L*k+cos(q)*j*wd*.62*(1-.45*k);oval(c,X,Y,L*.052,wd*.29*(1-.4*k),q,far?'rgba(24,46,38,.6)':j<0?'#6f6a3c':'#5a5530');if(!far)oval(c,X-1,Y-1.2,L*.026,wd*.1*(1-.4*k),q,'rgba(225,215,150,.4)')}c.restore()};
const turtleHead=(c,wet=1,mouth=0,lid=0)=>{blob(c,[[-26,-7],[-12,-17],[6,-17.5],[19,-9],[25,1],[21,8+mouth*2],[8,13+mouth*4],[-8,15],[-27,13]],true);c.fillStyle=LG(c,0,-18,0,16,[0,'#c9bb7d',.55,'#efe3b4',1,'#c4b98d']);c.fill();c.save();c.clip();
 const pl=[[[-26,-6],[-14,-16],[-9,-9],[-17,-2]],[[-12,-18],[2,-19],[4,-11],[-7,-9]],[[4,-18],[14,-14],[13,-8],[6,-10]],[[15,-13],[23,-4],[17,-3],[14,-8]],[[-16,-1],[-8,-7],[-2,-3],[-5,3],[-14,4]],[[-25,0],[-18,0],[-15,6],[-24,9]],[[-13,6],[-5,5],[-2,10],[-11,13]],[[0,6],[8,5],[9,10],[1,11]]];
 pl.forEach((p,i)=>{blob(c,p,true);c.fillStyle=i<4?LG(c,0,-19,0,-4,[0,'#8f7c43',1,'#5d4f28']):'#77683a';c.fill();oval(c,(p[0][0]+p[1][0])/2+1.5,(p[0][1]+p[1][1])/2+2.6,2.8,.9,-.2,'rgba(240,228,165,.38)')});c.fillStyle='rgba(60,50,30,.22)';c.beginPath();c.ellipse(-4,17,24,6,0,0,T2);c.fill();c.restore();
 // 嘴喙
 c.beginPath();c.moveTo(14,2);c.quadraticCurveTo(22,-6,25,0);c.quadraticCurveTo(26.5,5,23,6);c.quadraticCurveTo(17,4.5,10,6);c.closePath();c.fillStyle='#d8c78c';c.fill();
 if(mouth>.05){c.beginPath();c.moveTo(23,6);c.quadraticCurveTo(14,5,7,6);c.quadraticCurveTo(14,9+mouth*5,21,8+mouth*4);c.closePath();c.fillStyle='#7c3540';c.fill()}c.strokeStyle='#5a4a28';c.lineWidth=1.1;c.lineCap='round';c.beginPath();c.moveTo(24,5.6);c.quadraticCurveTo(15,4,6,6.6);c.stroke();dot(c,22,-1.6,.8,'#4a3b20');
 oval(c,7.5,-3.2,5.8,5,.25,'#4c4124');dot(c,7.8,-3,4.1,'#17130f');dot(c,7.8,-2.6,3.2,'#2b2117');dot(c,9,-4.6,1.25,'#fff');dot(c,6.4,-1.6,.55,'rgba(255,255,255,.7)');if(lid>0){c.save();c.beginPath();c.ellipse(7.5,-3.2,5.8,5,.25,0,T2);c.clip();c.fillStyle='#8d7d48';c.fillRect(0,-9,16,lid*10);c.restore()}};
const shellP=(u,v)=>{const x=lp(-70,52,u),yb=lp(9,0,u)+9*sin(PI*u),H=48*Math.pow(Math.max(0,sin(PI*cl(Math.pow(u,1.12),0,1))),.62);return[x+v*3,yb-v*H]};
const SC=[];{const q=(a,b,v0,v1,k)=>{const p=[];for(let i=0;i<=3;i++)p.push(shellP(lp(a,b,i/3),v0));for(let i=0;i<=3;i++)p.push(shellP(lp(b-(k?.02:0),a+(k?.02:0),i/3),v1));SC.push({p,k,c:shellP((a+b)/2,(v0+v1)/2)})};for(let i=0;i<5;i++)q(.04+i*.185,.04+(i+1)*.185-.006,.71,.985,1);for(let i=0;i<4;i++)q(.06+i*.222,.06+(i+1)*.222-.006,.22,.69,2);for(let i=0;i<11;i++)q(.012+i*.0888,.012+(i+1)*.0888-.004,.0,.2,3)}
const turtle=(c,t,eat=0,sp=1.7)=>{const f=t*sp,b=sin(f);
 flip(c,34,6,PI*.80-.55*b,72,11,.5-.35*cos(f),1);flip(c,-54,12,PI*.86+.2*sin(f+1),32,9,.3,1);
 blob(c,[[54,2],[46,17],[10,27],[-34,25],[-64,14],[-72,8],[0,4]],true);c.fillStyle=LG(c,0,4,0,28,[0,'#f7ecc0',1,'#b3a679']);c.fill();c.strokeStyle='rgba(140,120,75,.35)';c.lineWidth=1.2;c.beginPath();for(let i=0;i<5;i++){c.moveTo(34-i*20,12);c.quadraticCurveTo(30-i*20,20,33-i*20,27)}c.stroke();
 // 脖子
 blob(c,[[38,-10],[56,-14],[70,-12],[70,10],[54,14],[38,14]],true);c.fillStyle=LG(c,0,-14,0,15,[0,'#a89c62',.6,'#ddd09c',1,'#a99d74']);c.fill();c.strokeStyle='rgba(95,82,45,.4)';c.lineWidth=1.2;c.beginPath();for(let i=0;i<4;i++){c.moveTo(47+i*5,-11);c.quadraticCurveTo(50+i*5,0,46+i*5,12)}c.stroke();
 const out=[];for(let i=0;i<=10;i++)out.push(shellP(i/10,1));for(let i=10;i>=0;i--)out.push([shellP(i/10,0)[0],shellP(i/10,0)[1]+3]);blob(c,out,true);c.fillStyle=LG(c,-10,-46,0,18,[0,'#e2c56d',.6,'#a88f4b',1,'#6d5f37']);c.fill();c.save();c.clip();
 for(const s of SC){blob(c,s.p,true);const[x,y]=s.c;c.fillStyle=RG(c,x,y,s.k==3?12:24,s.k==3?[0,'#7a6836',1,'#4d4326']:[0,'#96803c',.55,'#6c5a2c',1,'#3f3a20'],x-6,y+(s.k==2?7:3));c.fill();if(s.k<3){c.strokeStyle='rgba(236,204,112,.42)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<9;i++){const a=-PI*.98+i*PI*.12,L=s.k==2?17:11;c.moveTo(x-6+cos(a)*4,y+8+sin(a)*4);c.lineTo(x-6+cos(a)*L*1.2,y+8+sin(a)*L)}c.stroke()}}
 c.fillStyle=LG(c,0,-46,0,14,[0,'rgba(255,250,200,.42)',.35,'rgba(255,240,180,.05)',1,'rgba(20,30,30,.42)']);c.fillRect(-80,-50,150,80);c.lineWidth=5;c.strokeStyle='rgba(255,255,225,.3)';c.beginPath();for(let i=2;i<9;i++){const p=shellP(i/10,.9);i==2?c.moveTo(p[0],p[1]):c.lineTo(p[0],p[1])}c.stroke();c.restore();
 at(c,78,-2+sin(f*.5)*1.5,.92,()=>turtleHead(c,1,eat));
 flip(c,-52,14,PI*.78+.25*sin(f+.6),36,10,.35,0);flip(c,37,11,PI*.79+.52*b,80,13,-.35+.55*cos(f),0)};
const hatch=(c,t,big=1)=>{c.fillStyle='#39414c';for(const s of [-1,1]){const a=sin(t*7)*.35*s;c.save();c.translate(7,6*s);c.rotate(s*(1.15+a));c.beginPath();c.ellipse(9,0,11,3.4,0,0,T2);c.fillStyle='#e8ecea';c.fill();c.beginPath();c.ellipse(8,-.3*s,9.4,2.3,0,0,T2);c.fillStyle='#333b47';c.fill();c.restore();oval(c,-12,7*s,5.5,2.6,s*(2.4-a),'#434c58')}oval(c,0,0,15,11,0,'#e8ecea');oval(c,.4,0,13.6,9.6,0,RG(c,3,-3,15,[0,'#5e6a78',1,'#232a34']));c.strokeStyle='rgba(180,195,205,.35)';c.lineWidth=.8;c.beginPath();for(let i=-2;i<=2;i++){c.moveTo(i*5,-9);c.lineTo(i*5+1,9)}c.moveTo(-13,-3.5);c.lineTo(13,-3.5);c.moveTo(-13,3.5);c.lineTo(13,3.5);c.stroke();oval(c,18,0,6,5,0,RG(c,17,-2,7,[0,'#667280',1,'#2a323d']));dot(c,20,-3,1.4,'#fff');dot(c,20.3,-3,1,'#000');dot(c,20,3,1.4,'#fff');dot(c,20.3,3,1,'#000')};
const blade=(c,x,y,H,wd,b,a1,a2)=>{c.beginPath();c.moveTo(x-wd,y);c.bezierCurveTo(x-wd+b*.15,y-H*.4,x-wd*.8+b*.55,y-H*.75,x+b,y-H);c.bezierCurveTo(x+wd+b*.5,y-H*.72,x+wd+b*.15,y-H*.4,x+wd,y);c.closePath();c.fillStyle=a1;c.fill();c.strokeStyle=a2;c.lineWidth=wd*.35;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+b*.25,y-H*.5,x+b*.9,y-H*.93);c.stroke()};

S.add({id:'green-turtle',name:'綠蠵龜',latin:'Chelonia mydas',depth:6,range:'吃草約 2 公尺、夜裡休息約 10 公尺',size:'成龜長約 0.9–1.2 公尺',len:250,move:'swim',tag:'綠的是脂肪，龜殼不是',
 draw(c,t){turtle(c,t)},
 pages:[
 {h:'海底割草機',p:'綠蠵龜是海龜裡唯一以吃素為主的，靠鋸齒狀的喙割海草和藻類。名字裡的綠，說的是牠體內脂肪的顏色，龜殼其實是深褐、灰或橄欖色。',tip:'帶牠去吃草',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,gy=h*.86,N=54;if(!s.g){s.g=[];for(let i=0;i<N;i++)s.g.push(1);s.x=w*.3;s.y=h*.5;s.f=1;s.P=[]}
   const tx=m.inside?m.x:w*(.5+.34*sin(t*.35)),ty=m.inside?cl(m.y,h*.22,h*.74):h*(.6+.1*sin(t*.9)),ox=s.x;s.x+=cl((tx-s.x)*1.7,-w*.3,w*.3)*d;s.y+=(ty-s.y)*1.8*d;if(Math.abs(tx-s.x)>w*.05)s.tf=tx>s.x?1:-1;s.f=lp(s.f,s.tf||1,Math.min(1,d*5));
   BG(c,w,h,['#8ff0e4','#39bcd0','#1484ae','#0b5b86']);rays(c,w,h,t,.24,7);reef(c,w,h,h*.76,t);
   for(let i=0;i<9;i++){const x=((R(i)*w+t*18)%(w*1.1))-w*.05,y=h*(.2+.18*R(i+4))+sin(t+i)*5;oval(c,x,y,8*u,3.4*u,0,'rgba(20,90,120,.5)');c.beginPath();c.moveTo(x-6*u,y);c.lineTo(x-13*u,y-4*u);c.lineTo(x-13*u,y+4*u);c.fill()}
   sand(c,w,h,gy-h*.03,t,'#dcdca6','#6f8a68');
   const hx=s.x+s.f*u*96,hy=s.y+u*4;let eat=0;
   const row=(o)=>{for(let i=0;i<N;i++){if(i%2!=o)continue;const x=w*(i+.5)/N+R(i)*6*u,H=h*(.2+.13*R(i+30))*(.28+.72*s.g[i]);if(Math.abs(x-hx)<w*.035&&hy>gy-H-h*.05&&s.g[i]>.05){s.g[i]=Math.max(0,s.g[i]-d*1.6);eat=1;if(s.P.length<40&&R(t*50+i)>.7)s.P.push([hx,hy,(R(t*9+i)-.5)*w*.12,-h*.05*R(t+i),1.4])}else s.g[i]=Math.min(1,s.g[i]+d*.07);const b=sin(t*1.3+x/w*7)*h*.04+R(i+2)*8;blade(c,x,gy+h*(o?.05:.01),H,(o?4.4:3.6)*u,b,o?(i%3?'#4fae4e':'#7cc552'):'#2c8a62','rgba(225,255,170,.35)');blade(c,x+7*u,gy+h*(o?.055:.015),H*.72,(o?3.6:3)*u,b*1.3+6*u,o?'#3b9a50':'#237a5c','rgba(215,255,170,.22)')}};
   row(0);oval(c,s.x,gy+h*.02,w*.13,h*.02,0,'rgba(20,60,50,.3)');at(c,s.x,s.y,u*1.28,()=>{c.scale(s.f<0?-1:1,1);turtle(c,t,s.e||0,2)},cl((ty-s.y)/h,-.3,.3)*(s.f<0?-1:1));row(1);
   s.e=lp(s.e||0,eat?.5+.5*sin(t*14):0,Math.min(1,d*12));for(let i=s.P.length-1;i>=0;i--){const p=s.P[i];p[0]+=p[2]*d;p[1]+=(p[3]+h*.04)*d;p[4]-=d;if(p[4]<0){s.P.splice(i,1);continue}at(c,p[0],p[1],u,()=>oval(c,0,0,7,2,p[4]*4,'#9ddb5c'))}
   motes(c,w,h,t,24)}},
 {h:'沙溫決定男女',p:'小海龜的性別由沙子的溫度決定。孵化時低於 27.7°C 會是公的，高於 31°C 會是母的，中間則有公有母。沙灘越來越熱，公龜可能越來越少。',tip:'左右移，調沙溫',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640;const k0=m.inside?cl(m.x/w,0,1):.5+.5*sin(t*.55);s.k=lp(s.k==null?.3:s.k,k0,Math.min(1,d*4));const T=25.5+s.k*8,y0=h*.3,hot=s.k;
   c.fillStyle=LG(c,0,0,0,y0,[0,mix([74,140,205],[244,128,70],hot),1,mix([190,228,235],[255,220,140],hot)]);c.fillRect(0,0,w,y0+h*.05);const sx=w*lp(.2,.8,s.k),sy=h*lp(.2,.1,s.k);GD(c,sx,sy,h*lp(.2,.45,hot),'255,235,150',.95);dot(c,sx,sy,h*lp(.04,.065,hot),'#fffbe0');
   c.fillStyle=LG(c,0,y0-h*.07,0,y0,[0,'#2f9fb5',1,'#7fd6d0']);c.fillRect(0,y0-h*.07,w,h*.1);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,y0-h*.045+i*h*.018);for(let j=1;j<=8;j++)c.lineTo(w*j/8,y0-h*.045+i*h*.018+sin(t+j+i)*2);c.stroke()}
   blob(c,[[-20,h+20],[-20,y0+h*.02],[w*.25,y0-h*.01],[w*.5,y0+h*.02],[w*.75,y0-h*.015],[w+20,y0+h*.02],[w+20,h+20]],true);c.fillStyle=LG(c,0,y0,0,h,[0,mix([246,224,170],[255,206,130],hot),.35,mix([206,168,112],[226,140,78],hot),1,mix([112,88,74],[142,64,44],hot)]);c.fill();
   for(let i=0;i<4;i++){c.strokeStyle='rgba(90,55,35,.13)';c.lineWidth=h*.012;c.beginPath();c.moveTo(0,h*(.45+.15*i));c.bezierCurveTo(w*.3,h*(.42+.15*i),w*.6,h*(.5+.15*i),w,h*(.44+.15*i));c.stroke()}c.fillStyle='rgba(255,240,205,.35)';c.beginPath();for(let i=0;i<70;i++)circ(c,w*R(i),y0+h*.04+(h-y0)*R(i+80),(.8+1.4*R(i+3))*u);c.fill();
   // 海濱植物
   for(let i=0;i<9;i++)blade(c,w*.9+(i-4)*7*u,y0+h*.01,h*(.1+.06*R(i)),3*u,(i-4)*7*u+sin(t+i)*4,i%2?'#4d9a4a':'#7bbb57','rgba(255,255,200,.3)');
   if(hot>.55)for(let i=0;i<5;i++){c.strokeStyle=`rgba(255,250,210,${(hot-.55)*.9})`;c.lineWidth=2.5;c.beginPath();for(let j=0;j<7;j++){const x=w*(.3+.12*i)+sin(t*3+j+i)*5,y=y0-j*h*.016;j?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
   // 巢室
   const cx=w*.56,cy=h*.68;blob(c,[[cx-w*.04,y0+h*.02],[cx+w*.04,y0+h*.02],[cx+w*.06,h*.46],[cx+w*.29,h*.56],[cx+w*.31,h*.78],[cx+w*.17,h*.95],[cx-w*.17,h*.95],[cx-w*.31,h*.78],[cx-w*.29,h*.56],[cx-w*.06,h*.46]],true);c.fillStyle=RG(c,cx,cy,w*.36,[0,mix([84,62,62],[132,58,40],hot),1,mix([52,38,48],[84,30,28],hot)]);c.fill();c.strokeStyle='rgba(255,225,165,.35)';c.lineWidth=3;c.stroke();
   let F=0;const E=[];for(let r=0,i=0;r<3;r++)for(let j=0;j<[5,6,5][r];j++,i++)E.push([cx+(j-([5,6,5][r]-1)/2)*w*.092,cy-h*.06+r*h*.105,i]);
   for(const [x,y,i] of E){const th=27.7+3.3*(((i*7)%16)+.5)/16,f=T>th;if(f)F++;const q=Math.abs(T-th)<.25?sin(t*30)*2:0,r=w*.043;GD(c,x,y,r*1.9,f?'255,110,160':'90,180,255',.5);at(c,x+q,y-r*.55+sin(t*2.5+i)*r*.1,u*1.02,()=>hatch(c,t+i),-PI/2+.15*sin(t*2+i*2));
    c.beginPath();c.moveTo(x-r+q,y-r*.05);for(let z=0;z<=6;z++)c.lineTo(x-r+q+z*r/3,y-r*.05+(z%2?r*.24:-r*.05));c.bezierCurveTo(x+r+q,y+r*1.25,x-r+q,y+r*1.25,x-r+q,y-r*.05);c.fillStyle=RG(c,x,y+r*.3,r*1.2,[0,'#fffdf4',.6,f?'#ffdbe4':'#dceeff',1,f?'#d08ba0':'#8aaed0'],x-r*.3,y+r*.1);c.fill()}
   sex(c,w*.82,h*.42,h*.028,true);TX(c,String(F),w*.87,h*.425,h*.055,'#ffc4d8','left');sex(c,w*.3,h*.43,h*.028,false);TX(c,String(16-F),w*.35,h*.425,h*.055,'#c4e8ff','left');
   thermo(c,w*.07,h*.38,h*.48,cl((T-25.5)/8,.03,1),[[(27.7-25.5)/8,'27.7°'],[(31-25.5)/8,'31°']]);TX(c,T.toFixed(1)+'°C',w*.03,h*.96,h*.052,'#fff','left')}},
 {h:'哭是在排鹽',p:'海龜在海裡吃喝，身體會累積太多鹽，光靠腎臟排不完。眼睛旁邊的鹽腺會接手，把多餘的鹽濃縮後排出來，從眼睛流下，看起來就像在哭。',tip:'按住喝海水，再放開',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640;if(!s.T){s.T=[];s.C=[];s.k=.5;s.e=0}const on=m.inside?m.down:(t%7)<2.6;s.w=lp(s.w||0,on?1:0,Math.min(1,d*3));if(on)s.k=Math.min(1,s.k+d*.4);
   c.fillStyle=LG(c,0,0,0,h,[0,'#1c2a63',.4,'#6a4b93',.62,'#ef9a86',1,'#ffd9a0']);c.fillRect(0,0,w,h);for(let i=0;i<26;i++)dot(c,w*R(i),h*.35*R(i+9),(.6+R(i+3))*u*(1+.4*sin(t*2+i)),'rgba(255,250,225,.8)');GD(c,w*.16,h*.2,h*.25,'255,245,210',.7);dot(c,w*.16,h*.2,h*.055,'#fff8e0');
   seaFront(c,w,h,h*.55,t*.6,0,[0,'#e8a48f',.2,'#5a6fa5',1,'#2b3a78'],h*.008);sand(c,w,h,h*.74,t,'#f0cf9a','#80604f');
   // 結晶
   for(const p of s.C){at(c,p[0],p[1],u*p[2],()=>{c.beginPath();c.rect(-5,-5,10,10);c.fillStyle='#ffffff';c.fill();c.fillStyle='rgba(120,190,230,.6)';c.beginPath();c.moveTo(5,-5);c.lineTo(8,-8);c.lineTo(8,2);c.lineTo(5,5);c.fill();c.fillStyle='rgba(200,235,255,.9)';c.beginPath();c.moveTo(-5,-5);c.lineTo(-2,-8);c.lineTo(8,-8);c.lineTo(5,-5);c.fill()},p[3])}
   // 大頭特寫
   const hx=w*.55,hy=h*.46+sin(t*1.2)*h*.006-s.w*h*.01,q=u*6.6;
   blob(c,[[-30,h*.72],[w*.05,h*.52],[w*.2,h*.47],[w*.3,h*.52],[w*.36,h*.78],[w*.2,h*.95],[-30,h]],true);c.fillStyle=LG(c,0,h*.45,0,h*.95,[0,'#c9a650',.5,'#7c6632',1,'#43371f']);c.fill();c.save();c.clip();for(let i=0;i<4;i++){blob(c,[[w*(.02+.09*i),h*.45],[w*(.1+.09*i),h*.46],[w*(.12+.09*i),h*.62],[w*(.03+.09*i),h*.64]],true);c.fillStyle=RG(c,w*(.07+.09*i),h*.55,w*.08,[0,'#8f7638',1,'#54461f']);c.fill()}c.restore();
   blob(c,[[w*.22,h*.56],[w*.36,h*.4],[w*.5,h*.36],[w*.55,h*.62],[w*.4,h*.75],[w*.24,h*.82]],true);c.fillStyle=LG(c,0,h*.38,0,h*.8,[0,'#a8985a',.6,'#dccc95',1,'#8e7d58']);c.fill();c.strokeStyle='rgba(85,70,38,.4)';c.lineWidth=3*u;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w*(.28+.035*i),h*(.5-.02*i));c.quadraticCurveTo(w*(.31+.035*i),h*.6,w*(.29+.035*i),h*(.76-.02*i));c.stroke()}
   const cry=!on&&s.k>.08;at(c,hx,hy,q,()=>{turtleHead(c,1,s.w*(.6+.4*sin(t*9)),cry?.28+.1*sin(t*3):.05);
    // 鹽腺透視
    const g=s.k,pu=1+.08*sin(t*5);c.save();c.translate(-1,-5);c.scale(pu,pu);c.globalAlpha=.35+.6*g;blob(c,[[-8,-3],[-2,-7],[3,-5],[1,0],[-4,4],[-9,2]],true);c.fillStyle=RG(c,-3,-2,8,[0,'#f4ffff',.5,'#7fdcf4',1,'#2f8fc4']);c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.5;c.beginPath();for(let i=0;i<5;i++){c.moveTo(2,-3);c.quadraticCurveTo(-2,-4+i,-7,-4+i*1.7)}c.stroke();c.restore()});
   GD(c,hx-q*3,hy-q*6,q*14,'150,235,255',.35*s.k);
   if(cry){s.k=Math.max(0,s.k-d*.17);s.e+=d;if(s.e>.22){s.e=0;s.T.push([hx+q*5,hy+q*1.5,0])}}
   for(let i=s.T.length-1;i>=0;i--){const p=s.T[i];p[2]+=d;const ck=p[2]<1;p[1]+=(ck?h*.13:h*.75)*d;p[0]-=ck?q*1.6*d:0;const r=q*(.55+.35*Math.min(1,p[2]));c.beginPath();c.moveTo(p[0],p[1]-r*1.9);c.quadraticCurveTo(p[0]+r*1.2,p[1]-r*.1,p[0]+r*.85,p[1]+r*.3);c.arc(p[0],p[1]+r*.25,r*.88,0,PI);c.quadraticCurveTo(p[0]-r*1.2,p[1]-r*.1,p[0],p[1]-r*1.9);c.fillStyle=RG(c,p[0],p[1],r*1.6,[0,'#ffffff',.6,'#a9e6fa',1,'#4aa8d8']);c.fill();dot(c,p[0]-r*.3,p[1]-r*.1,r*.24,'#fff');if(p[1]>h*.87){s.T.splice(i,1);if(s.C.length>36)s.C.shift();const j=s.C.length+t;s.C.push([p[0]+(R(j)-.5)*w*.22,h*(.86+.08*R(j+2)),.7+R(j+4)*.9,R(j+5)*3])}}
   // 漲上來的海水
   if(s.w>.02){c.globalAlpha=.8;seaFront(c,w,h,lp(h*1.03,h*.6,s.w),t*1.6,0,[0,'#7fdde0',1,'#1c6fa0'],h*.016);c.globalAlpha=1}
   pill(c,w*.72,h*.07,w*.23,h*.045,s.k,'#9beaff');TX(c,'體內鹽分',w*.835,h*.155,h*.042)}}],
 src:[{t:'NOAA Fisheries: Green Turtle',u:'https://www.fisheries.noaa.gov/species/green-turtle'},{t:'NOAA Ocean Service: Temperature-dependent sex',u:'https://oceanservice.noaa.gov/facts/temperature-dependent.html'},{t:'Florida Museum: Sea turtle adaptations',u:'https://www.floridamuseum.ufl.edu/earth-systems/blog/tell-me-about-sea-turtle-adaptations/'},{t:'SeaWorld: Sea turtle diet（鋸齒狀的喙）',u:'https://seaworld.org/animals/all-about/sea-turtles/diet/'},{t:'Wikipedia: Salt gland',u:'https://en.wikipedia.org/wiki/Salt_gland'},{t:'Ifremer: 馬約特島綠蠵龜潛水研究',u:'https://archimer.ifremer.fr/doc/00139/25014/'}]});

/* ================= 軸孔珊瑚 ================= */
const mkCoral=(sd,n,Wd,H)=>{const B=[];for(let i=0;i<n;i++){const k=(i+.5)/n*2-1,row=i%3,a=-PI/2+k*1.02,L=H*(.62+.2*R(sd+i))*(1-.22*k*k)*(1-.13*row),x0=k*Wd*.16,y0=-H*.05,x1=x0+cos(a)*L*Wd/H*.62,y1=y0+sin(a)*L*(1.08);B.push({a:[x0,y0],b:[x1,y1],w:H*.052,z:row});
  for(let j=0;j<3;j++){const q=.38+.2*j+.08*R(sd+i*5+j),bx=lp(x0,x1,q),by=lp(y0,y1,q),aa=a+(j%2?1:-1)*(.42+.3*R(sd+i*3+j)),l=H*(.24+.14*R(sd+i*7+j));B.push({a:[bx,by],b:[bx+cos(aa)*l,by+sin(aa)*l],w:H*.042,z:row-.3})}}B.sort((p,q)=>q.z-p.z);return B};
const HC=[[138,96,58],[206,152,84],[172,146,255]],BC=[[176,184,190],[250,250,244],[255,255,255]];
const coralRaw=(c,B,kf,sc,h1=HC)=>{for(let i=0;i<B.length;i++){const b=B[i],k=cl(kf(b,i),0,1),sh=b.z>1?.62:b.z>.4?.82:1,dk=[14,46,74],col=j=>{const q=mx(h1[j],BC[j],k);return mix(dk,q,sh)};const[ax,ay]=b.a,[bx,by]=b.b,dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=b.w,s=nx>0?-1:1;
  c.lineCap='round';const ln=(o,ww,cc,q=1)=>{c.strokeStyle=cc;c.lineWidth=ww;c.beginPath();c.moveTo(ax+nx*s*o,ay+ny*s*o);c.lineTo(lp(ax,bx,q)+nx*s*o,lp(ay,by,q)+ny*s*o);c.stroke()};
  ln(0,w*2.2,col(0));ln(w*.28,w*1.35,col(1));
  // 鱗片狀的珊瑚杯
  const n=Math.max(3,Math.floor(l/(w*1.15)));c.fillStyle=col(1);c.beginPath();for(let j=0;j<n;j++)for(let q=-1;q<=1;q++){const u=(j+.45+(q?0:.5))/n;if(u>.93)continue;const X=lp(ax,bx,u)+nx*q*w*1.02,Y=lp(ay,by,u)+ny*q*w*1.02;c.moveTo(X+w*.42,Y);c.arc(X,Y,w*.42,0,T2)}c.fill();
  c.fillStyle=k>.5?'rgba(120,135,150,.55)':'rgba(82,48,34,.55)';c.beginPath();for(let j=0;j<n;j++)for(let q=-1;q<=1;q++){const u=(j+.45+(q?0:.5))/n;if(u>.93)continue;const X=lp(ax,bx,u)+nx*q*w*1.08+dx/l*w*.12,Y=lp(ay,by,u)+ny*q*w*1.08+dy/l*w*.12;c.moveTo(X+w*.19,Y);c.arc(X,Y,w*.19,0,T2)}c.fill();
  dot(c,bx,by,w*1.12,col(2));dot(c,bx+nx*s*w*.3,by+ny*s*w*.3-w*.2,w*.62,mix(mx(h1[2],BC[2],k),W0,.45));dot(c,bx+dx/l*w*.3,by+dy/l*w*.3,w*.26,k>.5?'rgba(130,145,165,.7)':'rgba(70,40,120,.75)')}};
// 珊瑚形狀固定：畫一次存起來，白化程度變了才重畫（每 0.12 秒最多一次）
const CC=new Map();
const coral=(c,B,kf,sc,h1=HC)=>{if(typeof document==="undefined")return coralRaw(c,B,kf,sc,h1);const m=c.getTransform(),q=Math.min(4,Math.max(.25,Math.ceil(Math.hypot(m.a,m.b)*4)/4)),ks=B.map((b,i)=>Math.round(cl(kf(b,i),0,1)*20)/20),key=B.length+"|"+h1+"|"+q,sig=ks.join(),now=performance.now();let o=CC.get(key);const X=190,T=230,D=30;
 if(!o){if(CC.size>12)CC.delete(CC.keys().next().value);const v=document.createElement("canvas");v.width=2*X*q;v.height=(T+D)*q;o={v,x:v.getContext("2d",{willReadFrequently:true}),t:-1e9};CC.set(key,o)}
 if(o.sig!==sig&&now-o.t>120){o.x.setTransform(1,0,0,1,0,0);o.x.clearRect(0,0,o.v.width,o.v.height);o.x.setTransform(q,0,0,q,X*q,T*q);coralRaw(o.x,B,(b,i)=>ks[i],sc,h1);o.sig=sig;o.t=now}
 c.drawImage(o.v,-X,-T,2*X,T+D)};
const damsel=(c,t,a='#2f7fe8',b='#ffe14a')=>{const w=sin(t*9)*3;fan(c,-16,0,PI-.5,PI+.5,k=>17-5*sin(PI*k),6,b,'rgba(120,80,0,.3)',.8,w*.03);fan(c,2,-9,-PI*.75,-PI*.35,k=>12,5,a,null);blob(c,[[24,0],[14,-10],[0,-13],[-18,-4],[-18,4],[0,12],[14,9]],true);c.fillStyle=LG(c,0,-13,0,13,[0,'#8fd2ff',.35,a,1,'#123a86']);c.fill();oval(c,-9,1,9,6,0,b);fan(c,8,3,PI*.6,PI*.95,k=>9,4,'rgba(255,255,255,.5)',null);eye(c,15,-2,3.3,'#e8f6ff','#0d2f66')};
const CB=mkCoral(5,15,105,108),CB2=mkCoral(21,13,150,150);
const polyp=(c,x,y,r,t,op,al)=>{/* 正上方小水螅體 */c.strokeStyle=al;c.lineWidth=r*.3;c.lineCap='round';c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4+sin(t+i)*.1;c.moveTo(x,y);c.lineTo(x+cos(a)*r*op,y+sin(a)*r*op)}c.stroke()};

S.add({id:'acropora-coral',name:'軸孔珊瑚',latin:'Acropora millepora',depth:10,range:'2–12 公尺',size:'單一珊瑚蟲直徑約 1–2 公釐',len:250,move:'sit',tag:'一半健康，一半白化',
 draw(c,t){oval(c,0,1,82,9,0,'rgba(5,25,40,.4)');rock(c,0,-2,60,13,3,'#a68d86','#4a3f52');coral(c,CB,b=>(b.b[0]+6)/26,1);
  for(let i=0;i<4;i++){const x=-58+i*13+sin(t*.8+i*2)*9,y=-98-R(i+3)*24+cos(t*1.1+i)*5;at(c,x,y,.34,()=>damsel(c,t+i),0,cos(t*.8+i*2)>0?1:-1)}},
 pages:[
 {h:'陽光房客',p:'珊瑚是動物，每隻珊瑚蟲的身體裡住著會行光合作用的藻類。藻類照到光就製造醣和氧氣，做出的養分最多有九成交給珊瑚。',tip:'移動陽光照牠',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,cx=w*.5,by=h*.9;const lx=m.inside?m.x:w*(.5+.42*sin(t*.5));s.x=lp(s.x==null?lx:s.x,lx,Math.min(1,d*6));s.e=s.e==null?.5:s.e;const hit=cl(1-Math.abs(s.x-cx)/(w*.24),0,1);s.e=cl(s.e+(hit*.42-.13)*d,0,1);if(!s.P)s.P=[];
   BG(c,w,h,['#2a9fc4','#12658f','#0b3b63','#0a2747']);
   // 光束
   c.save();c.globalCompositeOperation='lighter';const g=LG(c,0,0,0,h,[0,'rgba(255,246,190,.7)',1,'rgba(150,235,220,.08)']);c.fillStyle=g;for(let i=0;i<2;i++){const q=w*(.07+.05*i);c.beginPath();c.moveTo(s.x-q*.6,0);c.lineTo(s.x+q*.6,0);c.lineTo(s.x+q*1.7,h);c.lineTo(s.x-q*1.7,h);c.fill()}c.restore();GD(c,s.x,0,w*.2,'255,248,205',.9);motes(c,w,h,t,20);
   // 骨骼杯
   blob(c,[[-20,h+20],[-20,h*.86],[w*.15,h*.8],[w*.27,h*.72],[w*.31,h*.62],[w*.36,h*.6],[w*.39,h*.7],[w*.42,h*.84],[w*.58,h*.84],[w*.61,h*.7],[w*.64,h*.6],[w*.69,h*.62],[w*.73,h*.72],[w*.85,h*.8],[w+20,h*.86],[w+20,h+20]],true);c.fillStyle=LG(c,0,h*.58,0,h,[0,'#fff7e6',.4,'#d9c3b4',1,'#7c6780']);c.fill();c.save();c.clip();c.strokeStyle='rgba(120,90,100,.28)';c.lineWidth=2.5*u;c.beginPath();for(let i=0;i<20;i++){const x=w*(i+.5)/20;c.moveTo(x,h*.6);c.quadraticCurveTo(x+(x-cx)*.05,h*.8,x+(x-cx)*.15,h)}c.stroke();for(let i=0;i<26;i++)oval(c,w*R(i),h*(.7+.3*R(i+4)),(3+5*R(i+7))*u,(2+3*R(i+7))*u,0,'rgba(110,80,100,.25)');c.restore();
   const E=s.e,T=(a,b)=>mix(a,b,E),top=h*lp(.5,.4,E),rw=w*lp(.105,.135,E);
   // 觸手（後排、前排）
   const ten=(i,n,fr)=>{const k=(i+.5)/n*2-1,a=-PI/2+k*(fr?1.25:.85),L=h*lp(.13,.29,E)*(fr?1:.85),bx=cx+k*rw*.95,bb=top+(fr?h*.015:-h*.01)*(1-k*k),p=[];for(let j=0;j<=6;j++){const q=j/6,z=a+k*q*.7+sin(t*1.5+i*1.3-q*2.5)*.3*q;p.push([bx+cos(z)*L*q,bb+sin(z)*L*q])}tube(c,p,q=>w*.0205*(1-.45*q));c.fillStyle=LG(c,bx,bb,p[6][0],p[6][1],[0,T([190,190,200],fr?[236,142,98]:[178,92,92]),1,T([225,228,232],[255,205,150])]);c.fill();c.strokeStyle='rgba(255,245,225,.4)';c.lineWidth=2.4*u;c.beginPath();c.moveTo(p[1][0]-w*.005,p[1][1]);for(let j=2;j<6;j++)c.lineTo(p[j][0]-w*.005,p[j][1]);c.stroke();dot(c,p[6][0],p[6][1],w*.0165,T([240,240,245],[255,232,196]));
    for(let j=1;j<6;j++)for(let z=0;z<2;z++){const X=p[j][0]+(z?1:-1)*w*.006,Y=p[j][1]+(z?3:-3)*u;const li=cl(1-Math.abs(X-s.x)/(w*.13),0,1);dot(c,X,Y,w*.0052,mix([128,110,40],[255,222,70],li))}return p[6]};
   for(let i=0;i<7;i++)ten(i,7,0);
   // 身體剖面
   blob(c,[[cx-rw*1.05,top],[cx-rw*.4,top-h*.02],[cx,top+h*.012],[cx+rw*.4,top-h*.02],[cx+rw*1.05,top],[cx+rw*.98,h*.66],[cx+w*.075,h*.85],[cx,h*.875],[cx-w*.075,h*.85],[cx-rw*.98,h*.66]],true);c.fillStyle=LG(c,cx-rw,0,cx+rw,0,[0,T([186,186,196],[214,112,88]),.3,T([238,238,240],[255,186,138]),.7,T([224,224,230],[242,150,110]),1,T([150,150,168],[168,74,78])]);c.fill();c.strokeStyle='rgba(255,240,220,.55)';c.lineWidth=2.5*u;c.stroke();
   // 胃腔
   blob(c,[[cx-w*.018,top+h*.02],[cx+w*.018,top+h*.02],[cx+w*.026,h*.55],[cx+w*.055,h*.66],[cx+w*.04,h*.78],[cx,h*.81],[cx-w*.04,h*.78],[cx-w*.055,h*.66],[cx-w*.026,h*.55]],true);c.fillStyle=LG(c,0,top,0,h*.8,[0,'#7e2f4c',1,'#4a1b40']);c.fill();GD(c,cx,h*.7,w*.09,'255,205,90',.75*E);
   // 組織裡的藻
   for(let i=0;i<34;i++){const sd=i%2?1:-1,q=R(i+3),y=lp(top+h*.05,h*.79,q),x=cx+sd*lp(rw*.45,rw*.88,R(i+17))*(q>.6?1-(q-.6)*1.05:1),li=cl(1-Math.abs(x-s.x)/(w*.15),0,1),r=w*.0118*(1+.1*sin(t*3+i));if(li>.3)GD(c,x,y,r*2.4,'255,225,90',li*.55);dot(c,x,y,r,mix([96,84,34],[214,168,38],li));dot(c,x-r*.25,y-r*.3,r*.5,mix([140,124,60],[255,240,130],li));if(li>.35&&s.P.length<60&&R(i*3+Math.floor(t*30))>.982)s.P.push([x,y,0,R(i+t)>.55?1:0])}
   for(let i=0;i<9;i++)ten(i,9,1);oval(c,cx,top+h*.022,rw*.3,h*.014,0,'#7e2f4c');
   for(let i=s.P.length-1;i>=0;i--){const p=s.P[i];p[2]+=d;if(p[3]){p[1]-=h*.16*d;p[0]+=sin(t*4+i)*.5;c.strokeStyle='rgba(225,250,255,.9)';c.lineWidth=1.5*u;c.beginPath();c.arc(p[0],p[1],4.5*u,0,T2);c.stroke();dot(c,p[0]-1.4*u,p[1]-1.4*u,1.2*u,'#fff');if(p[2]>3.5)s.P.splice(i,1)}else{p[0]+=(cx-p[0])*d*1.6;p[1]+=(h*.7-p[1])*d*1.6;c.fillStyle='#fff3a8';c.beginPath();for(let j=0;j<6;j++){const a=j*PI/3+t;c.lineTo(p[0]+cos(a)*4.6*u,p[1]+sin(a)*4.6*u)}c.fill();if(p[2]>2)s.P.splice(i,1)}}
   pill(c,w*.05,h*.07,w*.25,h*.045,E,'#ffd451');TX(c,'珊瑚的養分',w*.05,h*.15,h*.042,'#fff','left')}},
 {h:'只多一度',p:'水溫只要比夏天最高溫再高 1°C，珊瑚就開始吃不消，會把大部分藻類趕出去，露出白色骨骼。及早降溫還救得回來，要花好幾個月。',tip:'按住升溫，放開降溫',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,on=m.inside?m.down:(t%10)<5;if(s.T==null){s.T=.15;s.k=0;s.P=[]}s.T=cl(s.T+(on?.3:-.26)*d,0,1);const hot=s.T;s.k=cl(s.k+(hot>.5?(hot-.4)*.6:-.13)*d,0,1);const W=(a,b)=>mix(a,b,hot);
   BG(c,w,h,[W([120,232,236],[250,220,160]),W([42,176,206],[214,158,130]),W([18,112,156],[132,96,120]),W([10,74,112],[78,54,88])]);rays(c,w,h,t,.2,5);reef(c,w,h,h*.76,t);sand(c,w,h,h*.84,t);
   if(hot>.4){c.strokeStyle=`rgba(255,235,190,${(hot-.4)*.55})`;c.lineWidth=3*u;c.beginPath();for(let i=0;i<8;i++){const x=w*(.06+.125*i);for(let j=0;j<=8;j++){const y=h*(.75-.07*j),X=x+sin(t*3+j*.9+i)*7*u;j?c.lineTo(X,y):c.moveTo(X,y)}}c.stroke()}
   const cx=w*.52,by=h*.87,q=u*1.55;const fish=(i)=>{const go=sm((s.k-.25-.05*(i%4))*2.4),a=t*(.6+.1*(i%3))+i*1.7,x=cx+cos(a)*w*(.16+.03*(i%4))+go*w*.8*(i%2?1:-1),y=h*(.33+.07*(i%5))+sin(a*1.3)*h*.05;at(c,x,y,u*(.62+.1*(i%3)),()=>damsel(c,t+i,i%3?'#2f7fe8':'#ff8d3a',i%3?'#ffe14a':'#fff0c4'),0,go>.05?(i%2?1:-1):(sin(a)>0?-1:1))};for(let i=0;i<4;i++)fish(i);
   for(const z of [[-.36,.5,60],[.34,.46,130]]){at(c,cx+w*z[0],by,u*z[1]*1.7,()=>coral(c,CB,(b,i)=>s.k*1.6-.6*R(i+z[2]),1,z[2]>99?[[52,112,88],[110,196,120],[255,170,96]]:[[150,62,92],[232,124,146],[255,205,190]]))}
   oval(c,cx,by+h*.01,w*.2,h*.03,0,'rgba(50,30,40,.4)');rock(c,cx,by,w*.13,h*.055,3,'#b49a8e','#5a4a5a');at(c,cx,by,q,()=>coral(c,CB2,(b,i)=>s.k*1.7-.7*R(i),1));
   if(hot>.5&&s.k<.98&&s.P.length<90)for(let i=0;i<2;i++){const b=CB2[Math.floor(R(t*13+i)*CB2.length)];s.P.push([cx+b.b[0]*q,by+b.b[1]*q,R(t+i)*6,0])}
   if(hot<.35&&s.k>.03&&s.P.length<60&&R(t*3)>.5){const b=CB2[Math.floor(R(t*17)*CB2.length)];s.P.push([cx+b.b[0]*q,by+b.b[1]*q,R(t)*6,1])}
   for(let i=s.P.length-1;i>=0;i--){const p=s.P[i];p[3]+=p[3]>=1&&p[3]<1.0001?0:0;p[4]=(p[4]||0)+d;const k=p[4]/2.4;if(k>=1){s.P.splice(i,1);continue}const z=p[3]?1-k:k,X=p[0]+cos(p[2])*z*w*.1+sin(t*2+p[2])*6*u,Y=p[1]-z*h*.24;dot(c,X,Y,4*u,`rgba(150,112,24,${.9*(p[3]?1:1-k)})`);dot(c,X-u,Y-u,2*u,`rgba(255,226,110,${.95*(p[3]?1:1-k)})`)}
   for(let i=4;i<8;i++)fish(i);motes(c,w,h,t,18);thermo(c,w*.07,h*.2,h*.55,cl(hot,.04,1),[[.5,'+1°C'],[.04,'夏季最高']]);if(s.k>.8)TX(c,'白化了',cx,h*.1,h*.07,'#fff')}},
 {h:'約好同一晚',p:'一年一次，初夏月亮快圓的那幾晚，這種珊瑚會一起放出卵和精子包成的小球。小球往海面浮，散開以後，精子遇上別株的卵就能受精。',tip:'把月亮調圓再點一下',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,y0=h*.27;if(!s.B){s.B=[];s.n=m.clicks;s.c=0}const mk=m.inside?cl(m.x/w,0,1):.5+.5*sin(t*.5+4.6);s.m=lp(s.m==null?0:s.m,mk,Math.min(1,d*5));const full=1-Math.abs(s.m-.5)*2,ok=full>.72,cx=w*.5;
   s.c-=d;if((m.clicks!=s.n||(!m.inside&&ok))&&ok&&s.c<=0){s.c=2.2;for(const g of [0,1,2])CB2.forEach((b,i)=>{if(s.B.length<230&&(g==1||i%2))s.B.push({g,i,z:-R(i+g*9)*1.6,r:.7+.6*R(i+3),x:0,y:0})})}s.n=m.clicks;
   c.fillStyle=LG(c,0,0,0,y0,[0,'#0c1440',1,mix([34,46,104],[78,98,170],full)]);c.fillRect(0,0,w,y0+5);for(let i=0;i<34;i++)dot(c,w*R(i+5),y0*R(i+44),(.5+R(i))*u,`rgba(255,250,225,${.4+.5*Math.abs(sin(t+i))})`);
   const lx=w*lp(.12,.88,s.m),ly=y0*(.75-.32*sin(PI*s.m)),r=h*.075;GD(c,lx,ly,r*4,'255,244,200',.25+.6*full);dot(c,lx,ly,r,'#39406e');c.save();c.beginPath();c.arc(lx,ly,r,0,T2);c.clip();dot(c,lx+(s.m<.5?1:-1)*r*2.05*(1-full),ly,r*1.02,'#fff6d6');oval(c,lx-r*.3,ly-r*.2,r*.22,r*.18,0,'rgba(200,180,140,.3)');oval(c,lx+r*.3,ly+r*.3,r*.3,r*.2,0,'rgba(200,180,140,.25)');c.restore();
   seaFront(c,w,h,y0,t*.7,0,[0,mix([30,70,120],[86,150,190],full),.3,mix([14,42,88],[28,84,136],full),1,'#071734'],h*.008);c.save();c.beginPath();c.rect(0,y0+3,w,h);c.clip();c.globalCompositeOperation='lighter';c.fillStyle=LG(c,0,y0,0,h,[0,`rgba(190,220,255,${.3*full})`,1,'rgba(120,170,255,0)']);c.beginPath();c.moveTo(lx-r,y0);c.lineTo(lx+r,y0);c.lineTo(lx+r*4,h);c.lineTo(lx-r*4,h);c.fill();c.restore();
   hump(c,w,h,h*.84,h*.12,12,'#1a3c66','#0a1c3a');hump(c,w,h,h*.95,h*.05,44,'#2c4568','#0d1c38');
   const PZ=[[w*.17,h*.92,.78],[cx,h*.97,1.22],[w*.83,h*.92,.78]],PC=[[[40,52,106],[92,100,176],[190,170,255]],[[84,44,92],[176,104,140],[255,190,190]],[[30,72,98],[70,140,156],[170,240,220]]];PZ.forEach((z,g)=>at(c,z[0],z[1],u*z[2],()=>coral(c,CB2,()=>0,1,PC[g])));
   for(let i=s.B.length-1;i>=0;i--){const b=s.B[i],z=PZ[b.g],e=CB2[b.i].b;b.z+=d;const X0=z[0]+e[0]*u*z[2],Y0=z[1]+e[1]*u*z[2]-3*u,q=Math.max(0,b.z-.6),Y=Math.max(y0+h*.012+R(b.i)*h*.02,Y0-q*h*.13*b.r),top=Y<y0+h*.045,X=X0+sin(t*1.3+b.i)*q*4*u+(top?sin(b.i*9)*(q-2)*6*u:0);if(b.z>9){s.B.splice(i,1);continue}const R0=(b.z<0?.5+.3*(b.z+1.6):1)*4.4*u*(.8+.3*R(b.i+4)),al=cl(9-b.z,0,1);if(R0<=0)continue;c.globalAlpha=al;if(top&&q>4){for(let j=0;j<4;j++)dot(c,X+cos(j*1.6+b.i)*(q-3)*5*u,Y+sin(j*1.6)*2*u,1.7*u,'#ffb3b8')}else{dot(c,X,Y,R0*1.25,'rgba(255,120,130,.35)');dot(c,X,Y,R0,'#ff8f8a');dot(c,X-R0*.3,Y-R0*.3,R0*.42,'#ffe3d2')}c.globalAlpha=1}
   motes(c,w,h,t,14,'rgba(170,205,255,.4)');if(ok&&s.c<=0&&m.inside)TX(c,'就是今晚',cx,h*.36,h*.06,'#fff3c4')}}],
 src:[{t:'NOAA Ocean Service: 珊瑚與共生藻',u:'https://oceanservice.noaa.gov/education/tutorial_corals/coral02_zooxanthellae.html'},{t:'NOAA Coral Reef Watch: 白化',u:'https://coralreefwatch.noaa.gov/product/5km/tutorial/crw02b_more_bleaching.php'},{t:'NOAA Coral Reef Watch: 白化門檻',u:'https://coralreefwatch.noaa.gov/product/5km/tutorial/crw08a_bleaching_threshold.php'},{t:'PLoS ONE 2011: Acropora millepora 的產卵',u:'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0026411'},{t:'Animal Diversity Web: Acropora millepora',u:'https://animaldiversity.org/accounts/Acropora_millepora/'},{t:'Wikipedia: Acropora millepora（深度）',u:'https://en.wikipedia.org/wiki/Acropora_millepora'}]});

/* ================= 眼斑海葵魚 ================= */
const clown=(c,t,sp=7,look=0,gray=0)=>{const w=x=>sin(t*sp+x*.042)*7*Math.pow(cl((100-x)/190,0,1),2),O=[[255,178,74],[255,122,26],[222,78,14]].map(q=>mix(q,[120,126,140],gray));
 const edge=(P,ww=4)=>{c.strokeStyle='#1d1620';c.lineWidth=ww;c.lineJoin='round';c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()};
 let P=fan(c,-60,w(-62),PI-.78,PI+.78,k=>42*(.86+.14*sin(PI*k)),9,O[1],'rgba(150,40,0,.45)',1.1,sin(t*sp-2.4)*.16);edge(P);
 // 背鰭兩段、臀鰭、腹鰭
 const F=(pts)=>{blob(c,pts,true);c.fillStyle=O[1];c.fill();c.strokeStyle='#1d1620';c.lineWidth=3.6;c.stroke()};const j=sin(t*5)*1.6;
 F([[46,-32],[36,-50+j],[18,-57],[2,-50],[-6,-46],[-18,-56+j],[-38,-52],[-50,-34+w(-50)],[-40,-22],[20,-30]]);F([[-8,34],[-16,52-j],[-34,52],[-48,34+w(-48)],[-38,20]]);F([[34,34],[30,56+j],[14,62],[8,46],[14,32]]);
 c.strokeStyle='rgba(150,40,0,.45)';c.lineWidth=1.2;c.beginPath();for(let i=0;i<8;i++){c.moveTo(38-i*11,-34);c.lineTo(34-i*11.4,-47)}for(let i=0;i<4;i++){c.moveTo(-14-i*8,34);c.lineTo(-19-i*7,47);c.moveTo(27-i*4,36);c.lineTo(25-i*4,54)}c.stroke();
 fishPath(c,[95,88,68,36,4,-28,-54,-68],[3,17,33,42,40,30,18,14],[7,17,30,40,38,28,17,13],w);c.fillStyle=LG(c,0,-42,0,42,[0,O[0],.45,O[1],1,O[2]]);c.fill();c.save();c.clip();
 const band=(x,ww,bul,cv)=>{for(const q of [[ww+3.4,'#1d1620'],[ww,LG(c,0,-42,0,42,[0,'#ffffff',.6,'#eef6fb',1,'#b9cbdc'])]]){c.beginPath();c.moveTo(x-q[0]-cv,-50);c.quadraticCurveTo(x-q[0]+cv,0,x-q[0]-cv,50);c.lineTo(x+q[0]-cv,50);c.quadraticCurveTo(x+q[0]+cv*.6,24,x+q[0]+bul+cv*.5,0);c.quadraticCurveTo(x+q[0]+cv*.6,-24,x+q[0]-cv,-50);c.closePath();c.fillStyle=q[1];c.fill()}};
 band(46,6.5,1,5);band(-6,8,11,3);band(-60,4,1,2);
 c.strokeStyle='rgba(120,40,10,.12)';c.lineWidth=1;c.beginPath();for(let i=0;i<13;i++)for(let k=0;k<6;k++){const x=34-i*8+(k%2)*4,y=w(x)-28+k*11;c.moveTo(x,y-5);c.quadraticCurveTo(x-6,y,x,y+5)}c.stroke();
 oval(c,16,-29,66,9,.04,'rgba(255,246,200,.42)');oval(c,8,40,80,13,0,'rgba(90,20,40,.26)');c.restore();
 c.strokeStyle='#7c2a10';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(94,6);c.quadraticCurveTo(87,11,81,8);c.stroke();
 eye(c,70,-8,8.6,'#ff9d3c','#5e2410');
 P=fan(c,26,8,PI*.52+.18*sin(t*8),PI*1.02+.18*sin(t*8),k=>31*(.82+.18*sin(PI*k)),8,O[0],'rgba(150,40,0,.4)',1.1);edge(P,3.4)};
const tent=(c,x,y,L,b,wd,pal)=>{const tx=x+b,ty=y-L,mxx=x+b*.1,my=y-L*.62;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mxx,my,tx,ty);c.strokeStyle=pal[0];c.lineWidth=wd*2;c.stroke();c.strokeStyle=pal[1];c.lineWidth=wd*1.25;c.stroke();c.beginPath();c.moveTo(x-wd*.35,y);c.quadraticCurveTo(mxx-wd*.35,my,tx-wd*.35,ty);c.strokeStyle=pal[2];c.lineWidth=wd*.42;c.stroke();dot(c,tx,ty,wd*1.28,pal[3]);dot(c,tx-wd*.3,ty-wd*.35,wd*.5,pal[4])};
const AF=['#a5744a','#d9a866','#ffe9ae','#c86bd0','#ffd3ff'],AB=['#4f4f4c','#83805c','#b8b283','#7c4c94','#c79ad6'];
const anem=(c,t,W,H,n,fr,push)=>{for(let i=0;i<n;i++){const k=(i+.5)/n*2-1,x=k*W*.86,L=H*(fr?.55:1)*(1-.4*k*k)*(.82+.32*R(i+(fr?70:7)));let b=k*W*.34+sin(t*1.4+i*.55)*H*.1+sin(t*.8+i*1.9)*H*.06;if(push){const q=x+b-push[0];if(Math.abs(q)<push[1])b+=(q>=0?1:-1)*(push[1]-Math.abs(q))*.7}tent(c,x,fr?H*.0:-H*.08*(1-k*k),L,b,H*.052,fr?AF:AB)}};
const anemBase=(c,W,H)=>{blob(c,[[-W,-H*.02],[-W*.6,-H*.17],[0,-H*.22],[W*.6,-H*.17],[W,-H*.02],[W*.7,H*.22],[W*.5,H*.42],[-W*.5,H*.42],[-W*.7,H*.22]],true);c.fillStyle=LG(c,0,-H*.2,0,H*.4,[0,'#8d5a86',.5,'#b05c86',1,'#5a2a50']);c.fill();c.strokeStyle='rgba(255,190,220,.25)';c.lineWidth=H*.02;c.beginPath();for(let i=-5;i<=5;i++){c.moveTo(i*W*.16,0);c.quadraticCurveTo(i*W*.13,H*.2,i*W*.09,H*.4)}c.stroke()};

S.add({id:'clown-anemonefish',name:'眼斑海葵魚',latin:'Amphiprion ocellaris',depth:14,range:'3–15 公尺',size:'最長約 11 公分',len:190,move:'sit',tag:'每一隻媽媽以前都是公的',
 draw(c,t){oval(c,0,0,84,8,0,'rgba(5,25,40,.4)');at(c,0,-22,1,()=>{anemBase(c,72,52);anem(c,t,74,66,22,0)});at(c,22+sin(t*.9)*7,-76+sin(t*1.7)*3,.52,()=>clown(c,t));at(c,-44+sin(t*1.1+2)*5,-62+sin(t*1.4)*3,.33,()=>clown(c,t+1.3,8),.1);at(c,0,-16,1,()=>anem(c,t,76,54,19,1))},
 pages:[
 {h:'先磨再住',p:'海葵的觸手會螫魚。海葵魚靠身上的黏液保護，搬進新家前要先繞著海葵游，一次次用身體去蹭觸手，適應完成後才不怕被螫。',tip:'帶牠去蹭觸手',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,ax=w*.56,ay=h*.84,A=w*.27,H=h*.5;if(s.x==null){s.x=w*.15;s.y=h*.35;s.k=0;s.o=0;s.f=1}
   const tx=m.inside?m.x:(s.k<1?ax+cos(t*1.3)*w*.33:ax+sin(t*.6)*w*.12),ty=m.inside?cl(m.y,h*.12,h*.72):(s.k<1?h*(.42+.16*sin(t*1.9)):h*.5),ox=s.x;s.x+=(tx-s.x)*Math.min(1,d*3.4);s.y+=(ty-s.y)*Math.min(1,d*3.4);if(Math.abs(s.x-ox)>.5*u)s.tf=s.x>ox?1:-1;s.f=lp(s.f,s.tf||1,Math.min(1,d*9));
   const dx=(s.x-ax)/(A*1.15),dy=(s.y-(ay-H*.45))/(H*.72),q=Math.hypot(dx,dy),in_=q<1;if(in_&&s.k<1){s.k=Math.min(1,s.k+d*.17);s.o=Math.min(1,s.o+d*4)}else s.o=Math.max(0,s.o-d*3);if(!m.inside&&s.k>=1){s.z=(s.z||0)+d;if(s.z>5){s.k=0;s.z=0}}
   BG(c,w,h,['#5fd6dd','#259dc0','#126b9c','#0c4775']);rays(c,w,h,t,.18,5);reef(c,w,h,h*.74,t);sand(c,w,h,h*.85,t);rock(c,ax,h*.95,w*.33,h*.13,8,'#a78c94','#4b3b56');
   at(c,ax,ay,1,()=>{anemBase(c,A,H*.55);anem(c,t,A,H,20,0,in_?[s.x-ax,w*.06]:null)});
   // 被螫到的蝶魚
   const bf=(t*.16)%1,bx=w*(1.1-bf*.32*(bf<.5?1:1)+(bf>.5?(bf-.5)*1.2:0));at(c,bx,h*.4+sin(t*2)*5,u*.8,()=>{blob(c,[[44,0],[26,-6],[10,-34],[-24,-34],[-34,-8],[-34,8],[-24,34],[10,34],[26,8]],true);c.fillStyle=LG(c,0,-34,0,34,[0,'#fff6a8',.5,'#ffd92e',1,'#d99a12']);c.fill();c.save();c.clip();c.fillStyle='#1b2233';c.fillRect(18,-40,9,80);c.strokeStyle='rgba(160,110,20,.4)';c.lineWidth=2;c.beginPath();for(let i=0;i<6;i++){c.moveTo(10-i*8,-34);c.lineTo(2-i*8,0);c.lineTo(10-i*8,34)}c.stroke();c.restore();fan(c,-32,0,PI-.6,PI+.6,k=>18,5,'#ffe57a','rgba(140,90,0,.4)');eye(c,23,-3,5,'#fff','#000')},0,bf<.5?-1:1);
   const fl=s.o*sin(t*45)*3*u;at(c,s.x+fl,s.y,u*.82,()=>{if(s.k>0){c.save();c.globalAlpha=s.k;blob(c,[[106,0],[84,-32],[40,-62],[-30,-60],[-84,-44],[-112,0],[-84,44],[-30,62],[30,68],[84,30]],true);c.fillStyle=RG(c,0,0,115,[0,'rgba(170,255,245,0)',.72,'rgba(170,255,245,.14)',1,'rgba(205,255,250,.62)']);c.fill();c.strokeStyle='rgba(235,255,255,.65)';c.lineWidth=2.5;c.stroke();c.restore()}clown(c,t,in_?11:7)},cl((ty-s.y)/h*.8,-.35,.35)*Math.sign(s.f),s.f<0?-1:1);
   at(c,ax,ay+H*.06,1,()=>anem(c,t,A*1.02,H*.92,19,1,in_&&s.y>ay-H*.5?[s.x-ax,w*.05]:null));
   if(s.o>.1&&s.k<1)for(let i=0;i<7;i++){const a=i*.9+Math.floor(t*9)*1.3,r=w*(.07+.03*R(i+Math.floor(t*9))),X=s.x+cos(a)*r*1.3,Y=s.y+sin(a)*r;c.strokeStyle='#fff4a0';c.lineWidth=3*u;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(a+.5)*9*u,Y+sin(a+.5)*9*u);c.lineTo(X+cos(a)*17*u,Y+sin(a)*17*u);c.stroke()}
   bubbles(c,w*.09,h*.85,h*.7,t,6,5*u);motes(c,w,h,t,16);pill(c,w*.05,h*.07,w*.3,h*.045,s.k,'#9ff7ea');TX(c,s.k<1?'黏液適應中':'可以安心入住',w*.05,h*.15,h*.045,'#fff','left')}},
 {h:'爸爸變媽媽',p:'一叢海葵裡最大的是母魚，第二大的是牠的配偶，其餘小魚還沒輪到繁殖。母魚一死，公魚就變成新的母魚，下一隻往前遞補。',tip:'點一下，看誰遞補',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640;if(!s.F){s.F=[0,1,2,3].map(i=>({r:i,q:i,id:i,out:0}));s.n=m.clicks;s.g=9;s.au=0}s.au+=d;s.g+=d;if((m.clicks!=s.n||(!m.inside&&s.au>6))&&s.g>3.6){s.g=0;s.au=0}s.n=m.clicks;
   if(s.g>1.05&&s.g-d<=1.05){const f=s.F.find(f=>f.r==0);if(f){f.out=1}for(const f of s.F)if(!f.out)f.r--}if(s.g>2.6){const f=s.F.find(f=>f.out);if(f){f.out=0;f.r=3;f.q=4.2;f.id+=4}}
   BG(c,w,h,['#54cbd8','#2390ba','#145f94','#0d3d6c']);rays(c,w,h,t,.18,5);reef(c,w,h,h*.72,t);sand(c,w,h,h*.86,t);rock(c,w*.5,h*.98,w*.45,h*.14,5,'#9c8792','#46384f');
   at(c,w*.5,h*.88,1,()=>{anemBase(c,w*.41,h*.24);anem(c,t,w*.42,h*.4,28,0)});
   const X=[.31,.56,.74,.87],Z=[1.28,.92,.55,.42],Y=[.43,.47,.53,.6];const V=(A,q)=>{const i=cl(Math.floor(q),0,2);return lp(A[i],A[i+1],q-i)};
   for(const f of [...s.F].sort((a,b)=>b.q-a.q)){if(f.out&&s.g>1.1)continue;f.q=lp(f.q,f.r,Math.min(1,d*1.5));const x=w*V(X,f.q)+sin(t*.9+f.id)*8*u,y=h*V(Y,f.q)+sin(t*1.6+f.id*2)*7*u,z=u*V(Z,Math.min(f.q,3.4))*(f.q>3?cl(4.2-f.q,.2,1):1),ch=f.r==0&&f.q>.06;at(c,x,y,z,()=>clown(c,t+f.id*.8,7),sin(t+f.id)*.05);if(f.q<2.6){const yy=y-z*78;if(f.r==0&&f.q>.45&&f.q<1.1)sex(c,x,yy,h*.032,false);else if(f.q<.5){if(ch)GD(c,x,y,z*150,'255,160,205',.5*sin(PI*cl(f.q*2,0,1)));sex(c,x,yy,h*.04,true)}else if(f.q<1.5)sex(c,x,yy,h*.032,false)}}
   at(c,w*.5,h*.91,1,()=>anem(c,t,w*.43,h*.3,26,1));
   // 掠食者掃過
   if(s.g<2.1){const k=s.g/2.1,x=lp(-w*.5,w*1.55,k),y=h*(.42-.1*sin(PI*k));at(c,x,y,u*2.5,()=>{const wv=x=>sin(t*6+x*.04)*6*Math.pow((100-x)/190,2);fan(c,-62,wv(-62),PI-.6,PI+.6,k=>44,8,'#4a2733','rgba(20,5,15,.5)',1.4);blob(c,[[40,-30],[10,-58],[-40,-48],[-56,-16],[0,-20]],true);c.fillStyle='#5d2f38';c.fill();fishPath(c,[96,86,60,24,-20,-66],[2,18,36,42,32,13],[12,30,38,38,28,12],wv);c.fillStyle=LG(c,0,-42,0,40,[0,'#7c3b3e',.5,'#a75a4a',1,'#d9a583']);c.fill();c.save();c.clip();for(let i=0;i<40;i++)dot(c,80-R(i)*150,-34+R(i+50)*66,2+R(i+9)*1.6,'rgba(70,190,235,.75)');c.restore();const o=s.g<1.05?1:0;c.beginPath();c.moveTo(97,2-o*8);c.quadraticCurveTo(70,6,56,12);c.quadraticCurveTo(74,20+o*8,92,16+o*8);c.closePath();c.fillStyle='#2a0c18';c.fill();fan(c,30,14,PI*.55,PI*.9,k=>28,7,'#8f4640','rgba(40,10,15,.4)',1.2);eye(c,62,-12,7,'#ffcf5a','#3a1218')})}
   motes(c,w,h,t,16);bubbles(c,w*.94,h*.9,h*.7,t,5,5*u,9)}},
 {h:'奶爸搧風',p:'母魚一次產下約 100 到 1,000 顆卵，照顧的工作主要交給公魚。牠用鰭搧送新水，也會吃掉壞掉或發霉的卵，平均 6 到 8 天孵化。',tip:'靠近搧風，點掉灰卵',
  scene(c,w,h,t,m,s){const d=tick(s,t),u=w/640,ex=w*.67,ey=h*.61;if(!s.E){s.E=[];for(let r=0;r<7;r++)for(let i=0;i<11;i++){const n=r*11+i,x=(i-5)/5.5+(r%2?.08:0),y=(r-3)/3.6;if(x*x+y*y<1.06)s.E.push({x:x*w*.2,y:y*h*.21,b:R(n+3)>.9?1:0,o:0,n})}s.k=.12;s.x=w*.25;s.y=h*.45;s.n=m.clicks;s.H=0}
   const tx=m.inside?m.x-w*.16:w*(.36+.04*sin(t*.8)),ty=m.inside?m.y:h*(.52+.12*sin(t*.6));s.x+=(cl(tx,w*.08,w*.56)-s.x)*Math.min(1,d*3);s.y+=(cl(ty,h*.2,h*.76)-s.y)*Math.min(1,d*3);const near=s.x>w*.27;
   if(s.H>0){s.H-=d;if(s.H<=0){s.k=0;s.E.forEach(e=>{e.o=0;e.b=R(e.n+t)>.9?1:0})}}else{s.k=Math.min(1,s.k+d*(near?.1:.012));if(s.k>=1)s.H=4}
   const cl_=m.clicks!=s.n;s.n=m.clicks;for(const e of s.E)if(e.b&&!e.o&&((cl_&&Math.hypot(ex+e.x-m.x,ey+e.y-m.y)<w*.06)||(!m.inside&&R(e.n+Math.floor(t*2))>.985)))e.o=1;
   BG(c,w,h,['#3fb6cc','#1d7fae','#125087','#0c335e']);rays(c,w,h,t,.16,5);reef(c,w,h,h*.7,t);sand(c,w,h,h*.9,t);at(c,w*.06,h*.95,1,()=>anem(c,t,w*.17,h*.42,13,0));
   rock(c,ex+w*.05,ey+h*.05,w*.32,h*.4,4,'#b28d86','#4c3350');oval(c,ex,ey,w*.225,h*.255,0,'rgba(75,30,50,.35)');
   const day=s.k*7,fanA=near&&s.H<=0?1:0;s.f=lp(s.f||0,fanA,Math.min(1,d*4));
   for(const e of s.E){const x=ex+e.x,y=ey+e.y,b=sin(t*5-e.x/w*22+e.n)*5*u*(.25+s.f),r=w*.0135;if(e.o){c.fillStyle='rgba(70,35,50,.5)';c.beginPath();c.arc(x,y+r,r*.4,0,T2);c.fill();continue}if(s.H>0){const q=4-s.H-R(e.n)*1.2;if(q>0&&!e.b){const X=x+sin(t*3+e.n)*8*u-q*w*.03*(R(e.n+1)-.3),Y=y-q*h*.17;at(c,X,Y,u*.9,()=>{c.strokeStyle='rgba(255,215,170,.75)';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(3,0);c.quadraticCurveTo(-5,sin(t*16+e.n)*3,-12,sin(t*16+e.n+1)*4);c.stroke();dot(c,4,0,3.4,'#ffd9b0');dot(c,5.2,-.4,1.8,'#101522');dot(c,5.7,-1,.7,'#fff')},-.9);continue}}
    c.save();c.translate(x,y+r);c.rotate(b*.03/u);const a=e.b?'#aeb4b0':mix([255,128,44],[226,160,120],s.k),z=e.b?'#6f7a78':mix([214,70,20],[140,90,110],s.k);c.beginPath();c.ellipse(0,-r*1.5,r*.82,r*1.75,0,0,T2);c.fillStyle=a;c.fill();oval(c,r*.2,-r*1.1,r*.55,r*1.2,0,z);if(e.b){c.strokeStyle='rgba(235,240,235,.85)';c.lineWidth=1;c.beginPath();for(let i=0;i<7;i++){const q=i*.9;c.moveTo(cos(q)*r*.7,-r*1.5+sin(q)*r*1.5);c.lineTo(cos(q)*r*1.5,-r*1.5+sin(q)*r*2.3)}c.stroke()}else if(s.k>.35){const q=cl((s.k-.35)*2,0,1);for(const o of [-1,1]){dot(c,o*r*.34,-r*2.35,r*.36*q,'#d5e6ee');dot(c,o*r*.34,-r*2.35,r*.25*q,'#0c1220')}}oval(c,-r*.28,-r*2.2,r*.2,r*.5,.2,'rgba(255,255,255,.65)');c.restore()}
   if(s.f>.1){c.strokeStyle=`rgba(225,252,255,${.55*s.f})`;c.lineCap='round';c.lineWidth=3*u;for(let i=0;i<6;i++){const k=(t*.9+i/6)%1,x=s.x+w*(.13+k*.22),y=s.y+(i-2.5)*h*.05;c.globalAlpha=sin(PI*k);c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.02,y-h*.02,x+w*.035,y+h*.02,x+w*.055,y);c.stroke()}c.globalAlpha=1}
   at(c,s.x,s.y,u*1.12,()=>clown(c,t,near?12:7),sin(t*1.3)*.05);motes(c,w,h,t,14);
   pill(c,w*.05,h*.07,w*.3,h*.045,s.k,'#ffc35a');TX(c,s.H>0?'孵化了':'第 '+Math.max(1,Math.ceil(day))+' 天',w*.05,h*.15,h*.048,'#fff','left')}}],
 src:[{t:'Florida Museum: Clown Anemonefish',u:'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/amphiprion-ocellaris'},{t:'FishBase: Amphiprion ocellaris',u:'https://fishbase.se/summary/6509'}]});
})();
