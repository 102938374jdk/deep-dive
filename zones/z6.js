// z6：2,300–3,900 公尺，海底熱泉與鯨落
(function(){
const S=SEA,R=S.rnd,L=S.lerp,C=S.clamp,sin=Math.sin,cos=Math.cos,PI=Math.PI;
// ── 場景外框：一律換成以中心為原點的虛擬座標（半寬 HW、半高 HH）
let HW=320,HH=210,U=1;const P={x:0,y:0,on:false,down:false};
const sc=f=>(c,w,h,t,m,s)=>{U=Math.min(w/640,h/420);HW=w/2/U;HH=h/2/U;
 const dt=C(t-(s.last===undefined?t:s.last),0,.05);s.last=t;s.hit=s.ck!==undefined&&m.clicks!==s.ck;s.ck=m.clicks;
 P.x=m.x/U-HW;P.y=m.y/U-HH;P.on=!!m.inside;P.down=!!(m.down&&m.inside);
 c.save();c.scale(U,U);c.translate(HW,HH);c.lineCap='round';c.lineJoin='round';f(c,t,dt,s);c.restore()};
const tx=(c,s,x,y,px,col,al)=>S.text(c,s,x,y,Math.max(px,12/U),col,al);
const lg=(c,x0,y0,x1,y1,a)=>{const G=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<a.length;i++)G.addColorStop(i/(a.length-1),a[i]);return G};
const rg=(c,x,y,r,a,fx=0,fy=0)=>{const G=c.createRadialGradient(x+fx,y+fy,0,x,y,r);for(let i=0;i<a.length;i++)G.addColorStop(i/(a.length-1),a[i]);return G};
const ell=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7)};
const mix=(a,b,k)=>`rgb(${L(a[0],b[0],k)|0},${L(a[1],b[1],k)|0},${L(a[2],b[2],k)|0})`;
// 沿著中心線鋪一條有粗細的形體；k 縮放粗細，off 往上偏（做亮面）
function rib(c,p,rad,k,off){const n=p.length,a=[],b=[];for(let i=0;i<n;i++){const u=p[Math.max(0,i-1)],v=p[Math.min(n-1,i+1)];let dx=v[0]-u[0],dy=v[1]-u[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  const r=rad(i/(n-1)),q=r*k,y=p[i][1]-r*off;a.push([p[i][0]-dy*q,y+dx*q]);b.push([p[i][0]+dy*q,y-dx*q])}b.reverse();S.blob(c,a.concat(b),true)}
function limb(c,p,rad,co){c.fillStyle=co[0];rib(c,p,rad,1,0);c.fill();c.fillStyle=co[1];rib(c,p,rad,.8,.14);c.fill();
 c.globalAlpha*=.5;c.fillStyle=co[2];rib(c,p,rad,.5,.32);c.fill();c.fillStyle=co[3]||co[2];rib(c,p,rad,.2,.5);c.fill();c.globalAlpha/=.5}
const at=(p,k)=>{const f=C(k,0,1)*(p.length-1),i=Math.min(p.length-2,f|0),u=f-i;return[L(p[i][0],p[i+1][0],u),L(p[i][1],p[i+1][1],u),Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])]};
const sub=(j,n)=>{const o=[];for(let i=0;i<n;i++){const q=at(j,i/(n-1));o.push([q[0],q[1]])}return o};
// 剛毛：side 0 兩側、-1 只長背面
function hairs(c,p,rad,len,t,cols,n,seed,side=0,sag=.35){for(let h=0;h<cols.length;h++){c.beginPath();for(let i=h;i<n;i+=cols.length){const k=(i+R(seed+i)*.9)/n,q=at(p,k),r=rad(k);
   const sd=side||(R(seed+i*3.1)>.5?1:-1),a=q[2]+sd*(PI/2)+(R(seed+i*1.7)-.5)*.9,u=R(seed+i*2.3)*.9,l=len*(.55+R(seed+i*5.3)*.65),sw=sin(t*1.8+k*7+i*.3)*l*.16;
   const x=q[0]+cos(a)*r*u,y=q[1]+sin(a)*r*u,ex=x+cos(a)*l+sw,ey=y+sin(a)*l+l*sag;c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l*.6,y+sin(a)*l*.6,ex,ey)}
  c.strokeStyle=cols[h];c.stroke()}}
// ── 背景
function snow(c,t,n,rgb='190,215,225',v=6){for(let i=0;i<n;i++){const x=((R(i)*2*HW+sin(t*.3+i)*12)%(2*HW))-HW,y=((R(i+50)*2*HH+t*v*(.5+R(i+9)))%(2*HH))-HH;c.fillStyle=`rgba(${rgb},${.12+.3*R(i+77)})`;ell(c,x,y,.8+R(i+3)*1.4,.8+R(i+4)*1.2);c.fill()}}
function smoke(c,x,y,H,t,n,r,rgb,a,lean=.2){for(let i=0;i<n;i++){const k=(i/n+t*.09)%1,yy=y-H*k,xx=x+sin(k*6-t*.8+i)*r*(.25+k)+H*k*lean;S.glowDot(c,xx,yy,r*(.6+k*2.1),rgb,a*(1-k)*Math.min(1,k*9))}}
function chimney(c,x,y,w,H,sd,dim=0,hot=1){const n=9,l=[],r=[];for(let i=0;i<=n;i++){const k=i/n,ww=w*(1-.62*k)*(.82+.4*R(sd+i));l.push([x-ww,y-H*k]);r.push([x+ww*(.85+.3*R(sd+i+40)),y-H*k+4])}r.reverse();const p=l.concat(r);
 S.blob(c,p,true);c.fillStyle=lg(c,x-w,0,x+w,0,dim?['#0b0f18','#1c1519','#0a0a10']:['#1d2027','#6d5a55','#4a332f','#170f12']);c.fill();c.save();c.clip();
 if(!dim){for(let i=0;i<46;i++){const k=R(sd+i*3),px=x+(R(sd+i*7)-.5)*2*w*(1-.5*k),py=y-H*k,s=3+R(sd+i)*w*.17;c.fillStyle=i%3?`rgba(20,12,16,.35)`:`rgba(205,160,120,${.12+.2*R(i)})`;ell(c,px,py,s*1.2,s*.6,R(i)*2-1);c.fill()}
  c.strokeStyle='rgba(230,190,150,.25)';c.lineWidth=2;for(let i=0;i<8;i++){const k=(i+.5)/8,ww=w*(1-.62*k);c.beginPath();c.moveTo(x-ww*.9,y-H*k);c.quadraticCurveTo(x-ww*.2,y-H*k+8+R(sd+i)*8,x+ww*.3,y-H*k+3);c.stroke()}}
 S.glowDot(c,x,y-H,w*1.3,'255,92,34',(dim?.5:.75)*hot);c.restore();
 c.fillStyle=`rgba(255,${120},50,${.75*hot})`;ell(c,x+1,y-H+3,w*.3,w*.09);c.fill();c.fillStyle=`rgba(255,220,150,${.7*hot})`;ell(c,x+1,y-H+3,w*.16,w*.045);c.fill()}
function deep(c,cols){c.fillStyle=lg(c,0,-HH,0,HH,cols);c.fillRect(-HW,-HH,2*HW,2*HH)}
function vent(c,t,gx=180,gr=1){deep(c,['#02060f','#071222','#1a1120','#35141a']);S.glowDot(c,gx,HH*.75,300,'190,45,24',.42*gr);S.glowDot(c,-gx*1.2,HH*.8,220,'130,34,30',.22*gr);
 chimney(c,gx+80,HH,46,HH*1.05,3,1);chimney(c,-gx-60,HH,36,HH*.8,8,1);smoke(c,gx+80,-HH*.05,HH*1.1,t,9,26,'86,60,66',.5);smoke(c,-gx-60,HH*.2,HH,t+3,8,20,'70,56,68',.45)}
function floor(c,y,sd,a){const p=[[-HW-30,HH+30]];for(let i=0;i<=10;i++)p.push([-HW-20+(2*HW+40)*i/10,y+(R(sd+i)-.5)*22]);p.push([HW+30,HH+30]);S.blob(c,p,true);c.fillStyle=lg(c,0,y-12,0,HH,a);c.fill();
 c.save();c.clip();for(let i=0;i<34;i++){const x=-HW+R(sd+i*2.7)*2*HW,k=R(sd+i*4.1),yy=y+8+k*(HH-y),s=4+R(sd+i)*12;c.fillStyle='rgba(5,6,12,.4)';ell(c,x+2,yy+s*.25,s*1.2,s*.5);c.fill();c.fillStyle=a[0];ell(c,x,yy,s,s*.45);c.fill();c.fillStyle='rgba(255,235,215,.12)';ell(c,x-s*.2,yy-s*.15,s*.55,s*.16);c.fill()}c.restore()}
const ROCK=['#6b4a44','#3a262b','#150f17'],MUD=['#5d6b76','#2f3d4b','#101a26'];
function lens(c,x,y,r){c.strokeStyle='#5b3b22';c.lineWidth=r*.2;c.beginPath();c.moveTo(x+r*.74,y+r*.74);c.lineTo(x+r*1.35,y+r*1.35);c.stroke();c.strokeStyle='#b98a4e';c.lineWidth=r*.09;c.beginPath();c.moveTo(x+r*.76,y+r*.7);c.lineTo(x+r*1.32,y+r*1.26);c.stroke();
 c.strokeStyle='#7a5a34';c.lineWidth=r*.12;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle='#f1cf8e';c.lineWidth=r*.04;c.beginPath();c.arc(x,y,r*1.01,2.6,5.4);c.stroke();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=r*.06;c.beginPath();c.arc(x,y,r*.82,3.5,4.4);c.stroke()}

// ════ 雪人蟹 ════
const FUR=['#9a7d4e','#d9bf86','#fff3cf'],SHELL=['#a78f79','#e6d6bf','#fff8e8','#ffffff'],SHF=['#6f6058','#a8968a','#cfc0ae','#e8dccb'];
function claw(c,j,t,far,g,sd){const co=far?SHF:SHELL,p=sub(j,12),r=k=>k<.62?8+3*sin(k*9):L(9,15,C((k-.62)/.25,0,1))*(k>.93?.8:1);
 c.lineWidth=1.3;hairs(c,p,r,21,t,far?['#6e5c42','#9c8558','#c4ad7c']:FUR,110,sd);const e=p[11],a=at(p,.98)[2],o=.22+.14*sin(t*1.6+sd);
 c.save();c.translate(e[0],e[1]);c.rotate(a);for(const q of [-1,1]){c.save();c.rotate(q*o);limb(c,[[-4,q*4],[8,q*7],[20,q*6],[31,q*1]],k=>7.5*(1-k*.82),co);c.restore()}c.restore();
 limb(c,p,r,co);c.lineWidth=1.1;hairs(c,p,r,15,t+1,far?['#8f7a52','#c4ad7c']:['#c9ab6c','#fff0c4','#ecd69c'],90,sd+9);
 if(g>0){c.globalAlpha*=g;c.lineWidth=2;hairs(c,p,r,17,t,['#7fbf6a','#c8f08a'],70,sd+31);c.globalAlpha/=g}}
function crab(c,t,o={}){const w1=o.w1===undefined?sin(t*1.5)*10:o.w1,w2=o.w2===undefined?sin(t*1.5+2)*10:o.w2,g=o.g||0,by=sin(t*1.3)*1.2;
 const leg=(x,y,kx,ky,fx,far,i)=>{const p=sub([[x,y+by],[kx,ky+by+sin(t*1.1+i)*1.5],[fx,-2]],9),r=k=>5.6*(1-k*.72);c.lineWidth=1.1;hairs(c,p,r,10,t,far?['#6e5c42','#a89268']:FUR,46,i*17);limb(c,p,r,far?SHF:SHELL);hairs(c,p,r,8,t,far?['#a89268']:['#fff0c4','#d9bf86'],26,i*23)};
 c.fillStyle='rgba(0,0,0,.28)';ell(c,-15,-1,72,6);c.fill();
 leg(-2,-38,20,-62,42,1,1);leg(-20,-38,-22,-68,-6,1,2);leg(-36,-36,-62,-62,-60,1,3);claw(c,[[12,-38+by],[36,-62+w2*.3],[64,-72+w2]],t,1,g,41);
 // 腹部收在後方
 limb(c,[[-38,-34+by],[-58,-34+by],[-74,-26+by],[-78,-15+by],[-66,-10+by]],k=>14*(1-k*.5),SHF);c.strokeStyle='rgba(110,90,75,.5)';c.lineWidth=1.3;for(let i=0;i<4;i++){c.beginPath();c.arc(-46-i*8,-30+i*2+by,11-i,3.6,5.6);c.stroke()}
 // 頭胸甲
 S.blob(c,[[-48,-38+by],[-36,-53+by],[-10,-57+by],[14,-51+by],[34,-40+by],[42,-34+by],[30,-24+by],[4,-17+by],[-28,-17+by],[-46,-24+by]],true);c.fillStyle=lg(c,0,-57,0,-16,['#fffaf0','#eadac3','#b79d86','#7d6a60']);c.fill();c.save();c.clip();
 c.fillStyle='rgba(255,255,255,.6)';ell(c,-10,-51+by,26,4,-.05);c.fill();c.strokeStyle='rgba(140,112,90,.55)';c.lineWidth=1.6;c.beginPath();c.moveTo(-14,-58+by);c.quadraticCurveTo(-4,-42+by,-16,-24+by);c.moveTo(12,-52+by);c.quadraticCurveTo(18,-40+by,6,-26+by);c.moveTo(-40,-40+by);c.quadraticCurveTo(-10,-34+by,28,-36+by);c.stroke();
 for(let i=0;i<30;i++){c.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(130,100,80,.22)';ell(c,-44+R(i)*80,-54+R(i+20)*34+by,1.5+R(i+7)*1.8,1.2);c.fill()}c.restore();
 c.lineWidth=1;hairs(c,[[-46,-24+by],[-10,-17+by],[28,-24+by]],()=>2,9,t,FUR,40,5,1);
 // 觸角、退化的眼
 c.strokeStyle='#e9d5b2';c.lineWidth=1.8;for(const q of [0,1]){c.beginPath();c.moveTo(36,-38+by);c.bezierCurveTo(52,-46-q*8,62,-40+sin(t*2+q)*6,82,-34-q*12+sin(t*2+q)*9);c.stroke()}
 c.fillStyle='#8d7768';ell(c,33,-40+by,3.6,3);c.fill();c.fillStyle='#f3dccb';ell(c,32.6,-40.7+by,2.5,2);c.fill();c.fillStyle='#fff';ell(c,32,-41.4+by,.9,.8);c.fill();
 c.strokeStyle='#c7ae92';c.lineWidth=3;for(let i=0;i<2;i++){c.beginPath();c.moveTo(34,-30+i*4+by);c.quadraticCurveTo(44,-28+i*4,42+sin(t*3+i)*2,-20+i*3);c.stroke()}
 leg(-32,-26,-72,-50,-90,0,4);leg(-14,-24,-34,-50,-36,0,5);leg(6,-24,24,-46,20,0,6);claw(c,[[20,-28+by],[42,-46+w1*.3],[70,-38+w1]],t,0,g,77)}
SEA.add({id:'yeti-crab',name:'雪人蟹',latin:'Kiwa hirsuta',depth:2228,range:'約 2,200 公尺，標本採自 2,228 公尺',size:'約 15 公分',len:135,move:'sit',tag:'兩隻手毛茸茸的螃蟹',
 draw(c,t){c.save();c.lineCap='round';crab(c,t);c.restore()},
 pages:[
 {h:'2005 年才被發現',p:'2005 年，研究人員搭潛艇 Alvin 到復活節島南方的熱泉，看到一種手腳長滿金色長毛的螃蟹。牠太特別，科學家替牠開了一個全新的科。',tip:'移動潛艇燈找螃蟹',
  scene:sc((c,t,dt,s)=>{s.x=s.x===undefined?0:s.x;const tx0=P.on?P.x:sin(t*.45)*220;s.x=L(s.x,tx0,.08);const sy=-HH*.55+sin(t)*5,ty=P.on?C(P.y,30,HH*.8):90;s.f=s.f||[0,0,0,0];
   deep(c,['#01040b','#050d1a','#0f1420','#241318']);chimney(c,250,HH,50,HH*1.2,5,0,.8);smoke(c,250,-HH*.2,HH,t,9,26,'92,70,74',.55);floor(c,HH*.5,4,ROCK);
   const X=[-235,-85,75,205],Y=[.62,.86,.66,.9],Z=[.62,.85,.6,.78];for(let i=0;i<4;i++){const d=Math.abs(X[i]-s.x);if(d<62)s.f[i]=Math.min(1,s.f[i]+dt*1.6);c.save();c.translate(X[i],HH*Y[i]);c.scale(i%2?-Z[i]:Z[i],Z[i]);crab(c,t+i*2,s.f[i]>.5?{w1:-22+sin(t*6+i)*12,w2:-26+sin(t*6+i+2)*12}:{});c.restore()}
   // 黑暗，留燈照的洞
   c.save();c.beginPath();c.rect(-HW,-HH,2*HW,2*HH);c.moveTo(s.x+16,sy+22);c.lineTo(s.x+115,HH);c.lineTo(s.x-115,HH);c.lineTo(s.x-16,sy+22);c.closePath();c.fillStyle='rgba(1,4,12,.72)';c.fill('evenodd');c.restore();
   c.beginPath();c.moveTo(s.x-14,sy+20);c.lineTo(s.x-118,HH);c.lineTo(s.x+118,HH);c.lineTo(s.x+14,sy+20);c.closePath();c.fillStyle=lg(c,0,sy,0,HH,['rgba(255,244,200,.6)','rgba(255,235,180,.14)','rgba(255,235,180,.03)']);c.fill();
   // 潛艇
   c.save();c.translate(s.x,sy);c.rotate((tx0-s.x)*.0012);S.blob(c,[[-74,0],[-60,-22],[-20,-28],[28,-26],[52,-12],[54,8],[36,24],[-40,24],[-66,14]],true);c.fillStyle=lg(c,0,-28,0,26,['#ffffff','#dfe6ea','#8d9dab','#4a5866']);c.fill();c.fillStyle=lg(c,0,-52,0,-24,['#ff7a4a','#b8331f']);S.blob(c,[[-20,-26],[-16,-50],[12,-50],[18,-26]],true);c.fill();
   c.fillStyle='#24303c';ell(c,34,-3,16,16);c.fill();c.fillStyle=rg(c,34,-3,13,['#eafcff','#6fc0d8','#1d4a63'],-4,-5);ell(c,34,-3,12.5,12.5);c.fill();c.fillStyle='#3a2a26';ell(c,34,-2,4,4.6);c.fill();c.fillStyle='#ffd9b5';ell(c,34,0,3.4,3.6);c.fill();c.fillStyle='rgba(255,255,255,.75)';ell(c,29,-9,4,2,-.6);c.fill();c.strokeStyle='#e0532f';c.lineWidth=4;c.beginPath();c.moveTo(-58,10);c.lineTo(20,10);c.stroke();c.strokeStyle='#5b6b78';c.lineWidth=4;c.beginPath();c.moveTo(-36,24);c.lineTo(-36,33);c.lineTo(20,33);c.lineTo(20,24);c.stroke();
   c.fillStyle='#fff';c.save();c.translate(-80,0);c.scale(cos(t*14),1);ell(c,0,-7,5,8);c.fill();ell(c,0,7,5,8);c.fill();c.restore();c.restore();S.glowDot(c,s.x,sy+24,40,'255,246,210',.9);
   snow(c,t,30);const n=s.f.reduce((a,b)=>a+(b>.5),0);tx(c,`找到 ${n} 隻`,-HW+66,-HH+26,20,'#ffe6a8')})},
 {h:'揮手是在種菜',p:'毛裡住滿絲狀細菌。牠的親戚 Kiwa puravida 會慢慢揮動雙螯，研究者推測，這樣能甩開貼在細菌旁邊的舊海水，讓新鮮的化學物質流進來，細菌長得更旺。',tip:'快速左右晃，幫牠揮螯',
  scene:sc((c,t,dt,s)=>{s.g=s.g===undefined?.25:s.g;const v=P.on?Math.abs(P.x-(s.px===undefined?P.x:s.px))/(dt||.016):0;s.px=P.x;s.v=L(s.v||0,P.on?C(v/500,0,1):.55+.45*sin(t*.5),.08);s.g=C(s.g+dt*(s.v>.18?s.v*.45:-.12),0,1);s.ph=(s.ph||0)+dt*(1.2+s.v*7);
   vent(c,t,200);floor(c,HH*.58,11,ROCK);const a=8+s.v*24;
   // 上升的化學物質
   for(let i=0;i<34;i++){const k=(R(i)+t*.12*(.6+R(i+5)))%1,x=-90+R(i+30)*330+sin(s.ph+i)*18*s.v,y=HH*.62-k*HH*1.35;S.glowDot(c,x,y,5+R(i)*5,i%2?'255,208,90':'170,240,150',.55*sin(k*PI)*(.4+s.v*.6))}
   if(s.v>.3){c.strokeStyle=`rgba(190,230,255,${s.v*.4})`;c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.arc(130,-10,50+i*24+sin(s.ph)*8,-1.1,.5);c.stroke()}}
   c.save();c.translate(-40,HH*.66);c.scale(2.35,2.35);crab(c,t,{w1:sin(s.ph)*a,w2:sin(s.ph+2.4)*a-6,g:s.g});c.restore();
   // 菜園小看板：葉片越多代表細菌越旺
   const bx=-HW+74,by=-HH*.52;c.fillStyle='#5a3a24';c.fillRect(bx-4,by+20,8,50);S.blob(c,[[bx-56,by-28],[bx,by-32],[bx+56,by-27],[bx+58,by+24],[bx,by+27],[bx-57,by+25]],true);c.fillStyle=lg(c,0,by-30,0,by+28,['#c08a52','#8a5a32','#5e3a20']);c.fill();c.strokeStyle='rgba(60,32,16,.4)';c.lineWidth=2;c.beginPath();c.moveTo(bx-48,by-8);c.lineTo(bx+40,by-10);c.moveTo(bx-40,by+10);c.lineTo(bx+50,by+9);c.stroke();
   for(let i=0;i<5;i++){const h=6+20*C(s.g*5-i*.8,0,1),x=bx-40+i*20;c.strokeStyle='#4f8a3a';c.lineWidth=3;c.beginPath();c.moveTo(x,by+16);c.lineTo(x,by+16-h);c.stroke();c.fillStyle=h>12?'#a6e06a':'#6f7d4a';ell(c,x-5,by+14-h,6,3,.5);c.fill();ell(c,x+5,by+12-h,6,3,-.5);c.fill()}
   snow(c,t,16);if(s.g>.92)tx(c,'大豐收',0,-HH+28,24,'#d8ff9c')})},
 {h:'嘴邊自備梳子',p:'親戚 Kiwa puravida 的口器上有梳子般的剛毛，會把螯上的細菌刮下來送進嘴裡。雪人蟹可能也吃自己養的細菌，不過科學家親眼看到的，是牠在吃裂開的貽貝。',tip:'拖著梳子刮過毛',
  scene:sc((c,t,dt,s)=>{if(!s.b){s.b=[];for(let i=0;i<90;i++)s.b.push({k:R(i),q:R(i+100)*2-1,on:1,x:0,y:0,f:0})}s.eat=Math.max(0,(s.eat||0)-dt*2);s.n=s.n||0;
   deep(c,['#0a0f1f','#1b1a2c','#3a2028','#5a2a26']);S.glowDot(c,-200,HH,330,'230,90,40',.35);for(let i=0;i<9;i++)S.glowDot(c,-HW+i*85,HH*.4+sin(i*3+t*.3)*60,60,'255,190,110',.07);
   const mx=P.on?P.x:-40+sin(t*.9)*170,my=P.on?P.y:-10+cos(t*1.7)*34,arm=[];for(let i=0;i<14;i++){const k=i/13;arm.push([-HW-20+k*(HW+190),70-90*sin(k*2.2)+sin(t+k*4)*4])}const r=k=>40+12*sin(k*5);
   const MX=232,MY=-10; // 嘴
   c.lineWidth=2.6;hairs(c,arm,r,62,t,FUR,150,3,0,.25);limb(c,arm,r,SHELL);c.lineWidth=2.2;hairs(c,arm,r,44,t,['#d9bf86','#fff3cf'],110,8,0,.3);
   c.save();c.translate(arm[13][0],arm[13][1]);c.rotate(.3);for(const q of [-1,1]){c.save();c.rotate(q*(.25+.1*sin(t*2)));limb(c,[[-10,q*16],[24,q*28],[56,q*24],[86,q*5]],k=>24*(1-k*.85),SHELL);c.restore()}c.restore();
   for(let i=0;i<90;i++){const b=s.b[i];if(b.on==1){const q=at(arm,.08+b.k*.84),rr=r(b.k)+26;b.x=q[0]+b.q*14;b.y=q[1]+b.q*rr+sin(t*2+i)*3;if(Math.hypot(b.x-mx,b.y-my)<34){b.on=2;b.f=0}}
    else if(b.on==2){b.f+=dt*1.1;b.x=L(b.x,MX,.05+b.f*.05);b.y=L(b.y,MY-30*sin(b.f*3),.07+b.f*.04);if(Math.hypot(b.x-MX,b.y-MY)<16||b.f>2){b.on=0;b.f=4+R(i)*3;s.eat=1;s.n++}}else{b.f-=dt;if(b.f<0)b.on=1;continue}
    c.strokeStyle=i%2?'#a9dc72':'#7dbb5c';c.lineWidth=4;c.beginPath();c.moveTo(b.x-9,b.y+3);c.quadraticCurveTo(b.x-2,b.y-7+sin(t*4+i)*3,b.x+9,b.y+1);c.stroke();c.strokeStyle='rgba(240,255,200,.8)';c.lineWidth=1.3;c.beginPath();c.moveTo(b.x-7,b.y+1);c.quadraticCurveTo(b.x-2,b.y-7,b.x+5,b.y-1);c.stroke()}
   // 右側的臉
   S.blob(c,[[HW+40,-150],[262,-128],[216,-74],[206,-26],[224,34],[268,92],[HW+40,120]],true);c.fillStyle=lg(c,200,-120,HW,90,['#fffaf0','#e8d5bc','#a98d78']);c.fill();c.fillStyle='rgba(255,255,255,.55)';ell(c,250,-88,30,9,-.9);c.fill();
   c.fillStyle='#8d7768';ell(c,262,-54,13,11);c.fill();c.fillStyle='#f6e2d2';ell(c,260,-57,9.5,7.5);c.fill();c.fillStyle='#fff';ell(c,257,-60,3.4,2.6);c.fill();
   const op=6+s.eat*14*Math.abs(sin(t*12));c.fillStyle='#4a2028';ell(c,MX,MY,17,op);c.fill();c.fillStyle='#c4596a';ell(c,MX,MY+op*.4,10,op*.45);c.fill();
   for(const q of [-1,1])limb(c,[[MX+36,MY+q*42],[MX+2,MY+q*(34+op*.4)],[MX-22,MY+q*(20+op*.5)]],k=>10*(1-k*.6),SHELL);
   // 梳子
   c.save();c.translate(mx,my);c.rotate(sin(t*3)*.06);c.strokeStyle='#f6e0a6';c.lineWidth=4;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*8,-14);c.lineTo(i*8+2,24);c.stroke()}S.blob(c,[[-42,-14],[-36,-30],[0,-35],[36,-30],[42,-14],[0,-9]],true);c.fillStyle=lg(c,0,-35,0,-9,['#ffe7a8','#c98b3a','#85501f']);c.fill();c.fillStyle='rgba(255,255,255,.6)';ell(c,-8,-28,20,2.6);c.fill();c.restore();
   tx(c,`送進嘴 ${s.n} 口`,-HW+84,-HH+26,20,'#e6ffb8')})}],
 src:[{t:'MBARI：發現雪人蟹',u:'https://www.mbari.org/discovery-of-yeti-crab/'},{t:'Macpherson 等 2005，原始描述',u:'https://zenodo.org/records/4891314'},{t:'Wikipedia：Kiwa hirsuta',u:'https://en.wikipedia.org/wiki/Kiwa_hirsuta'},{t:'Thurber 等人 2011，PLoS ONE',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3227565'}]});

// ════ 巨型管蟲 ════
const TUBE=['#8d8478','#d9d1c2','#fffdf4','#ffffff'];
function plume(c,LN,W,t,e=1){ // 往上長的紅色羽冠
 LN*=.35+.65*e;W*=.3+.7*e;const sh=k=>W*Math.pow(sin(PI*C(.12+k*.83,0,1)),.75);const l=[],r=[];for(let i=0;i<=7;i++){const k=i/7,sw=sin(t*1.7+k*3)*W*.16*k;l.push([-sh(k)+sw,-LN*k]);r.push([sh(k)+sw,-LN*k])}r.reverse();
 S.blob(c,l.concat(r),true);c.fillStyle=lg(c,-W,0,W,-LN*.4,['#8f0f1c','#d8232c','#a5121f','#560814']);c.fill();
 for(let q=0;q<3;q++){c.strokeStyle=['#5e0813','#ef4a42','#ff9a80'][q];c.lineWidth=W*[.1,.085,.05][q];c.beginPath();for(let i=0;i<17;i++){const k=(i+q*.33)/17,sw=sin(t*1.7+k*3)*W*.16*k,x=sh(k);for(const d of [-1,1]){c.moveTo(sw+d*W*.12,-LN*k*.92);c.quadraticCurveTo(sw+d*x*.7,-LN*(k*.92+.02),sw+d*x*1.04+sin(t*2.4+i)*W*.04,-LN*(k*.92+.1))}}c.stroke()}
 const sw=sin(t*1.7+3)*W*.16;S.blob(c,[[-W*.16,-LN*.05],[-W*.2+sw*.6,-LN*.6],[sw-W*.12,-LN*1.02],[sw+W*.14,-LN*1.02],[W*.2+sw*.6,-LN*.6],[W*.16,-LN*.05]],true);c.fillStyle=lg(c,-W*.2,0,W*.25,0,['#ffe9e0','#f7a79a','#b83a3c']);c.fill()}
function tubeworm(c,x,y,H,r,t,sd,e=1){const p=[],ln=(R(sd)-.5)*.35;for(let i=0;i<9;i++){const k=i/8;p.push([x+ln*H*k*k+sin(t*.9+sd+k*2)*r*.5*k,y-H*k])}const q=at(p,1),a=q[2]+PI/2;
 limb(c,p,k=>r*(1.05-.12*k),TUBE);c.strokeStyle='rgba(110,96,80,.45)';c.lineWidth=r*.12;for(let i=1;i<H/(r*1.5);i++){const k=i*r*1.5/H,z=at(p,k);c.save();c.translate(z[0],z[1]);c.rotate(z[2]+PI/2);c.beginPath();c.moveTo(-r*.95,0);c.quadraticCurveTo(0,r*.45,r*.95,0);c.stroke();c.restore()}
 c.save();c.translate(q[0],q[1]);c.rotate(a);c.fillStyle='#4d1018';ell(c,0,0,r*.92,r*.36);c.fill();S.blob(c,[[-r*.72,r*.1],[-r*.8,-r*.8*e],[0,-r*1.15*e],[r*.8,-r*.8*e],[r*.72,r*.1],[0,r*.3]],true);c.fillStyle=lg(c,-r,0,r,0,['#ff8d7a','#c92a30','#6d0c18']);c.fill();c.translate(0,-r*.8*e);plume(c,r*6.2,r*2,t+sd,e);c.restore()}
SEA.add({id:'giant-tube-worm',name:'巨型管蟲',latin:'Riftia pachyptila',depth:2514,range:'約 2,500–2,600 公尺有紀錄',size:'管子最長約 3 公尺',len:190,move:'sit',tag:'沒嘴沒腸，照樣長三公尺',
 draw(c,t){c.save();c.lineCap='round';const W=[[-62,62,5.6,4],[52,68,6,2],[-26,74,6.4,7],[22,80,6.6,9],[78,44,5,12],[-84,38,4.8,14],[-4,58,6.6,17],[-46,40,5.8,21],[40,42,5.8,25]];
  c.fillStyle='rgba(0,0,0,.25)';ell(c,0,0,96,6);c.fill();for(const w of W){tubeworm(c,w[0],-4,w[1],w[2],t,w[3])}
  S.blob(c,[[-100,2],[-92,-9],[-62,-14],[-30,-9],[2,-15],[36,-10],[70,-14],[96,-7],[100,2]],true);c.fillStyle=lg(c,0,-15,0,3,['#8a6a5e','#4b343a','#1d141c']);c.fill();for(let i=0;i<16;i++){c.fillStyle=i%2?'rgba(255,220,190,.16)':'rgba(10,6,12,.35)';ell(c,-90+i*12,-5+R(i)*5,6,2);c.fill()}c.restore()},
 pages:[
 {h:'餵牠也沒用',p:'成年的巨型管蟲沒有嘴巴、沒有腸子，也沒有肛門。飯糰送到面前也吃不進去。牠用頂端的紅色羽冠，直接從海水裡吸收氧氣和硫化氫。',tip:'拿飯糰餵牠看看',
  scene:sc((c,t,dt,s)=>{vent(c,t,190);floor(c,HH*.62,7,ROCK);s.x=s.x===undefined?-200:s.x;s.y=s.y||-60;s.vx=s.vx||0;s.vy=s.vy||0;s.no=Math.max(0,(s.no||0)-dt);
   const gx=P.on?P.x:-10+sin(t*.8)*230,gy=P.on?P.y:-60+sin(t*1.3)*40;s.vx+=(gx-s.x)*dt*22;s.vy+=(gy-s.y)*dt*22;s.vx*=.88;s.vy*=.88;s.x+=s.vx*dt*5;s.y+=s.vy*dt*5;const px=50,py=-70,d=Math.hypot(s.x-px,(s.y-py)*.7);if(d<78){const a=Math.atan2(s.y-py,s.x-px);s.vx+=cos(a)*150;s.vy+=sin(a)*110;s.x=px+cos(a)*82;s.no=1.1}
   for(const w of [[-230,130,11,3],[235,150,12,5],[-160,90,10,8]])tubeworm(c,w[0],HH*.72,w[1],w[2],t,w[3]);
   for(let i=0;i<30;i++){const k=(R(i)+t*(.12+.1*R(i+3)))%1,a=R(i+9)*6.3,D=(1-k)*190;S.glowDot(c,px+cos(a)*D,py+sin(a)*D*.8,6,i%2?'255,216,84':'130,220,255',.8*Math.min(1,k*4)*(1-k*.4))}
   c.save();c.translate(sin(t*32)*s.no*7,0);tubeworm(c,44,HH*.78,HH*.78+20,24,t,.6);c.restore();
   // 飯糰
   c.save();c.translate(s.x,s.y);c.rotate(s.vx*.004);S.blob(c,[[0,-32],[17,-16],[32,14],[22,26],[-22,26],[-32,14],[-17,-16]],true);c.fillStyle=lg(c,-20,-30,20,28,['#ffffff','#f3efe4','#b9b3a6']);c.fill();for(let i=0;i<18;i++){c.fillStyle=i%2?'rgba(255,255,255,.9)':'rgba(170,160,145,.35)';ell(c,-20+R(i)*40,-8+R(i+6)*28,3.4,1.8,R(i)*3);c.fill()}S.blob(c,[[-13,4],[13,4],[14,27],[-14,27]],true);c.fillStyle='#1c2b26';c.fill();c.fillStyle='rgba(120,170,140,.35)';c.fillRect(-9,7,4,16);
   c.fillStyle='#3a2a2a';ell(c,-9,-3,2.4,3);c.fill();ell(c,9,-3,2.4,3);c.fill();c.strokeStyle='#3a2a2a';c.lineWidth=2;c.beginPath();s.no>0?c.arc(0,3,3,PI,0):c.arc(0,-1,3.4,.2,PI-.2);c.stroke();c.restore();
   if(s.no>0)tx(c,'沒有嘴巴喔',px-10,-HH+34,26,'#ffd7c4')})},
 {h:'身體裡開工廠',p:'管蟲體內有個塞滿細菌的器官，叫營養體。紅色血紅素把硫化氫和氧氣送進去，細菌拿它們當能源製造養分，管蟲就靠這些養分過活。',tip:'按住，送原料進工廠',
  scene:sc((c,t,dt,s)=>{const on=P.on?P.down:(t%5)<3.2;s.e=C((s.e===undefined?.3:s.e)+dt*(on?.4:-.22),0,1);const e=s.e;deep(c,['#050a18','#101428','#2a1722','#45191c']);S.glowDot(c,0,HH,360,'220,70,30',.35);snow(c,t,18);
   const y0=6;// 橫躺的剖面
   c.save();c.translate(178,y0);c.rotate(PI/2);plume(c,HW-196>90?130:120,62,t,.75+.25*sin(t*1.5)*.3+.2);c.restore();
   const T=[];for(let i=0;i<12;i++)T.push([-HW-30+i*(HW+212)/11,y0+sin(t*.8+i*.5)*4]);limb(c,T,()=>98,TUBE);c.fillStyle='#4a0f1a';rib(c,T,()=>98,.8,0);c.fill();c.fillStyle='#8c2430';rib(c,T,()=>98,.7,.02);c.fill();c.fillStyle=mix([70,50,30],[128,96,38],e);rib(c,T,()=>98,.52,0);c.fill();
   // 血管
   c.lineWidth=13;c.strokeStyle='#5c0c18';for(const q of [-1,1]){S.blob(c,T.map(p=>[p[0],p[1]+q*60]),false);c.stroke()}c.lineWidth=7;c.strokeStyle='#e23a3a';for(const q of [-1,1]){S.blob(c,T.map(p=>[p[0],p[1]+q*61]),false);c.stroke()}
   for(let i=0;i<26;i++){const k=(i/26+t*(.05+e*.14))%1,p=at(T,1-k),q=i%2?1:-1,dv=k>.35?C((k-.35)*3,0,1):0;S.glowDot(c,p[0],p[1]+q*L(60,16,dv),10,i%4<2?'255,220,80':'120,215,255',e*.95*(1-k*.6))}
   // 細菌工人
   for(let i=0;i<44;i++){const k=.03+.92*R(i+.5),p=at(T,k),y=p[1]+(R(i+60)-.5)*78+sin(t*(2+e*7)+i)*(1.5+e*3),a=R(i+90)*3+sin(t*3+i)*.2*e;c.save();c.translate(p[0],y);c.rotate(a);c.fillStyle='#5d5a1c';ell(c,0,1,12,7.4);c.fill();c.fillStyle=mix([134,128,70],[250,226,104],e);ell(c,0,0,10.5,6);c.fill();c.fillStyle='rgba(255,255,230,.7)';ell(c,-3,-2.4,4,1.5);c.fill();c.fillStyle='#33280f';if(e>.45){ell(c,2,-.4,1.2,1.6);c.fill();ell(c,6,-.4,1.2,1.6);c.fill()}else{c.fillRect(1,-.6,2.6,1);c.fillRect(5,-.6,2.6,1)}c.restore()}
   if(e>.4)for(let i=0;i<12;i++){const k=(R(i)+t*.35)%1,p=at(T,R(i+7));S.glowDot(c,p[0],p[1]-k*52,9*(1-k),'255,170,120',e)}S.glowDot(c,-60,y0,230,'255,200,90',.28*e);
   // 閥門狀能量表
   const gx=-HW+60,gy=HH-46;c.fillStyle='#2c1b1c';ell(c,gx,gy,36,36);c.fill();c.strokeStyle='#b98a5c';c.lineWidth=5;c.stroke();c.strokeStyle='#ffcf5a';c.lineWidth=7;c.beginPath();c.arc(gx,gy,24,2.4,2.4+4.6*e);c.stroke();c.strokeStyle='#fff3da';c.lineWidth=4;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+cos(2.4+4.6*e)*20,gy+sin(2.4+4.6*e)*20);c.stroke();
   tx(c,e>.75?'產能全開':e<.2?'缺原料，休息中':'細菌上工',0,-HH+30,22,'#ffe7a6')})},
 {h:'長得飛快',p:'有一群管蟲的管子，一年就長了 85 公分。不同研究量到的速度差很多，從每年約 10 公分到估計 160 公分都有。管子最長可到 3 公尺。',tip:'按住，讓時間快轉',
  scene:sc((c,t,dt,s)=>{s.yr=s.yr||.15;const on=P.on?P.down:true;if(on)s.yr+=dt*.42;if(s.yr>3.5){s.hold=(s.hold||0)+dt;s.yr=3.5;if(s.hold>1.6){s.yr=.1;s.hold=0}}const cm=Math.min(300,s.yr*85);
   vent(c,t,210,1);const gy=HH*.8,top=-HH*.58,px=(gy-top)/300;floor(c,gy-6,21,ROCK);
   // 尺
   const rx=-150;c.save();c.fillStyle='rgba(0,0,0,.35)';c.fillRect(rx-15,top-14,42,gy-top+16);c.fillStyle=lg(c,rx-20,0,rx+20,0,['#fff0b8','#eec25e','#a8752a']);c.fillRect(rx-20,top-16,40,gy-top+18);c.strokeStyle='#5a3a14';for(let i=0;i<=30;i++){const y=gy-i*10*px;c.lineWidth=i%10?1.6:3.4;c.beginPath();c.moveTo(rx+20,y);c.lineTo(rx+20-(i%10?i%5?8:13:22),y);c.stroke()}c.restore();for(let i=1;i<4;i++)tx(c,i+' 公尺',rx-58,gy-i*100*px,17,'#ffe9b0');
   // 比較用的人（170 公分）
   const hx=-52,hh=170*px,f=hh/170;c.save();c.translate(hx,gy);c.scale(f,f);c.fillStyle='rgba(0,0,0,.3)';ell(c,0,0,34,6);c.fill();limb(c,[[-11,-82],[-12,-42],[-13,-5]],()=>11,['#182c44','#2f5a83','#5d93bb']);limb(c,[[11,-82],[12,-42],[13,-5]],()=>11,['#182c44','#2f5a83','#5d93bb']);c.fillStyle='#e6a02c';ell(c,-18,-3,15,5);c.fill();ell(c,18,-3,15,5);c.fill();
   limb(c,[[0,-136],[0,-110],[0,-80]],k=>23-3*k,['#7e2a1c','#d85a36','#ff9a68']);const la=cm>170?-1.1:-.2;limb(c,[[19,-128],[34,-116+la*10],[44,-104+la*44]],()=>7.5,['#7e2a1c','#d85a36','#ff9a68']);limb(c,[[-19,-128],[-30,-108],[-26,-88]],()=>7.5,['#7e2a1c','#d85a36','#ff9a68']);c.fillStyle='#ffd2ac';ell(c,0,-154,15,16);c.fill();c.fillStyle='#3a2320';S.blob(c,[[-16,-152],[-14,-170],[4,-173],[17,-162],[13,-160],[-8,-163]],true);c.fill();c.fillStyle='#2a1a1a';ell(c,3,-154,1.8,2.4);c.fill();ell(c,11,-154,1.8,2.4);c.fill();c.fillStyle='#7a2c2c';ell(c,7,-145,cm>170?3.4:2.2,cm>170?4.4:1);c.fill();c.strokeStyle='rgba(190,235,255,.75)';c.lineWidth=2.4;ell(c,2,-154,23,23);c.stroke();c.fillStyle='rgba(180,230,255,.13)';c.fill();c.fillStyle='rgba(255,255,255,.7)';ell(c,-8,-167,6,2.6,-.6);c.fill();c.restore();
   for(let i=0;i<4;i++)tubeworm(c,190+i*38,gy+6,(50+cm*.42*(.7+R(i+2)*.4))*px*1.5*.75,9,t,i*3+2);
   tubeworm(c,86,gy+4,Math.max(18,cm*px),13+cm*.012,t,.52,C(cm/40,.4,1));if(on)for(let i=0;i<7;i++){const k=(i/7+t*1.2)%1;c.fillStyle=`rgba(255,240,200,${.6*(1-k)})`;ell(c,60+R(i)*56,gy-cm*px*k,1.8,7);c.fill()}
   snow(c,t,16);tx(c,`${s.yr.toFixed(1)} 年　${cm|0} 公分`,0,-HH+26,23,'#ffe1b8')})}],
 src:[{t:'Riftia 基因體研究，MBE 2022',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8789280'},{t:'Thiébaut 等 2002：管蟲成長估計',u:'https://int-res.com/abstracts/meps/v234/p147-157'},{t:'Wikipedia：Riftia',u:'https://en.wikipedia.org/wiki/Riftia'}]});

// ════ 龐貝蟲 ════
const WORM=['#6d4550','#b98790','#e8c3c0','#fff0ea'];
function gills(c,x,y,a,sz,t,sd=0){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<8;i++){const b=(i-3.5)*.3+sin(t*2+i+sd)*.07,l=sz*(.8+.25*sin(i*2.1)),q=i%2;c.save();c.rotate(b);const y1=sin(t*2.2+i)*sz*.08;
  for(let h=0;h<2;h++){c.strokeStyle=h?(q?'#ff6a55':'#f0483f'):'#6e0b18';c.lineWidth=sz*(h?.045:.1);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,y1,l,y1*1.8);for(let j=2;j<11;j++){const k=j/11,bl=sz*.26*sin(k*PI*.9+.25),yy=y1*2*k*k;c.moveTo(l*k,yy);c.lineTo(l*k+bl*.6,yy-bl);c.moveTo(l*k,yy);c.lineTo(l*k+bl*.6,yy+bl)}c.stroke()}c.restore()}c.restore()}
function pworm(c,p,r0,t,fl=1,hot=0){const n=p.length,rad=k=>r0*(.62+.45*sin(PI*C(k*.8+.16,0,1)))*(k>.94?.9:1);
 c.lineWidth=r0*.13;c.strokeStyle='#8c5560';c.beginPath();for(let i=1;i<24;i++){const q=at(p,i/24),r=rad(i/24),a=q[2]+PI/2,w=sin(t*5-i*.7)*.35;c.moveTo(q[0]+cos(a)*r*.8,q[1]+sin(a)*r*.8);c.lineTo(q[0]+cos(a+w)*r*1.42,q[1]+sin(a+w)*r*1.42)}c.stroke();
 const co=hot>0?[mix([109,69,80],[130,24,14],hot),mix([185,135,144],[235,82,48],hot),mix([232,195,192],[255,176,120],hot),'#fff0ea']:WORM;limb(c,p,rad,co);c.strokeStyle='rgba(95,50,62,.42)';c.lineWidth=r0*.09;for(let i=1;i<26;i++){const q=at(p,i/26),r=rad(i/26);c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.moveTo(0,-r*.95);c.quadraticCurveTo(r*.28,0,0,r*.95);c.stroke();c.restore()}
 if(fl>.02){const q=p.slice(0,Math.max(3,Math.round(n*.88)));c.lineWidth=r0*.12;hairs(c,q,k=>rad(k*.88)*1.02,r0*.95*fl,t,['#5f6468','#9aa3a4','#d6dcd6','#f7f8ee'],Math.round(80+130*fl),r0,-1,.1)}
 const e=at(p,1);gills(c,e[0],e[1],e[2]-.12,r0*2.5,t);c.save();c.translate(e[0],e[1]);c.rotate(e[2]);c.strokeStyle='#f3b9ae';c.lineWidth=r0*.12;for(let i=0;i<6;i++){c.beginPath();c.moveTo(0,r0*.3);c.quadraticCurveTo(r0*.8,r0*(.5+i*.12),r0*(1.1+i*.1)+sin(t*3+i)*r0*.15,r0*(.7+i*.22));c.stroke()}c.fillStyle=co[1];ell(c,0,r0*.05,r0*.55,r0*.62);c.fill();c.fillStyle='rgba(255,240,232,.65)';ell(c,-r0*.05,-r0*.28,r0*.32,r0*.14);c.fill();c.restore()}
function ptube(c,p,r,open=1){limb(c,p,k=>r*(.9+.16*k),['#4e4a4c','#8f8a86','#cfcac0','#f4f0e4']);c.strokeStyle='rgba(50,44,48,.5)';c.lineWidth=r*.1;for(let i=1;i<14;i++){const q=at(p,i/14);c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.moveTo(0,-r*.92);c.quadraticCurveTo(-r*.4,0,0,r*.92);c.stroke();c.restore()}if(open){const e=at(p,1);c.save();c.translate(e[0],e[1]);c.rotate(e[2]);c.fillStyle='#d8d2c6';ell(c,0,0,r*.42,r*1.12);c.fill();c.fillStyle='#2a1a1e';ell(c,r*.04,0,r*.3,r*.9);c.fill();c.restore()}}
SEA.add({id:'pompeii-worm',name:'龐貝蟲',latin:'Alvinella pompejana',depth:2650,range:'1,500–3,500 公尺',size:'最長約 15 公分',len:115,move:'sit',tag:'尾巴八十度，頭在乘涼',
 draw(c,t){c.save();c.lineCap='round';c.fillStyle='rgba(0,0,0,.25)';ell(c,-15,0,84,6);c.fill();
  S.blob(c,[[-100,2],[-98,-34],[-86,-66],[-66,-78],[-48,-60],[-34,-34],[-6,-22],[40,-12],[66,2]],true);c.fillStyle=lg(c,-100,-60,50,0,['#8a6d63','#5b4144','#241820']);c.fill();c.save();c.clip();for(let i=0;i<34;i++){c.fillStyle=i%3?'rgba(18,10,16,.32)':'rgba(255,205,160,.2)';ell(c,-98+R(i)*150,-74+R(i+9)*74,4+R(i+5)*8,3+R(i)*3,R(i)*3);c.fill()}S.glowDot(c,-72,-72,30,'255,110,50',.6);c.restore();
  ptube(c,[[-86,-10],[-70,-20],[-40,-28],[-12,-36]],11);ptube(c,[[-90,-42],[-76,-48],[-58,-50],[-44,-58]],7);gills(c,-42,-59,-.4,13,t,3);
  const p=[];for(let i=0;i<13;i++){const k=i/12;p.push([-14+k*78,-36-26*sin(k*2.6)+sin(t*2-k*5)*4*k])}pworm(c,p,11,t);
  ptube(c,[[-30,-31],[-20,-34],[-11,-36.5]],12.5,0);c.restore()},
 glow(c,t){S.glowDot(c,-70,-72,26,'255,80,30',.3+.06*sin(t*2))},
 pages:[
 {h:'一身兩種溫度',p:'龐貝蟲把管子蓋在熱泉煙囪上。溫度計量到牠尾端泡在約 80°C 的水裡，探出管口的頭部旁邊卻只有約 22°C，同一條蟲像住在兩個季節。',tip:'移動溫度計量量看',
  scene:sc((c,t,dt,s)=>{deep(c,['#050a18','#0c1a2e','#152338','#1a1826']);c.fillStyle=lg(c,-HW,0,HW,0,['rgba(255,90,30,.75)','rgba(190,50,30,.42)','rgba(40,60,90,.0)','rgba(30,110,150,.25)']);c.fillRect(-HW,-HH,2*HW,2*HH);
   S.blob(c,[[-HW-40,-HH-30],[-170,-HH-20],[-120,-HH*.5],[-150,-20],[-105,60],[-140,HH*.7],[-90,HH+30],[-HW-40,HH+30]],true);c.fillStyle=lg(c,-HW,0,-90,0,['#ff9a3c','#c9441f','#5c2a28','#33222a']);c.fill();c.save();c.clip();for(let i=0;i<46;i++){c.fillStyle=i%2?'rgba(40,14,16,.3)':'rgba(255,215,130,.2)';ell(c,-HW+R(i)*250,-HH+R(i+7)*2*HH,8+R(i+3)*20,5+R(i)*9,R(i)*3);c.fill()}c.restore();
   for(let i=0;i<12;i++){const k=(i/12+t*.12)%1;S.glowDot(c,-HW+60+R(i)*110+sin(t+i)*10,HH-k*2*HH,24,'255,200,90',.3*sin(k*PI))}
   const p=[];for(let i=0;i<15;i++){const k=i/14;p.push([-226+k*400,52-46*sin(k*2.4)+sin(t*2-k*6)*7*k])}
   c.globalAlpha=.96;ptube(c,p.slice(0,10),50,1);c.globalAlpha=1;c.fillStyle='rgba(60,22,24,.85)';rib(c,p.slice(0,10),k=>45,.92,0);c.fill();pworm(c,p,29,t);
   const x=P.on?P.x:sin(t*.6)*240,y=P.on?P.y:-20+30*cos(t*.9),k=C((x+215)/390,0,1),T=Math.round(L(80,22,k));s.T=L(s.T||50,T,.15);const T1=s.T,hot=(T1-22)/58;
   // 溫度計，尖端在指標
   c.save();c.translate(x,y);c.rotate(.5);const lh=118;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.roundRect(-9,-lh-14,26,lh+12,12);c.fill();c.fillStyle=lg(c,-13,0,13,0,['#ffffff','#dfeaf0','#93a8b6']);c.beginPath();c.roundRect(-13,-lh-18,26,lh+14,13);c.fill();ell(c,0,0,17,17);c.fill();const col=mix([60,170,240],[255,58,30],hot);c.fillStyle=col;ell(c,0,0,12,12);c.fill();const b=20+hot*74;c.fillRect(-4,-b-8,8,b);c.fillStyle='rgba(255,255,255,.8)';ell(c,-4,-4,3.4,3.4);c.fill();c.strokeStyle='#50616d';c.lineWidth=1.6;for(let i=0;i<8;i++){c.beginPath();c.moveTo(12,-28-i*11);c.lineTo(i%2?6:3,-28-i*11);c.stroke()}c.restore();S.glowDot(c,x,y,46,hot>.5?'255,120,50':'110,210,255',.35);
   tx(c,`約 ${Math.round(T1)}°C`,x>120?x-100:x+(x<-180?120:100),C(y-60,-HH+64,HH-60),34,mix([150,222,255],[255,168,112],hot));snow(c,t,14)})},
 {h:'背上養了一條毯子',p:'那層灰毛其實是細菌。蟲的皮膚會分泌黏液給細菌吃，細菌長成最厚約 1 公分的毯子，幫忙隔熱。少了它，龐貝蟲大約只能承受 55°C。',tip:'按住分泌黏液餵細菌',
  scene:sc((c,t,dt,s)=>{const on=P.on?P.down:(t%6)<3.6;s.f=C((s.f===undefined?.12:s.f)+dt*(on?.36:-.1),.04,1);const f=s.f,hot=C(.85-f*1.2,0,1);deep(c,['#2a0c12','#7a2416','#4c1a1c','#170f18']);S.glowDot(c,0,-HH,380,'255,130,40',.6);
   chimney(c,-HW+30,HH,70,HH*1.1,31);floor(c,HH*.66,13,ROCK);const p=[];for(let i=0;i<15;i++){const k=i/14;p.push([-222+k*400,74-34*sin(k*PI)+sin(t*(2+hot*5)-k*6)*(6+hot*4)])}
   // 熱浪往下打，毯子夠厚就彈開
   for(let i=0;i<26;i++){const k=(R(i)+t*(.28+.2*R(i+4)))%1,x0=-210+R(i+11)*370,kk=C((x0+222)/400,0,1),sy=74-34*sin(kk*PI)-38-f*34,by=R(i+21)<f*1.05,K=.62;let x=x0,y;if(k<K)y=L(-HH,sy,k/K);else{const u=(k-K)/(1-K);if(by){y=sy-u*95;x+=(R(i)-.5)*170*u}else y=sy+u*62}
    c.save();c.translate(x,y);const a=k>K?1-(k-K)/(1-K):1;c.globalAlpha=a;S.glowDot(c,0,0,17,'255,140,40',.6);c.strokeStyle=by&&k>K?'#ffd98a':'#ff8a3a';c.lineWidth=5;c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(6,-8,0,0);c.quadraticCurveTo(-6,8,0,15);c.stroke();c.restore()}
   pworm(c,p,36,t,f*1.35,hot);
   if(on)for(let i=0;i<18;i++){const k=(R(i)+t*.8)%1,q=at(p,.06+R(i+5)*.78);c.fillStyle=`rgba(214,255,190,${.85*(1-k)})`;ell(c,q[0]+sin(t*3+i)*3,q[1]-22-k*36*(.6+f),4.5*(1-k*.4),6*(1-k*.4));c.fill()}
   if(hot>.3)for(let i=0;i<6;i++){const k=(i/6+t*.7)%1,q=at(p,.2+i*.13);c.fillStyle=`rgba(150,220,255,${1-k})`;ell(c,q[0]+30*k,q[1]+20+k*50,4,6);c.fill()}
   tx(c,hot>.45?'燙燙燙':f>.85?'毯子蓋好了':'毯子長厚中',0,-HH+30,25,hot>.45?'#ffd0a0':'#f2f6e2')})},
 {h:'煙囪上的公寓',p:'一根熱泉煙囪上可以住一大群龐貝蟲。煙囪壁有很多小孔，熱水會滲進牠們的管子，所以紅色的鰓常常探到管口外，那裡的水涼多了。',tip:'點探頭的蟲，嚇牠一下',
  scene:sc((c,t,dt,s)=>{if(!s.w){s.w=[];for(let i=0;i<11;i++)s.w.push({e:R(i),h:0});s.n=0}vent(c,t,240);const H=HH*1.72;chimney(c,0,HH+10,150,H,17);smoke(c,0,HH+10-H,HH*.9,t,12,34,'120,92,92',.75,.1);S.glowDot(c,0,HH+10-H,70,'255,120,50',.55);
   const px=P.on?P.x:sin(t*.7)*170,py=P.on?P.y:HH*.2+sin(t*1.1)*110,au=!P.on&&(t%1.4)<dt;
   for(let i=0;i<11;i++){const d=i%2?1:-1,row=(i>>1),y=HH*.86-row*HH*.255-(i%2)*18,w=150*(1-.62*(HH+10-y)/H)*.78,x=d*w*(.42+.45*R(i+3)),o=s.w[i],a=d>0?-.35:PI+.35;o.h=Math.max(0,o.h-dt);const e0=o.h>0?0:.55+.45*sin(t*.9+i*2);o.e=L(o.e,e0,o.h>0?.3:.05);
    const bx=x+d*34,byy=y-13;if((s.hit||au)&&Math.hypot(px-(bx+d*24),py-(byy-8))<48&&o.h<=0){o.h=2;s.n++}
    ptube(c,[[x-d*16,y+10],[x,y+4],[x+d*18,y-5],[bx,byy]],13);const q=[bx,byy];c.save();c.beginPath();const ca=cos(a),sa=sin(a);c.moveTo(q[0]-sa*60,q[1]+ca*60);c.lineTo(q[0]-sa*60+ca*140,q[1]+ca*60+sa*140);c.lineTo(q[0]+sa*60+ca*140,q[1]-ca*60+sa*140);c.lineTo(q[0]+sa*60,q[1]-ca*60);c.closePath();c.clip();
    const l=-34+o.e*62,hx=q[0]+ca*l,hy=q[1]+sa*l;limb(c,[[q[0]-ca*6,q[1]-sa*6],[(q[0]+hx)/2,(q[1]+hy)/2-2],[hx,hy]],()=>9,WORM);gills(c,hx,hy,a+sin(t*1.5+i)*.12,27,t,i);c.fillStyle='#d9a8a6';ell(c,hx,hy,7.5,8);c.fill();c.fillStyle='rgba(255,240,235,.7)';ell(c,hx-1,hy-3.5,4,2);c.fill();c.restore();
    if(o.h>1.3)tx(c,'縮！',bx+d*30,byy-24-(2-o.h)*26,20,'#ffe3a8')}
   c.strokeStyle='rgba(255,240,200,.85)';c.lineWidth=3;c.beginPath();c.arc(px,py,20+sin(t*4)*2,0,7);c.stroke();S.glowDot(c,px,py,70,'255,236,190',.16);snow(c,t,16);tx(c,`嚇到 ${s.n} 隻`,-HW+72,-HH+26,20,'#ffe6b8')})}],
 src:[{t:'MBARI：Pompeii worm',u:'https://www.mbari.org/animal/pompeii-worm/'},{t:'德拉瓦大學 Messenger',u:'https://www1.udel.edu/PR/Messenger/01/3/deep.html'},{t:'Wikipedia：Alvinella pompejana',u:'https://en.wikipedia.org/wiki/Alvinella_pompejana'}]});

// ════ 鱗角腹足蝸牛 ════
function snail(c,t,o={}){const wh=o.wh||0,cr=sin(t*1.4),al=o.a===undefined?1:o.a;
 c.fillStyle='rgba(0,0,0,.3)';ell(c,0,1,92,6);c.fill();
 // 肉足與頭
 for(const q of [1,0]){const s0=sin(t*2+q)*4;c.strokeStyle=q?'#7d3a38':'#a8544c';c.lineWidth=q?4:5;c.beginPath();c.moveTo(80,-34);c.quadraticCurveTo(92+q*3,-46-q*6,100-q*8,-58-q*8+s0);c.stroke();c.strokeStyle=q?'#b3655c':'#f0a890';c.lineWidth=1.6;c.beginPath();c.moveTo(80,-35.5);c.quadraticCurveTo(91+q*3,-47-q*6,99-q*8,-58-q*8+s0);c.stroke()}
 S.blob(c,[[-94,-2],[-84,-16],[-58,-30],[-10,-38],[44,-40],[70,-42],[88,-34],[97,-20],[94,-7],[84,0],[30,1],[-50,1]],true);c.fillStyle=lg(c,0,-42,0,2,['#e79a84','#b85f55','#7a3438','#3c1a22']);c.fill();
 c.fillStyle='rgba(255,220,200,.55)';ell(c,78,-34,12,3.4,.3);c.fill();c.strokeStyle='rgba(70,22,30,.55)';c.lineWidth=2;c.beginPath();c.arc(90,-16,6,.3,2.2);c.stroke();c.strokeStyle='rgba(80,28,34,.35)';c.lineWidth=1.3;for(let i=0;i<5;i++){c.beginPath();c.arc(58+i*6,-22,14,-.6,1);c.stroke()}
 // 鱗片：下排先畫，往上疊
 const d0=[14,15,20],b0=[62,64,74],h0=[196,174,122];for(let r=0;r<4;r++)for(let i=13;i>=0;i--){const x=-82+i*10.6+r*3+(r%2)*4,y=-4-r*8.4-(x>-60?0:(x+60)*-.12*0);if(x<-88+r*9||x>66-r*2)continue;const sd=r*20+i,sc1=.85+.3*R(sd);let a=2.55+(R(sd)-.5)*.25+sin(t*1.4-i*.4)*.05;if(o.lift){const w=o.lift*C(1.25-Math.hypot(x-o.lx,y-o.ly)/150,0,1);let ta=Math.atan2(o.ly-y,o.lx-x);while(ta-a>PI)ta-=2*PI;while(ta-a<-PI)ta+=2*PI;a=L(a,ta,w*.85)}
  c.save();c.translate(x,y);c.rotate(a);c.scale(sc1,sc1);S.blob(c,[[-3,-5.6],[8,-6.6],[16.5,-2.5],[17,2.5],[8,6.6],[-3,5.6]],true);c.fillStyle=mix(d0,[142,128,116],wh);c.fill();S.blob(c,[[-3,-4.6],[7,-5.2],[14.5,-1.8],[14.5,1.6],[7,4],[-3,4]],true);c.fillStyle=mix(b0,[238,230,214],wh);c.fill();c.fillStyle=mix(h0,[255,255,255],wh);c.globalAlpha*=.75;ell(c,8,a>1.6||a<-1.6?2.2:-2.2,5.5,1.2);c.fill();c.restore()}
 // 殼：沿螺線長大的管
 const p=[],cx=-14,cy=-70+cr*.6;for(let i=0;i<44;i++){const k=i/43,th=.75-(1-k)*2.25*2*PI,q=2+26*Math.pow(k,1.35);p.push([cx+cos(th)*q*1.12,cy+sin(th)*q])}const rd=k=>2.5+18.5*Math.pow(k,1.25);
 c.globalAlpha*=al;c.fillStyle='#0b0c12';ell(c,cx+1,cy+2,38,33);c.fill();const dk=mix([18,18,25],[104,88,78],wh),md=mix([68,66,76],[205,188,166],wh),li=mix([172,148,108],[248,238,220],wh);
 for(let i=0;i<43;i++){const a=p[i],b=p[i+1],r=rd(i/43);if(i%6==0||i>20){} }
 limb(c,p,rd,[dk,md,li,'#fff2cc']);c.lineWidth=1.1;for(let i=6;i<43;i++){const q=at(p,i/43),r=rd(i/43);c.strokeStyle=i%2?`rgba(8,8,14,${.42-.25*wh})`:'rgba(255,226,170,.22)';c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.moveTo(0,-r*.94);c.quadraticCurveTo(r*.3,0,0,r*.94);c.stroke();c.restore()}
 c.fillStyle='rgba(255,246,220,.6)';ell(c,cx-14,cy-33,13,3.4,-.38);c.fill();c.fillStyle='rgba(255,120,60,.16)';ell(c,cx-8,cy+34,26,6,.1);c.fill();
 const e=at(p,1);c.save();c.translate(e[0],e[1]);c.rotate(e[2]);c.fillStyle=dk;ell(c,0,0,6,20);c.fill();c.fillStyle='#7a3438';ell(c,2,0,4,16);c.fill();c.restore();c.globalAlpha/=al}
SEA.add({id:'scaly-foot-snail',name:'鱗角腹足蝸牛',latin:'Chrysomallon squamiferum',depth:2780,range:'約 2,400–2,900 公尺',size:'殼寬最大約 4.5 公分',len:100,move:'sit',tag:'穿著鐵鱗片的蝸牛',
 draw(c,t){c.save();c.lineCap='round';snail(c,t);c.restore()},
 pages:[
 {h:'磁鐵吸得到的腳',p:'牠的腳側長著幾百片鱗片，表面含有硫化鐵，英文外號叫火山螺。印度洋 Kairei 熱泉那一群的鱗片帶有磁性。用硫化鐵做骨骼，目前只知道牠會。',tip:'拿磁鐵靠近牠的腳',
  scene:sc((c,t,dt,s)=>{vent(c,t,210);floor(c,HH*.6,31,ROCK);const gx=P.on?P.x:-30+sin(t*.7)*210,gy=P.on?P.y:-20+cos(t*1.1)*70;s.x=L(s.x===undefined?-250:s.x,gx,.12);s.y=L(s.y||-80,gy,.12);const Z=2.15,ox=10,oy=HH*.72,lx=(s.x-ox)/Z,ly=(s.y-oy)/Z,d=Math.hypot(lx+10,ly+20);s.l=L(s.l||0,C(1.5-d/95,0,1),.12);
   c.save();c.translate(ox+(s.x-ox)*.06*s.l+sin(t*38)*s.l*1.8,oy-s.l*7);c.scale(Z,Z);c.rotate((s.x>ox?.03:-.03)*s.l);snail(c,t,{lift:s.l,lx,ly});c.restore();
   if(s.l>.15)for(let i=0;i<5;i++){const k=(i/5+t*.9)%1;c.strokeStyle=`rgba(150,215,255,${.55*s.l*(1-k)})`;c.lineWidth=3;c.beginPath();c.arc(s.x,s.y+10,26+k*90,.5,PI-.5);c.stroke()}
   c.save();c.translate(s.x,s.y);c.rotate(sin(t*2)*.05);const u=(w,st,oy2=0)=>{c.lineWidth=w;c.strokeStyle=st;c.beginPath();c.moveTo(-26,24+oy2);c.lineTo(-26,-12);c.arc(0,-12,26,PI,0);c.lineTo(26,24+oy2);c.stroke()};c.lineCap='butt';u(23,'#5c0d14');u(18,lg(c,0,-40,0,20,['#ff6a55','#d32a2c','#92151f']));c.strokeStyle='rgba(255,220,200,.75)';c.lineWidth=4;c.beginPath();c.arc(0,-12,30,3.5,4.6);c.stroke();for(const q of [-1,1]){c.fillStyle='#8b98a3';c.fillRect(q*26-11.5,18,23,20);c.fillStyle='#e8eff3';c.fillRect(q*26-9,18,8,20)}c.restore();
   snow(c,t,16);if(s.l>.6)tx(c,'吸住了',0,-HH+30,26,'#ffe1a0')})},
 {h:'換個家，盔甲變白',p:'同一種蝸牛，住在 Kairei 熱泉的鱗片是黑的，住在 Solitaire 熱泉的卻是白的，因為白的鱗片裡缺少鐵。有沒有鐵，看牠住在哪裡。',tip:'左右移動，換一座熱泉',
  scene:sc((c,t,dt,s)=>{const g=P.on?C(.5-P.x/(HW*1.1),0,1):.5+.6*sin(t*.7);s.k=L(s.k===undefined?.5:s.k,C(g,0,1),.07);const k=s.k; // k=1 白
   const sx=L(-HW*.02,HW*.02,k);deep(c,['#040916','#0c1626','#2a1820','#4a1c1c']);
   const X=L(60,-60,1-k)*0+(1-k-.5)*-180; // 視差
   c.save();c.translate(X,0);chimney(c,HW*.86,HH,92,HH*1.6,44);smoke(c,HW*.86,-HH*.6,HH,t,12,34,'60,44,50',.95);S.glowDot(c,HW*.86,HH*.3,200,'255,80,30',.3*(1-k)+.08);
   chimney(c,-HW*.86,HH,80,HH*1.4,52);S.blob(c,[[-HW*.86-28,-HH*.4],[-HW*.86-16,-HH*.62],[-HW*.86+14,-HH*.6],[-HW*.86+26,-HH*.38],[-HW*.86+8,-HH*.3]],true);c.fillStyle='rgba(236,226,206,.55)';c.fill();smoke(c,-HW*.86,-HH*.55,HH,t,12,30,'214,226,232',.6);c.restore();
   floor(c,HH*.58,37,ROCK);for(let i=0;i<34;i++){const a=(R(i)+t*.05)%1,x=R(i+8)*HW*(.95)+sin(t+i)*12;c.fillStyle=`rgba(255,${140+R(i)*60|0},70,${(1-k)*.9*sin(a*PI)})`;c.save();c.translate(x,HH*.6-a*HH*1.3);c.rotate(t+i);c.fillRect(-3,-3,6,6);c.restore()}
   for(const q of [[-205,.8,.7,1],[205,.92,.78,-1]]){c.save();c.translate(q[0],HH*q[1]);c.scale(q[2]*q[3],q[2]);snail(c,t+q[0],{wh:k});c.restore()}
   c.save();c.translate(0,HH*.7);c.scale(1.85,1.85);snail(c,t,{wh:k});c.restore();if(k>.08&&k<.92)for(let i=0;i<10;i++){const a=R(i)*6.3+t*2;S.glowDot(c,cos(a)*170,HH*.35+sin(a)*90,12,'255,244,214',.6*sin(k*PI))}
   tx(c,k>.5?'Solitaire：缺鐵':'Kairei：有鐵',0,-HH+30,25,k>.5?'#fbf5e6':'#ffb27a')})},
 {h:'心臟大得誇張',p:'牠不用覓食，食道腺裡的細菌會替牠製造養分。牠的心臟約占身體體積 4%，以動物的比例來說大得少見，負責把血液送到全身，供應那些細菌。',tip:'按住照 X 光，點一下加速',
  scene:sc((c,t,dt,s)=>{const on=P.on?P.down:(t%6)<4;s.x=C((s.x===undefined?.6:s.x)+dt*(on?1.8:-.9),.12,1);if(s.hit)s.b=Math.min(3,(s.b||0)+1);s.b=Math.max(0,(s.b||0)-dt*.4);s.ph=(s.ph||0)+dt*(4+s.b*4);const x=s.x,bt=Math.pow(Math.max(0,sin(s.ph)),6)+.55*Math.pow(Math.max(0,sin(s.ph-.7)),8);
   deep(c,['#03101a','#07283a','#0a3444','#141b2a']);S.glowDot(c,0,20,330,'60,200,220',.25*x);c.strokeStyle='rgba(120,230,240,.09)';c.lineWidth=1.5;c.beginPath();for(let i=-9;i<10;i++){c.moveTo(i*42,-HH);c.lineTo(i*42,HH);c.moveTo(-HW,i*42);c.lineTo(HW,i*42)}c.stroke();floor(c,HH*.72,41,['#3b5a66','#1b3440','#0a161f']);
   const Z=2.5;c.save();c.translate(-8,HH*.8);c.scale(Z,Z);snail(c,t,{a:1-x*.82});c.globalAlpha=x;
   // 剖面
   S.blob(c,[[-58,-72],[-40,-104],[-6,-110],[26,-92],[36,-62],[62,-36],[46,-20],[4,-28],[-38,-32]],true);c.fillStyle='rgba(120,46,58,.72)';c.fill();
   S.blob(c,[[-2,-46],[22,-60],[48,-44],[58,-30],[36,-22],[8,-28]],true);c.fillStyle=lg(c,0,-60,0,-22,['#ffe48a','#d99a36','#7c4a1a']);c.fill();for(let i=0;i<30;i++){const px=4+R(i)*46,py=-52+R(i+9)*24+(px>40?5:0);c.fillStyle='#7a5a14';ell(c,px,py+.6,3,2,R(i)*3);c.fill();c.fillStyle=i%2?'#fff0a0':'#e9d25a';ell(c,px+sin(t*3+i)*.5,py,2.5,1.5,R(i)*3);c.fill()}
   const hs=1+bt*.2,hx=-20,hy=-74;S.glowDot(c,hx,hy,46,'255,70,80',.35+bt*.45);c.lineWidth=5;c.strokeStyle='#8f1426';c.beginPath();c.moveTo(hx+8,hy+8);c.bezierCurveTo(4,-54,-2,-44,8,-40);c.moveTo(hx+10,hy-8);c.bezierCurveTo(16,-92,40,-70,44,-46);c.moveTo(hx-10,hy+10);c.bezierCurveTo(-44,-50,-20,-34,2,-32);c.stroke();c.lineWidth=2;c.strokeStyle='#ff6a62';c.stroke();
   c.save();c.translate(hx,hy);c.scale(hs,hs);S.blob(c,[[0,19],[-19,2],[-19,-13],[-8,-18],[0,-10],[9,-18],[20,-12],[18,3]],true);c.fillStyle=rg(c,0,0,26,['#ff8f84','#e42d3c','#7c0a1e'],-7,-8);c.fill();c.fillStyle='rgba(255,235,228,.8)';ell(c,-10,-10,4.6,2.6,-.6);c.fill();c.strokeStyle='rgba(110,8,26,.6)';c.lineWidth=1.6;c.beginPath();c.moveTo(1,-8);c.quadraticCurveTo(6,2,0,14);c.stroke();c.restore();
   for(let i=0;i<9;i++){const k=(i/9+s.ph*.045)%1,a=k*PI;S.glowDot(c,L(hx+10,46,k),hy-8+sin(a)*-12+k*k*36,5,'255,150,130',.95)}c.restore();
   if(x>.5){tx(c,'心臟',-196,-HH*.36,21,'#ffb5b0');c.strokeStyle='rgba(255,190,185,.8)';c.lineWidth=2.4;c.beginPath();c.moveTo(-166,-HH*.33);c.lineTo(-108,HH*.8-190);c.stroke();tx(c,'細菌住這',226,-HH*.1,21,'#ffe594');c.strokeStyle='rgba(255,229,148,.8)';c.beginPath();c.moveTo(196,-HH*.02);c.lineTo(122,HH*.8-104);c.stroke()}
   // 心電圖
   c.strokeStyle='#7df5c0';c.lineWidth=3;c.beginPath();for(let i=0;i<70;i++){const u=i/69,f=s.ph-(1-u)*14,v=Math.pow(Math.max(0,sin(f)),16);const X=-HW+20+u*(2*HW-40),Y=-HH+46-v*28+Math.pow(Math.max(0,sin(f-.5)),20)*10;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()})}],
 src:[{t:'Wikipedia：Scaly-foot gastropod',u:'https://en.wikipedia.org/wiki/Scaly-foot_gastropod'},{t:'鱗足螺基因體，Nature Communications 2020',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7142155/'}]});

// ════ 食骨蠕蟲 ════
const BONE=['#8b7c66','#d9ccb0','#fbf4df','#ffffff'];
function roots(c,x,y,a,l,w,d,sd,g,t){const k=C(g*4-(4-d),0,1);if(k<=0)return;const L1=l*k,ex=x+cos(a)*L1,ey=y+sin(a)*L1,bx=x+cos(a+.35*(R(sd)-.5)*2)*L1*.55,by=y+sin(a+.35*(R(sd)-.5)*2)*L1*.55;c.strokeStyle='#23451f';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,ex,ey);c.stroke();
 if(k==1&&d>1)for(let i=0;i<3;i++)roots(c,ex,ey,a+(i-1)*.62+(R(sd+i*3)-.5)*.5,l*(.66+.2*R(sd+i)),w*.68,d-1,sd*2.3+i+1,g,t);
 c.strokeStyle='#6fae45';c.lineWidth=w*.62;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,ex,ey);c.stroke();c.strokeStyle='rgba(214,246,150,.8)';c.lineWidth=w*.18;c.beginPath();c.moveTo(x-w*.12,y);c.quadraticCurveTo(bx-w*.14,by,ex-w*.1,ey);c.stroke();if(d==1||k<1){c.fillStyle='#a5da66';ell(c,ex,ey,w*.6,w*.6);c.fill()}}
function oworm(c,x,y,H,r,t,sd,e=1){H*=.25+.75*e;const p=[],ln=(R(sd)-.5)*.4;for(let i=0;i<7;i++){const k=i/6;p.push([x+ln*H*k+sin(t*1.3+sd*3-k*2.5)*r*1.1*k,y-H*k])}
 c.fillStyle='rgba(235,225,240,.22)';rib(c,p,()=>r,1.75,0);c.fill();c.strokeStyle='rgba(255,250,255,.35)';c.lineWidth=r*.12;c.stroke();limb(c,p,k=>r*(1.05-.3*k),['#8d3b46','#e08a86','#ffd0c0','#fff4ec']);const q=at(p,1);c.save();c.translate(q[0],q[1]);c.rotate(q[2]+PI/2);
 for(let i=0;i<4;i++){const d=(i-1.5)/1.5,l=H*.62*(.9+.15*R(sd+i))*e+r*2,bx=d*l*.55+sin(t*1.6+i+sd)*r*1.3;for(let h=0;h<3;h++){c.strokeStyle=['#6c0a18','#d9242e','#ff8d78'][h];c.lineWidth=r*[.95,.62,.16][h];c.beginPath();c.moveTo(d*r*.4,0);c.bezierCurveTo(d*l*.1,-l*.4,bx,-l*.6,bx*1.15+d*r*2*sin(t+i),-l);c.stroke()}
  c.strokeStyle='#f2574c';c.lineWidth=r*.2;c.beginPath();for(let j=2;j<11;j++){const k=j/10,X=L(d*l*.12*k,bx*1.1,k*k*(1.6-.6*k)),Y=-l*k*.98,b=r*1.35*sin(k*2.7);c.moveTo(X-b,Y-b*.6);c.lineTo(X,Y);c.lineTo(X+b,Y-b*.6)}c.stroke()}c.restore()}
function pores(c,x0,y0,w,h,n,sd){for(let i=0;i<n;i++){const x=x0+R(sd+i)*w,y=y0+R(sd+i+70)*h,r=2+R(sd+i+30)*4;c.fillStyle='rgba(92,52,38,.55)';ell(c,x,y,r*1.4,r,R(i)*3);c.fill();c.fillStyle='rgba(255,226,170,.3)';ell(c,x+r*.3,y+r*.7,r,r*.3,.2);c.fill()}}
SEA.add({id:'bone-worm',name:'食骨蠕蟲',latin:'Osedax rubiplumus',depth:2891,range:'2,891 公尺鯨落處發現',size:'雌蟲約 2–7 公分',len:110,move:'sit',tag:'在鯨魚骨頭裡生根的蟲',
 draw(c,t){c.save();c.lineCap='round';c.fillStyle='rgba(0,0,0,.28)';ell(c,0,0,98,6);c.fill();for(const w of [[-74,26,3],[-48,40,5],[52,38,9],[80,26,13]])oworm(c,w[0],-42,w[1],3.6,t,w[2]);
  S.blob(c,[[-100,-26],[-96,-46],[-76,-54],[-52,-44],[-10,-42],[40,-43],[70,-54],[94,-48],[100,-28],[94,-6],[72,2],[44,-3],[-44,-3],[-72,3],[-94,-6]],true);c.fillStyle=lg(c,0,-54,0,2,['#fffaf0','#e9dcc0','#b39f82','#6f5f52']);c.fill();c.save();c.clip();for(let i=0;i<34;i++){c.fillStyle=i%2?'rgba(120,96,70,.28)':'rgba(255,255,250,.4)';ell(c,-96+R(i)*192,-48+R(i+8)*48,2+R(i)*3,1.4);c.fill()}
  S.blob(c,[[-34,-40],[0,-44],[36,-40],[42,-20],[24,-6],[-20,-5],[-42,-18]],true);c.fillStyle=rg(c,0,-24,46,['#e0a070','#b06a48','#6e3a30']);c.fill();pores(c,-40,-40,80,36,34,3);roots(c,2,-42,PI/2,9,5.4,4,5,1,t);c.restore();
  oworm(c,2,-42,50,4.6,t,7);oworm(c,-22,-43,34,3.8,t,15);oworm(c,28,-43,32,3.8,t,19);c.restore()},
 pages:[
 {h:'用酸打開骨頭',p:'食骨蠕蟲沒有嘴巴，也沒有腸子。牠把綠色的根伸進鯨骨，分泌酸把骨頭溶開，根裡的細菌再幫忙分解骨頭裡的油脂，變成牠的養分。',tip:'按住分泌酸，讓根長大',
  scene:sc((c,t,dt,s)=>{const on=P.on?P.down:true;s.g=(s.g===undefined?.3:s.g)+(on?dt*.16:0);if(s.g>1.35)s.g=P.on?1.35:.28;const g=Math.min(1,s.g),y0=-HH*.12;deep(c,['#030a16','#0a1c2e','#12304a','#1a2436']);snow(c,t,26);S.glowDot(c,-120,-HH,300,'120,190,220',.16);
   for(const w of [[-235,52,3],[-150,70,8],[168,64,5],[250,50,11]])oworm(c,w[0],y0+12,w[1],6,t,w[2]);
   S.blob(c,[[-HW-40,y0+22],[-200,y0+4],[-60,y0+8],[90,y0+2],[230,y0+10],[HW+40,y0-4],[HW+40,HH+40],[-HW-40,HH+40]],true);c.fillStyle=lg(c,0,y0,0,HH,['#fff7e4','#e8d6b2','#c08a5e','#6b382e']);c.fill();c.save();c.clip();c.fillStyle=lg(c,0,y0+30,0,HH,['rgba(196,128,84,.0)','rgba(184,108,72,.95)','rgba(92,44,38,1)']);c.fillRect(-HW,y0+26,2*HW,2*HH);pores(c,-HW,y0+44,2*HW,HH-y0,120,5);
   for(let i=0;i<26;i++){const a=R(i+4)*PI,D=60+R(i+14)*200,x0=cos(a)*D*1.1,yy=y0+34+sin(a)*D,eat=C((g*300-D)/40,0,1),k=eat>0?(t*.35+R(i))%1:0,x=L(x0,0,k*eat),y=L(yy,y0+20,k*eat),r=(7+R(i)*6)*(1-.6*k*eat);c.fillStyle='rgba(120,66,20,.5)';ell(c,x,y+2,r*1.1,r*1.05);c.fill();c.fillStyle='#ffcf5e';ell(c,x,y,r,r);c.fill();c.fillStyle='rgba(255,255,230,.85)';ell(c,x-r*.3,y-r*.35,r*.3,r*.2);c.fill()}
   if(on)S.glowDot(c,0,y0+60,70+g*160,'190,255,90',.35);roots(c,0,y0+6,PI/2,58,24,4,5,g,t);if(on)for(let i=0;i<22;i++){const k=(R(i)+t*.7)%1,a=R(i+6)*PI,D=g*230*(.5+.5*R(i+2));c.strokeStyle=`rgba(226,255,160,${.9*(1-k)})`;c.lineWidth=2;ell(c,cos(a)*D,y0+30+sin(a)*D-k*24,3+k*5,3+k*5);c.stroke()}c.restore();
   oworm(c,0,y0+10,HH*.42,13,t,.5);if(g>=1)tx(c,'根扎好了',0,HH-34,25,'#eaffb0')})},
 {h:'老公們全住她家',p:'你看到的那條紅色長蟲是雌蟲。雄蟲小到要用顯微鏡才看得見，幾十隻一起住在雌蟲的管子裡，一輩子維持幼蟲般的模樣，只負責提供精子。',tip:'拿放大鏡找找老公',
  scene:sc((c,t,dt,s)=>{deep(c,['#040b18','#0b2136','#17314a','#2a2c3c']);S.glowDot(c,60,-HH*.4,260,'110,180,220',.2);snow(c,t,24);floor(c,HH*.78,51,['#e6d6b6','#a88a68','#4e3a34']);for(const w of [[-250,70,3],[-190,92,8],[230,80,5]])oworm(c,w[0],HH*.84,w[1],7,t,w[2]);
   const by=HH*.86,H=HH*.95,ox=30;oworm(c,ox,by,H,24,t,.5);
   const mx=P.on?P.x:ox+sin(t*.7)*70,my=P.on?P.y:HH*.4+cos(t*.9)*HH*.38,r=84;s.f=s.f||0;
   c.save();c.beginPath();c.arc(mx,my,r,0,7);c.clip();c.fillStyle=lg(c,0,my-r,0,my+r,['#2b4f6c','#1a3048']);c.fillRect(mx-r,my-r,2*r,2*r);const Z=2.3;c.translate(mx,my);c.scale(Z,Z);c.translate(-mx,-my);
   oworm(c,ox,by,H,24,t,.5);let seen=0;for(let i=0;i<44;i++){const k=.05+.86*R(i+2),q=R(i+50)>.5?1:-1,x=ox+sin(t*1.3+1.5-k*2.5)*24*1.1*k*.9+q*(17+R(i+20)*19),y=by-H*k;if(Math.hypot(x-mx,y-my)<r/Z)seen++;c.save();c.translate(x+sin(t*2+i)*1.4,y);c.rotate(R(i)*6+sin(t*3+i)*.3);
    S.blob(c,[[-6,0],[-3,-2.8],[3,-3],[6.6,-1],[6.6,1.4],[2,3],[-3,2.6]],true);c.fillStyle='#8a5a3a';c.fill();S.blob(c,[[-5,-.4],[-2,-2.4],[3,-2.5],[5.8,-.8],[2,1.6],[-3,1.4]],true);c.fillStyle='#ffd99a';c.fill();c.fillStyle='#fff7d8';ell(c,-1.6,-1,2.2,.8);c.fill();c.fillStyle='#2a1a18';ell(c,3.8,-.5,.8,1);c.fill();c.fillStyle='#fff';ell(c,4.05,-.8,.28,.28);c.fill();c.strokeStyle='#e9b070';c.lineWidth=.6;c.beginPath();c.moveTo(-5.5,0);c.lineTo(-8,-1.8);c.moveTo(-5.5,.4);c.lineTo(-8.2,1.4);c.stroke();c.restore()}c.restore();lens(c,mx,my,r);
   if(seen>2){s.p=s.p||0;for(let i=0;i<3;i++){const k=(i/3+t*.4)%1;c.save();c.translate(mx-60+i*60,my-r-6-k*30);const z=6*(1-k*.4);c.fillStyle=`rgba(255,120,130,${1-k})`;S.blob(c,[[0,z],[-z,-z*.1],[-z*.6,-z*.8],[0,-z*.35],[z*.6,-z*.8],[z,-z*.1]],true);c.fill();c.restore()}}
   tx(c,seen?`鏡頭裡有 ${seen} 隻`:'往管子上找',-HW+100,-HH+28,21,'#ffe7b2')})},
 {h:'一頭鯨，一座小鎮',p:'2002 年，研究人員在加州外海 2,891 公尺深處遇到一副鯨骨，上面長滿紅色羽毛般的蟲，這才發現食骨蠕蟲。鯨魚沉到海底，養活了一整群生物。',tip:'點一下，讓時間往前跳',
  scene:sc((c,t,dt,s)=>{s.k=s.k||0;if(s.hit)s.tg=Math.min(3,Math.floor((s.tg===undefined?s.k:s.tg)+1.001));if(s.hit&&s.k>=2.95){s.k=0;s.tg=0}if(P.on)s.k=Math.min(Math.max(s.tg===undefined?s.k:s.tg,Math.min(s.k,3)),s.k+dt*.9);else{s.k+=dt*.42;if(s.k>4)s.k=0;s.tg=undefined}if(P.on&&s.tg===undefined)s.tg=Math.ceil(s.k)||1;
   const k=s.k,fall=C(k,0,1),rot=C(k-1,0,1),gr=C(k-1.8,0,1.2)/1.2,ez=fall*fall;deep(c,['#020915','#08223a','#123a52','#1c3140']);S.glowDot(c,0,-HH,340,'120,200,230',.25);const gy=HH*.62;floor(c,gy-18,61,MUD);
   c.save();c.translate(0,L(-HH*1.05,gy-44,ez));c.rotate(L(-.32,0,ez));const T=k<1?sin(t*2)*4:0;
   // 骨架
   if(rot>0){const a=C(rot*1.6,0,1);c.globalAlpha=a;const sp=[];for(let i=0;i<14;i++)sp.push([-250+i*28,-14-34*sin(i/13*PI)+ (i<4?(4-i)*9:0)]);
    for(let i=0;i<9;i++){const x=-70+i*20,y=at(sp,(x+250)/364)[1],l=74*(.62+.4*sin((i+1)/10*PI));limb(c,[[x+12,y],[x+26,y+l*.4],[x+16,y+l*.8],[x-4,y+l*.98]],q=>5*(1-q*.45),['#4f4a48','#8d8474','#b8ac96'])}
    for(let i=0;i<20;i++){const q=at(sp,i/19),z=6+6*sin(i/19*PI);c.save();c.translate(q[0],q[1]);c.rotate(q[2]);limb(c,[[0,-z*.6],[-3,-z*1.7],[-7,-z*2.5]],u=>z*.34*(1-u*.4),BONE);S.blob(c,[[-z*.85,-z],[z*.75,-z],[z*.95,0],[z*.75,z],[-z*.85,z],[-z,0]],true);c.fillStyle=lg(c,0,-z,0,z,['#fffaf0','#dccdb0','#7d6e5e']);c.fill();c.restore()}
    for(let i=0;i<9;i++){const x=-70+i*20,y=at(sp,(x+250)/364)[1],l=80*(.62+.4*sin((i+1)/10*PI));limb(c,[[x,y],[x-15,y+l*.35],[x-15,y+l*.75],[x+4,y+l]],q=>5.6*(1-q*.45),BONE)}
    limb(c,[[112,14],[160,30],[218,36],[276,26]],q=>8*(1-q*.5),['#4f4a48','#a59880','#d6c9ac']);S.blob(c,[[100,-34],[122,-50],[150,-46],[200,-24],[284,14],[272,20],[190,6],[130,12],[104,4]],true);c.fillStyle=lg(c,0,-50,0,20,['#fffaf0','#e2d4b6','#86755f']);c.fill();c.fillStyle='#33303a';ell(c,136,-12,12,9,.2);c.fill();c.strokeStyle='rgba(110,92,70,.5)';c.lineWidth=2;c.beginPath();c.moveTo(152,-34);c.quadraticCurveTo(210,-8,270,14);c.stroke();
    // 蟲
    if(gr>0)for(let i=0;i<46;i++){const e=C(gr*2.4-R(i+5)*1.3,0,1);if(!e)continue;let x,y;if(i<30){const q=at(sp,i/29);x=q[0];y=q[1]-8-7*sin(i/29*PI)}else{const u=(i-30)/15;x=106+u*150;y=-40+Math.max(0,u-.2)*62}oworm(c,x,y,16+R(i)*13,2.3,t,i+1,e)}c.globalAlpha=1}
   // 鯨身
   if(rot<1){c.globalAlpha=1-rot;S.blob(c,[[-262,-24+T],[-296,-50+T*2],[-304,-34+T*2],[-280,-14+T],[-306,6+T*2],[-292,14+T*2],[-256,-6+T],[-150,34],[0,62],[140,58],[240,40],[288,16],[270,-8],[190,-40],[90,-62],[-40,-58],[-160,-38]],true);c.fillStyle=lg(c,0,-62,0,62,['#a9b8c2','#6d8190','#40525f','#28343f']);c.fill();c.save();c.clip();for(let i=0;i<60;i++){c.fillStyle=i%3?'rgba(232,238,236,.28)':'rgba(20,30,40,.25)';ell(c,-240+R(i)*510,-60+R(i+9)*100,3+R(i+3)*9,2+R(i)*4,R(i));c.fill()}c.strokeStyle='rgba(24,34,44,.4)';c.lineWidth=2.4;for(let i=0;i<5;i++){c.beginPath();c.moveTo(262-i*4,34+i*4);c.quadraticCurveTo(180,40+i*8,110,44+i*6);c.stroke()}c.restore();c.strokeStyle='#1d2932';c.lineWidth=4;c.beginPath();c.moveTo(286,14);c.quadraticCurveTo(230,6,186,18);c.stroke();c.beginPath();c.arc(168,8,8,.3,PI-.3);c.stroke();limb(c,[[92,34],[70,64],[36,84]],q=>16*(1-q*.6),['#202c36','#4a5d6b','#8397a4']);c.globalAlpha=1}c.restore();
   // 落地揚塵
   const du=C(1-Math.abs(k-1.12)/.3,0,1);if(du>0)for(let i=0;i<16;i++)S.glowDot(c,-300+i*40,gy+20-du*30*R(i),70*(.6+du*.5),'150,168,178',.42*du);
   // 來吃的盲鰻
   if(rot>.05&&gr<.6)for(let i=0;i<5;i++){const p=[],x0=-190+i*88,d=i%2?1:-1;for(let j=0;j<9;j++)p.push([x0+d*j*9,gy-12+R(i)*34+sin(t*4-j*.8+i)*6]);c.globalAlpha=Math.min(1,rot*3)*(1-gr/.6);limb(c,p,q=>6*(1-q*.6),['#5a3440','#b0788a','#e6b8c0']);c.globalAlpha=1}
   snow(c,t,26,'190,215,225',12);tx(c,k<1?'鯨魚沉下來了':k<1.9?'肉先被吃光':gr<.7?'紅蟲進駐':'整排客滿',0,-HH+28,24,'#dff2ff')})}],
 src:[{t:'MBARI：鯨骨裡的食骨蠕蟲',u:'https://www.mbari.org/whale-carcass-yields-bone-devouring-worms/'},{t:'Scripps：食骨蠕蟲分泌酸',u:'https://scripps.ucsd.edu/news/bizarre-bone-worms-emit-acid-feast-whale-skeletons'},{t:'Wikipedia：Osedax',u:'https://en.wikipedia.org/wiki/Osedax'}]});

// ════ 小飛象章魚 ════
function eye(c,x,y,r,lx,ly,sh=0){c.fillStyle='#b8604e';ell(c,x,y,r*1.3,r*1.26);c.fill();c.fillStyle='#ffe2c4';ell(c,x,y-r*.06,r*1.12,r*1.08);c.fill();if(sh){c.strokeStyle='#4a1c22';c.lineWidth=r*.3;c.beginPath();c.moveTo(x-r*.7,y-r*.4*Math.sign(x)*-1*0);c.quadraticCurveTo(x,y+r*.6,x+r*.7,y);c.stroke();return}
 c.fillStyle=rg(c,x+lx,y+ly,r,['#1b0c18','#2b1424','#6d3a34']);ell(c,x+lx,y+ly,r*.88,r*.9);c.fill();c.fillStyle='#fff';ell(c,x+lx-r*.3,y+ly-r*.34,r*.27,r*.3);c.fill();c.fillStyle='rgba(255,220,200,.7)';ell(c,x+lx+r*.3,y+ly+r*.34,r*.13,r*.13);c.fill()}
function dumbo(c,t,o={}){const f=o.f===undefined?sin(t*2.6):o.f,op=o.open===undefined?.5+.25*sin(t*2.6-1):o.open,lx=o.lx||0,ly=o.ly||0,bl=o.blush||0,bu=o.bulge||0,W=30+op*48,B=92-op*22;
 // 內側（暗）
 S.blob(c,[[-34,16],[-W*.8,B*.6],[-W*1.02,B-6],[-W*.4,B+4],[0,B+1],[W*.4,B+4],[W*1.02,B-6],[W*.8,B*.6],[34,16]],true);c.fillStyle=lg(c,0,10,0,B,['#b9584e','#7a2f3a','#4c1a2a']);c.fill();
 for(let i=0;i<4;i++){const x=(i-1.5)/1.5*W*.72;limb(c,sub([[x*.3,24],[x*.75,58],[x,B-4+sin(t*2+i)*2]],7),k=>6*(1-k*.7),['#5c2030','#96434a','#c06c62'])}
 // 耳鰭
 for(const d of [-1,1]){const y=f*24,g=f*13;c.save();S.blob(c,[[d*24,-58],[d*46,-72-y*.5],[d*74,-76-y-g],[d*97,-64-y*1.25-g],[d*100,-50-y*1.3],[d*86,-40-y],[d*58,-36-y*.4],[d*30,-34]],true);c.fillStyle=lg(c,d*24,-40,d*98,-60-y,['#d98470','#f5b397','#ffd9bd','#f2a58c']);c.fill();c.clip();c.strokeStyle='rgba(176,82,72,.35)';c.lineWidth=1.8;for(let i=0;i<6;i++){c.beginPath();c.moveTo(d*28,-50+i*2);c.quadraticCurveTo(d*60,-66+i*7-y*.5,d*98,-78+i*10-y*1.25);c.stroke()}c.fillStyle='rgba(255,246,230,.5)';ell(c,d*66,-68-y*.8,22,4.5,-d*(.12+f*.3));c.fill();c.restore()}
 // 前面的傘膜
 const n=5,e=[[-36,8]];for(let i=0;i<n;i++){const u=i/(n-1)*2-1,x=u*W,yy=B-2-Math.abs(u)*8;e.push([x,yy+sin(t*2.4+i)*2.5]);if(i<n-1)e.push([(u+.25)*W,yy-15-op*6])}e.push([36,8],[0,-6]);S.blob(c,e,true);c.fillStyle=lg(c,0,0,0,B,['#f3a78e','#e8907c','#c9685f','#a34a50']);c.fill();
 for(let i=0;i<n;i++){const u=i/(n-1)*2-1,x=u*W,yy=B-2-Math.abs(u)*8+sin(t*2.4+i)*2.5,p=sub([[u*25,10],[u*(30+W*.45),46],[x*1.02,yy],[x*1.1+(u<0?-1:u>0?1:.4)*5,yy+3]],10);limb(c,p,k=>7.6*(1-k*.7),['#b85a54','#f0a088','#ffd0b2','#fff0de']);
  if(Math.abs(u)>.4||1){c.fillStyle='rgba(255,232,214,.8)';for(let j=4;j<9;j++){const q=at(p,j/9.5);ell(c,q[0]+(u>0?-2.5:u<0?2.5:0),q[1],1.6-j*.08,1.3);c.fill()}}}
 // 外套膜與頭
 const bw=bu*8;S.blob(c,[[0,-93],[23,-84],[37,-60],[39,-32],[46+bw,-6],[42+bw,16],[22,27+bu*6],[0,30+bu*7],[-22,27+bu*6],[-42-bw,16],[-46-bw,-6],[-39,-32],[-37,-60],[-23,-84]],true);c.fillStyle=lg(c,-20,-93,20,30,['#ffeAD2','#fcc7a6','#ee9c84','#cf6f66']);c.fill();c.save();c.clip();
 c.fillStyle='rgba(255,252,238,.75)';ell(c,-14,-72,11,14,.5);c.fill();c.fillStyle='rgba(255,240,220,.35)';ell(c,-8,-54,24,30,.2);c.fill();c.fillStyle='rgba(150,56,66,.22)';ell(c,36,0,17,42,.1);c.fill();for(let i=0;i<34;i++){c.fillStyle=i%2?'rgba(190,88,76,.26)':'rgba(255,248,232,.4)';ell(c,-40+R(i)*80,-86+R(i+11)*100,1+R(i+2)*2,1+R(i)*1.5);c.fill()}
 c.strokeStyle='rgba(170,74,70,.3)';c.lineWidth=2;c.beginPath();c.moveTo(-38,-30);c.quadraticCurveTo(0,-19,38,-30);c.stroke();c.restore();
 for(const d of [-1,1]){c.fillStyle=`rgba(236,70,86,${.22+bl*.55})`;ell(c,d*33,15,8.5,5.4);c.fill()}
 eye(c,-23,-2,11,lx,ly,o.shut);eye(c,23,-2,11,lx,ly,o.shut);
 S.blob(c,[[-5.5,13],[0,10.5],[5.5,13],[4.5,21],[0,23],[-4.5,21]],true);c.fillStyle='#d9796c';c.fill();c.fillStyle='#6d2630';ell(c,0,20,3+bl,1.8+bl*1.6);c.fill();c.fillStyle='rgba(255,235,215,.6)';ell(c,-1.5,13.4,2.6,1.2);c.fill()}
SEA.add({id:'dumbo-octopus',name:'小飛象章魚',latin:'Grimpoteuthis',depth:3600,range:'1,000–7,000 公尺',size:'平均 20–30 公分',len:150,move:'swim',tag:'靠耳朵划水的章魚',
 draw(c,t){c.save();c.lineCap='round';c.rotate(1.02+sin(t*1.3)*.05);c.translate(0,2+sin(t*2.6)*3);c.scale(.98,.98);dumbo(c,t,{lx:1.5,ly:-1.5});c.restore()},
 pages:[
 {h:'耳朵其實是鰭',p:'頭上那對大耳朵是鰭，不是用來聽聲音的。牠慢慢拍動雙鰭前進，再用八隻手臂掌握方向。因為長得像迪士尼的小飛象，才有了這個名字。',tip:'帶牠飛，按住拍快一點',
  scene:sc((c,t,dt,s)=>{const gx=P.on?P.x:sin(t*.6)*190,gy=P.on?P.y:-10+sin(t*1.2)*70;if(s.x===undefined){s.x=0;s.y=20;s.vx=0;s.vy=0;s.ph=0;s.sc=0}const fast=P.down?1:0;s.ph+=dt*(3+fast*8+Math.hypot(gx-s.x,gy-s.y)*.012);const pw=Math.max(0,cos(s.ph))*(1+fast*1.5);s.vx+=(gx-s.x)*dt*(.8+pw*2.4);s.vy+=(gy-s.y)*dt*(.8+pw*2.4);s.vx*=.95;s.vy*=.95;s.x=C(s.x+s.vx*dt*2,-HW+80,HW-80);s.y=C(s.y+s.vy*dt*2,-HH+110,HH-90);s.sc+=dt*(40+s.vx*.5);
   deep(c,['#020817','#0a1c3c','#1a3358','#2a3a58']);S.glowDot(c,s.x*.6,-HH,340,'130,180,240',.28);for(let l=0;l<2;l++){const p=[[-HW-60,HH+40]];for(let i=0;i<=9;i++)p.push([-HW-50+i*(2*HW+100)/9,HH*(.42+l*.26)+sin(i*1.3+l*2+s.sc*.004*(l+1))*30]);p.push([HW+60,HH+40]);S.blob(c,p,true);c.fillStyle=lg(c,0,HH*.3,0,HH,l?['#4a5a74','#1b2740']:['#25365a','#142142']);c.fill()}
   for(let i=0;i<4;i++){const x=((R(i)*900-s.sc*.6)%(2*HW+160)+2*HW+160)%(2*HW+160)-HW-80,y=HH*.9;c.strokeStyle='#8a4a6a';c.lineWidth=5;for(let j=0;j<7;j++){c.beginPath();c.moveTo(x,y+20);c.quadraticCurveTo(x+(j-3)*6,y-20,x+(j-3)*13+sin(t+j+i)*4,y-42-R(i*7+j)*24);c.stroke()}c.fillStyle='#ffb8c0';for(let j=0;j<7;j++){ell(c,x+(j-3)*13+sin(t+j+i)*4,y-42-R(i*7+j)*24,4,4);c.fill()}}
   if(pw>.4)for(const d of [-1,1]){c.strokeStyle=`rgba(200,230,255,${.28*pw})`;c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.arc(s.x+d*105,s.y-20+i*17,24+i*8,d>0?.3:PI-1.3,d>0?1.3:PI-.3);c.stroke()}}
   c.save();c.translate(s.x,s.y+sin(s.ph)*5);c.rotate(C(s.vx*.004,-.55,.55));c.scale(1.18,1.18);dumbo(c,t,{f:sin(s.ph),open:.45+.35*cos(s.ph+.6),lx:C((gx-s.x)*.03,-3,3),ly:C((gy-s.y)*.03,-3,3)});c.restore();snow(c,t,34);if(fast)tx(c,'起飛',0,-HH+30,26,'#ffe4cf')})},
 {h:'整口吞下去',p:'牠在海床上方找小蠕蟲、螺和小型甲殼類。牠沒有發達的喙，會撲上去把獵物整隻吞下。從近親的習性推測，牠也會用傘一樣的膜罩住獵物。',tip:'點海床上的獵物撲過去',
  scene:sc((c,t,dt,s)=>{if(!s.p){s.p=[];for(let i=0;i<5;i++)s.p.push({x:-240+i*120,k:i%3,d:0});s.x=0;s.m=0;s.u=0;s.n=0;s.g=0;s.w=0}const gy=HH*.6;s.w+=dt;s.g=Math.max(0,s.g-dt*.55);let nr=0,bd=1e9;const aim=P.on?P.x:s.p[Math.floor(t/3.4)%5].x;for(let i=0;i<5;i++){const q=s.p[i];if(q.d>0)q.d-=dt;const D=Math.abs(q.x-aim)+(q.d>0?600:0);if(D<bd){bd=D;nr=i}q.x=C(-240+i*120+sin(t*.5+i*2)*26,-HW+30,HW-30)}
   if(!s.m){s.x=L(s.x,C(aim,-HW+90,HW-90),.05);if((s.hit||(!P.on&&s.w>3.2))&&bd<130){s.m=1;s.u=0;s.tg=nr;s.w=0}}else{s.u+=dt;const q=s.p[s.tg];if(s.u<.6)s.x=L(s.x,q.x,.16);if(s.u>.75&&q.d<=0){q.d=5;s.n++;s.g=1}if(s.u>2)s.m=0}
   const u=s.u,dive=s.m?(u<.55?Math.pow(u/.55,2):u<1.25?1:1-C((u-1.25)/.75,0,1)):0;
   deep(c,['#030a1a','#0c2340','#234058','#3a4a58']);S.glowDot(c,s.x,-HH*.4,280,'160,200,240',.24);floor(c,gy-24,71,['#93897c','#5b5558','#22242f']);
   for(let i=0;i<5;i++){const q=s.p[i];if(q.d>0&&!(q.d>4.99))continue;const y=gy+6+(i%2)*16;c.save();c.translate(q.x,y);if(s.m&&s.tg==i)c.translate(sin(t*40)*2.5,0);c.fillStyle='rgba(0,0,0,.3)';ell(c,0,9,22,4);c.fill();
    if(q.k==0){const p=[];for(let j=0;j<8;j++)p.push([-24+j*7,sin(t*4+j)*4]);limb(c,p,a=>5.5*(1-a*.4),['#7a2f28','#e0745a','#ffb698']);c.fillStyle='#2a1414';ell(c,-22,-1,1.6,2);c.fill()}
    else if(q.k==1){for(let j=0;j<5;j++){c.strokeStyle='#e8a070';c.lineWidth=2;c.beginPath();c.moveTo(-8+j*5,4);c.lineTo(-11+j*5+sin(t*9+j)*3,11);c.stroke()}limb(c,[[-16,0],[-6,-7],[8,-6],[20,3]],a=>8*(1-a*.5),['#8a4a2a','#f0a860','#ffe0a0']);c.fillStyle='#20101a';ell(c,-13,-3,2.4,2.8);c.fill();c.fillStyle='#fff';ell(c,-13.8,-4,.9,.9);c.fill();c.strokeStyle='#ffd8a0';c.lineWidth=1.6;c.beginPath();c.moveTo(-17,-3);c.quadraticCurveTo(-28,-14,-34,-8+sin(t*5)*4);c.stroke()}
    else{c.fillStyle='#b98a78';ell(c,2,6,17,4.5);c.fill();const p=[];for(let j=0;j<20;j++){const a=j/19;p.push([cos(a*11)*a*8,-4+sin(a*11)*a*8])}limb(c,p,a=>1+a*6,['#5a4050','#b08aa0','#ead0dc'])}c.restore()}
   if(!s.m){const q=s.p[nr];c.strokeStyle='rgba(255,236,190,.75)';c.lineWidth=2.6;c.setLineDash([7,7]);c.lineDashOffset=-t*20;ell(c,q.x,gy+10+(nr%2)*16,36,16);c.stroke();c.setLineDash([])}
   const y=L(-HH*.24+sin(t*1.6)*8,gy-72,dive),op=s.m?(u<.55?1:u<1.25?.95-.25*Math.abs(sin(u*12)):.4):.45+.2*sin(t*2);c.save();c.translate(s.x,y);c.scale(1.12,1.12*(s.m&&u>.6&&u<1.25?.92:1));dumbo(c,t,{f:s.m?(u<.55?.95:sin(t*8)*.5):sin(t*2.6),open:op,ly:s.m?3:2.5,bulge:s.g*Math.abs(sin(s.g*9)),blush:s.g*.6,shut:s.g>.35&&u>1.2});c.restore();
   if(s.m&&u>.5&&u<1.4)for(let i=0;i<8;i++)S.glowDot(c,s.x-110+i*32,gy+14,34,'190,180,168',.4*(1-Math.abs(u-.95)/.45));snow(c,t,24);tx(c,s.m&&u>1.2?'咕嚕':`吞了 ${s.n} 隻`,0,-HH+28,24,'#ffe6cc')})},
 {h:'墨水用完？沒裝過',p:'很多章魚遇到危險會噴墨逃跑，小飛象章魚卻連墨囊都沒有。牠住在陽光照不到的深海，那裡的掠食者很少，專家推測，牠可能因此用不到這一招。',tip:'按住紅鈕，請牠用力噴',
  scene:sc((c,t,dt,s)=>{const bx=HW-92,by=HH-66,near=P.on?Math.hypot(P.x-bx,P.y-by)<80:true,on=P.on?P.down:(t%5)<2.6;s.e=C((s.e||0)+dt*(on?.6:-1.6),0,1);if(on&&s.e>=1)s.r=1;if(!on&&s.r){s.r=0;s.pf=2.2}s.pf=Math.max(0,(s.pf||0)-dt);const e=s.e;
   deep(c,['#01050f','#071630','#12264a','#1d2a48']);S.glowDot(c,-40,-20,300,'110,160,230',.26);
   // 淺海章魚示範：遠處噴墨
   const ox=-HW+92,oy=-HH*.42;c.save();c.beginPath();c.arc(ox,oy,74,0,7);c.clip();c.fillStyle=lg(c,0,oy-74,0,oy+74,['#9be8f2','#3aa9cc','#1b6c9a']);c.fillRect(ox-80,oy-80,160,160);for(let i=0;i<10;i++){const k=(i/10+t*.25)%1;S.glowDot(c,ox-8-k*62,oy+20+sin(i*2)*16*k,16+k*20,'14,10,24',.95*(1-k*.7))}
   for(let i=0;i<5;i++)limb(c,[[ox+14,oy+10+i*2],[ox-6,oy+14+i*5+sin(t*3+i)*4],[ox-26,oy+6+i*8+sin(t*3+i)*7]],k=>6*(1-k*.7),['#7a2a1a','#d8603a','#ffa070']);S.blob(c,[[ox+4,oy+8],[ox+16,oy-14],[ox+42,oy-26],[ox+58,oy-14],[ox+52,oy+8],[ox+28,oy+20]],true);c.fillStyle=lg(c,0,oy-26,0,oy+20,['#ffb080','#e0663c','#8a3020']);c.fill();c.fillStyle='#fff2d0';ell(c,ox+18,oy+2,6,6);c.fill();c.fillStyle='#1a0c10';c.fillRect(ox+14,oy+.5,8,3.4);c.restore();c.strokeStyle='#d8c08a';c.lineWidth=6;c.beginPath();c.arc(ox,oy,75,0,7);c.stroke();c.strokeStyle='rgba(255,250,220,.7)';c.lineWidth=2;c.beginPath();c.arc(ox,oy,76,3.4,5);c.stroke();
   tx(c,'別種章魚',ox,oy+94,17,'#dff6ff');
   floor(c,HH*.74,83,['#66718a','#343c56','#141a2c']);
   c.save();c.translate(16+sin(t*46)*e*4,-6+(1-e)*sin(t*1.7)*7);c.scale(1.42*(1+e*.07),1.42*(1-e*.07));dumbo(c,t,{f:e>.1?-.4+sin(t*30)*.12*e:sin(t*2.2),open:.35+e*.35,blush:e,bulge:e*.9,lx:s.pf>0?-3:0,ly:s.pf>0?2:0,shut:e>.55});c.restore();
   if(e>.3)for(let i=0;i<6;i++){const k=(i/6+t*1.4)%1,a=-PI/2+(i-2.5)*.42;c.fillStyle=`rgba(160,220,255,${(1-k)*e})`;ell(c,16+cos(a)*(100+k*60),-20+sin(a)*(110+k*40),4,7,a+PI/2);c.fill()}
   if(s.pf>0){const k=1-s.pf/2.2;for(let i=0;i<3;i++){const x=20+i*9+sin(k*8+i)*8,y=34+i*7-k*36,r=(6-i)*(1+k);c.fillStyle=`rgba(190,235,255,${.22*s.pf/2.2})`;ell(c,x,y,r,r);c.fill();c.strokeStyle=`rgba(225,248,255,${s.pf/2.2})`;c.lineWidth=2;c.stroke()}tx(c,'噗……',128,-HH*.42-k*14,30,'#e8f6ff')}
   // 紅鈕
   const dn=on?8:0;c.fillStyle='rgba(0,0,0,.35)';ell(c,bx,by+28,56,14);c.fill();S.blob(c,[[bx-52,by+12],[bx-44,by-4],[bx+44,by-4],[bx+52,by+12],[bx+44,by+30],[bx-44,by+30]],true);c.fillStyle=lg(c,0,by-4,0,by+30,['#e8edf2','#94a2b2','#4b5768']);c.fill();c.fillStyle='#6e0e18';ell(c,bx,by+2,34,13);c.fill();c.fillRect(bx-34,by-18+dn,68,20-dn);c.fillStyle=rg(c,bx,by-18+dn,36,['#ff9a88','#f03a3a','#b0141f'],-10,-4);ell(c,bx,by-18+dn,34,13);c.fill();c.fillStyle='rgba(255,255,255,.65)';ell(c,bx-11,by-22+dn,10,3);c.fill();tx(c,'噴墨',bx,by+17,17,'#fff');snow(c,t,26)})}],
 src:[{t:'英國自然史博物館',u:'https://nhm.ac.uk/discover/what-is-a-dumbo-octopus.html'},{t:'美國 BOEM：Dumbo Octopus',u:'https://www.boem.gov/newsroom/ocean-science-news/dumbo-octopus-whimsical-survivor-deep'},{t:'Wikipedia：Grimpoteuthis',u:'https://en.wikipedia.org/wiki/Grimpoteuthis'}]});
})();
