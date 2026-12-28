// 600–1,000 公尺：大王魷魚、管眼魚、吸血鬼烏賊、草莓魷、水滴魚、大王具足蟲
(function(){
const {rnd,lerp,clamp,blob,glowDot,text,bg}=SEA,{sin,cos,PI,min,max,abs,hypot,atan2,floor}=Math;
// ───────── 共用畫筆 ─────────
const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k))).join(',')})`;
const sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const tick=(s,t)=>{const d=clamp(t-(s.last===undefined?t:s.last),0,.05);s.last=t;return d};
const go=(v,to,k)=>v+(to-v)*clamp(k,0,1);
const at=(c,x,y,k,r,fn,fl)=>{c.save();c.translate(x,y);c.rotate(r||0);c.scale(fl?-k:k,k);fn();c.restore()};
const U=(w,h)=>min(w/640,h/420), T=(w,h)=>max(13,17*U(w,h));
const oval=(c,x,y,a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,max(a,.01),max(b,.01),r||0,0,7);c.fill()};
const line=(c,p,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';blob(c,p);c.stroke()};
// 厚塗形體：漸層底、內部紋理、下緣暗部、上緣亮部
function form(c,p,g,o={}){let a=1e9,b=-1e9;for(const q of p){if(q[1]<a)a=q[1];if(q[1]>b)b=q[1]}
 const G=c.createLinearGradient(0,a,0,b);g.forEach((k,i)=>G.addColorStop(i/(g.length-1),k));
 blob(c,p,1);c.fillStyle=G;c.fill();c.save();c.clip();if(o.det)o.det();
 const k=o.k||(b-a)*.16;c.lineJoin='round';
 c.strokeStyle=o.dk||'rgba(20,4,24,.2)';for(let i=1;i<4;i++){c.save();c.translate(0,-k*.22*i);blob(c,p,1);c.lineWidth=k*i*.62;c.stroke();c.restore()}
 c.strokeStyle=o.lt||'rgba(255,235,215,.17)';for(let i=1;i<4;i++){c.save();c.translate(0,k*.3*(4-i)*.8);blob(c,p,1);c.lineWidth=k*(4-i)*.3;c.stroke();c.restore()}
 c.restore();if(o.edge){blob(c,p,1);c.strokeStyle=o.edge;c.lineWidth=o.lw||1;c.stroke()}}
// 有粗細的緞帶（腕足、觸手、鬚）
function poly(c,P,w,off,kw,col){const n=P.length-1,L=[],R=[];for(let i=0;i<=n;i++){const a=P[max(0,i-1)],b=P[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,W=w(i/n),x=P[i][0],y=P[i][1]+off*W;L.push([x-dy/l*W*kw,y+dx/l*W*kw]);R.push([x+dy/l*W*kw,y-dx/l*W*kw])}
 c.fillStyle=col;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let i=1;i<=n;i++)c.lineTo(L[i][0],L[i][1]);for(let i=n;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();c.fill()}
function rib(c,f,w,n,col,lt,dk){const P=[];for(let i=0;i<=n;i++)P.push(f(i/n));poly(c,P,w,0,1,col);poly(c,P,w,.45,.5,dk||'rgba(40,4,24,.35)');poly(c,P,w,-.42,.26,lt||'rgba(255,214,184,.5)');return P}
function eye(c,x,y,r,o={}){const lx=(o.lx||0)*r*.25,ly=(o.ly||0)*r*.25;oval(c,x,y,r*1.2,r*1.16,0,o.rim||'rgba(30,8,20,.75)');
 const G=c.createRadialGradient(x-r*.2,y-r*.3,r*.1,x,y,r);G.addColorStop(0,o.a||'#fff3cf');G.addColorStop(.6,o.b||'#e0b45e');G.addColorStop(1,o.d||'#7c4a24');oval(c,x,y,r,r,0,G);
 oval(c,x+lx,y+ly,r*(o.p||.55),r*(o.p||.55)*(o.py||1),0,o.pc||'#0b0713');oval(c,x+lx-r*.24,y+ly-r*.3,r*.2,r*.16,-.5,'rgba(255,255,255,.95)');oval(c,x+lx+r*.22,y+ly+r*.24,r*.09,r*.08,0,'rgba(200,235,255,.8)')}
function specks(c,n,x0,x1,y0,y1,col,r,seed){c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const x=lerp(x0,x1,rnd(i+seed)),y=lerp(y0,y1,rnd(i*3.7+seed)),q=r*(.4+rnd(i*7+seed));c.moveTo(x+q,y);c.ellipse(x,y,q,q*.7,0,0,7)}c.fill()}
function snow(c,w,h,t,n,a){for(let b=0;b<2;b++){c.fillStyle=`rgba(205,228,240,${a*(b?.8:.4)})`;c.beginPath();for(let i=b;i<n;i+=2){const x=(rnd(i+3)*w+sin(t*.3+i)*9+w)%w,y=(rnd(i*2.3)*h+t*(5+9*rnd(i*5)))%h,r=(b?.9:1.6)+rnd(i*9)*1.3;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.75,i,0,7)}c.fill()}}
// 深海背景：漸層、遠方崖影、柔光團、雪
function deep(c,w,h,t,cs,o={}){bg(c,w,h,cs);const g=o.glow||'70,150,190';glowDot(c,w*(o.gx||.5),h*(o.gy||.4),max(w,h)*.62,g,o.ga||.34);
 if(o.cliff!==0)for(let j=0;j<2;j++){c.fillStyle=o.cl?o.cl[j]:(j?'rgba(3,14,34,.55)':'rgba(6,30,58,.42)');for(const q of [0,1]){c.beginPath();c.moveTo(q*w,0);for(let i=0;i<=9;i++){const d=(j?.05:.11)*w+w*.075*rnd(i+j*20+q*50)+w*.05*abs(i/9-.35);c.lineTo(q?w-d:d,i/9*h)}c.lineTo(q*w,h);c.fill()}}
 for(let i=0;i<5;i++)glowDot(c,w*rnd(i+70),h*rnd(i+90)+sin(t*.2+i)*9,h*(.12+.12*rnd(i)),g,.09);snow(c,w,h,t,o.n||46,.55)}
const vig=(c,w,h,a)=>{const G=c.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,w*.68);G.addColorStop(0,'rgba(0,4,16,0)');G.addColorStop(1,`rgba(0,4,16,${a||.5})`);c.fillStyle=G;c.fillRect(0,0,w,h)};
function floorSea(c,w,h,y,cs,t){cs.forEach((k,j)=>{const p=[];for(let i=0;i<=8;i++)p.push([w*i/8,y+(j-1)*h*.055+sin(i*1.7+j*2.1)*h*.018]);blob(c,p);c.lineTo(w,h);c.lineTo(0,h);c.closePath();const G=c.createLinearGradient(0,y-h*.07,0,h);G.addColorStop(0,k[0]);G.addColorStop(1,k[1]);c.fillStyle=G;c.fill()});
 for(let i=0;i<26;i++){const x=rnd(i+200)*w,yy=lerp(y+h*.08,h,rnd(i+230)),r=(1.5+4*rnd(i+260))*h/420*(1+(yy-y)/h*2);oval(c,x+r*.3,yy+r*.4,r*1.3,r*.5,0,'rgba(10,10,30,.28)');oval(c,x,yy,r,r*.6,0,i%3?'rgba(150,140,140,.5)':'rgba(200,184,168,.5)');oval(c,x-r*.25,yy-r*.2,r*.5,r*.22,0,'rgba(255,244,224,.35)')}}
function shrimp(c,x,y,k,fl,t,a='#f58a63',b='#a53046'){at(c,x,y,k,sin(t*2)*.1,()=>{c.lineCap='round';for(let i=0;i<6;i++){const q=sin(t*9+i)*1.6;line(c,[[6-i*3.2,3],[5-i*3.2+q,7],[3-i*3.2+q,9.5]],b,.8)}
 line(c,[[12,-1],[22,-6+sin(t*3)*2],[30,-2]],a,.6);line(c,[[12,-1],[20,2],[27,8+sin(t*3)*2]],a,.6);
 form(c,[[14,-1],[8,-5],[-2,-6],[-11,-3],[-17,4],[-22,8],[-17,9],[-12,6],[-3,4],[8,3]],[a,b],{lt:'rgba(255,240,220,.35)',k:3,det(){c.strokeStyle='rgba(90,10,40,.4)';c.lineWidth=.7;for(let i=0;i<5;i++){c.beginPath();c.arc(-13+i*4,2,8,-1.9,-.6);c.stroke()}}});oval(c,10,-2.4,1.7,1.7,0,'#170812');oval(c,9.6,-2.9,.5,.5,0,'#fff')},fl)}
// 銀色小魚
function fishy(c,x,y,k,fl,t,g=['#5c87a0','#bcdbe4','#8fb3c4']){at(c,x,y,k,0,()=>{const q=sin(t*8)*3;form(c,[[-14,0],[-26,-8+q],[-22,q*.6],[-26,8+q]],[g[1],g[0]],{k:2});form(c,[[20,0],[10,-7],[-4,-7],[-16,-2+q*.2],[-16,2+q*.2],[-4,6],[10,6]],g,{k:4,edge:'rgba(20,50,74,.5)',lw:.6,det(){c.strokeStyle='rgba(30,70,100,.3)';c.lineWidth=.6;for(let i=0;i<8;i++){c.beginPath();c.arc(-13+i*3,0,5,-1,1);c.stroke()}}});oval(c,12,-1.6,2.8,2.8,0,'#f6f0d0');oval(c,12.5,-1.6,1.7,1.7,0,'#0b1320');oval(c,12,-2.3,.6,.6,0,'#fff')},fl)}
// 掠食魚 open 0–1，頭朝右 200 單位
function hunter(c,t,open,o={}){const q=sin(t*3)*5,g=o.g||['#5f8094','#2f4a62','#142238'];
 form(c,[[-70,0],[-98,-26+q],[-86,q*.6],[-98,26+q]],g,{k:8});form(c,[[-46,-22],[-22,-46+q*.4],[0,-40],[14,-28]],g,{k:6});form(c,[[-40,20],[-24,38+q*.3],[-4,30]],g,{k:5});
 const j=open*22;c.save();form(c,[[34,12],[60,18+j*.6],[84,16+j],[90,10+j],[70,8+j*.5],[40,2]],[g[1],g[2]],{k:5});c.restore();
 oval(c,62,8+j*.25,24,4+j*.36,.1,'#3a0d1e');
 c.fillStyle='#eef4ec';for(let i=0;i<6;i++){const x=48+i*7;c.beginPath();c.moveTo(x,4);c.lineTo(x+4,4);c.lineTo(x+2,12+j*.15);c.fill();c.beginPath();c.moveTo(x,13+j*(.35+i*.1));c.lineTo(x+4,13+j*(.38+i*.1));c.lineTo(x+2,5+j*(.32+i*.1));c.fill()}
 form(c,[[92,2],[74,-16],[44,-27],[6,-30],[-36,-20],[-72,-6],[-74,5],[-40,18],[4,26],[36,20],[44,8],[66,6]],g,{lt:'rgba(190,225,240,.2)',edge:'rgba(8,18,34,.6)',det(){c.strokeStyle='rgba(170,210,226,.14)';c.lineWidth=1;for(let i=0;i<40;i++){c.beginPath();c.arc(-62+(i%10)*9,-18+floor(i/10)*11,6,-1.1,1.1);c.stroke()}line(c,[[28,-18],[21,-4],[27,14]],'rgba(6,14,28,.55)',2.4);specks(c,30,-60,60,-26,-6,'rgba(8,18,34,.3)',2.6,31)}});
 form(c,[[18,8],[0,14+q*.5],[-16,24+q],[-6,8]],g,{k:3});eye(c,58,-9,8.5,{a:'#fffbe0',b:'#e6cf62',d:'#6e6a24',p:o.sc?.25:.55,lx:.6})}

// ───────── 大王魷魚 ─────────
function squid(c,t,o={}){const jet=o.jet||0,fl=sin(t*2.2)*3.4;
 const arm=(i,fr)=>{const v=(i-1.5)/1.5,L=54+12*rnd(i+(fr?5:9));const P=rib(c,u=>[0+L*u,v*(8+(15-jet*12)*u*(1-u*.35))+sin(t*1.7-u*4.6+i*1.3+(fr?0:2))*7*u*(1-jet*.7)],u=>4.7*Math.pow(1-u,.8)+.45,13,fr?'#c8604a':'#8d3038',fr?'rgba(255,204,168,.6)':'rgba(230,130,110,.4)');
  if(fr){c.fillStyle='rgba(255,232,206,.85)';c.beginPath();for(let k=2;k<13;k++){const r=1.15*(1-k/15);c.moveTo(P[k][0]+r,P[k][1]+2.1*(1-k/13));c.arc(P[k][0],P[k][1]+2.1*(1-k/13),r,0,7)}c.fill()}};
 for(let i=0;i<4;i++)arm(i,0);
 if(!o.noT)for(let j=0;j<2;j++){const P=rib(c,u=>[2+96*u,(j?4:-4)+(j?9:-10)*sin(u*2.6)+sin(t*1.3-u*4+j*2)*8*u],u=>u<.76?1.7-.5*u:1.3+3.2*sin((u-.76)/.24*PI),24,j?'#d57a5c':'#a8433e','rgba(255,214,180,.6)');c.fillStyle='#ffe9cf';c.beginPath();for(let k=19;k<24;k++){c.moveTo(P[k][0]+1.2,P[k][1]+.6);c.arc(P[k][0],P[k][1]+.6,1.2,0,7)}c.fill()}
 const F=['#eca583','#b84d40','#74222f'];
 form(c,[[-99,0],[-93,-14+fl],[-80,-22+fl],[-66,-17],[-58,-6],[-72,2]],F,{k:4,det(){c.lineWidth=.6;for(let i=0;i<9;i++)line(c,[[-60-i*3,0],[-64-i*4,-24+fl]],'rgba(110,30,40,.3)',.7)}});
 form(c,[[-99,0],[-93,14-fl],[-80,21-fl],[-66,16],[-58,6],[-72,-2]],['#a04039','#641a2b'],{k:4});
 rib(c,u=>[-24+18*u,12+3*sin(u*2)],u=>4.5-1.2*u,6,'#a8463f');
 form(c,[[-22,-9],[-10,-12.5],[2,-10],[8,-3],[8,4],[2,10],[-10,12.5],[-22,9],[-25,0]],['#eba382','#c05643','#74222f'],{k:4,edge:'rgba(80,16,34,.5)',lw:.7});
 const b=1-jet*.16+.03*sin(t*2);
 form(c,[[-100,0],[-86,-6],[-66,-13*b],[-42,-17*b],[-23,-15*b],[-17,-8],[-17,8],[-23,15*b],[-42,17*b],[-66,13*b],[-86,6]],['#f3b694','#d06a50','#a43d3b','#5f1828'],{k:6,edge:'rgba(80,16,34,.55)',lw:.8,det(){specks(c,60,-96,-18,-16,14,'rgba(128,30,42,.32)',2.1,11);specks(c,40,-94,-18,-15,-2,'rgba(255,224,196,.3)',1.5,44);line(c,[[-92,-3],[-60,-8],[-24,-9]],'rgba(255,238,216,.35)',2.2);for(let i=0;i<5;i++)line(c,[[-84,3+i],[-50,5+i*2],[-20,3+i*2.4]],'rgba(90,18,36,.16)',.8)}});
 line(c,[[-18,-13],[-15.5,-5],[-15.5,6],[-18,13]],'rgba(255,214,184,.5)',1.2);
 eye(c,-7,-1,7.6,{a:'#fff6d8',b:'#e8c98c',d:'#8a5a3a',p:.5,lx:o.lx||.2,ly:o.ly||0,rim:'rgba(92,22,38,.9)'})}
function whale(c,t){const q=sin(t*1.6)*7;const g=['#7d92a4','#4a6075','#26364c'];form(c,[[-76,0],[-102,-12+q],[-94,q],[-102,10+q],[-80,8]],g,{k:4});
 form(c,[[30,18],[60,24],[84,22],[86,17],[60,16],[34,10]],['#9fb0bc','#54687b'],{k:3});c.fillStyle='#f4f1e2';for(let i=0;i<9;i++){c.beginPath();c.moveTo(42+i*5,17);c.lineTo(45+i*5,17);c.lineTo(43.5+i*5,12);c.fill()}
 form(c,[[98,-20],[100,0],[92,13],[60,14],[36,14],[14,24],[-24,22],[-60,9],[-82,3],[-82,-3],[-56,-14],[-36,-24],[-26,-19],[10,-28],[60,-32],[88,-30]],g,{edge:'rgba(12,22,40,.5)',lw:.8,det(){for(let i=0;i<16;i++)line(c,[[-70+i*5.5,-20+rnd(i)*10],[-68+i*5.5,-6],[-71+i*5.5,12]],'rgba(20,34,54,.24)',1.4);for(let i=0;i<6;i++){c.strokeStyle='rgba(220,232,238,.4)';c.lineWidth=.8;c.beginPath();c.arc(62+rnd(i)*30,-20+rnd(i+4)*24,1.6+rnd(i+8)*2,0,7);c.stroke()}}});
 form(c,[[20,14],[10,30+q*.4],[0,32],[4,16]],g,{k:3});oval(c,40,5,2.4,1.8,0,'#0a101c');oval(c,39.4,4.4,.7,.5,0,'#fff')}

SEA.add({id:'giant-squid',name:'大王魷魚',latin:'Architeuthis dux',depth:775,range:'估計 300–1,000 公尺',size:'多半 6–12 公尺，最長估計 13 公尺',len:400,move:'swim',tag:'眼睛和餐盤一樣大',draw(c,t){squid(c,t)},
pages:[
{h:'一顆眼睛一個餐盤',p:'科學家量過照片裡的大王魷魚眼球，直徑約 27 公分，跟一個晚餐盤差不多。光是中間那個黑色瞳孔就有 9 公分寬，微弱的光也收得進來。',tip:'拿盤子蓋上去比大小',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h),R=118*u,ex=w*.6,ey=h*.5;deep(c,w,h,t,['#0d3b5c','#0a2444','#160f30'],{gx:.2,gy:.3,cliff:0});
 // 巨大的頭部皮膚
 form(c,[[w*.3,-h*.15],[w*.7,-h*.2],[w*1.15,-h*.1],[w*1.2,h*1.1],[w*.75,h*1.2],[w*.34,h*1.12],[w*.27,h*.55]],['#e79a78','#c25843','#8b2f38','#541426'],{k:46*u,det(){for(let i=0;i<70;i++){const x=w*(.25+.8*rnd(i+5)),y=h*rnd(i*3+2),r=(3+9*rnd(i+40))*u*(1+.25*sin(t*1.5+i));oval(c,x,y,r,r*.8,i,i%3?'rgba(122,26,42,.3)':'rgba(255,214,180,.2)')}for(let i=0;i<5;i++){c.strokeStyle=`rgba(88,16,34,${.32-.05*i})`;c.lineWidth=5*u;c.beginPath();c.ellipse(ex,ey,R*(1.24+i*.17),R*(1.2+i*.16),0,PI*.08,PI*.92);c.stroke();c.strokeStyle=`rgba(255,220,190,${.28-.05*i})`;c.beginPath();c.ellipse(ex,ey,R*(1.24+i*.17),R*(1.2+i*.16),0,PI*1.12,PI*1.88);c.stroke()}}});
 const tx=m.inside?m.x:w*(.4+.24*sin(t*.7)),ty=m.inside?m.y:h*(.5+.14*sin(t*.9));s.x=go(s.x===undefined?w*.16:s.x,tx,d*7);s.y=go(s.y===undefined?ey:s.y,ty,d*7);
 const near=clamp(1-hypot(s.x-ex,s.y-ey)/(R*1.6),0,1),an=atan2(s.y-ey,s.x-ex),lk=min(1,hypot(s.x-ex,s.y-ey)/R)*R*.16;
 oval(c,ex,ey,R*1.13,R*1.11,0,'#3c0d20');const G=c.createRadialGradient(ex-R*.2,ey-R*.3,R*.1,ex,ey,R);G.addColorStop(0,'#fff8dd');G.addColorStop(.45,'#efcf92');G.addColorStop(.8,'#b67a4a');G.addColorStop(1,'#5d2c26');oval(c,ex,ey,R,R,0,G);
 const px=ex+cos(an)*lk,py=ey+sin(an)*lk,pr=R*(9/27)*(1-.12*near);c.lineWidth=1.6*u;for(let i=0;i<64;i++){const a=i/64*2*PI,r1=R*(.78+.14*rnd(i));c.strokeStyle=i%2?'rgba(110,56,34,.34)':'rgba(255,244,206,.4)';c.beginPath();c.moveTo(px+cos(a)*pr,py+sin(a)*pr);c.lineTo(ex+cos(a)*r1,ey+sin(a)*r1);c.stroke()}
 oval(c,px,py,pr*1.08,pr*1.08,0,'rgba(70,26,24,.6)');oval(c,px,py,pr,pr,0,'#090611');glowDot(c,px+pr*.25,py+pr*.35,pr*.7,'50,110,170',.5);oval(c,ex-R*.34,ey-R*.42,R*.2,R*.12,-.6,'rgba(255,255,255,.88)');oval(c,ex+R*.4,ey+R*.44,R*.09,R*.05,-.6,'rgba(210,240,255,.6)');
 // 餐盤，與眼睛同尺寸；疊上時半透明
 const fit=hypot(s.x-ex,s.y-ey)<R*.3;s.f=go(s.f||0,fit?1:0,d*6);c.globalAlpha=1-.5*s.f;oval(c,s.x+7*u,s.y+11*u,R,R,0,'rgba(10,4,24,.3)');const H=c.createLinearGradient(s.x-R,s.y-R,s.x+R,s.y+R);H.addColorStop(0,'#ffffff');H.addColorStop(.5,'#e6eef0');H.addColorStop(1,'#a9bfcc');oval(c,s.x,s.y,R,R,0,H);const H2=c.createLinearGradient(s.x-R,s.y-R,s.x+R,s.y+R);H2.addColorStop(0,'#c4d5dc');H2.addColorStop(1,'#ffffff');oval(c,s.x,s.y,R*.68,R*.68,0,H2);oval(c,s.x,s.y,R*.63,R*.63,0,'#eef4f3');
 c.strokeStyle='#2c6fa8';c.lineWidth=2.4*u;for(const k of [.95,.75]){c.beginPath();c.arc(s.x,s.y,R*k,0,7);c.stroke()}for(let i=0;i<14;i++){const a=i/14*2*PI;oval(c,s.x+cos(a)*R*.85,s.y+sin(a)*R*.85,R*.066,R*.03,a,'#3f86bd');oval(c,s.x+cos(a+.22)*R*.85,s.y+sin(a+.22)*R*.85,R*.02,R*.02,0,'#d2694f')}
 at(c,s.x,s.y,R/62,-.2,()=>fishy(c,0,0,1.05,0,t*.4));c.globalAlpha=1;
 if(s.f>.5)text(c,'剛剛好 27 公分',ex,h*.075,T(w,h)*1.15,'#ffe9a8');else text(c,'餐盤',clamp(s.x,R*.5,w-R*.5),clamp(s.y+R*1.16,30,h-16*u),T(w,h),'#fff')}},
{h:'鯨魚撞亮了黑夜',p:'抹香鯨游過時會碰到會發光的小生物，在黑暗裡亮出一圈輪廓。研究推算，600 公尺以下，大眼睛隔著 120 公尺就能發現牠。不過也有學者不同意這個說法。',tip:'移動抹香鯨靠近牠',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#0b2c50','#071a38','#0a0c26'],{gx:.75,gy:.4,ga:.26});
 if(!s.p){s.p=[];for(let i=0;i<110;i++)s.p.push({x:rnd(i+300),y:rnd(i+420),a:0});s.x=-w*.1;s.y=h*.4;s.q=0}
 const tx=m.inside?m.x:w*(.24+.3*sin(t*.55)),ty=m.inside?m.y:h*(.42+.14*sin(t*.8)),vx=tx-s.x;s.x=go(s.x,min(tx,w*.8),d*1.6);s.y=go(s.y,ty,d*1.6);const mv=clamp(hypot(tx-s.x,ty-s.y)/60,.25,1),kw=1.35*u;
 const alarm=s.x>w*.3?1:0;s.q=go(s.q,alarm,d*(alarm?3.4:.9));
 c.globalAlpha=.62;at(c,s.x,s.y,kw,clamp((ty-s.y)/300,-.25,.25),()=>whale(c,t));c.globalAlpha=1;
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<s.p.length;i++){const p=s.p[i],x=p.x*w,y=(p.y*h+t*3)%h,e=hypot((x-s.x)/(112*kw),(y-s.y)/(40*kw));if(e<1.12&&e>.45)p.a=min(1,p.a+d*7*mv);p.a*=1-d*1.1;if(p.a>.04)glowDot(c,x,y,(5+11*rnd(i))*u*(.6+p.a),i%4?'80,220,255':'130,255,214',p.a*.95);else if(i%2)oval(c,x,y,1.1*u,1.1*u,0,'rgba(120,190,220,.35)')}c.restore();
 const sx=w*(.77+.55*s.q),sy=h*(.6+.16*s.q)+sin(t*1.2)*6*u;if(s.q>.08&&s.q<.98){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++)glowDot(c,sx-(60+i*24)*u,sy+sin(i*2+t*3)*12*u,(13-i)*u,'150,205,235',.3*(1-s.q))}
 if(s.q>.08&&s.q<.98)c.restore();at(c,sx,sy,1.02*u,-.12-s.q*.2,()=>squid(c,t*(1+s.q*.4),{jet:s.q,lx:.8,ly:-.3}),1);
 vig(c,w,h,.35);text(c,s.q>.35?'看見光，快跑':'牠在看那團光',w*.7,h*.91,T(w,h),s.q>.35?'#ffd58a':'#bfeaff')}},
{h:'兩條伸縮抓鉤',p:'大王魷魚有八隻腕，另外多了兩條特別長的觸手，末端像小槳，長滿吸盤。牠用這對觸手抓住獵物，再把食物送進像鳥喙的嘴裡。',tip:'點一下，射出觸手',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#114a68','#0b2c50','#170f34'],{gx:.65,gy:.45,cl:['rgba(8,40,68,.45)','rgba(6,18,42,.6)']});
 if(s.c===undefined){s.c=m.clicks;s.k=0;s.st=0;s.w8=1.4;s.fx=w*.8;s.fy=h*.4;s.n=0}
 const bx=w*.33,by=h*.53,K=1.5*u;if(s.st===0){const tx=m.inside?clamp(m.x,w*.56,w*.93):w*(.78+.12*sin(t*.8)),ty=m.inside?clamp(m.y,h*.14,h*.85):h*(.45+.22*sin(t*1.1));s.fx=go(s.fx,tx,d*4);s.fy=go(s.fy,ty,d*4);s.w8-=d;if(m.clicks>s.c||(!m.inside&&s.w8<0)){s.st=1;s.c=m.clicks}}
 else if(s.st===1){s.k+=d*4.4;if(s.k>=1){s.k=1;s.st=2}}else if(s.st===2){s.k-=d*.95;if(s.k<=.05){s.k=0;s.st=0;s.w8=1.6;s.n++;s.c=m.clicks;s.fx=w*1.1;s.fy=h*rnd(s.n)}}
 const hx=bx+22*K,hy=by,ex=lerp(hx+44*K,s.st===2?lerp(hx+20*K,s.fx,s.k):s.fx,s.st===2?1:sm(s.k)),ey=lerp(hy+14*K,s.st===2?lerp(hy,s.fy,s.k):s.fy,s.st===2?1:sm(s.k));
 const px=s.st===2?ex:s.fx,py=s.st===2?ey:s.fy;
 const ten=j=>{const sg=j?1:-1,a=(s.st===1?6:18)*u;return rib(c,q=>[lerp(hx-10*K,ex,q),lerp(hy+sg*3*K,ey+sg*9*u,q)+sg*sin(q*PI)*a+sin(t*3-q*6+j)*5*u*sin(q*PI)],q=>(q<.8?2.5-.6*q:2+6.4*sin((q-.8)/.2*PI*.93))*u*1.25,26,j?'#dd8262':'#ad4740','rgba(255,220,190,.65)')};
 const dots=P=>{for(let k=21;k<26;k++){oval(c,P[k][0],P[k][1],3.1*u,2.8*u,0,'#ffeed8');oval(c,P[k][0],P[k][1],1.5*u,1.4*u,0,'#9a3c3e')}};
 dots(ten(0));if(px<w*1.2)fishy(c,px,py,(1.7-.5*(s.st===2?1-s.k:0))*u,s.st!==2,t*(s.st===2?3:1));dots(ten(1));
 at(c,bx,by,K,sin(t*.8)*.03,()=>squid(c,t,{noT:1,lx:.9,ly:(s.fy-by)/h}));
 if(s.st===2&&s.k>.7){c.strokeStyle='rgba(255,240,190,.8)';c.lineWidth=3*u;for(let i=0;i<8;i++){const a=i/8*2*PI,r=(40+60*(1-s.k)*2)*u;c.beginPath();c.moveTo(px+cos(a)*r,py+sin(a)*r);c.lineTo(px+cos(a)*(r+12*u),py+sin(a)*(r+12*u));c.stroke()}}
 vig(c,w,h,.4);text(c,s.n?`吃了 ${s.n} 條`:'瞄準中',w*.12+20*u,h*.1,T(w,h),'#ffe2b0')}}],
src:[{t:'國家地理：Giant Squid',u:'https://www.nationalgeographic.com/animals/invertebrates/facts/giant-squid'},{t:'隆德大學：大王魷魚巨眼研究',u:'https://lup.lub.lu.se/record/2431696'},{t:'科學人：巨眼看見發光的鯨魚',u:'https://www.scientificamerican.com/blog/observations/giant-eyes-help-colossal-squid-spot-glowing-whales/'},{t:'Tree of Life：Architeuthis（典藏頁）',u:'https://web.archive.org/web/20210205042231/http://tolweb.org/Architeuthis'},{t:'紐西蘭國家博物館：Giant squid',u:'https://collections.tepapa.govt.nz/topic/1240'},{t:'密西根大學 Animal Diversity Web',u:'https://animaldiversity.org/accounts/Architeuthis_dux/'}]});

// ───────── 管眼魚 ─────────
// o.a 眼睛角度：-PI/2 朝上、0 朝前
function barrel(c,t,o={}){const a=o.a===undefined?-PI/2+.12*sin(t*.7):o.a,q=sin(t*1.6),g=['#7a6a66','#4a3b42','#241a2a'];
 const ray=(p,b,n)=>form(c,p,['rgba(150,160,178,.9)','rgba(74,72,98,.92)'],{k:3,edge:'rgba(24,20,40,.5)',lw:.6,det(){for(let i=0;i<=n;i++){const e=i/n,x=lerp(p[1][0],p[p.length-1][0],e),y=lerp(p[1][1],p[p.length-1][1],e);line(c,[[b[0],b[1]],[x,y]],'rgba(226,236,246,.32)',.7)}}});
 // 尾、背、臀、腹鰭
 form(c,[[-62,0],[-80,-14+q*3],[-99,-29+q*6],[-88,q*4],[-99,28+q*6],[-80,13+q*3]],['#8b90a4','#4a475f'],{k:4,edge:'rgba(24,20,40,.5)',lw:.6,det(){for(let i=0;i<11;i++)line(c,[[-64,0],[-100,-30+i*6+q*5]],'rgba(226,236,246,.3)',.7)}});
 ray([[-30,-19],[-44,-42+q],[-56,-38+q],[-54,-12]],[-34,-14],6);ray([[-34,16],[-46,38-q],[-58,33-q],[-56,10]],[-38,12],6);
 // 身體
 form(c,[[93,10],[80,16],[60,28],[34,34],[4,32],[-30,20],[-62,7+q],[-68,q],[-62,-7+q],[-30,-20],[0,-30],[22,-31],[40,-14],[66,-4],[84,2]],g,{k:9,lt:'rgba(214,220,240,.17)',edge:'rgba(20,12,28,.7)',lw:.9,det(){
  for(let r=0;r<7;r++)for(let i=0;i<13;i++){const x=22-i*7.2-(r%2)*3.6,y=-26+r*8.4;c.strokeStyle='rgba(206,196,206,.2)';c.lineWidth=.8;c.beginPath();c.arc(x,y,5,PI*.55,PI*1.45);c.stroke();if((i+r)%3===0)oval(c,x-2,y-1,2.4,1.8,0,'rgba(196,204,226,.1)')}
  oval(c,52,18,20,8,-.24,'rgba(196,210,230,.34)');oval(c,49,15,13,4,-.24,'rgba(240,248,255,.3)');line(c,[[26,-24],[19,0],[27,28]],'rgba(14,8,22,.55)',2);line(c,[[24,-18],[17,2],[24,24]],'rgba(214,214,232,.16)',2)}});
 // 頭窩：罩子底下的暗色內部
 form(c,[[84,2],[66,3],[44,-2],[26,-16],[24,-28],[40,-25],[64,-16]],['#4e5f7c','#27304e'],{k:4});
 // 兩根桶狀眼
 const tube=(x,y,k,f)=>at(c,x,y,k,a,()=>{form(c,[[-11,-7],[-3,-9.5],[11,-10],[13,0],[11,10],[-3,9.5],[-11,7],[-14,0]],f?['#dfe6ea','#93a2ae','#4c5a6c']:['#8795a2','#3e4b60'],{k:4,edge:'rgba(20,26,44,.6)',lw:.7,det(){for(let i=0;i<5;i++)line(c,[[-9+i*4.6,-10],[-8+i*4.6,0],[-9+i*4.6,10]],'rgba(30,44,62,.3)',.9)}});
  const G=c.createRadialGradient(15,-4,1,12,0,13);G.addColorStop(0,'#f2ffd0');G.addColorStop(.35,'#8df06a');G.addColorStop(.8,'#1f9c55');G.addColorStop(1,'#0c5a45');c.fillStyle=G;c.beginPath();c.ellipse(11,0,12,10.6,0,-PI/2,PI/2);c.closePath();c.fill();oval(c,17,-4,2.6,1.7,.4,'rgba(255,255,255,.9)');line(c,[[11,-10],[13,0],[11,10]],'rgba(236,255,220,.5)',1)});
 tube(47,-9,.86,0);tube(57,-7,1,1);
 // 透明頭罩
 const D=[[92,6],[90,-10],[79,-27],[59,-38],[37,-39],[19,-31],[28,-14],[46,-1],[68,5]];blob(c,D,1);const G=c.createLinearGradient(30,-40,70,10);const al=o.al||1;G.addColorStop(0,`rgba(200,240,255,${.34*al})`);G.addColorStop(.5,`rgba(130,200,235,${.12*al})`);G.addColorStop(1,`rgba(110,180,225,${.26*al})`);c.fillStyle=G;c.fill();c.strokeStyle='rgba(214,244,255,.62)';c.lineWidth=1.3;c.stroke();
 line(c,[[32,-34],[50,-35],[68,-28],[80,-17]],'rgba(255,255,255,.75)',2.2);line(c,[[85,-10],[87,-3]],'rgba(255,255,255,.7)',1.8);
 // 鼻孔、嘴
 oval(c,84,2.6,3.8,3,.3,'#c8b5ac');oval(c,84.6,2.8,2.4,1.8,.3,'#120a16');const op=o.mouth||0;form(c,[[95,8],[100,11],[95,16+op*5],[84,17+op*3],[80,13],[88,9]],['#c4a79f','#6a4c52'],{k:2});line(c,[[98,12],[90,13+op*2],[83,14]],'#1c0c18',1.4+op*4);
 // 胸鰭與大腹鰭
 ray([[20,14],[8,32+q*3],[-10,44+q*4],[-20,34+q*3],[-2,16]],[18,14],8);ray([[2,28],[-12,46-q*2],[-26,46-q*2],[-14,26]],[0,27],6)}
function siph(c,w,h,t,x,y,k,pull){const n=15;for(let i=0;i<n;i++){const u=i/(n-1),px=x+u*k*330,py=y+sin(u*3.4+t*.6)*k*22;for(let j=0;j<2;j++){const L=k*(70+70*rnd(i*2+j));rib(c,q=>[px+j*7*k+sin(t*1.1-q*4+i+j)*10*k*q,py+6*k+L*q],q=>(1.7-1.1*q)*k,9,'rgba(255,164,186,.75)','rgba(255,235,240,.7)','rgba(190,70,130,.3)');for(let e=1;e<4;e++)oval(c,px+j*7*k+sin(t*1.1-e/4*4+i+j)*10*k*e/4,py+6*k+L*e/4,2.6*k,2.6*k,0,'rgba(255,214,150,.9)')}}
 for(let i=0;i<n;i++){const u=i/(n-1),px=x+u*k*330,py=y+sin(u*3.4+t*.6)*k*22,r=(i<5?14:9)*k;const G=c.createRadialGradient(px-r*.3,py-r*.4,1,px,py,r*1.25);G.addColorStop(0,'rgba(255,255,255,.9)');G.addColorStop(.5,'rgba(186,220,255,.5)');G.addColorStop(1,'rgba(150,130,230,.45)');oval(c,px,py-(i%2?6:-4)*k*(i<5?1:.4),r,r*1.2,.3,G);oval(c,px,py,r*.36,r*.5,0,'rgba(255,150,120,.75)')}
 glowDot(c,x+k*150,y,k*170,'150,170,255',.16)}

SEA.add({id:'barreleye',name:'管眼魚',latin:'Macropinna microstoma',depth:645,range:'460–800 公尺',size:'最長約 15 公分',len:170,move:'drift',tag:'眼睛長在透明的頭裡',draw(c,t){barrel(c,t)},glow(c,t){const a=.4+.08*sin(t*1.3);glowDot(c,57,-20,20,'90,255,120',a);glowDot(c,47,-20,15,'90,255,120',a*.6)},
pages:[
{h:'你認錯眼睛了',p:'嘴巴上方那兩個小黑洞像眼睛，其實是牠聞味道的器官，功能跟我們的鼻孔差不多。真正的眼睛是罩子裡面那兩顆綠球，外面蓋著一層裝滿液體的透明頭罩。',tip:'點那兩個小黑洞',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h)*1.05,x=w*.5,y=h*.56;deep(c,w,h,t,['#125a78','#0b3558','#0c1636'],{gx:.5,gy:.25,ga:.5});
 if(s.c===undefined){s.c=m.clicks;s.z=0;s.w8=1.2}s.z=max(0,s.z-d*.55);s.w8-=d;if(m.clicks>s.c||(!m.inside&&s.w8<0)){s.c=m.clicks;s.z=1;s.w8=4.2}
 const tk=m.inside?clamp((m.y-h*.1)/(h*.6),0,1):.5+.5*sin(t*.8);s.k=go(s.k||0,tk,d*5);const k=s.k,lx=m.inside?clamp((m.x-x)/w*2,-1,1):sin(t*.6)*.5,sn=s.z>.8?sin((1-s.z)*60)*4*u:0;
 at(c,x+sn,y+sin(t)*4*u,u,lx*.05,()=>{
  for(const q of [-1,1]){const f=sin(t*2+q)*9;form(c,[[q*88,30],[q*150,14+f],[q*196,34+f],[q*186,66+f],[q*130,74],[q*84,62]],['#aab4c8','#5b5b7c','#2f2a4c'],{k:9,edge:'rgba(20,14,34,.5)',det(){for(let i=0;i<9;i++)line(c,[[q*86,48],[q*200,8+i*9+f]],'rgba(230,240,250,.28)',1.4)}})}
  form(c,[[0,-70],[70,-60],[112,-6],[110,60],[72,112],[0,132],[-72,112],[-110,60],[-112,-6],[-70,-60]],['#6d6468','#53434c','#33253a','#1c1228'],{k:26,edge:'rgba(16,8,24,.7)',lw:2,det(){for(let r=0;r<8;r++)for(let i=0;i<14;i++){c.strokeStyle='rgba(214,204,214,.13)';c.lineWidth=1.6;c.beginPath();c.arc(-120+i*19+(r%2)*9,36+r*13,9,PI*.1,PI*.9);c.stroke()}oval(c,-70,44,26,40,.3,'rgba(196,214,236,.2)');oval(c,70,44,26,40,-.3,'rgba(196,214,236,.2)')}});
  form(c,[[0,-104],[66,-92],[92,-40],[80,10],[40,34],[0,40],[-40,34],[-80,10],[-92,-40],[-66,-92]],['#33567a','#24365c','#1a1f42'],{k:16});
  for(const q of [-1,1]){const ex=q*38,ty=lerp(-62,-18,k);form(c,[[ex-23,14],[ex-27,lerp(-40,-4,k)],[ex-25,ty],[ex+25,ty],[ex+27,lerp(-40,-4,k)],[ex+23,14],[ex,24]],['#e8eef0','#9dabb8','#4d5a72'],{k:10,edge:'rgba(18,22,44,.6)',lw:1.6,det(){for(let i=0;i<6;i++)line(c,[[ex-28,ty+12+i*11],[ex,ty+17+i*11],[ex+28,ty+12+i*11]],'rgba(28,44,66,.24)',2)}});
   const cy=lerp(-64,-20,k),ry=lerp(15,27,k),G=c.createRadialGradient(ex-8,cy-ry*.4,2,ex,cy,30);G.addColorStop(0,'#f6ffd6');G.addColorStop(.35,'#92f26c');G.addColorStop(.75,'#23a45a');G.addColorStop(1,'#0b5744');oval(c,ex,cy,27,ry,0,G);oval(c,ex+lx*7,cy+2*k,10*k+3,(10*k+2),0,`rgba(6,44,34,${.75*k})`);oval(c,ex-9,cy-ry*.42,6,3.6*(.6+.4*k),-.4,'rgba(255,255,255,.95)');glowDot(c,ex,cy,50,'110,255,130',.2)}
  // 玻璃罩
  const D=[[0,-122],[62,-112],[100,-66],[102,-10],[78,30],[40,46],[0,50],[-40,46],[-78,30],[-102,-10],[-100,-66],[-62,-112]];blob(c,D,1);const G=c.createLinearGradient(0,-122,0,50);G.addColorStop(0,'rgba(206,244,255,.36)');G.addColorStop(.45,'rgba(140,206,238,.08)');G.addColorStop(1,'rgba(130,196,236,.24)');c.fillStyle=G;c.fill();c.strokeStyle='rgba(224,248,255,.75)';c.lineWidth=2.4;c.stroke();line(c,[[-82,-46],[-72,-82],[-40,-106]],'rgba(255,255,255,.85)',7);line(c,[[-88,-26],[-88,-18]],'rgba(255,255,255,.8)',6);line(c,[[84,-6],[72,16],[52,30]],'rgba(255,255,255,.35)',4);
  // 鼻孔與小嘴
  const sq=1+.3*sin(s.z*PI*4)*s.z;for(const q of [-1,1]){oval(c,q*21,66,13*sq,11/sq,q*.2,'#d9c4b6');oval(c,q*21,68,9*sq,7.4/sq,q*.2,'#150a18');oval(c,q*21-3,65,2.4,1.8,0,'rgba(255,255,255,.5)')}
  form(c,[[0,86],[18,89],[24,98],[14,107],[0,110],[-14,107],[-24,98],[-18,89]],['#dcb7ab','#8c5e62'],{k:5,edge:'rgba(40,14,30,.5)'});line(c,[[-17,98],[0,94],[17,98]],'#260e1e',2.6)});
 if(s.z>0)for(let i=0;i<14;i++){const e=clamp((1-s.z)*1.7-i*.05,0,1);if(e>0&&e<1){const q=i%2?1:-1,bx=x+q*(24+e*130*(.4+rnd(i)))*u,by=y+(68-e*150*rnd(i+4)+e*18)*u,r=(4+9*rnd(i+8))*u;c.globalAlpha=1-e;oval(c,bx,by,r,r,0,'rgba(190,236,255,.4)');c.strokeStyle='rgba(240,252,255,.9)';c.lineWidth=1.4;c.beginPath();c.arc(bx,by,r,0,7);c.stroke();oval(c,bx-r*.3,by-r*.35,r*.25,r*.2,0,'#fff');c.globalAlpha=1}}
 vig(c,w,h,.4);if(s.z>.12)text(c,'這是鼻孔啦',x,h*.94,T(w,h)*1.1,'#ffe6a0');else{text(c,'真眼睛',x+w*.27,h*.2,T(w,h),'#b5ff9a');line(c,[[x+w*.2,h*.23],[x+75*u,y-70*u]],'rgba(181,255,154,.7)',2)}}},
{h:'抬頭看，低頭吃',p:'牠平常靠大鰭停在水裡不動，綠眼睛朝上找獵物的影子。鎖定目標之後，身體往上轉，眼睛同時在罩子裡轉到正前方，一路盯著獵物送到嘴邊。',tip:'帶蝦子到牠頭上',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#2f8fae','#12527a','#0a2347','#0b1230'],{gx:.5,gy:0,ga:.55,glow:'150,226,240'});
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=w*(.15+.18*i)+sin(t*.3+i)*12;const G=c.createLinearGradient(0,0,0,h*.7);G.addColorStop(0,'rgba(150,230,245,.13)');G.addColorStop(1,'rgba(150,230,245,0)');c.fillStyle=G;c.beginPath();c.moveTo(x,0);c.lineTo(x+30*u,0);c.lineTo(x+80*u,h*.7);c.lineTo(x-20*u,h*.7);c.fill()}c.restore();
 for(let i=0;i<7;i++){const x=(rnd(i+3)*w+t*(7+i))%(w*1.1);c.globalAlpha=.35;shrimp(c,x,h*(.06+.09*rnd(i+9)),(.5+.4*rnd(i))*u,i%2,t+i,'#0e3a56','#08243c');c.globalAlpha=1}
 if(s.r===undefined){s.r=0;s.x=w*.6;s.y=h*.1;s.e=0;s.n=0;s.g=0}
 const fx=w*.42,fy=h*.62,K=1.75*u;s.e=max(0,s.e-d);if(s.e<=0){s.g=0;const tx=m.inside?m.x:w*(.55+.16*sin(t*.5)),ty=m.inside?m.y:h*(.26+.22*sin(t*.62));s.x=go(s.x,tx,d*5);s.y=go(s.y,ty,d*5)}
 const dx=s.x-fx,dy=s.y-fy,D=hypot(dx,dy);const want=(D<215*u&&dy<30*u)?clamp(atan2(dy,max(abs(dx),20*u)),-1.25,.12):0;s.r=go(s.r,want,d*3);
 const mx=fx+cos(s.r)*98*K-sin(s.r)*12*K,my=fy+sin(s.r)*98*K+cos(s.r)*12*K;if(s.e<=0&&hypot(s.x-mx,s.y-my)<46*u){s.e=1.5;s.g=1;s.n++}
 if(s.g){s.x=go(s.x,mx,d*14);s.y=go(s.y,my,d*14)}
 const aw=atan2(s.y-(fy-30*u),s.x-(fx+70*u)),ea=clamp(aw-s.r,-PI/2,0.05);s.a=go(s.a===undefined?-1.5:s.a,s.g?0:ea,d*6);
 const ex=fx+(cos(s.r)*55+sin(s.r)*10)*K,ey=fy+(sin(s.r)*55-cos(s.r)*10)*K,A=s.r+s.a;c.save();c.globalCompositeOperation='lighter';const G=c.createRadialGradient(ex,ey,10,ex,ey,300*u);G.addColorStop(0,'rgba(140,255,150,.4)');G.addColorStop(1,'rgba(140,255,150,0)');c.fillStyle=G;c.beginPath();c.moveTo(ex,ey);c.arc(ex,ey,300*u,A-.2,A+.2);c.fill();c.restore();
 at(c,fx,fy+sin(t*1.2)*3*u,K,s.r,()=>barrel(c,t,{a:s.a,mouth:s.g||(D<170*u?.5:0)}));if(!s.g||s.e>1.25)shrimp(c,s.x,s.y,1.6*u,dx>0,t*2);
 vig(c,w,h,.35);text(c,s.g?'吃到了':s.r<-.4?'眼睛轉向前':'眼睛朝上',w*.16,h*.92,T(w,h),'#d6ffc4')}},
{h:'戴安全帽偷便當',p:'管水母拖著一排會螫人的觸手，上面黏著抓到的小動物。研究人員推測管眼魚會湊過去撿來吃，透明頭罩剛好像安全帽，擋住螫刺，保護眼睛。',tip:'帶牠去偷橘色點心',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#2a3f86','#1b2a63','#130f38'],{gx:.6,gy:.25,glow:'150,130,230',ga:.4,cl:['rgba(36,34,96,.5)','rgba(16,12,48,.6)']});
 if(!s.f){s.f=[];for(let i=0;i<7;i++)s.f.push({x:.34+.09*i,y:.42+.2*rnd(i+11),e:0});s.x=w*.2;s.y=h*.75;s.n=0;s.z=[];for(let i=0;i<8;i++)s.z.push({a:0,x:0,y:0});s.zi=0;s.cd=0;s.r=0}
 const tx=m.inside?m.x:w*(.5+.34*sin(t*.6)),ty=m.inside?m.y:h*(.6+.13*cos(t*.9)),ox=s.x;s.x=go(s.x,tx,d*2.6);s.y=go(s.y,max(ty,h*.36),d*2.6);if(abs(tx-s.x)>12*u)s.dir=tx<s.x;const K=1.05*u,sg=s.dir?-1:1;s.r=go(s.r,clamp((ty-s.y)/200,-.45,.4),d*4);
 siph(c,w,h,t,w*.28,h*.22,1.32*u);
 const hx=s.x+sg*58*K,hy=s.y-26*K,mx=s.x+sg*94*K,my=s.y+10*K;s.bite=max(0,(s.bite||0)-d*3);
 for(let i=0;i<s.f.length;i++){const f=s.f[i],x=f.x*w+sin(t*1.1+i)*7*u,y=f.y*h;f.e=max(0,f.e-d);if(f.e<=0){shrimp(c,x,y,1.05*u,i%2,t+i,'#ffb347','#d9572f');if(hypot(x-mx,y-my)<30*u){f.e=5;s.n++;s.bite=1}}}
 at(c,s.x,s.y,K,s.r*sg,()=>barrel(c,t,{a:-.5,mouth:s.bite,al:1.5}),s.dir);
 s.cd-=d;if(hy<h*.62&&hx>w*.25&&hx<w*.97&&s.cd<0){s.cd=.22;const z=s.z[s.zi++%8];z.a=1;const a=-PI*(.15+.7*rnd(s.zi));z.x=hx+cos(a)*34*K;z.y=hy+10*K+sin(a)*26*K;z.r=a}
 c.save();c.globalCompositeOperation='lighter';for(const z of s.z){if(z.a>0){z.a=max(0,z.a-d*1.7);glowDot(c,z.x,z.y,30*u*z.a+2,'255,170,230',z.a);c.strokeStyle=`rgba(255,240,190,${z.a})`;c.lineWidth=2.4*u;for(let i=-1;i<2;i++){const a=z.r+i*.6,r=(8+22*(1-z.a))*u;c.beginPath();c.moveTo(z.x+cos(a)*r,z.y+sin(a)*r);c.lineTo(z.x+cos(a)*(r+11*u),z.y+sin(a)*(r+11*u));c.stroke()}}}c.restore();
 vig(c,w,h,.35);text(c,s.n?`偷到 ${s.n} 份`:'叮不到我',w*.13+14*u,h*.92,T(w,h),'#ffdf9c')}}],
src:[{t:'MBARI：Barreleye fish',u:'https://www.mbari.org/animal/barreleye-fish/'},{t:'MBARI：透明頭之謎',u:'https://www.mbari.org/news/researchers-solve-mystery-of-deep-sea-fish-with-tubular-eyes-and-transparent-head/'}]});

// ───────── 吸血鬼烏賊 ─────────
// 腕足中心線：k=0 張開斗篷，k=1 翻到身體後面
const AV=[-1,-.52,0,.52,1];
function vArm(v,u,k,t,i){const w=sin(t*1.5-u*4+i*.9)*(4*u),br=.94+.08*sin(t*1.5),x0=2+92*u-10*abs(v)*u*u,y0=v*(13+33*Math.pow(u,.72)*br)+w,x1=u<.3?2+24*sin(u/.3*PI/2):26-114*sm((u-.3)/.7),y1=v*(13+38*sin(PI*min(u*.93+.02,1)))+w*.35;return[lerp(x0,x1,k),lerp(y0,y1,k)]}
function vamp(c,t,o={}){const k=sm(o.k||0),fl=sin(t*2.3)*8,A=['#d4614f','#96303c','#4e1430'];
 // 耳朵般的鰭與外套膜
 const fin=q=>form(c,[[-62,q*16],[-66,q*(38+fl*.5)],[-82,q*(50+fl)],[-96,q*(42+fl)],[-90,q*24],[-78,q*13]],q<0?['#e07a62','#a23a42','#5e1a34']:['#8c2c3c','#4a1230'],{k:5,edge:'rgba(50,8,30,.5)',lw:.7,det(){for(let i=0;i<6;i++)line(c,[[-68,q*16],[-70-i*5,q*(50+fl)]],'rgba(60,8,34,.28)',1)}});
 fin(1);form(c,[[-99,0],[-90,-17],[-66,-26],[-38,-26],[-14,-19],[2,-15],[6,0],[2,15],[-14,19],[-38,26],[-66,26],[-90,17]],['#e27e66','#b03f42','#7a2338','#3c0e2a'],{k:9,edge:'rgba(46,6,28,.6)',lw:.9,det(){specks(c,46,-94,0,-24,22,'rgba(74,10,38,.28)',2.4,7);line(c,[[-88,-11],[-60,-19],[-26,-17]],'rgba(255,220,196,.34)',3.4)}});fin(-1);
 const E=lerp(.8,.93,k),front=()=>{const p=[];for(let i=0;i<=8;i++)p.push(vArm(-1,E*i/8,k,t,0));for(let a=0;a<4;a++){const v=(AV[a]+AV[a+1])/2;p.push(vArm(v,E*lerp(.84,.95,k),k,t,a+.5));if(a<3)p.push(vArm(AV[a+1],E*1.02,k,t,a+1))}for(let i=8;i>=0;i--)p.push(vArm(1,E*i/8,k,t,4));
  const out=[A,['#5b2140','#35122f','#17081c']],g=k>.5?out[1]:out[0];form(c,p,g,{k:11,lt:k>.5?'rgba(214,150,190,.13)':'rgba(255,220,200,.17)',edge:'rgba(40,4,26,.6)',lw:.9,det(){for(let a=0;a<4;a++){const v=(AV[a]+AV[a+1])/2,q=[];for(let i=1;i<7;i++)q.push(vArm(v,i/7,k,t,a+.5));line(c,q,k>.5?'rgba(4,0,10,.4)':'rgba(66,6,34,.34)',7);line(c,q,'rgba(20,0,20,.2)',3)}}})};
 const arms=()=>{for(let a=0;a<5;a++){rib(c,u=>vArm(AV[a],u,k,t,a),u=>4.4*(1-u)+.7,16,k>.5?'#7a2c4a':'#c44f49',k>.5?'rgba(230,160,190,.4)':'rgba(255,206,180,.55)');
   for(let i=2;i<15;i++){const p=vArm(AV[a],i/15,k,t,a),n=vArm(AV[a],i/15+.03,k,t,a),l=hypot(n[0]-p[0],n[1]-p[1])||1,L=(5+6*k)*(1-i/24),nx=-(n[1]-p[1])/l,ny=(n[0]-p[0])/l;c.strokeStyle=k>.5?'#d98aa0':'rgba(255,190,170,.7)';c.lineWidth=k>.5?1.6:.9;c.lineCap='round';for(const q of [-1,1]){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+nx*q*L-(k>.5?3:-2),p[1]+ny*q*L);c.stroke()}}}};
 front();arms();
 // 眼睛：翻斗篷時被蓋住
 if(k<.75){c.globalAlpha=1-k/.75;eye(c,-12,-4,9.6,{a:'#e9fbff',b:'#6cc6ec',d:'#1d5c9c',p:.5,lx:.3+(o.lx||0),rim:'rgba(60,8,34,.85)'});c.globalAlpha=1}
 if(!o.noF)rib(c,u=>[0+130*u*lerp(1,.1,k)*.75,-12-34*sin(u*2.4)*(1-k)+sin(t*1.1-u*5)*5*u],u=>1.1-.5*u,18,'#f0a596','rgba(255,240,230,.7)')}
const vTips=(c,t,k,a,r)=>{for(let i=0;i<5;i++){const p=vArm(AV[i],.99,sm(k),t,i),b=a*(.7+.3*sin(t*3+i*1.4));glowDot(c,p[0],p[1],r,'70,170,255',b);glowDot(c,p[0],p[1],r*.35,'210,244,255',b)}};

SEA.add({id:'vampire-squid',name:'吸血鬼烏賊',latin:'Vampyroteuthis infernalis',depth:840,range:'600–900 公尺',size:'全長最長約 30 公分',len:210,move:'drift',tag:'名字很兇，吃的是碎屑',draw(c,t){vamp(c,t)},glow(c,t){vTips(c,t,0,.7,15)},
pages:[
{h:'釣雪花的漁夫',p:'牠懶得追獵物，只放出一條黏黏的細絲，最長可達身體的八倍。掉下來的浮游生物屍體、糞便和黏液黏在絲上，再用腕刮下來，裹成一團吃掉。',tip:'移動細絲去黏雪花',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#1c5570','#12355a','#21153f'],{gx:.65,gy:.3,n:30,cl:['rgba(14,44,76,.45)','rgba(20,14,50,.6)']});
 if(!s.p){s.p=[];for(let i=0;i<34;i++)s.p.push({x:rnd(i+20),y:rnd(i+60),r:3+5*rnd(i+90),on:-1});s.x=w*.75;s.y=h*.4;s.g=0;s.b=0;s.n=0}
 const vx=w*.25,vy=h*.55,K=1.12*u,hx=vx+6*K,hy=vy-12*K;s.x=go(s.x,m.inside?m.x:w*(.68+.22*sin(t*.7)),d*4);s.y=go(s.y,m.inside?m.y:h*(.46+.28*sin(t*.53)),d*4);
 const F=q=>[lerp(hx,s.x,q)+sin(q*7+t*.8)*10*u*q*(1-q)*3,lerp(hy,s.y,q)-sin(q*PI)*62*u+sin(t*1.4-q*8)*7*u*q];
 let on=0;for(let i=0;i<s.p.length;i++){const p=s.p[i];let x,y;if(p.on<0){p.y+=d*(.035+.03*rnd(i));if(p.y>1.05)p.y=-.05;x=((p.x+sin(t*.3+i)*.012)*w);y=p.y*h;if(!s.b)for(let q=.25;q<=1;q+=.08){const f=F(q);if(hypot(f[0]-x,f[1]-y)<14*u){p.on=q;break}}}
  else{on++;if(s.b)p.on-=d*.75;const f=F(max(p.on,0));x=f[0];y=f[1];if(p.on<=.02){p.on=-1;p.y=-.05-.3*rnd(i+s.n);p.x=.42+.55*rnd(i*3+s.n*7);s.g++}}
  p.sx=x;p.sy=y}
 if(on>=8)s.b=1;if(s.b&&on===0){s.b=0;s.n++;s.eat=1}s.eat=max(0,(s.eat||0)-d*.7);
 c.save();c.shadowColor='rgba(255,190,190,.7)';c.shadowBlur=8*u;rib(c,F,q=>(2.3-1*q)*u,34,'#f7b2a4','rgba(255,245,238,.8)');c.restore();
 for(let i=0;i<s.p.length;i++){const p=s.p[i],r=p.r*u*(p.on<0?1:1.1);for(let j=0;j<3;j++)oval(c,p.sx+(rnd(i+j)-.5)*r*1.5,p.sy+(rnd(i*2+j)-.5)*r*1.3,r*(.8-.16*j),r*(.6-.1*j),i+j,j?'rgba(255,252,240,.85)':'rgba(178,190,190,.8)');if(p.on>=0)glowDot(c,p.sx,p.sy,r*2.4,'255,236,190',.35)}
 at(c,vx,vy+sin(t)*5*u,K,-.05,()=>vamp(c,t,{noF:1,lx:.3}));
 if(s.eat>0){const e=1-s.eat,bx=vx+lerp(80,14,sm(e))*K,by=vy-lerp(16,0,e)*K;for(let j=0;j<9;j++)oval(c,bx+cos(j*2.4)*8*u,by+sin(j*2.4)*7*u,9*u*s.eat+1,8*u*s.eat+1,j,j%2?'#e9e2cc':'#c9c3b4');oval(c,bx,by,13*u*s.eat+1,11*u*s.eat+1,0,'rgba(236,250,236,.45)')}
 vig(c,w,h,.4);text(c,s.b?'收線囉':s.eat>0?'一顆黏黏丸子':`黏到 ${on} 粒`,w*.8,h*.92,T(w,h),'#ffe5cf')}},
{h:'斗篷往外翻',p:'遇到危險時，牠把連著薄膜的腕整片往後翻，斗篷內裡朝外，把頭和身體包起來。原本軟軟的一隻，瞬間換了一個樣子，讓掠食者摸不著頭緒。',tip:'按住，把斗篷翻過來',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#27457a','#1d2658','#2a0f38'],{gx:.32,gy:.5,glow:'190,90,140',ga:.34,cl:['rgba(40,34,84,.5)','rgba(22,10,42,.6)']});
 const on=m.inside?m.down:(t%5)>1.5;s.k=go(s.k||0,on?1:0,d*4.5);s.x=s.x===undefined?0:s.x;s.x=clamp(s.x+(s.k>.55?-1.5:.42)*d,0,1);if(s.k>.55&&s.x>.5)s.sc=1.6;s.sc=max(0,(s.sc||0)-d);
 const vx=w*.34,vy=h*.52;if(s.k>.3){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){c.strokeStyle=`rgba(255,120,150,${.22*(1-((t*.8+i/3)%1))*s.k})`;c.lineWidth=5*u;c.beginPath();c.ellipse(vx-18*u,vy,(110+90*((t*.8+i/3)%1))*u,(80+70*((t*.8+i/3)%1))*u,0,0,7);c.stroke()}c.restore()}
 const px=lerp(w*1.02,w*.76,sm(s.x))+(s.sc>0?sin(t*40)*3*u:0);at(c,px,h*.47+sin(t*1.3)*7*u,1.1*u,.04,()=>hunter(c,t*(s.sc>0?3:1),s.k>.5?.1:s.x*(.6+.4*sin(t*5)),{sc:s.sc>0}),1);
 at(c,vx+sin(t*1.1)*4*u,vy+sin(t*1.5)*5*u,1.52*u*(1+.05*s.k),-.04,()=>vamp(c,t,{k:s.k,noF:1}));
 if(s.sc>0)text(c,'？',px-60*u,h*.2,T(w,h)*2.2,'#ffe27c');
 vig(c,w,h,.4);text(c,s.k>.55?'刺蝟模式':'有魚靠近了',w*.34,h*.92,T(w,h),s.k>.55?'#ffc0d0':'#d8e6ff')}},
{h:'沒有墨汁，用光',p:'牠跟很多親戚不同，沒有墨汁可以噴。被逼急了，八隻腕的尖端會一閃一閃發出藍光，還能放出會發光的液體，讓掠食者搞不清楚牠到底在哪裡。',tip:'點一下，放出光霧',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#0e2f58','#0b1c42','#120a2a'],{gx:.4,gy:.5,ga:.3,glow:'50,110,200'});
 if(s.c===undefined){s.c=m.clicks;s.b=[];for(let i=0;i<48;i++)s.b.push({a:0,x:0,y:0,vx:0,vy:0});s.f=0;s.w8=.8;s.x=w*.38;s.y=h*.5;s.sd=1}
 s.w8-=d;if(m.clicks>s.c||(!m.inside&&s.w8<0)){s.c=m.clicks;s.w8=4.5;s.f=1;s.sd++;s.b.forEach((b,i)=>{const a=rnd(i+s.sd)*2*PI,v=(30+130*rnd(i*3+s.sd))*u;b.a=1;b.x=s.x+cos(a)*20*u+80*u;b.y=s.y+sin(a)*20*u;b.vx=cos(a)*v+30*u;b.vy=sin(a)*v*.8})}
 s.f=max(0,s.f-d*.3);const hid=s.f>0?sm(min(1,(1-s.f)*4))*sm(min(1,s.f*3)):0;s.y=go(s.y,h*(.5+.2*hid),d*2);const vx=s.x-hid*w*.17;
 const px=w*(.8-.18*hid);at(c,px,h*.45+sin(t*1.2)*6*u,1.05*u,.03,()=>hunter(c,t,s.f>0?.1+.7*abs(sin(t*4)):.3),1);
 at(c,vx,s.y+sin(t*1.4)*5*u,1.35*u,-.03-hid*.2,()=>{vamp(c,t,{noF:1});c.save();c.globalCompositeOperation='lighter';vTips(c,t,0,.55+.45*sin(t*(s.f>0?14:4)),20+12*s.f);c.restore()});
 c.save();c.globalCompositeOperation='lighter';if(s.f>0)glowDot(c,s.x+80*u,h*.5,190*u*(1.2-s.f*.4),'50,140,255',.6*min(1,s.f*2));for(let i=0;i<s.b.length;i++){const b=s.b[i];if(b.a>0){b.a=max(0,b.a-d*.3);b.x+=b.vx*d;b.y+=b.vy*d;b.vx*=1-d*1.6;b.vy*=1-d*1.6;glowDot(c,b.x+sin(t*2+i)*5*u,b.y,(9+15*rnd(i))*u,i%3?'70,180,255':'150,250,255',b.a*.9)}}c.restore();
 vig(c,w,h,.4);text(c,s.f>.05?'咦，跑去哪了':'腕尖在發光',w*.68,h*.92,T(w,h),'#bfe8ff')}}],
src:[{t:'MBARI：Vampire squid',u:'https://www.mbari.org/animal/vampire-squid/'},{t:'MBARI：吸血鬼烏賊吃什麼',u:'https://www.mbari.org/news/mbari-researchers-discover-what-vampire-squids-eat-its-not-what-you-think/'}]});

// ───────── 草莓魷 ─────────
// o.e 大眼成長 0–1；大眼在上、小眼在下
const JW=[];for(let i=0;i<46;i++)JW.push([lerp(-82,-18,rnd(i+500)),(rnd(i+560)*2-1)*24,.9+.9*rnd(i+600)]);
function straw(c,t,o={}){const e=o.e===undefined?1:o.e,fl=sin(t*2.6)*5,rd=o.dark?['#3a2032','#22132a','#120a1c']:['#ff8f78','#e0394a','#9c1a3e','#560d30'];
 const arm=(i,fr)=>{const v=(i-1.5)/1.5,L=58+12*rnd(i+(fr?2:8));const P=rib(c,u=>[24+L*u,v*(13+17*sin(u*1.9))+sin(t*1.9-u*4+i*1.4+(fr?0:2))*6*u],u=>6.2*Math.pow(1-u,.75)+.5,12,o.dark?'#2c1a30':fr?'#e8505a':'#8f1c40',o.dark?'rgba(120,120,170,.3)':'rgba(255,200,186,.6)','rgba(70,2,38,.35)');if(!o.dark)for(let k=1;k<11;k+=2){oval(c,P[k][0],P[k][1]-1.2,1.3,1.3,0,'rgba(86,6,40,.7)');oval(c,P[k][0],P[k][1]-1.5,.75,.75,0,'#ffe9b8')}};
 for(let i=0;i<4;i++)arm(i,0);
 for(let j=0;j<2;j++)rib(c,u=>[26+72*u,(j?6:-3)+(j?14:-9)*sin(u*2.2)+sin(t*1.4-u*5+j)*7*u],u=>u<.8?1.5:1.5+2.4*sin((u-.8)/.2*PI),18,o.dark?'#2c1a30':'#f47a72');
 for(const q of [1,-1])form(c,[[-52,q*10],[-62,q*(32+fl)],[-80,q*(42+fl)],[-97,q*(30+fl)],[-97,q*8],[-80,0]],o.dark?rd:q<0?['#ffab94','#e44a55','#a52145']:['#b02445','#5e0e34'],{k:5,edge:'rgba(80,4,40,.5)',lw:.7,det(){for(let i=0;i<7;i++)line(c,[[-66,q*6],[-58-i*7,q*(46+fl)]],'rgba(120,8,48,.25)',1)}});
 form(c,[[-98,0],[-86,-15],[-62,-25],[-34,-28],[-12,-24],[-6,-12],[-6,12],[-12,24],[-34,28],[-62,25],[-86,15]],rd,{k:9,lt:'rgba(255,226,206,.2)',edge:'rgba(76,4,40,.6)',lw:.9,det(){if(o.dark)return;specks(c,70,-94,-8,-26,26,'rgba(130,4,46,.3)',1.7,71);line(c,[[-84,-10],[-54,-19],[-18,-19]],'rgba(255,236,216,.42)',4)}});
 if(!o.dark)for(const j of JW){oval(c,j[0],j[1]*(1-abs(j[0]+42)/115),j[2]*1.9,j[2]*1.7,0,'rgba(84,2,40,.75)');oval(c,j[0]-.2,j[1]*(1-abs(j[0]+42)/115)-.3,j[2]*1.1,j[2],0,'#ffdf9a');oval(c,j[0]-.5,j[1]*(1-abs(j[0]+42)/115)-.7,j[2]*.45,j[2]*.4,0,'#fffdf0')}
 form(c,[[-10,-18],[6,-24],[22,-19],[32,-8],[32,8],[22,19],[6,22],[-10,18],[-13,0]],rd,{k:6,edge:'rgba(76,4,40,.55)',lw:.8,det(){if(!o.dark)specks(c,24,-8,30,-20,20,'rgba(130,4,46,.32)',1.6,17)}});
 // 小眼（右眼，朝下）
 const r2=6;at(c,15,15,1,.9,()=>{oval(c,0,0,r2*1.35,r2*1.35,0,'#6d1038');eye(c,0,0,r2,{a:'#eafcff',b:'#79bedd',d:'#24507e',p:.52})});
 // 大眼（左眼，管狀朝上）
 const R=lerp(6,15,e);at(c,9,-13-2*e,1,-1.32,()=>{const L=lerp(2,15,e);form(c,[[-6,-R*.8],[L*.4,-R*1.08],[L,-R*1.06],[L+2,0],[L,R*1.06],[L*.4,R*1.08],[-6,R*.8],[-9,0]],o.dark?rd:['#ff9d86','#cf2f47','#7a1238'],{k:5,edge:'rgba(76,4,40,.6)',lw:.8});oval(c,L,0,R*.5,R*1.02,0,'#4a0c30');const y=o.yl===0?0:e,G=c.createRadialGradient(L+R*.35,-R*.35,R*.08,L+R*.1,0,R);G.addColorStop(0,'#fffff0');G.addColorStop(.35,mix([150,220,244],[255,238,104],y));G.addColorStop(1,mix([30,90,140],[176,140,20],y));c.fillStyle=G;c.beginPath();c.ellipse(L,0,R*.86,R*.9,0,-PI/2,PI/2);c.ellipse(L,0,R*.34,R*.9,0,PI/2,PI*1.5);c.fill();oval(c,L+R*.24,0,R*.24,R*.46,0,'rgba(16,30,20,.82)');oval(c,L+R*.44,-R*.42,R*.13,R*.2,.3,'rgba(255,255,255,.95)')})}
const JG=(c,a)=>{for(let i=0;i<JW.length;i+=2){const j=JW[i];glowDot(c,j[0],j[1]*(1-abs(j[0]+42)/115),j[2]*3.4,'130,200,255',a)}};

SEA.add({id:'strawberry-squid',name:'草莓魷',latin:'Histioteuthis heteropsis',depth:710,range:'白天 200–1,000 公尺，晚上往上游',size:'外套膜長約 13 公分',len:160,move:'drift',tag:'一隻大眼配一隻小眼',draw(c,t){straw(c,t)},glow(c,t){JG(c,.42+.1*sin(t*1.6));glowDot(c,14,-32,18,'240,230,110',.34)},
pages:[
{h:'左眼偷偷長大',p:'剛孵出來的時候，牠兩隻眼睛一樣大。接著左眼越長越快，變成半管狀，成年後可以比右眼大兩倍以上，所以牠又叫鬥雞眼魷魚。',tip:'按住，讓牠長大',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#1f7a8c','#17496f','#2b1a4c'],{gx:.5,gy:.45,ga:.5,glow:'120,210,220',cl:['rgba(18,68,96,.45)','rgba(24,22,64,.55)']});
 s.k=s.k||0;s.k=clamp(s.k+(m.inside?(m.down?.38:-.3):(sin(t*.7)>0?.4:-.5))*d,0,1);const e=sm(s.k),K=lerp(.8,2.05,e)*u;
 // 背景泡泡裡的成長階段
 for(let i=0;i<4;i++){const x=w*(.14+.24*i),y=h*.89,r=(19+4*i)*u,on=s.k>=i/3.2;c.globalAlpha=on?1:.42;const G=c.createRadialGradient(x-r*.4,y-r*.4,1,x,y,r*1.2);G.addColorStop(0,'rgba(220,250,255,.5)');G.addColorStop(1,'rgba(70,150,190,.22)');oval(c,x,y,r*1.2,r*1.2,0,G);c.strokeStyle=on?'rgba(255,232,150,.9)':'rgba(200,236,246,.6)';c.lineWidth=2*u;c.beginPath();c.arc(x,y,r*1.2,0,7);c.stroke();at(c,x,y+2*u,(.13+.035*i)*u*1.2,-.15,()=>straw(c,t+i,{e:i/3}));c.globalAlpha=1;if(i<3){for(let j=0;j<3;j++)oval(c,x+w*(.085+.035*j),y,2.4*u,2.4*u,0,s.k>(i+j/3)/3?'#ffe896':'rgba(200,236,246,.5)')}}
 at(c,w*.5,h*.45+sin(t*1.2)*6*u,K,-.1+.03*sin(t),()=>straw(c,t,{e}));if(m.down||(!m.inside&&sin(t*.7)>0)){c.strokeStyle=`rgba(255,240,150,.6)`;c.lineWidth=2.6*u;for(let i=0;i<7;i++){const a=-PI*.88+i*.27,r=(27*K+10*u+((t*30)%12)*u),x=w*.5+8*K,y=h*.45-26*K;c.beginPath();c.moveTo(x+cos(a)*r,y+sin(a)*r);c.lineTo(x+cos(a)*(r+9*u),y+sin(a)*(r+9*u));c.stroke()}}
 vig(c,w,h,.35);text(c,s.k<.25?'兩眼一樣大':s.k>.85?'左眼大兩倍以上':'左眼長大中',w*.5,h*.075,T(w,h)*1.1,'#fff2ae')}},
{h:'大眼看天，小眼看地',p:'牠總是斜著身體漂。大眼睛朝上，在微弱的天光裡找獵物的黑影；小眼睛朝下，專門抓漆黑深處突然冒出來的生物光。上下兩邊同時顧到。',tip:'滑到上面和下面看看',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#5cc0cc','#2580a0','#103f68','#0a1a3c','#0b0a20'],{gx:.5,gy:-.05,ga:.6,glow:'190,244,240'});
 const mx=m.inside?m.x:w*(.5+.34*sin(t*.9)),my=m.inside?m.y:h*(.5+.46*sin(t*.55));s.x=go(s.x===undefined?w*.5:s.x,mx,d*6);s.y=go(s.y===undefined?h*.1:s.y,my,d*6);const up=s.y<h*.5;s.u=go(s.u===undefined?1:s.u,up?1:0,d*5);
 const cx=w*.47,cy=h*.52,K=1.3*u,ro=-.12,E1=[cx+(9+4)*K,cy-36*K],E2=[cx+17*K,cy+17*K];
 const cone=(E,x,y,col,a,wd)=>{if(a<.02)return;const A=atan2(y-E[1],x-E[0]),R=w*.72;c.save();c.globalCompositeOperation='lighter';const G=c.createRadialGradient(E[0],E[1],6,E[0],E[1],R);G.addColorStop(0,`rgba(${col},${a})`);G.addColorStop(1,`rgba(${col},0)`);c.fillStyle=G;c.beginPath();c.moveTo(E[0],E[1]);c.arc(E[0],E[1],R,A-wd,A+wd);c.fill();c.restore();return A};
 cone(E1,up?s.x:cx+80*u,up?min(s.y,h*.3):0,'255,240,150',.16+.3*s.u,.26);cone(E2,up?cx+90*u:s.x,up?h:max(s.y,h*.72),'120,190,255',.12+.3*(1-s.u),.24);
 const see=(E,x,y,tx,ty,wd)=>{const a=atan2(y-E[1],x-E[0]),b=atan2(ty-E[1],tx-E[0]);return clamp(1-abs(a-b)/wd,0,1)};
 // 上方：黑影
 for(let i=0;i<7;i++){const x=(rnd(i+5)*w*1.1+t*(9+5*rnd(i)))%(w*1.15)-w*.05,y=h*(.07+.17*rnd(i+15)),v=up?see(E1,x,y,s.x,min(s.y,h*.3),.42):0;c.globalAlpha=.3+.7*v;if(i%2)fishy(c,x,y,(.9+.4*rnd(i))*u,0,t+i,['#123a55','#0b2a44','#071c33']);else shrimp(c,x,y,(1+.3*rnd(i))*u,1,t+i,'#123a55','#071c33');c.globalAlpha=1;if(v>.45){c.strokeStyle=`rgba(255,244,150,${v})`;c.lineWidth=2.2*u;c.beginPath();c.arc(x,y,31*u,0,7);c.stroke()}}
 // 下方：冷光
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const x=w*(.05+.9*rnd(i+33))+sin(t*.5+i)*14*u,y=h*(.76+.19*rnd(i+53)),v=up?0:see(E2,x,y,s.x,max(s.y,h*.72),.42),p=max(0,sin(t*1.7+i*1.9)),a=.16+.84*max(v,p*.35);for(let j=0;j<6;j++)glowDot(c,x+(j-2.5)*7*u,y+sin(j+t*2)*3*u,(4+9*a)*u,i%2?'80,200,255':'120,255,200',a);if(v>.4)glowDot(c,x,y,46*u,'90,190,255',.5*v)}c.restore();
 at(c,cx,cy+sin(t)*4*u,K,ro,()=>straw(c,t));vig(c,w,h,.25);text(c,up?'大眼找黑影':'小眼找閃光',w*.83,h*(up?.4:.62),T(w,h),up?'#fff3a2':'#aee4ff')}},
{h:'黃鏡片破解隱身術',p:'有些獵物會讓肚子發光，亮度跟上方的天光混在一起，影子就消失了。草莓魷的大眼常帶有黃色鏡片，能分出兩種光的差別，把偽裝看穿。',tip:'拿黃鏡片掃過海水',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h),R=88*u;if(s.k===undefined){s.x=w*.3;s.y=h*.4;s.k=[];for(let i=0;i<9;i++)s.k.push(0)}
 s.x=go(s.x,m.inside?m.x:w*(.55+.33*sin(t*.6)),d*6);s.y=go(s.y,m.inside?m.y:h*(.4+.2*sin(t*.95)),d*6);
 bg(c,w,h,['#54b9d6','#2f8fbc','#1a5f94','#123a6c']);for(let i=0;i<6;i++){glowDot(c,w*(.1+.17*i)+sin(t*.2+i)*20,h*.06,h*.42,'170,236,250',.2)}snow(c,w,h,t,40,.5);
 const pos=i=>[(rnd(i+800)*w*1.1+t*(8+7*rnd(i)))%(w*1.14)-w*.07,h*(.12+.56*((i*.37+.1)%1))+sin(t+i)*6*u];let n=0;
 for(let i=0;i<9;i++){const p=pos(i);c.globalAlpha=.1;fishy(c,p[0],p[1],1.6*u,0,t+i,['#cfeefa','#a9dcf0','#d8f4ff']);c.globalAlpha=1}
 // 魷魚在左下角，拿著鏡片
 c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,236,120,.14)';const ex=w*.2,ey=h*.68;const A=atan2(s.y-ey,s.x-ex),nx=-sin(A),ny=cos(A);c.beginPath();c.moveTo(ex,ey);c.lineTo(s.x+nx*R,s.y+ny*R);c.lineTo(s.x-nx*R,s.y-ny*R);c.fill();c.restore();
 at(c,w*.17,h*.82,1.12*u,-.2,()=>straw(c,t));
 c.save();c.beginPath();c.arc(s.x,s.y,R,0,7);c.clip();const G=c.createLinearGradient(0,s.y-R,0,s.y+R);G.addColorStop(0,'#f7e58a');G.addColorStop(.5,'#cfae3a');G.addColorStop(1,'#8a6a1f');c.fillStyle=G;c.fillRect(s.x-R,s.y-R,2*R,2*R);
 for(let i=0;i<9;i++){const p=pos(i);if(hypot(p[0]-s.x,p[1]-s.y)<R*1.5){if(hypot(p[0]-s.x,p[1]-s.y)<R*.8)n++;fishy(c,p[0],p[1],1.6*u,0,t+i,['#4a3a22','#6d5426','#3a2c1c']);for(let j=0;j<7;j++)glowDot(c,p[0]+(-17+j*7)*u,p[1]+9*u-abs(j-3)*u,8*u,'70,255,190',1)}}
 c.restore();c.lineWidth=11*u;c.strokeStyle='#7a1a3a';c.beginPath();c.arc(s.x,s.y,R+3*u,0,7);c.stroke();c.lineWidth=5*u;c.strokeStyle='#f0646a';c.beginPath();c.arc(s.x-1*u,s.y-1.5*u,R+3*u,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=6*u;c.lineCap='round';c.beginPath();c.arc(s.x,s.y,R*.82,PI*1.1,PI*1.38);c.stroke();
 text(c,n?`抓到 ${n} 條偽裝`:'魚藏在哪裡',w*.78,h*.92,T(w,h),'#fff3a2')}}],
src:[{t:'MBARI：Strawberry squid',u:'https://www.mbari.org/animal/strawberry-squid/'},{t:'MBARI：鬥雞眼魷魚的怪眼睛',u:'https://www.mbari.org/the-curious-eyes-of-the-cockeyed-squid/'}]});

// ───────── 水滴魚 ─────────  y=0 是海底；o.k 0 深海模樣、1 撈上岸
const BA=[[-70,-23],[-45,-33],[-15,-49],[20,-65],[52,-66],[78,-52],[89,-36],[86,-19],[68,-6],[40,-1],[8,-2],[-20,-8],[-48,-15],[-70,-18]],BB=[[-80,-9],[-55,-24],[-25,-46],[10,-68],[42,-75],[68,-66],[84,-42],[93,-14],[80,1],[46,4],[6,3],[-28,3],[-60,2],[-80,-1]];
function blobf(c,t,o={}){const k=clamp(o.k||0,0,1),op=o.mouth||0,wb=o.wob||0,q=sin(t*1.8),cA=(a,b)=>mix(a,b,k);
 const P=BA.map((a,i)=>[lerp(a[0],BB[i][0],k)+sin(t*2.2+i)*.7,lerp(a[1],BB[i][1],k)*(1+wb*.16*sin(i*.9))+sin(t*1.6+i*.8)*.8]);
 const g=[cA([222,190,178],[255,206,198]),cA([176,138,136],[242,160,158]),cA([128,94,106],[214,118,130]),cA([80,58,80],[158,76,102])],ft=(1-k*.65);
 const fan=(b,p,n,g2)=>form(c,p,g2||[g[0],g[2]],{k:3.4,edge:'rgba(74,36,56,.4)',lw:.7,det(){for(let i=0;i<=n;i++){const e=i/n*(p.length-2),j=min(floor(e),p.length-3),f=e-j;line(c,[b,[lerp(p[j+1][0],p[j+2][0],f),lerp(p[j+1][1],p[j+2][1],f)]],'rgba(90,46,62,.36)',1.1);}}});
 fan([-70,-20*(1-k*.8)],[[-68,lerp(-25,-9,k)],[-84,lerp(-36,-13,k)+q*2],[-100,lerp(-33,-9,k)+q*3],[-101,lerp(-18,-3,k)+q*3],[-86,lerp(-9,0,k)+q],[-68,lerp(-16,-1,k)]],8);
 fan([-28,-40*ft],[[-6,-50+k*6],[-22,-66*ft-6*k+q],[-44,-56*ft-4*k+q],[-60,-40*ft],[-56,-28*ft]],9);
 form(c,P,g,{k:12,lt:'rgba(255,240,230,.19)',dk:'rgba(76,28,62,.17)',edge:'rgba(84,40,62,.55)',lw:1,det(){specks(c,70,-66,86,-64,-6,'rgba(108,62,78,.24)',1.9,91);specks(c,36,-30,80,-62,-34,'rgba(255,240,230,.3)',1.7,131);
  for(let i=0;i<4;i++)line(c,[[28-i*20,-52+i*6],[22-i*20,-30+i*3],[30-i*20,-8]],`rgba(96,46,70,${.1+.1*k})`,3+2*k);oval(c,46,-58,24,6,.12,'rgba(255,246,238,.32)');if(k>.3)for(let i=0;i<4;i++)line(c,[[30,-14+i*4],[56,-6+i*3],[84,-9+i*3]],`rgba(150,60,88,${.28*k})`,2)}});
 // 嘴
 const mx=lerp(88,86,k),my=lerp(-26,-17,k);if(op>.05){form(c,[[mx+2,my-4],[mx-10,my-10*op-3],[mx-30,my-6*op],[mx-33,my+3],[mx-22,my+13*op+2],[mx-6,my+12*op+2]],['#7c2f48','#2c0c22'],{k:4,edge:g[0],lw:3})}
 else{line(c,[[mx+1,my+lerp(3,6,k)],[mx-9,my-1-k*3],[mx-22,my+1-k*2],[mx-35,my+lerp(6,13,k)]],'rgba(82,26,52,.85)',2.6);line(c,[[mx-2,my+lerp(7,11,k)],[mx-12,my+3],[mx-24,my+5],[mx-33,my+lerp(9,16,k)]],'rgba(255,226,218,.5)',2.6)}
 // 垂下的鼻子（撈上來才有）
 if(k>.15){const e=sm((k-.15)/.85);form(c,[[70,-50],[84,-49],[92+5*e,-38],[93+6*e,-26+8*e],[84+4*e,-21+9*e],[75,-26+4*e],[70,-38]],['#ffd2c8','#f0a09f','#c87486'],{k:5,edge:'rgba(150,66,92,.4)'})}
 const er=lerp(7.6,4.6,k),ex=lerp(61,58,k),ey=lerp(-46,-49,k);oval(c,ex,ey+1,er*1.5,er*1.4,0,'rgba(96,48,70,.4)');eye(c,ex,ey,er,{a:'#5a4a5c',b:'#221a2e',d:'#0b0814',p:.62,rim:cA([110,76,86],[190,104,116])});
 // 羽毛般胸鰭
 const py=lerp(0,3,k);fan([26,-24],[[30,-25],[14,-27+q],[-6,-21+q*2],[-18,-9+q*2],[-12,-1+py],[8,-2+py],[27,-10]],11,[g[0],g[1],g[2]])}
SEA.add({id:'blobfish',name:'水滴魚',latin:'Psychrolutes marcidus',depth:985,range:'600–1,200 公尺',size:'通常不到 30 公分',len:180,move:'sit',tag:'在家其實長得很正常',draw(c,t){blobf(c,t)},
pages:[
{h:'撈上來才變這樣',p:'在深海裡，牠看起來就是一條頭很大的魚，有黑亮的眼睛和羽毛般的胸鰭。被拖到海面時壓力驟減，身體組織膨脹、皮膚鬆掉，才塌成網路上那張臉。',tip:'把牠上下拖拖看',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);const ty=m.inside?clamp(m.y/h,.1,.86):.48+.38*cos(t*.7);s.y=go(s.y===undefined?.86:s.y,ty,d*3);const k=sm(1-(s.y-.16)/.62);
 bg(c,w,h,['#9fe0ea','#46b0cc','#1c7098','#0f3f69','#0a2045','#0c1230']);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=w*(.02+.19*i)+sin(t*.4+i)*14;const G=c.createLinearGradient(0,0,0,h*.6);G.addColorStop(0,'rgba(220,250,255,.3)');G.addColorStop(1,'rgba(180,240,255,0)');c.fillStyle=G;c.beginPath();c.moveTo(x,0);c.lineTo(x+36*u,0);c.lineTo(x+4*u,h*.6);c.lineTo(x-80*u,h*.6);c.fill()}c.restore();
 for(let i=0;i<9;i++){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3*u;c.beginPath();c.ellipse(w*(i+.5)/9,h*.018,w*.06,5*u+3*u*sin(t*1.5+i),0,0,PI);c.stroke()}
 floorSea(c,w,h,h*.9,[['#38557a','#1d2c50'],['#4d5c78','#232c4c'],['#6a6a80','#2c2c48']],t);snow(c,w,h,t,40,.5);
 // 壓力箭頭：越深越多越粗
 const fx=w*.52,fy=s.y*h,K=lerp(1.4,1.65,k)*u,cy=fy-34*K+20*u;for(let i=0;i<12;i++){const a=i/12*2*PI,pr=1-k,r=(158-12*sin(t*3))*u,x=fx+cos(a)*r*1.12,y=cy+sin(a)*r*.62;if(pr>.1)at(c,x,y,u*(.4+.8*pr),a+PI,()=>{c.globalAlpha=.75*pr;c.fillStyle='#9fd8ff';c.beginPath();c.moveTo(20,0);c.lineTo(4,-11);c.lineTo(4,-4.5);c.lineTo(-15,-4.5);c.lineTo(-15,4.5);c.lineTo(4,4.5);c.lineTo(4,11);c.fill();c.globalAlpha=1})}
 at(c,fx,fy+20*u,K,k*.04*sin(t*3),()=>blobf(c,t,{k,wob:k*sin(t*3)}));
 // 深度條
 const bx=w*.085;c.lineCap='round';c.strokeStyle='rgba(6,24,48,.5)';c.lineWidth=12*u;c.beginPath();c.moveTo(bx,h*.12);c.lineTo(bx,h*.86);c.stroke();const G=c.createLinearGradient(0,h*.12,0,h*.86);G.addColorStop(0,'#ffb1a6');G.addColorStop(1,'#6fc4ff');c.strokeStyle=G;c.lineWidth=6*u;c.beginPath();c.moveTo(bx,h*.12);c.lineTo(bx,h*.86);c.stroke();oval(c,bx,clamp(fy,h*.12,h*.86),11*u,11*u,0,'#fff');oval(c,bx,clamp(fy,h*.12,h*.86),7*u,7*u,0,'#f08a86');text(c,'海面',bx+18*u,h*.12,T(w,h)*.9,'#fff','left');text(c,'深海',bx+18*u,h*.84,T(w,h)*.9,'#bfe4ff','left');
 text(c,k>.75?'別拍了啦':k<.2?'我很正常':'開始鬆掉了',w*.82,clamp(fy-90*u,h*.1,h*.9),T(w,h)*1.1,k>.5?'#ffd7cf':'#d9f1ff')}},
{h:'身體自帶救生圈',p:'牠骨頭軟、肌肉很少，全身脂肪多，密度比海水略低一點。所以不太需要出力游泳，也能貼著海底輕輕飄動，把力氣省下來。',tip:'按住牠往下壓',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#1c6382','#174466','#2a2850'],{gx:.5,gy:.4,ga:.5,glow:'120,200,214',cliff:0});const gy=h*.8;
 for(let i=0;i<6;i++){const x=w*(.04+.19*i),H=h*(.12+.18*rnd(i+61));rib(c,q=>[x+sin(q*3+i+t*.5)*12*u*q,gy-H*q],q=>(6-4*q)*u,10,i%2?'#4c4a7c':'#8d4a6e','rgba(240,200,220,.3)');for(let j=1;j<5;j++)rib(c,q=>[x+sin(j/5*3+i+t*.5)*12*u*j/5+(j%2?1:-1)*q*24*u,gy-H*j/5-q*q*22*u],q=>(3-2*q)*u,5,i%2?'#565491':'#a1587c','rgba(255,220,230,.3)')}
 floorSea(c,w,h,gy,[['#476a86','#28385c'],['#6a7488','#333a5a'],['#8c8490','#3d3a56']],t);
 if(s.o===undefined){s.o=0;s.v=0;s.p=[]}const on=m.inside?m.down:(t%3.4)<1.1;const F=on?(1-s.o)*70:-s.o*46;s.v+=F*d;s.v*=1-d*(on?9:1.7);s.o=clamp(s.o+s.v*d,-.45,1);if(s.o>=1)s.v=0;
 const sq=s.o>0?s.o*.24:s.o*.18,fx=w*.5,base=lerp(gy-62*u,gy+18*u,s.o)+sin(t*1.3)*4*u,K=1.85*u;const sh=clamp(1-s.o,0,1.4);oval(c,fx,gy+24*u,(150-24*sh)*u,(17-4*sh)*u,0,`rgba(14,12,36,${.46-.18*sh})`);
 for(let i=0;i<5;i++){const e=(t*.5+i/5)%1;c.globalAlpha=(1-e)*.7;line(c,[[fx+(i-2)*52*u-9*u,base+(16-e*20+16)*u],[fx+(i-2)*52*u,base+(7-e*20+16)*u],[fx+(i-2)*52*u+9*u,base+(16-e*20+16)*u]],'#aef0ff',4*u);c.globalAlpha=1}
 c.save();c.translate(fx,base);c.scale(K*(1+sq),K*(1-sq));blobf(c,t,{k:.1,wob:clamp(s.v*.5,-1,1)});c.restore();
 if(s.o>.8)for(let i=0;i<14;i++){const a=PI+i/13*PI;glowDot(c,fx+cos(a)*(165+10*sin(t*4+i))*u,gy+22*u+sin(a)*22*u,18*u,'200,186,190',.32)}
 const hx=m.inside?m.x:fx+16*u,hy=base-(128*(1-sq)+(on?0:46))*u;at(c,clamp(hx,fx-90*u,fx+100*u),hy,1.05*u,0,()=>{// 手指
  form(c,[[-10,-64],[-11,-20],[-9,-5],[0,1],[9,-5],[11,-20],[12,-46],[30,-44],[46,-52],[48,-90],[-10,-96]],['#ffd9b8','#eeb08c','#c98068'],{k:7,edge:'rgba(120,60,50,.5)'});oval(c,0,-7,5.4,6,0,'rgba(255,240,230,.8)')});
 vig(c,w,h,.3);text(c,on?'壓下去':s.o<-.05?'又浮起來了':'輕輕飄著',w*.84,h*.12,T(w,h)*1.05,'#dff8ff')}},
{h:'不追，等飯飄過來',p:'牠沒力氣追逐，就待在海底附近等。螃蟹、蝦子這類甲殼動物，還有海星的親戚陽燧足，只要經過嘴邊，牠張口就吃，連沉下來的屍體也收。',tip:'把蝦子帶到嘴邊',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#20506e','#23355f','#3a2347'],{gx:.7,gy:.4,ga:.4,cl:['rgba(22,46,80,.5)','rgba(28,20,52,.6)']});const gy=h*.76;floorSea(c,w,h,gy,[['#4b6680','#2a3658'],['#77727e','#3a3654'],['#97848a','#453a52']],t);
 if(s.x===undefined){s.x=w*.9;s.y=h*.4;s.e=0;s.o=0;s.n=0}const fx=w*.33,fy=gy+34*u,K=1.72*u,mx=fx+84*K,my=fy-24*K;s.e=max(0,s.e-d);
 if(s.e<=0){s.x=go(s.x,m.inside?m.x:w*(.76+.2*sin(t*.8)),d*4.5);s.y=go(s.y,m.inside?m.y:h*(.6+.12*sin(t*1.3)),d*4.5)}const D=hypot(s.x-mx,s.y-my);if(s.e<=0&&D<44*u){s.e=1.5;s.n++}
 const eat=s.e>0;s.o=go(s.o,eat?(s.e>1.15?1:0):D<150*u?.75:0,d*12);
 // 陽燧足
 at(c,w*.86,gy+62*u,u,0,()=>{for(let i=0;i<5;i++){const a=i*1.257+.3;rib(c,q=>[cos(a)*56*q+sin(q*7+t*1.5+i)*6*q,(sin(a)*56*q)*.42+cos(q*6+t+i)*4*q],q=>4.4*(1-q)+.8,12,i%2?'#e08a62':'#c96a58','rgba(255,232,200,.5)')}form(c,[[-11,0],[-6,-7],[6,-7],[11,0],[6,6],[-6,6]],['#ffc08c','#b8504c'],{k:3})});
 oval(c,fx,fy+3*u,165*u,13*u,0,'rgba(16,10,36,.42)');at(c,fx,fy,K,s.o>.4?-.04:0,()=>blobf(c,t,{mouth:s.o,wob:eat?sin(t*18)*.5:0}));
 if(eat&&s.e>1.15){s.x=go(s.x,mx-18*K,d*16);s.y=go(s.y,my+2*K,d*16)}if(eat&&s.e<=1.15&&s.e>.05){s.x=w*1.1}
 if(s.e<=0||s.e>1.2){c.save();if(eat)c.globalAlpha=.8;shrimp(c,s.x,s.y,2.1*u*(eat?.7:1),1,t*2);c.restore()}
 if(eat&&s.e<1.1)for(let i=0;i<4;i++){const e=(1.1-s.e+i*.1);oval(c,mx+(10+i*9)*u,my-e*60*u-i*8*u,(3+i)*u,(3+i)*u,0,'rgba(210,240,255,.55)')}
 vig(c,w,h,.35);text(c,eat?'嗝':D<150*u?'再近一點':s.n?`等到 ${s.n} 餐`:'等飯中',w*.36,h*.13,T(w,h)*1.1,'#ffe3d6')}}],
src:[{t:'國家地理：Blobfish',u:'https://www.nationalgeographic.com/animals/fish/facts/blobfish'},{t:'BBC Science Focus：Blobfish',u:'https://www.sciencefocus.com/nature/the-blobfish-a-bloated-guide-to-the-worlds-ugliest-animal'}]});

// ───────── 大王具足蟲 ─────────  y=0 是地面；o.k 捲起 0–1
function iso(c,t,o={}){const k=sm(o.k||0),wk=o.walk===undefined?.35:o.walk,N=12,mid=6,sw=12.2,dth=lerp(.055,.5,k),B=lerp(-15,-84,k),ar=[];
 let x=0,y=B,a=0;ar[mid]=[0,B,0];for(let i=mid+1;i<=N;i++){a+=dth;x+=cos(a)*sw*lerp(1,.96,k);y+=sin(a)*sw;ar[i]=[x,y,a]}x=0;y=B;a=0;for(let i=mid-1;i>=0;i--){a-=dth;x-=cos(a)*sw*lerp(1,.96,k);y-=sin(a)*sw;ar[i]=[x,y,a]}
 const H=i=>[17,22,26,30,33,35,36.5,37,37,36,34,30,25][i]*lerp(1,.94,k);
 const leg=(i,far)=>{const p=ar[i],ph=t*7*wk*2+i*1.25+(far?PI:0),st=sin(ph)*5*min(1,wk*2),li=max(0,cos(ph))*4*min(1,wk*2),e=1-k,x0=p[0]+(far?4:0),y0=p[1]-3,s0=(i-6)*1.6;rib(c,q=>q<.45?[lerp(x0,x0+s0+st*.5+3,q/.45),lerp(y0,y0+2-6*e,q/.45)]:[lerp(x0+s0+st*.5+3,x0+s0*2.1+st,(q-.45)/.55),lerp(y0+2-6*e,lerp(y0,-li,e),(q-.45)/.55)],q=>3.3*(1-q)+.8,9,far?'#6f5a72':'#cbb0a8',far?'rgba(200,170,190,.25)':'rgba(255,246,232,.6)','rgba(60,34,70,.35)')};
 if(k<.85){c.globalAlpha=1-k;for(let i=4;i<=10;i++)leg(i,1);c.globalAlpha=1}
 // 觸角
 if(k<.7){const h=ar[N];c.globalAlpha=1-k/.7;for(let j=0;j<2;j++)rib(c,q=>[h[0]+5+(j?34:25)*q,h[1]-9+(j?-10:6)*sin(q*2.6)+q*(j?3:7)+sin(t*2.4-q*4+j*2)*4*q],q=>2.3*(1-q)+.5,12,'#d9a99c','rgba(255,240,226,.6)');c.globalAlpha=1}
 // 尾扇
 at(c,ar[0][0],ar[0][1],1,ar[0][2],()=>{for(let j=0;j<3;j++)form(c,[[4,-13+j*3],[-14,-15+j*6],[-29+j*3,-8+j*6],[-24+j*2,-1+j*4],[2,1]],['#e9d3cb','#a98a9a','#6b5272'],{k:3,edge:'rgba(62,38,70,.5)',lw:.7})});
 const g=['#f7ebe0','#d9c0bc','#a98ba0','#6c5478'];for(let i=0;i<N;i++){const p=ar[i],h=H(i),W=sw*.5;at(c,p[0],p[1],1,p[2],()=>{const fan=dth*h*.55;form(c,[[-W-2,4+(i>3?2:0)],[-W-fan-3,-h*.5],[-W-fan+1,-h*.93],[0,-h*1.04],[W+fan+2,-h*.97],[W+fan+3,-h*.5],[W+3,3+(i>3?3:0)],[0,6+(i>3?2:0)]],g,{k:4.4,lt:'rgba(255,252,244,.26)',edge:'rgba(74,46,82,.6)',lw:.9,det(){specks(c,9,-W,W+3,-h,-4,'rgba(112,76,108,.28)',1.3,i*9);line(c,[[W+fan+.5,-h*.9],[W+2,-h*.4],[W+1,2]],'rgba(84,54,96,.3)',2.6);oval(c,-1,-h*.84,W*.75,h*.07,0,'rgba(255,255,250,.4)')}})})}
 // 頭與複眼
 const hd=ar[N];at(c,hd[0],hd[1],1,hd[2]+k*.2,()=>{form(c,[[-8,3],[-9,-16],[-3,-25],[7,-24],[16,-15],[18,-5],[13,4],[2,7]],g,{k:4,edge:'rgba(74,46,82,.6)',lw:.9,det(){specks(c,12,-6,16,-22,0,'rgba(112,76,108,.28)',1.2,81)}});line(c,[[-7,-20],[4,-20],[14,-13]],'rgba(255,255,250,.45)',1.8);
  const E=[[0,-15],[11,-14],[15,-8],[8,-6],[0,-9]];blob(c,E,1);const G=c.createLinearGradient(0,-16,12,-5);G.addColorStop(0,'#f4fbff');G.addColorStop(.4,'#8fb6cc');G.addColorStop(1,'#2a3a5c');c.fillStyle=G;c.fill();c.save();c.clip();c.strokeStyle='rgba(20,32,58,.4)';c.lineWidth=.5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*2,-17);c.lineTo(i*2-4,-4);c.moveTo(-2,-15+i*1.5);c.lineTo(17,-14+i*1.5);c.stroke()}c.restore();blob(c,E,1);c.strokeStyle='#3a2448';c.lineWidth=1.1;c.stroke();oval(c,4,-12.6,1.9,1.1,.1,'#fff');const mv=(o.eat||0)*sin(t*16)*1.4;form(c,[[9,1],[17,-1+mv],[20,4+mv],[13,8],[6,6]],['#d4a49a','#7a4a62'],{k:2,edge:'rgba(62,30,60,.5)',lw:.6})});
 if(k<.85){c.globalAlpha=1-k;for(let i=4;i<=10;i++)leg(i,0);c.globalAlpha=1}}
function skel(c,w,h,gy,u){// 遠處的鯨骨
 c.save();c.globalAlpha=.6;for(let i=0;i<11;i++){const x=w*.34+i*33*u,H=(86*sin((i+1.4)/12.5*PI)+14)*u;rib(c,q=>[x+sin(q*2.4)*22*u,gy+6*u-H*sin(q*PI*.62)*1.0-H*.1*q],q=>(4.6-2*q)*u,9,'#a8b6bc','rgba(240,248,244,.5)','rgba(30,40,70,.4)')}
 for(let i=0;i<15;i++){const x=w*.3+i*27*u,y=gy-(72*sin((i+1)/16*PI)+10)*u;form(c,[[x-11*u,y-5*u],[x,y-16*u],[x+11*u,y-5*u],[x+9*u,y+7*u],[x-9*u,y+7*u]],['#d5dcd6','#7d8c9c'],{k:4*u})}c.restore()}

SEA.add({id:'giant-isopod',name:'大王具足蟲',latin:'Bathynomus giganteus',depth:910,range:'170–2,140 公尺',size:'約 19–36 公分',len:170,move:'sit',tag:'五年不吃也活著',draw(c,t){iso(c,t)},
pages:[
{h:'一餐撐了五年',p:'日本鳥羽水族館養過一隻，2009 年 1 月吃了最後一餐，之後送來的魚都不吃，頂多假裝咬兩下就走開。牠一直活到 2014 年 2 月，超過五年。',tip:'拿魚餵牠試試看',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);bg(c,w,h,['#2d7f93','#1d5876','#1d3558']);glowDot(c,w*.4,h*.05,h*.9,'170,240,236',.38);
 // 水族箱岩石、玻璃
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){const x=w*(i/6),r=(70+46*rnd(i+j*9))*u;form(c,[[x-r,h*.8],[x-r*.8,h*(.62-.05*j)-r*.3*rnd(i)],[x,h*(.6)-r*.5*rnd(i+3)],[x+r*.8,h*.63],[x+r,h*.8]],j?['#6b7c92','#34466a']:['#3f6a86','#274a6c'],{k:14*u,edge:'rgba(16,32,60,.3)'})}
 const gy=h*.82;floorSea(c,w,h,h*.79,[['#7d8a94','#4a5570'],['#a89e98','#5c5870'],['#c0ae9f','#6b5f70']],t);snow(c,w,h,t,16,.4);
 if(s.y===undefined){s.y=0;s.x=w*.8;s.fy=h*.5;s.b=0;s.w=0;s.r=0}s.y=min(5.12,s.y+d*.42);if(s.y>=5.12){s.w+=d;if(s.w>2.6){s.y=0;s.w=0}}
 s.x=go(s.x,m.inside?m.x:w*(.72+.17*sin(t*.9)),d*5);s.fy=go(s.fy,m.inside?min(m.y,gy):h*(.6+.09*sin(t*1.4)),d*5);
 const K=1.5*u,ix=w*.42-s.b*70*u,hx=ix+98*K,D=hypot(s.x-hx,s.fy-(gy-20*K)),near=D<74*u;s.r=near?min(1.2,s.r+d):max(0,s.r-d*.7);const pre=near&&s.r<.7;s.b=go(s.b,s.r>=.7?1:0,d*2);
 oval(c,ix,gy+4*u,140*u,12*u,0,'rgba(30,20,50,.4)');at(c,ix,gy,K,0,()=>iso(c,t,{walk:abs((s.r>=.7?1:0)-s.b)>.08?1:.06,eat:pre?1:0}));
 at(c,s.x,s.fy,u,sin(t*2)*.08,()=>{c.strokeStyle='#dfe7ea';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-9,-4);c.lineTo(34,-150);c.moveTo(9,-4);c.lineTo(46,-150);c.stroke();c.strokeStyle='#8ea3b0';c.lineWidth=1.6;c.beginPath();c.moveTo(11,-4);c.lineTo(48,-150);c.stroke();fishy(c,0,0,2,1,0)});
 // 日曆
 const yr=2009+floor(s.y),mo=1+floor((s.y%1)*12),fl=(s.y*12)%1,cx=w*.15,cy=h*.23;at(c,cx,cy,u*1.05,-.04,()=>{c.fillStyle='rgba(10,20,44,.35)';c.fillRect(-49,-40,106,98);for(let i=2;i>=0;i--){c.fillStyle=i?'#d8d2c2':'#fff9ea';c.fillRect(-52+i*2,-46+i*3,104,98)}const G=c.createLinearGradient(0,-46,0,-18);G.addColorStop(0,'#ee6a5a');G.addColorStop(1,'#b83a48');c.fillStyle=G;c.fillRect(-52,-46,104,28);for(let i=-1;i<2;i++){oval(c,i*32,-46,4,6,0,'#e6ebee');oval(c,i*32,-44,2,3,0,'#59697c')}
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 19px "Noto Sans TC","Microsoft JhengHei",sans-serif';c.fillText(yr,0,-31);c.fillStyle='#3b3550';c.font='700 34px "Noto Sans TC","Microsoft JhengHei",sans-serif';c.fillText(mo+'月',0,18);if(s.y<5.1){c.globalAlpha=1-fl;c.fillStyle='#fff4d8';c.save();c.translate(0,-16);c.transform(1,0,fl*.5,1-fl*1.6,0,0);c.fillRect(-52,0,104,68);c.restore();c.globalAlpha=1}});
 vig(c,w,h,.25);text(c,pre?'假裝咬兩口':s.r>=.7||s.b>.3?'謝謝，不用':s.w>0?'超過五年了':`第 ${floor(s.y)+1} 年，不餓`,w*.62,h*.12,T(w,h)*1.15,'#fff0c4')}},
{h:'捲起來就沒事',p:'牠跟公園花盆底下的鼠婦是親戚，遇到危險也會捲成一顆球。軟軟的肚子和腳全部收進去，外面只剩硬殼，讓掠食者很難下口。',tip:'點一下牠，捲成球',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#1d5a74','#1e3a62','#36264e'],{gx:.4,gy:.45,ga:.45,cl:['rgba(20,50,82,.5)','rgba(28,22,54,.6)']});const gy=h*.81;floorSea(c,w,h,h*.77,[['#49687f','#2b3a5c'],['#75757f','#3c3a58'],['#94868a','#463e56']],t);
 if(s.c===undefined){s.c=m.clicks;s.on=0;s.k=0;s.f=0;s.r=0;s.v=0;s.x=0;s.h=0}if(m.clicks>s.c){s.c=m.clicks;s.on=3.2}if(!m.inside)s.on=(t%6)>1.4&&(t%6)<4.6?1:0;else s.on=max(0,s.on-d);
 s.k=go(s.k,s.on>0?1:0,d*7);s.f+=d*.75;const ph=s.f%2.2,lunge=ph<.5?sm(ph/.5):ph<.8?1:max(0,1-(ph-.8)/.9);if(ph>=.45&&ph<.6&&s.k>.7&&s.h<=0){s.v=-2.8;s.h=1}s.h=max(0,s.h-d*.9);
 s.r+=s.v*d;s.v*=1-d*2.2;if(s.k<.4){s.r=go(s.r,0,d*8)}else s.r=go(s.r,0,d*.8);const K=1.5*u,ix=w*.36+s.r*62*u*1.2;
 oval(c,ix,gy+5*u,lerp(130,84,s.k)*u,11*u,0,'rgba(18,12,40,.45)');c.save();c.translate(ix,gy);c.scale(K,K);if(s.k>.3){c.translate(0,-59*sm(s.k));c.rotate(s.r*1.5);c.translate(0,59*sm(s.k))}iso(c,t,{k:s.k,walk:s.k>.3?0:.12});c.restore();
 const px=lerp(w*.93,ix+(s.k>.5?178:196)*u,lunge);at(c,px+(s.h>.6?sin(t*60)*4*u:0),h*.52+lunge*18*u,1.12*u,-.06,()=>hunter(c,t*1.6,lunge>.96?.12:.3+.7*lunge,{sc:s.h>.3,g:['#7fa08e','#3f6464','#1a2f42']}),1);
 if(s.h>.4){const a0=(1-s.h)/.6;c.strokeStyle=`rgba(255,240,170,${1-a0})`;c.lineWidth=5*u;c.lineCap='round';for(let i=0;i<7;i++){const a=-PI*.9+i*.42,r=(28+50*a0)*u,x=ix+92*u,y=gy-104*u;c.beginPath();c.moveTo(x+cos(a)*r,y+sin(a)*r);c.lineTo(x+cos(a)*(r+16*u),y+sin(a)*(r+16*u));c.stroke()}}
 vig(c,w,h,.35);text(c,s.h>.3?'叩！咬不動':s.k>.5?'只剩硬殼':'快捲起來',w*.36,h*.12,T(w,h)*1.15,s.k>.5?'#fff0ae':'#ffc9b8')}},
{h:'等天上掉便當',p:'深海食物少，下一餐常常要等很久。死掉的魚、螃蟹、烏賊，甚至鯨魚屍體沉到海底，都是牠的菜。牠的代謝很慢，久久吃一頓也過得下去。',tip:'點一下，丟食物下去',
scene(c,w,h,t,m,s){const d=tick(s,t),u=U(w,h);deep(c,w,h,t,['#1a4c6c','#213560','#3b2a50'],{gx:.55,gy:.3,ga:.42,cl:['rgba(22,44,78,.5)','rgba(28,22,54,.55)']});const gy=h*.8;skel(c,w,h,gy-24*u,u);floorSea(c,w,h,h*.76,[['#4a667e','#2b395a'],['#78767f','#3d3b58'],['#988a8c','#484058']],t);
 if(!s.a){s.c=m.clicks;s.fd=[];s.w8=.4;s.n=0;s.a=[{x:w*.2,k:.98,y:.02,f:0,d:1},{x:w*.82,k:.8,y:-.045,f:0,d:-1},{x:w*.56,k:1.16,y:.095,f:0,d:1}];s.q=0}
 s.w8-=d;if(m.clicks>s.c||(!m.inside&&s.w8<0)){s.c=m.clicks;s.w8=4;if(s.fd.length<5)s.fd.push({x:clamp(m.inside?m.x:w*(.2+.6*rnd(s.q+3)),w*.1,w*.9),y:m.inside?min(m.y,h*.4):-10,v:1,k:s.q++%2})}
 const L=gy+14*u;s.a.sort((a,b)=>a.y-b.y);
 for(const f of s.fd){f.y=min(L,f.y+h*.34*d);at(c,f.x,f.y-6*u,u*lerp(.5,1,f.v),f.y<L?sin(t*2)*.4:.12,()=>{f.k?shrimp(c,0,0,2.5,0,0,'#ffb08a','#c04858'):fishy(c,0,0,2.5,0,0,['#7f9cae','#dbe9ea','#a4bcc8'])});if(f.y<L)for(let i=1;i<5;i++)oval(c,f.x+sin(t*3+i)*7*u,f.y-(22+i*13)*u,(4-i*.6)*u,(4-i*.6)*u,0,'rgba(210,236,246,.4)')}
 for(const a of s.a){let b=null,bd=1e9;for(const f of s.fd)if(f.y>=L-2){const q=abs(f.x-a.x);if(q<bd){bd=q;b=f}}let wk=.06,eat=0;if(b){const r=88*a.k*u;if(bd>r){a.d=b.x>a.x?1:-1;a.x+=a.d*74*u*d;wk=.9}else{if(bd<r*.55){a.x-=a.d*50*u*d}eat=1;b.v-=d*.22;a.f=min(1,a.f+d*.2);if(b.v<=0)s.n++}}else a.f=max(0,a.f-d*.03);
  const y=gy+a.y*h+16*u;oval(c,a.x,y+3*u,94*a.k*u,9*a.k*u,0,'rgba(18,12,40,.42)');c.save();c.translate(a.x,y);c.scale(a.d*a.k*u,a.k*u*(1+.1*a.f));iso(c,t+a.k*9,{walk:wk,eat});c.restore();if(eat)for(let i=0;i<4;i++){const e=(t*1.3+i/4)%1;oval(c,a.x+a.d*(88*a.k+(rnd(i)-.5)*30)*u,y-(16+34*e)*u,3*u*(1-e),2.4*u*(1-e),0,'rgba(255,226,200,.8)')}}
 s.fd=s.fd.length?s.fd.filter(f=>f.v>0):s.fd;
 vig(c,w,h,.35);text(c,s.fd.some(f=>f.y<L)?'便當來了':s.fd.length?'衝啊':s.n?`吃完 ${s.n} 份`:'等等等',w*.5,h*.1,T(w,h)*1.15,'#ffe8c0')}}],
src:[{t:'太平洋水族館：Giant Isopod',u:'https://aquariumofpacific.org/onlinelearningcenter/species/giant_isopod'},{t:'倫敦自然史博物館：Giant isopods',u:'https://www.nhm.ac.uk/discover/giant-isopods-curious-crustaceans-on-the-ocean-floor.html'},{t:'Practical Fishkeeping：絕食五年的具足蟲',u:'https://www.practicalfishkeeping.co.uk/fishkeeping-news/giant-isopod-dies-after-five-year-hunger-strike/'},{t:'SoraNews24：鳥羽水族館 1 號過世',u:'https://soranews24.com/2014/02/17/%E3%80%90obituary%E3%80%91-giant-isopod-no-1-found-dead-after-more-than-five-years-of-not-eating/'}]});
})();
