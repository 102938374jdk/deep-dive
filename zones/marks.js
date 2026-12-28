// 深度標尺：人類與物理的對照（24 個）
(function(){
const {sin,cos,PI}=Math,R=SEA.rnd,L=SEA.lerp;
// ---- 厚塗小工具 ----
const lg=(c,x0,y0,x1,y1,cs)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g};
const V=(c,y0,y1,cs)=>lg(c,0,y0,0,y1,cs), H=(c,x0,x1,cs)=>lg(c,x0,0,x1,0,cs);
const RG=(c,x,y,r,cs)=>{const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g};
const poly=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()};
const line=(c,p,w,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
const oval=(c,x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=f;c.fill()};
// 筆觸：固定亂數，不閃
const brush=(c,sd,n,x0,y0,x1,y1,len,w,col,ang=0)=>{c.strokeStyle=col;c.lineCap='round';for(let i=0;i<n;i++){const x=L(x0,x1,R(sd+i)),y=L(y0,y1,R(sd+i+50.3)),l=len*(.5+R(sd+i+90.7)),a=ang+(R(sd+i+31.1)-.5)*.35;
 c.lineWidth=w*(.5+R(sd+i+7.7));c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l*.5,y+sin(a)*l*.5+w*.6,x+cos(a)*l,y+sin(a)*l);c.stroke()}};
// 形體：填色→裁切→內部上色→同色系深邊
const form=(c,path,fill,edge,inner,ew=2.4)=>{path();c.fillStyle=fill;c.fill();c.save();path();c.clip();if(inner)inner();path();c.strokeStyle=edge;c.lineWidth=ew;c.lineJoin='round';c.stroke();c.restore()};
const blob=(c,p)=>()=>SEA.blob(c,p,true), pl=(c,p)=>()=>poly(c,p);
const rr=(c,x,y,w,h,r)=>()=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const circ=(c,x,y,r)=>()=>{c.beginPath();c.arc(x,y,r,0,7)};
// 漸細肢體
const limb=(c,a,b,d,w0,w1,cs)=>{const l=[],r=[];for(let i=0;i<=8;i++){const k=i/8,u=1-k,x=u*u*a[0]+2*u*k*b[0]+k*k*d[0],y=u*u*a[1]+2*u*k*b[1]+k*k*d[1];
 let dx=2*u*(b[0]-a[0])+2*k*(d[0]-b[0]),dy=2*u*(b[1]-a[1])+2*k*(d[1]-b[1]);const m=Math.hypot(dx,dy)||1,w=L(w0,w1,k)/2*(1+.14*sin(k*PI*2));dx/=m;dy/=m;l.push([x-dy*w,y+dx*w]);r.push([x+dy*w,y-dx*w])}
 const p=l.concat(r.reverse()),y0=Math.min(a[1],d[1])-w0*.6,y1=Math.max(a[1],d[1])+w0*.6;form(c,blob(c,p),V(c,y0,y1,cs),cs[cs.length-1],null,1.4)};
const bubbles=(c,t,x,y,n,h,sd,r=3)=>{for(let i=0;i<n;i++){const k=(t*(.16+.1*R(sd+i))+R(sd+i+9))%1,q=r*(.5+R(sd+i+3))*(.6+k*.7),X=x+sin(t*2+i*2.1)*3*k+(R(sd+i+5)-.5)*10*k,Y=y-k*h;
 c.globalAlpha=(1-k)*.8;c.beginPath();c.arc(X,Y,q,0,7);c.fillStyle='rgba(190,232,245,.28)';c.fill();c.strokeStyle='rgba(225,246,255,.9)';c.lineWidth=.8;c.stroke();oval(c,X-q*.35,Y-q*.35,q*.25,q*.25,'#fff')}c.globalAlpha=1};
const beam=(c,x,y,a,len,sp,rgb,al)=>{const g=c.createRadialGradient(x,y,0,x,y,len);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(.4,`rgba(${rgb},${al*.35})`);g.addColorStop(1,`rgba(${rgb},0)`);
 for(const s of [1,.6]){c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.arc(x,y,len,a-sp*s,a+sp*s);c.closePath();c.fill()}};
const silt=(c,y,sd,cs)=>{const p=[[-100,y+4]];for(let i=1;i<10;i++)p.push([-100+i*20,y-3+R(sd+i)*5]);p.push([100,y+4],[78,y+13],[20,y+17],[-40,y+16],[-82,y+12]);
 form(c,blob(c,p),V(c,y-4,y+17,cs),cs[2],()=>{brush(c,sd,16,-95,y,80,y+12,18,1.6,'rgba(255,246,214,.22)');brush(c,sd+40,12,-90,y+6,80,y+16,16,2,'rgba(20,24,34,.25)')},1.5)};
const SUIT=['#5d7284','#2b3b4a','#131c27'],SKIN=['#ffdcb8','#e9ab82','#b06d50'];
// 人：頭朝右，水平。o:{suit,tank,fins,bare,armF,armB,kick}
const person=(c,t,o)=>{const s=o.suit||SUIT,k=sin(t*(o.sp||2.4))*(o.kick==null?9:o.kick);
 const leg=(d,q)=>{const kx=-42,ky=1+q*.55+d,fx=-74,fy=2+q*1.2+d;limb(c,[-12,d],[kx,ky-2],[fx,fy],17,7.5,s);
  if(o.fins)form(c,blob(c,[[fx+6,fy-4],[fx-10,fy-6+q*.2],[-100,fy-6+q*.7],[-101,fy+5+q*.7],[fx-10,fy+6+q*.2],[fx+4,fy+4]]),V(c,fy-8,fy+8,o.finc||['#ffd25e','#e08a1e','#8a4310']),'#7a3b0e',()=>{for(let i=0;i<3;i++)line(c,[[fx-4,fy-2+i*2],[-99,fy-4+i*4+q*.7]],.8,'rgba(255,240,190,.5)')},1.4);
  else limb(c,[fx+3,fy],[fx-6,fy],[fx-15,fy+3],7,4.5,o.bare?SKIN:s)};
 const arm=(p,d)=>{limb(c,[38,d],p[0],p[1],11,6.5,s);oval(c,p[1][0]+1.5,p[1][1],4.6,3.6,o.glove||SKIN[1])};
 if(o.armB)arm(o.armB,-4);leg(-3,-k);leg(3,k);
 if(o.tank)o.tank(c);
 form(c,blob(c,[[-28,-7],[-18,-11],[4,-9],[26,-13],[44,-11],[51,-4],[50,5],[40,12],[18,11],[-6,9],[-20,12],[-29,8]]),V(c,-14,13,s),s[2],()=>{brush(c,3,9,-16,-10,30,-4,14,2.2,'rgba(200,226,240,.28)');brush(c,8,8,-16,5,34,11,14,2.4,'rgba(5,10,18,.35)');if(o.stripe){line(c,[[-18,1],[20,2],[48,0]],2.6,o.stripe)}},1.6);
 if(o.tank2)o.tank2(c);
 limb(c,[46,-1],[52,-2],[57,-2],11,10,s);
 form(c,blob(c,[[54,-9],[63,-13],[73,-11],[78,-3],[77,4],[71,10],[61,10],[54,5]]),V(c,-13,10,s),s[2],()=>brush(c,5,4,56,-11,66,-8,9,2,'rgba(210,235,245,.4)'),1.4);
 form(c,blob(c,[[68,-8],[75,-8],[79,-2],[78,5],[72,9],[67,4]]),V(c,-8,9,SKIN),'#a5654a',null,1);
 form(c,blob(c,[[67,-8],[77,-9],[82,-4],[80,2],[69,2]]),lg(c,68,-9,80,3,['#e9fbff','#6fb8cf','#1f5970']),o.maskc||'#20262e',()=>{oval(c,75.5,-2.6,1.7,2.2,'#1b1a22');oval(c,76.2,-3.4,.6,.7,'#fff');line(c,[[70,-7],[73,-1]],1.3,'rgba(255,255,255,.75)')},2);
 if(o.reg){form(c,rr(c,75,3,8,7,2.5),V(c,3,10,['#9aa7b2','#4b5661','#1d242c']),'#141a20',null,1)}
 if(o.armF)arm(o.armF,5)};
const tankAt=(c,x,y,l,h,cs)=>form(c,rr(c,x,y,l,h,h/2),V(c,y,y+h,cs),cs[2],()=>{line(c,[[x+5,y+h*.27],[x+l-7,y+h*.27]],h*.13,'rgba(255,255,255,.55)');line(c,[[x+l*.35,y],[x+l*.35,y+h]],2,'rgba(20,20,30,.5)');line(c,[[x+l*.7,y],[x+l*.7,y+h]],2,'rgba(20,20,30,.5)')},1.4);
const rope=(c,x,y0,y1,t,a=1)=>{c.beginPath();for(let y=y0;y<=y1;y+=8){const X=x+sin(y*.03+t)*a;y==y0?c.moveTo(X,y):c.lineTo(X,y)}c.lineWidth=2.6;c.strokeStyle='#8c7a58';c.stroke();c.lineWidth=1.1;c.strokeStyle='#f3e4b8';c.setLineDash([3,3]);c.stroke();c.setLineDash([])};
const M=(id,depth,name,p,len,side,src,draw,glow)=>SEA.mark({id,depth,name,p,len,side,draw,glow,src:src.map(([t,u])=>({t,u}))});
const rust=(c,sd,n,x0,y0,x1,y1,l=9)=>{brush(c,sd,n,x0,y0,x1,y1,l,2,'rgba(196,98,44,.55)',PI/2);brush(c,sd+20,n>>1,x0,y0,x1,y1,l*.7,1.5,'rgba(244,166,92,.5)',PI/2)};
const port=(c,x,y,r,f='#17242e')=>{oval(c,x,y,r*1.35,r*1.35,'#6d7780');oval(c,x-.3*r,y-.3*r,r*1.1,r*1.1,'#c6d0d4');oval(c,x,y,r,r,f);oval(c,x-r*.3,y-r*.35,r*.3,r*.22,'rgba(255,255,255,.85)')};

// 1 海女
M('haenyeo',10,'濟州海女','韓國濟州海女不背氣瓶，一口氣憋一分鐘，潛到約 10 公尺採海鮮。有人八十多歲還在下水。',190,'left',
[['UNESCO 非物質文化遺產：濟州海女文化','https://ich.unesco.org/en/RL/culture-of-jeju-haenyeo-women-divers-01068']],(c,t)=>{
 const b=sin(t*1.3)*2;line(c,[[-46,-38+b],[-30,-12],[-6,0]],1.6,'#e8d7a2');
 // 網袋
 form(c,blob(c,[[-70,-40+b],[-44,-40+b],[-38,-18+b],[-48,-2+b],[-66,-2+b],[-77,-18+b]]),V(c,-40,0,['rgba(120,150,96,.85)','rgba(66,104,78,.85)','rgba(28,58,56,.9)']),'#234a44',()=>{
  oval(c,-64,-10+b,8,6,'#b5613c');oval(c,-66,-12+b,4,2.4,'#eaa274');oval(c,-50,-9+b,8,6,'#6b5a78');oval(c,-52,-11+b,4,2,'#b9a5c4');oval(c,-57,-17+b,7,5,'#c98d4a');
  for(let i=-6;i<8;i++){line(c,[[-90+i*8,-44+b],[-60+i*8,2+b]],.8,'rgba(232,240,196,.55)');line(c,[[-50+i*8,-44+b],[-80+i*8,2+b]],.8,'rgba(232,240,196,.55)')}},1.6);
 form(c,circ(c,-57,-52+b,21),RG(c,-57,-52+b,22,['#ffe3a4','#ff9838','#d9541a','#8f2c12']),'#8a2a10',()=>{brush(c,2,8,-74,-66+b,-52,-56+b,12,2.4,'rgba(255,244,200,.4)',-.4);line(c,[[-79,-49+b],[-57,-44+b],[-36,-49+b]],2,'rgba(255,238,190,.75)');line(c,[[-60,-74+b],[-57,-44+b],[-57,-30+b]],2,'rgba(255,238,190,.6)')});
 c.save();c.translate(6,20);c.rotate(.42);c.scale(.94,.94);
 person(c,t,{bare:1,glove:'#f2f0e4',stripe:'#e8673c',maskc:'#d8dde0',armB:[[56,-24],[74,-22]],armF:[[58,24],[86,20]]});
 line(c,[[84,20],[104,15]],3.2,'#8b979f');line(c,[[86,18.6],[103,14.4]],1.1,'#f4fbff');c.restore();bubbles(c,t,82,28,5,60,4,2.2)});

// 2 休閒潛水上限
M('recreational',40,'休閒潛水的底線','帶著氣瓶出去玩，最深就到 40 公尺。這裡吸進的空氣，密度是水面的五倍，呼吸會變費力。',210,'right',
[['NAUI：Understanding Recreational Limits','https://www.naui.org/understanding-recreational-limits/']],(c,t)=>{c.save();c.rotate(.1+sin(t*.8)*.03);
 person(c,t,{fins:1,reg:1,stripe:'#35b7c4',tank:c=>tankAt(c,-14,-27,56,16,['#fff3a8','#f0b428','#96590f']),armB:null,armF:[[52,26],[72,20]]});
 line(c,[[42,-19],[62,-24],[80,-14],[81,4]],3,'#232b33');line(c,[[42,-20],[62,-25],[78,-16]],1,'#8fa0ad');
 form(c,rr(c,70,14,16,9,3),V(c,14,23,['#ff9b6b','#d8432b','#7b1a18']),'#6b1614',null,1.2);c.restore();bubbles(c,t,82,2,9,78,11,4)},
(c,t)=>beam(c,84,27,.2,60,.2,'255,240,190',.3));

// 3 台灣海峽
M('taiwan-strait',60,'台灣海峽的底','台灣和福建之間的海峽其實很淺，平均只有五、六十公尺，差不多是二十層的公寓大樓。',230,'left',
[['Frontiers in Marine Science 2024（平均約 50 公尺）','https://www.frontiersin.org/articles/10.3389/fmars.2024.1368181/full'],['臺大典藏：台灣海峽沙脊研究（平均約 60 公尺）','https://scholars.lib.ntu.edu.tw/bitstreams/943b397a-5927-493f-b5be-2c55a4bbd5b0/download']],(c,t)=>{
 silt(c,82,31,['#ecd39a','#b98f5e','#5d4a44']);
 form(c,pl(c,[[26,-88],[44,-80],[44,86],[26,88]]),V(c,-88,88,['#a97c66','#7c5a58','#40364a']),'#3b2c3c',()=>brush(c,3,12,27,-80,34,70,20,2,'rgba(30,20,40,.25)',PI/2));
 form(c,pl(c,[[-36,-88],[27,-88],[27,88],[-36,88]]),V(c,-88,88,['#ffe6bd','#e2ab80','#8d6468']),'#6d4650',()=>{brush(c,13,20,-36,-86,22,80,20,3,'rgba(255,246,220,.22)',PI/2);
  for(let r=0;r<20;r++){const y=-84+r*8.4;for(let k=0;k<4;k++){const x=-32+k*14.5,on=R(r*4+k)>.62;c.fillStyle=on?'#ffe07a':'#3e6478';c.fillRect(x,y,9.5,5);c.fillStyle=on?'#fff6c8':'#86b4c0';c.fillRect(x,y,4,2);
   if(R(r*7+k+3)>.5){c.fillStyle='rgba(74,62,72,.9)';for(let j=0;j<5;j++)c.fillRect(x-1+j*2.6,y+1.5,.7,4.5);c.fillRect(x-1.5,y+5.5,12.5,1)}}c.fillStyle='rgba(120,72,70,.4)';c.fillRect(-36,y+6.6,63,1)}});
 form(c,rr(c,-24,-100,17,13,3),V(c,-100,-87,['#f4fbff','#a9bcc6','#5e6f7c']),'#51606c',()=>line(c,[[-20,-98],[-20,-88]],2,'#fff'),1.4);line(c,[[12,-88],[12,-99],[20,-99]],1.4,'#5a4a58');
 for(let i=0;i<9;i++){const x=((t*9+i*27)%210)-105,y=-46+i%3*13+sin(t+i)*5,w=sin(t*8+i)*2;form(c,blob(c,[[x+7,y],[x,y-3.5],[x-6,y-.5],[x-11,y-4+w],[x-11,y+4+w],[x-6,y+.8],[x,y+3]]),V(c,y-4,y+4,['#4f88a0','#d5ecef','#fff']),'#2c5e74',null,.8);oval(c,x+4,y-.8,.9,.9,'#14222c')}
 for(let i=0;i<7;i++){const x=-94+i*8+(i>3?126:0);line(c,[[x,86],[x+sin(t+i)*3,74],[x+sin(t*1.2+i)*7,60+i%3*5]],3.4,i%2?'#4f8b5b':'#2f6b58')}});

// 4 無蹼自由潛水
M('no-fins',103,'一口氣，不穿蛙鞋','2025 年 5 月，克羅埃西亞的克洛瓦只靠划手踢腿，一口氣潛到 103 公尺再自己游上來。',200,'right',
[['Guinness World Records：無蹼恆重自由潛水','https://www.guinnessworldrecords.com/world-records/freediving-constant-weight-without-fins-men']],(c,t)=>{
 rope(c,22,-100,100,t*.6);c.save();c.translate(-4,0);c.rotate(PI/2+sin(t)*.03);const q=(sin(t*1.5)+1)/2;
 person(c,t,{bare:1,kick:5+4*q,sp:1.5,suit:['#7fc7d6','#25708c','#0f3148'],stripe:'#ffd25e',armB:[[L(60,44,q),-26],[L(96,24,q),L(-8,-34,q)]],armF:[[L(60,44,q),28],[L(96,24,q),L(10,38,q)]]});c.restore();
 form(c,rr(c,15,86,14,12,3),V(c,86,98,['#fff','#e7d9c0','#8d8170']),'#6d5e50',()=>{c.fillStyle='#e2512f';c.fillRect(15,90,14,4)},1.2)});

// 5 200 公尺
M('last-photosynthesis',200,'植物在這裡停工','海面下 200 公尺，陽光只剩極少一點，光合作用做不下去。再往下，沒有植物能靠光吃飯。',180,'left',
[['NOAA National Ocean Service：How far does light travel in the ocean?','https://oceanservice.noaa.gov/facts/light_travel.html']],(c,t)=>{
 for(let i=0;i<5;i++){const x=-62+i*28+sin(t*.5+i)*5;c.fillStyle=V(c,-100,50,['rgba(170,232,240,0)','rgba(150,220,234,.3)','rgba(110,190,214,.12)','rgba(80,150,190,0)']);poly(c,[[x-4,-100],[x+9,-100],[x+24-i*5,54],[x-10-i*5,54]]);c.fill()}
 const s=sin(t*.9)*3;
 const leaf=(x,y,a,l,cs)=>{c.save();c.translate(x,y);c.rotate(a+sin(t*.9+x)*.06);form(c,blob(c,[[0,0],[l*.3,-l*.24],[l*.72,-l*.2],[l,0],[l*.7,l*.18],[l*.3,l*.2]]),lg(c,0,-l*.2,l*.4,l*.3,cs),cs[2],()=>{line(c,[[0,0],[l*.5,-1],[l,0]],1.3,'rgba(255,250,190,.65)');for(let i=1;i<5;i++){line(c,[[l*i*.18,-.5],[l*(i*.18+.12),-l*.16]],.7,'rgba(255,250,190,.4)');line(c,[[l*i*.18,0],[l*(i*.18+.12),l*.14]],.7,'rgba(255,250,190,.4)')}},1.6);c.restore()};
 c.beginPath();c.moveTo(0,42);c.bezierCurveTo(-6,0,-4,-44,28+s,-46);c.quadraticCurveTo(48+s,-46,50+s,-24);c.lineWidth=6;c.strokeStyle='#3f6a3a';c.stroke();c.lineWidth=2.4;c.strokeStyle='#a9c265';c.stroke();
 const G=['#c9e07a','#6c9b45','#2d5636'],Y=['#fbe08a','#c79a3c','#6d4a24'];
 leaf(-4,16,PI*.86,42,G);leaf(-2,4,.35,40,G);leaf(-3,-16,PI*.78,46,G);leaf(6,-34,.75,38,Y);leaf(12,-42,PI*.95,30,Y);leaf(50+s,-26,1.75,34,Y);leaf(48+s,-32,.7,30,Y);
 const k=(t*.12)%1;c.save();c.globalAlpha=1-k;leaf(62+sin(t)*8,10+k*50,1+sin(t)*.6,20,Y);c.restore();
 form(c,pl(c,[[-33,46],[33,46],[25,92],[-25,92]]),H(c,-33,33,['#f2a071','#c65f3b','#6b2a26']),'#5e2422',()=>{brush(c,6,9,-28,54,-6,86,14,2.6,'rgba(255,224,180,.35)',PI/2);brush(c,16,8,8,54,28,86,14,3,'rgba(50,14,24,.3)',PI/2)});
 form(c,rr(c,-38,36,76,14,4),H(c,-38,38,['#ffbd8e','#d9714a','#7c3329']),'#6b2a26',()=>line(c,[[-34,39],[20,39]],2,'rgba(255,240,214,.6)'));oval(c,0,37,31,4,'#3a2622')});

// 6 無限制
M('no-limits',253,'跟著重物往下沉','2012 年尼奇靠加重的滑橇沉到 253 公尺，之後患了嚴重減壓症。這個項目太危險，如今已不再列入正式紀錄。',190,'right',
[['Guinness：最深無限制自由潛水','https://www.guinnessworldrecords.com/world-records/673884-deepest-no-limit-freedive-male'],['History：尼奇的 253 公尺','https://www.history.com/articles/freediver-herbert-nitsch-deepest-freedive']],(c,t)=>{const v=sin(t*7)*.7;rope(c,34,-100,100,t,.4);
 c.save();c.translate(v,0);
 // 流線
 for(let i=0;i<7;i++){const k=(t*.9+i/7)%1,x=-46+R(i+2)*100;c.globalAlpha=.4*(1-k);line(c,[[x,40-k*130],[x,66-k*130]],1.4,'#d6f0fa')}c.globalAlpha=1;
 c.save();c.translate(2,-6);c.rotate(PI/2+.05);c.scale(.86,.86);person(c,t,{kick:2,suit:['#ffb27a','#c04b30','#4c1a26'],stripe:'#fff0cf',armB:[[60,-28],[92,-26]],armF:[[56,22],[90,2]]});c.restore();
 form(c,rr(c,-16,72,62,7,3.5),V(c,72,79,['#f1f6f8','#8b9aa4','#3c4852']),'#2f3942',null,1.3);
 form(c,rr(c,27,40,13,38,4),H(c,27,40,['#f1f6f8','#8b9aa4','#3c4852']),'#2f3942',null,1.3);
 form(c,blob(c,[[20,78],[47,78],[53,88],[48,98],[34,102],[19,98],[14,88]]),RG(c,34,88,21,['#dfe7ea','#82909a','#3a434e','#1d232c']),'#171c24',()=>brush(c,9,6,18,80,34,92,9,2,'rgba(255,255,255,.3)',1));c.restore();bubbles(c,t,-6,60,6,140,22,2.6)});

// 7 332
M('deepest-scuba',332,'水肺潛水的極限','2014 年埃及的賈柏在紅海潛到 332.35 公尺。下去花約 12 分鐘，慢慢減壓回到水面將近 15 小時。',210,'left',
[['Guinness World Records：最深水肺潛水','https://www.guinnessworldrecords.com/world-records/deepest-scuba-dive-male'],['Guinness：2014 年報導','https://www.guinnessworldrecords.com/news/2014/9/ahmed-gabr-breaks-record-for-deepest-scuba-dive-at-more-than-1000-feet-60537.html']],(c,t)=>{c.save();c.rotate(.42+sin(t*.7)*.03);
 person(c,t,{fins:1,reg:1,suit:['#667483','#27303d','#0e131c'],finc:['#6e7d8b','#2c3643','#10151d'],stripe:'#d8432b',
  tank:c=>{tankAt(c,-20,-40,58,15,['#dbe6ea','#8093a0','#36434f']);tankAt(c,-18,-27,60,17,['#ffffff','#a9bac4','#475663'])},
  tank2:c=>{tankAt(c,-26,9,56,14,['#a8f0b4','#3c9a5c','#143f34']);tankAt(c,-20,22,54,14,['#ffe08a','#d99220','#6d3c12'])},armF:[[60,24],[84,16]]});
 line(c,[[40,-32],[62,-34],[80,-18],[82,4]],3,'#1b222a');line(c,[[34,16],[60,20],[78,10]],2.6,'#1b222a');
 form(c,rr(c,82,11,14,9,3),V(c,11,20,['#fff','#97a6b0','#3a4650']),'#28323a',null,1.2);c.restore();bubbles(c,t,72,36,9,120,41,3.6)},
(c,t)=>{c.save();c.rotate(.42+sin(t*.7)*.03);beam(c,96,15.5,.06,120,.2,'205,236,255',.65);SEA.glowDot(c,96,15.5,13,'235,248,255',1);SEA.glowDot(c,72,-13,7,'235,248,255',.7);c.restore()});

// 8 台北 101 倒放
M('taipei101',508,'倒過來的台北 101','把 508 公尺高的台北 101 倒插進海裡，塔尖剛好戳到這裡。',330,'right',
[['The Skyscraper Center：TAIPEI 101','https://www.skyscrapercenter.com/building/taipei-101/117']],(c,t)=>{c.save();c.rotate(sin(t*.6)*.008);c.scale(1,-1);
 const T=['#c8f4e6','#4fa79a','#174b55'],lit=(x0,x1,y,n,sd)=>{for(let i=0;i<n;i++){const x=L(x0,x1,(i+.5)/n);c.fillStyle=R(sd+i)>.6?'rgba(255,226,130,.95)':'rgba(16,58,70,.5)';c.fillRect(x-1,y,1.9,1.7)}};
 form(c,pl(c,[[-36,100],[36,100],[33,86],[-33,86]]),H(c,-36,36,['#e9f2ea','#93aaa6','#3d5560']),'#33474f',()=>{lit(-33,33,90,18,3);lit(-33,33,95,18,33)},1.4);
 form(c,pl(c,[[-23,88],[23,88],[16,46],[-16,46]]),H(c,-23,23,T),'#123e48',()=>{for(let r=0;r<10;r++)lit(-20+r*.5,20-r*.5,82-r*4,11,r*13);line(c,[[-17,86],[-12,48]],2,'rgba(240,255,250,.4)')},1.4);
 for(let k=0;k<8;k++){const y=46-k*12.6,a=13.5,b=18;form(c,pl(c,[[-a,y],[a,y],[b,y-11],[-b,y-11]]),H(c,-b,b,T),'#123e48',()=>{for(let r=0;r<3;r++)lit(-14,14,y-3.4-r*3,10,k*31+r*11);line(c,[[-11,y],[-14,y-11]],1.8,'rgba(240,255,250,.5)');c.fillStyle='rgba(6,34,46,.35)';c.fillRect(-20,y-2,40,2)},1.2);
  c.fillStyle=H(c,-20,20,['#f4fff9','#8fcabb','#2b6468']);c.fillRect(-b-1.2,y-12.6,b*2+2.4,1.9);oval(c,0,y-10,2.4,2.4,'#e8c65c');oval(c,-.6,y-9.4,.9,.9,'#fff6cc')}
 form(c,pl(c,[[-11,-55],[11,-55],[8,-64],[-8,-64]]),H(c,-11,11,T),'#123e48',null,1.2);form(c,pl(c,[[-6.5,-64],[6.5,-64],[4,-73],[-4,-73]]),H(c,-7,7,T),'#123e48',null,1.2);
 form(c,pl(c,[[-2.6,-73],[2.6,-73],[.7,-100],[-.7,-100]]),H(c,-3,3,['#fff','#a9bcc2','#44565f']),'#44565f',null,.6);c.restore();bubbles(c,t,-26,60,5,60,61,2);bubbles(c,t,27,76,4,60,66,2)},
(c,t)=>{SEA.glowDot(c,0,99,9,'255,150,110',.5+.4*sin(t*2.4));for(let k=0;k<8;k++)SEA.glowDot(c,0,-46+k*12.6+5,13,'255,214,120',.16)});

// 9 潛水球
M('bathysphere',923,'鐵球裡的兩個人','1934 年，畢比和巴頓縮在直徑不到一公尺半的鋼球裡，被一條纜繩吊到 923 公尺，親眼看深海。',170,'left',
[['Guinness：首次深海下潛','https://www.guinnessworldrecords.com/world-records/103457-first-deep-ocean-dive'],['Linda Hall Library：巴頓與潛水球','https://www.lindahall.org/about/news/scientist-of-the-day/frederick-otis-barton-jr/']],(c,t)=>{c.save();c.rotate(sin(t*.8)*.035);
 line(c,[[0,-100],[0,-56]],5,'#3a434b');for(let y=-99;y<-56;y+=5)line(c,[[-2,y],[2,y+3]],1.3,'#b9c5cb');line(c,[[7,-100],[9,-70],[22,-44]],3,'#1f252b');
 form(c,rr(c,-13,-66,26,22,6),H(c,-13,13,['#d6e2e4','#7a8d96','#2f3e49']),'#26323b',null,1.6);
 for(const s of [-1,1])form(c,pl(c,[[s*26,48],[s*46,44],[s*58,92],[s*20,92]]),V(c,44,92,['#9a7350','#66452f','#2a1c1c']),'#241818',()=>brush(c,4+s,6,s*40-14,50,s*40+8,88,14,2,'rgba(240,200,150,.3)',PI/2));
 form(c,circ(c,0,4,56),RG(c,0,4,58,['#f0f6ee','#a9bdb9','#5f7d86','#2b4350','#152632']),'#122029',()=>{brush(c,7,22,-44,-42,4,-4,18,4,'rgba(255,255,246,.17)',-.6);brush(c,27,20,0,20,40,56,18,5,'rgba(8,20,32,.24)',-.6);rust(c,60,12,-46,20,44,48,11)});
 for(let i=0;i<10;i++){const a=i/10*PI*2;oval(c,-26+cos(a)*17,14+sin(a)*19,2.3,2.3,'#24343e');oval(c,-26.6+cos(a)*17,13.4+sin(a)*19,1,1,'#dbe8e8')}
 c.beginPath();c.ellipse(-26,14,13,15,0,0,7);c.strokeStyle='rgba(18,34,44,.7)';c.lineWidth=2;c.stroke();oval(c,-29,8,5,3,'rgba(255,255,255,.3)');
 for(const [x,y,r] of [[14,-6,11],[40,-2,8]]){oval(c,x,y,r+5,r+5,'#23323c');oval(c,x-1,y-1,r+3.6,r+3.6,'#98acb0');oval(c,x,y,r,r,'#ffd98a')}
 // 探頭看的人
 c.save();circ(c,14,-6,11)();c.clip();oval(c,14,-1,7.6,9,SKIN[1]);oval(c,14,-10,8.5,5,'#5d3a26');oval(c,11.4,-2.6,1.3,1.7,'#1c1512');oval(c,17,-2.6,1.3,1.7,'#1c1512');oval(c,11.8,-3.2,.5,.5,'#fff');oval(c,17.4,-3.2,.5,.5,'#fff');oval(c,14.2,3.2,1.7,1.9,'#6e2e25');c.restore();
 c.restore();bubbles(c,t,-40,-20,4,60,81,2)},
(c,t)=>{c.save();c.rotate(sin(t*.8)*.035);beam(c,42,-2,.06,125,.24,'255,232,160',.6);SEA.glowDot(c,40,-2,20,'255,226,150',.9);SEA.glowDot(c,14,-6,24,'255,206,120',.45);c.restore()});

// 10 1000 公尺
M('sunlight-end',1000,'陽光關燈的地方','就算水很清、條件剛好，陽光最多也只走到約 1,000 公尺。從這裡往下，亮光都得自己帶。',150,'right',
[['NOAA National Ocean Service：How far does light travel in the ocean?','https://oceanservice.noaa.gov/facts/light_travel.html']],(c,t)=>{c.save();c.translate(0,-100);c.rotate(sin(t*.9)*.05);c.translate(0,100);
 line(c,[[0,-100],[0,-42]],4,'#2a3138');line(c,[[-1,-100],[-1,-42]],1.2,'#8c9aa5');
 form(c,pl(c,[[-13,-44],[13,-44],[18,-16],[-18,-16]]),H(c,-18,18,['#f3d58c','#a87a34','#4a2f1c']),'#3f2818',()=>{for(let i=0;i<4;i++)line(c,[[-20,-38+i*7],[20,-35+i*7]],2,'rgba(60,34,16,.55)');line(c,[[-9,-42],[-12,-18]],2.5,'rgba(255,250,214,.6)')});
 form(c,blob(c,[[-15,-17],[15,-17],[20,0],[42,28],[44,58],[26,82],[0,90],[-26,82],[-44,58],[-42,28],[-20,0]]),RG(c,0,40,64,['rgba(226,244,244,.8)','rgba(130,176,186,.55)','rgba(60,98,120,.6)','rgba(24,48,70,.8)']),'rgba(150,196,206,.8)',()=>{
  line(c,[[-6,-16],[-9,16],[-15,36]],2,'#64727a');line(c,[[6,-16],[9,16],[15,36]],2,'#64727a');
  const p=[];for(let i=0;i<=12;i++)p.push([-15+i*2.5,36+(i%2?-5:4)+(i>6&&i<9?4:0)]);line(c,p,2.2,'#ffb35c');oval(c,0,78,28,8,'rgba(20,40,56,.35)');
  brush(c,5,6,-34,24,-26,52,20,4,'rgba(255,255,255,.4)',PI/2);c.beginPath();c.moveTo(25,26);c.quadraticCurveTo(40,48,25,68);c.lineWidth=3.4;c.strokeStyle='rgba(255,255,255,.3)';c.stroke()},2);c.restore()},
(c,t)=>{c.save();c.translate(0,-100);c.rotate(sin(t*.9)*.05);c.translate(0,100);const a=.35+.22*sin(t*1.1)+.08*sin(t*5.3);SEA.glowDot(c,0,36,60,'255,150,60',a*.55);SEA.glowDot(c,0,36,20,'255,196,110',a+.2);c.restore()});

// 11 阿爾文號 1977
M('alvin-vents',2500,'阿爾文號撞見綠洲','1977 年，一群地質學家在加拉巴哥附近 2,500 公尺深找熱泉，意外看到成堆的白色大蛤。船上沒有生物學家。',240,'left',
[['WHOI：1977 Astounding Discoveries','https://www.whoi.edu/feature/history-hydrothermal-vents/discovery/1977.html'],['WHOI Oceanus：第一次看見那些動物','https://www.whoi.edu/oceanus/feature/nothing-could-diminish-the-excitement-of-seeing-the-animals-for-the-first-time']],(c,t)=>{
 silt(c,66,71,['#8d8a86','#565560','#2a2b3a']);for(let i=0;i<13;i++){const x=22+R(i+4)*66,y=61+R(i+8)*12,r=5+R(i)*3;c.save();c.translate(x,y);c.rotate(R(i+1)*2-1);form(c,blob(c,[[-r,2],[-r*.5,-r*.6],[r*.5,-r*.6],[r,2],[0,r*.5]]),V(c,-r,r,['#fffdf0','#d9cfb8','#8c8478']),'#7a7068',()=>{line(c,[[-r*.6,1],[r*.6,1]],.8,'rgba(120,100,90,.7)')},1);c.restore()}
 c.save();c.translate(-10,sin(t)*2.5);
 form(c,rr(c,-34,33,66,6,3),V(c,33,39,['#9fb0b8','#56656f','#222c35']),'#1c252d',null,1.2);line(c,[[-24,24],[-26,34]],4,'#55636c');line(c,[[24,26],[24,34]],4,'#55636c');
 form(c,blob(c,[[-88,-6],[-66,-20],[-20,-26],[30,-26],[50,-16],[54,2],[46,20],[20,28],[-30,26],[-66,14],[-86,4]]),V(c,-28,28,['#ffffff','#d8e2e6','#8fa3b0','#4a5d6e']),'#3d4f5e',()=>{brush(c,3,16,-74,-20,30,-8,24,3.4,'rgba(255,255,255,.55)');brush(c,23,16,-74,8,34,26,22,4,'rgba(34,54,76,.22)');line(c,[[-22,-28],[-24,28]],1.2,'rgba(50,70,86,.5)');line(c,[[14,-28],[12,30]],1.2,'rgba(50,70,86,.5)');SEA.text(c,'ALVIN',-4,2,11,'#f4fbff')});
 form(c,blob(c,[[-14,-26],[-12,-52],[-4,-57],[18,-57],[24,-50],[26,-26]]),H(c,-14,26,['#ff9a78','#e0402c','#8c1a1e']),'#7a171b',()=>{brush(c,8,7,-10,-54,8,-32,14,3,'rgba(255,226,200,.4)',PI/2);SEA.text(c,'≈',5,-40,10,'#fff')});
 form(c,pl(c,[[-86,-26],[-72,-26],[-68,-4],[-68,6],[-86,22]]),V(c,-26,22,['#ff9a78','#d83a2a','#7a171b']),'#6d1418',null,1.4);
 c.save();c.translate(-91,-2);const p=Math.abs(cos(t*9))*13+3;oval(c,0,0,3,p,'rgba(190,210,220,.8)');oval(c,0,0,3,3,'#384650');c.restore();
 port(c,42,6,6.5,'#244a5e');port(c,27,14,4,'#244a5e');
 form(c,rr(c,44,-30,13,8,3),V(c,-30,-22,['#e6eef0','#8495a0','#36444e']),'#2a363f',null,1);
 line(c,[[42,24],[60,34],[72,26+sin(t)*3]],4.5,'#5a6872');line(c,[[42,23],[60,33],[72,25+sin(t)*3]],1.5,'#dfe9ec');line(c,[[72,26+sin(t)*3],[80,23+sin(t)*3]],2.6,'#dfe9ec');line(c,[[72,26+sin(t)*3],[79,31+sin(t)*3]],2.6,'#dfe9ec');c.restore()},
(c,t)=>{c.save();c.translate(-10,sin(t)*2.5);beam(c,57,-26,.75,125,.4,'214,240,255',.6);SEA.glowDot(c,57,-26,14,'240,250,255',1);SEA.glowDot(c,42,6,12,'255,220,150',.5);c.restore();SEA.glowDot(c,56,62,48,'150,200,220',.18)});

// 12 耐力號
M('endurance',3008,'耐力號還站得好好的','沙克爾頓的探險船，1915 年被南極海冰壓沉，2022 年在威德爾海找到。船尾的船名還讀得出來。',300,'right',
[['Scientific American：耐力號殘骸尋獲','https://www.scientificamerican.com/article/legendary-shipwreck-of-shackletons-endurance-is-discovered-in-antarctic-waters/']],(c,t)=>{
 silt(c,42,83,['#a8a69a','#66686e','#2e3342']);const W=['#c99a68','#7d5136','#3a2523'];
 // 倒下的桅杆與索具
 limb(c,[-46,8],[-50,-26],[-60,-58],5,3,W);limb(c,[4,6],[6,-24],[2,-44],5.4,3.6,W);limb(c,[2,-42],[30,-34],[66,-8],4,2.4,W);limb(c,[52,4],[56,-10],[60,-26],5,3.4,W);limb(c,[-72,-40],[-56,-46],[-38,-46],2.6,1.6,W);
 for(const p of [[[-60,-56],[-30,-20+sin(t*.6)*2],[0,-42]],[[-60,-56],[-78,-20],[-88,6]],[[2,-42],[20,-10+sin(t*.7)*2],[34,6]],[[60,-24],[76,-8],[94,-2]]]){c.beginPath();c.moveTo(...p[0]);c.quadraticCurveTo(...p[1],...p[2]);c.lineWidth=1.1;c.strokeStyle='rgba(206,186,150,.75)';c.stroke()}
 form(c,blob(c,[[-90,-4],[-78,6],[-30,10],[30,9],[74,2],[98,-10],[90,16],[78,46],[20,52],[-50,52],[-76,46],[-86,24]]),V(c,-8,50,['#b98657','#7a5038','#46302e','#221c28']),'#241a20',()=>{for(let i=0;i<8;i++){c.beginPath();c.moveTo(-90,4+i*6);c.quadraticCurveTo(0,16+i*5.6,98,-4+i*7);c.lineWidth=1.1;c.strokeStyle='rgba(28,16,18,.6)';c.stroke();c.lineWidth=.7;c.strokeStyle='rgba(240,196,140,.35)';c.translate(0,1.2);c.stroke();c.translate(0,-1.2)}brush(c,7,18,-80,8,70,24,18,2.2,'rgba(250,206,150,.28)',.05);brush(c,37,14,-80,30,70,48,18,3,'rgba(10,10,22,.3)')});
 line(c,[[-88,-8],[-76,2],[-30,6],[30,5],[74,-2],[97,-13]],3,'#d2a472');for(let i=0;i<17;i++){const k=i/16,x=-86+k*160,y=1+sin(k*PI)*6-(k>.8?(k-.8)*20:0);line(c,[[x,y],[x,y-7]],1.4,'#a87c55')}line(c,[[-88,-13],[-60,-3],[0,0],[50,-2],[76,-8]],1.5,'#d2a472');
 // 船尾舵輪、船名
 c.save();c.translate(-62,-9);c.beginPath();c.arc(0,0,6,0,7);c.lineWidth=1.8;c.strokeStyle='#e0b47e';c.stroke();for(let i=0;i<8;i++){const a=i*PI/4;line(c,[[0,0],[cos(a)*9,sin(a)*9]],1.1,'#e0b47e')}c.restore();
 c.save();c.translate(-56,17);c.rotate(.05);SEA.text(c,'ENDURANCE',0,0,8,'#ffe9b0');c.restore();
 // 海葵等附著
 for(const [x,y] of [[-20,3],[16,3],[44,1],[-40,3],[70,-4]]){for(let i=0;i<6;i++)line(c,[[x,y],[x-5+i*2+sin(t+i)*.8,y-7]],1.1,'#ffd9c4');oval(c,x,y,3,2.4,'#e8957c')}},
(c,t)=>{const x=sin(t*.35)*50;SEA.glowDot(c,x,8,54,'150,190,210',.2)});

// 13 鐵達尼
M('titanic',3800,'鐵達尼號的船頭','1912 年沉沒的鐵達尼號躺在約 3,800 公尺深，1985 年才被法美團隊找到。',300,'left',
[['NOAA：R.M.S. Titanic','https://noaa.gov/node/10822']],(c,t)=>{
 silt(c,60,91,['#b6a88c','#6b6460','#2f3040']);
 form(c,pl(c,[[-100,-26],[-44,-30],[-44,-14],[-100,-8]]),V(c,-32,-8,['#d9c8ae','#8f7a6c','#463a42']),'#3a2e36',()=>{for(let i=0;i<7;i++)oval(c,-94+i*8,-19,1.8,2.2,'#1c1c26');rust(c,9,12,-98,-28,-46,-14)},1.5);
 form(c,pl(c,[[-100,-42],[-62,-44],[-58,-28],[-100,-25]]),V(c,-44,-25,['#e6d6bc','#9c8676','#50424a']),'#3a2e36',()=>{for(let i=0;i<4;i++){c.fillStyle='#1c1c26';c.fillRect(-96+i*9,-38,5,6)}rust(c,19,9,-98,-42,-62,-28)},1.5);
 limb(c,[-30,-12],[-44,-40],[-78,-54],5,3,['#c9905c','#7d4a30','#36222a']);
 form(c,pl(c,[[-100,-12],[-40,-14],[20,-19],[60,-26],[97,-37],[94,-14],[88,14],[82,42],[78,64],[20,67],[-84,67],[-79,54],[-93,47],[-86,34],[-98,26],[-90,12],[-101,3]]),V(c,-36,66,['#b0785a','#744a42','#43323c','#1f1d2c']),'#1d1822',()=>{
  c.fillStyle=V(c,-34,2,['#e9dac0','#a08874']);poly(c,[[-104,-14],[20,-21],[100,-40],[98,-24],[20,-8],[-104,-2]]);c.fill();
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(-104,10+i*14);c.quadraticCurveTo(20,8+i*14,90,-8+i*17);c.lineWidth=1;c.strokeStyle='rgba(20,12,20,.5)';c.stroke()}
  for(let i=0;i<13;i++){oval(c,-96+i*13,6-(i>8?(i-8)*2.2:0),2,2,'#14141e');oval(c,-96+i*13,20-(i>8?(i-8)*1.6:0),2,2,'#14141e')}
  rust(c,41,46,-100,-12,88,40,16);brush(c,81,18,-96,36,70,60,24,4,'rgba(10,10,26,.3)')});
 // 錨
 oval(c,66,-9,4.5,4,'#120f1a');for(const [w,k] of [[4.2,'#1d1822'],[2,'#c9a07c']]){line(c,[[66,-9],[64,9]],w,k);line(c,[[59,-4],[71,-3]],w,k);c.beginPath();c.moveTo(54,2);c.quadraticCurveTo(56,12,64,11);c.quadraticCurveTo(72,12,75,4);c.lineWidth=w;c.strokeStyle=k;c.stroke()}
 // 欄杆與鐵鏽冰柱
 const y=x=>-14-(x+40)*.045-(x>20?(x-20)*.17:0);for(let i=0;i<=17;i++){const x=-38+i*7.8;line(c,[[x,y(x)-3],[x,y(x)-13]],1.3,'#c58a62')}for(const o of [13,8]){const p=[];for(let i=0;i<=17;i++){const x=-38+i*7.8;p.push([x,y(x)-o])}line(c,p,1.4,'#e0ac80')}
 for(let i=0;i<22;i++){const x=-34+i*6,l=5+R(i+3)*11,s=sin(t*.8+i)*.8;c.beginPath();c.moveTo(x-1.8,y(x)-3);c.quadraticCurveTo(x,y(x)+l*.5,x+s,y(x)+l);c.quadraticCurveTo(x+2,y(x)+l*.4,x+1.9,y(x)-3);c.fillStyle=i%3?'#b45a2c':'#e39152';c.fill()}
 for(let i=0;i<6;i++){const k=(t*.04+i/6)%1;c.globalAlpha=.5*sin(k*PI);oval(c,-90+R(i+7)*180,-80+k*90,1.2,1.2,'#e8f0f2')}c.globalAlpha=1},
(c,t)=>{SEA.glowDot(c,52+sin(t*.4)*22,-8,60,'170,205,215',.2)});

// 14 玉山倒放
M('yushan',3952,'倒過來的玉山','玉山主峰海拔 3,952 公尺，是東北亞第一高峰。倒插進海裡，山頂只到這裡，離海底還遠。',290,'right',
[['中央氣象署玉山氣象站','https://www.cwa.gov.tw/V8/C/A/organ/46755.html']],(c,t)=>{c.save();c.rotate(sin(t*.5)*.008);c.scale(1,-1);
 const O=[[-100,62],[-84,40],[-66,30],[-52,6],[-38,-4],[-26,-28],[-14,-38],[-4,-62],[4,-54],[14,-34],[28,-26],[40,-2],[56,8],[70,32],[88,42],[100,62]];
 form(c,pl(c,O),V(c,-62,62,['#c3cbd2','#7f8894','#56707a','#3c7258','#1f4a3e']),'#1f3340',()=>{
  // 受光面與背光面
  c.fillStyle='rgba(24,34,58,.42)';poly(c,[[-4,-62],[14,-34],[28,-26],[40,-2],[100,62],[22,62],[30,34],[10,16],[14,-6],[0,-26]]);c.fill();
  c.fillStyle='rgba(255,244,220,.28)';poly(c,[[-4,-62],[0,-26],[-12,-10],[-8,14],[-34,34],[-60,62],[-84,40],[-52,6],[-26,-28]]);c.fill();
  for(let i=0;i<34;i++){const k=.1+R(i+2)*.9,x=(R(i+6)-.5)*150*k,y=-50+k*90,q=5+k*13,d=x<0?-1:1;poly(c,[[x,y],[x+d*q*.9,y+q*1.1],[x+d*q*.2,y+q*1.7]]);c.fillStyle=i%2?'rgba(255,250,240,.26)':'rgba(26,36,66,.3)';c.fill();poly(c,[[x,y],[x-d*q*.55,y+q*1.2],[x+d*q*.2,y+q*1.7]]);c.fillStyle='rgba(22,32,60,.24)';c.fill()}
  for(let i=0;i<150;i++){const x=-98+R(i)*196,y=22+R(i+.5)*42-(1-Math.abs(x)/100)*4;const s=3+R(i+3)*3;c.fillStyle=['#2d6449','#458a58','#1d4a3f','#74ab62'][i%4];poly(c,[[x-s*.7,y+s],[x+s*.7,y+s],[x,y-s*1.3]]);c.fill()}
  c.fillStyle='#fbfdff';poly(c,[[-4,-64],[5,-54],[12,-38],[6,-42],[3,-33],[-2,-42],[-7,-32],[-10,-41],[-17,-34],[-12,-42]]);c.fill();c.fillStyle='rgba(110,146,190,.55)';poly(c,[[-4,-64],[5,-54],[12,-38],[6,-42],[3,-36],[0,-46]]);c.fill()});
 c.restore();for(const [x,y] of [[-60,2],[58,-2],[-26,30],[28,28]])bubbles(c,t,x,y,2,50,x+200,1.8)});

// 15 俾斯麥
M('bismarck',4790,'俾斯麥號','德國戰艦俾斯麥號沉在 4,790 公尺，1989 年被巴拉德找到。船身坐正，主砲塔卻在翻覆時掉光。',340,'left',
[['KBismarck.com：The Wreck of the Bismarck','https://kbismarck.com/wreck.html']],(c,t)=>{
 silt(c,24,103,['#9c9a92','#5c5e68','#2a2e3e']);const S=['#c4ccd0','#7d8a94','#424e5c'];
 c.save();c.translate(0,6);c.scale(1,.8);const box=(x,y,w,h,sd)=>form(c,pl(c,[[x,y+h],[x+1.5,y],[x+w-1.5,y],[x+w,y+h]]),V(c,y,y+h,S),'#2a3340',()=>{for(let i=0;i<w/6;i++){c.fillStyle='#18212c';c.fillRect(x+3+i*6,y+h*.35,2.4,2.4)}rust(c,sd,8,x,y,x+w,y+h,6)},1.2);
 box(-34,-12,70,12,3);box(-18,-22,46,11,13);box(8,-36,17,15,23);box(11,-46,11,11,33);box(-30,-19,12,8,43);
 line(c,[[16,-46],[17,-58]],2,'#8a959d');line(c,[[10,-52],[24,-53]],2.4,'#aeb8be');line(c,[[-26,-19],[-32,-36]],2,'#8a959d');
 form(c,pl(c,[[-8,-22],[-6,-30],[4,-27],[6,-22]]),V(c,-30,-22,S),'#2a3340',()=>oval(c,-1,-29,5,2,'#10161e'),1.2);
 form(c,blob(c,[[-98,-3],[-60,0],[40,0],[80,-5],[101,-11],[94,8],[86,28],[0,32],[-84,30],[-94,12]]),V(c,-8,31,['#aab4ba','#6e7a86','#46424c','#1f2130']),'#1b2230',()=>{rust(c,51,44,-96,0,92,20,10);line(c,[[-98,9],[0,12],[98,3]],1.6,'rgba(24,26,38,.6)');for(let i=0;i<24;i++)oval(c,-88+i*7.4,6,1,1,'#10141c');brush(c,91,14,-90,18,70,29,20,3,'rgba(8,10,24,.3)');oval(c,-52,18,9,6,'#0e1018');oval(c,26,17,6,5,'#0e1018')});
 // 空的砲座
 for(const x of [-74,-52,50,70]){oval(c,x,x>60?-5:-2,8,3.4,'#8d979e');oval(c,x,(x>60?-5:-2)+.5,6.2,2.2,'#0b0f16')}
 // 副砲塔
 for(const [x,d] of [[-26,-1],[40,1]]){line(c,[[x,-6],[x+d*13,-9]],1.8,'#aab5bb');form(c,rr(c,x-5,-9,10,8,2.5),V(c,-9,-1,S),'#2a3340',null,1)}
 for(let i=0;i<8;i++){const x=-80+i*22;line(c,[[x,1],[x+sin(t*.7+i)*1.6,8+R(i)*6]],1.6,'#c86a34')}c.restore()},
(c,t)=>{SEA.glowDot(c,sin(t*.3)*60,0,50,'150,185,210',.2)});

// 16 保麗龍杯
M('foam-cup',5000,'縮水的保麗龍杯','NOAA 把約 7.6 公分高的保麗龍杯送到 5,000 公尺，拉回來只剩一半高。圖案還在，只是整個縮小。',150,'right',
[['NOAA Ocean Exploration：Before and After of a Decorated Cup','https://oceanexplorer.noaa.gov/?p=28001']],(c,t)=>{
 const cup=(x,y,s,dk)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(sin(t*.8+x)*.04);
  form(c,pl(c,[[-38,-50],[38,-50],[26,50],[-26,50]]),H(c,-38,38,dk?['#fff8ea','#dfd2c2','#8d8494']:['#ffffff','#e9eff2','#93a6b8']),'#75879a',()=>{
   for(let i=0;i<70;i++){oval(c,-36+R(i)*72,-48+R(i+.4)*96,2.6,2.2,i%2?'rgba(255,255,255,.55)':'rgba(120,140,164,.14)')}
   c.fillStyle='#3d9fc4';c.beginPath();c.moveTo(-40,24);for(let i=0;i<=16;i++)c.lineTo(-40+i*5,22+sin(i*1.3)*3);c.lineTo(40,52);c.lineTo(-40,52);c.fill();c.fillStyle='rgba(20,60,110,.35)';c.fillRect(8,20,34,34);
   form(c,pl(c,[[-20,8],[22,8],[15,21],[-14,21]]),V(c,8,21,['#ff8a5e','#c93a2c']),'#7a1f1c',null,1.4);c.fillStyle='#fff';c.fillRect(-8,-2,15,10);c.fillStyle='#2d5a7a';c.fillRect(-5,1,3.5,3.5);c.fillRect(1.5,1,3.5,3.5);line(c,[[10,8],[10,-14]],1.6,'#2d3a4a');c.fillStyle='#ffc93c';poly(c,[[10,-14],[24,-9],[10,-4]]);c.fill();
   oval(c,-20,-22,7,7,'#ffc93c');for(let i=0;i<8;i++){const a=i*PI/4;line(c,[[-20+cos(a)*9,-22+sin(a)*9],[-20+cos(a)*13,-22+sin(a)*13]],1.8,'#f29a2e')}},2.4);
  form(c,()=>{c.beginPath();c.ellipse(0,-50,40,8,0,0,7)},V(c,-58,-42,['#ffffff','#c9d5dd']),'#8396a8',null,1.6);oval(c,0,-49.5,33,5,'#8798aa');oval(c,0,-47.5,29,3,'#b8c6d2');c.restore()};
 cup(-42,0,1.16);cup(56,29,.58,1);
 for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.globalAlpha=sin(k*PI)*.9;for(const [x,y,a] of [[56,-26,PI/2],[92,30,PI],[21,30,0]]){const d=-12+k*12,X=x+cos(a)*d,Y=y+sin(a)*d;c.save();c.translate(X,Y);c.rotate(a);line(c,[[-4,-4],[1,0],[-4,4]],2.2,'#ffcf6a');c.restore()}}c.globalAlpha=1});

// 17 限制因子號
M('limiting-factor',5550,'第一個到北極海底','2019 年 8 月，維斯科沃獨自開著限制因子號，到了北極海最深的莫洛伊深淵，約 5,550 公尺。',190,'left',
[['Guinness：最深載人下潛','https://www.guinnessworldrecords.com/world-records/deepest-descent-in-the-sea-by-a-manned-vessel'],['Popular Science：Five Deeps','https://www.popsci.com/vescovo-five-deeps-expedition-complete/']],(c,t)=>{c.save();c.translate(0,sin(t*.9)*3);
 for(const s of [-1,1]){form(c,rr(c,s*70-15,-34,30,15,6),V(c,-34,-19,['#8e9aa6','#44505e','#171e2a']),'#121823',null,1.4);const q=Math.abs(cos(t*8+s))*11+2;oval(c,s*88,-26.5,2.6,q,'rgba(200,220,230,.75)')}
 form(c,circ(c,0,34,29),RG(c,0,34,30,['#eef4f6','#93a5b0','#435564','#17222e']),'#131c26',null,2);
 form(c,blob(c,[[-74,-30],[-66,-50],[-34,-58],[34,-58],[66,-50],[74,-30],[72,4],[62,22],[34,26],[20,16],[-20,16],[-34,26],[-62,22],[-72,4]]),V(c,-58,26,['#ffffff','#eaf0f3','#b3c3ce','#66798a']),'#53677a',()=>{brush(c,3,18,-68,-54,36,-26,26,5,'rgba(255,255,255,.7)');brush(c,33,16,-66,0,46,22,22,5,'rgba(46,72,100,.2)');line(c,[[-74,-14],[0,-9],[74,-14]],1.3,'rgba(70,92,112,.55)');line(c,[[-34,-58],[-33,26]],1.1,'rgba(70,92,112,.45)');line(c,[[34,-58],[33,26]],1.1,'rgba(70,92,112,.45)');c.fillStyle='#1f5f94';c.fillRect(-28,-44,56,5);SEA.text(c,'LIMITING FACTOR',0,-29,7.5,'#eaf6ff')},2.6);
 form(c,rr(c,-15,-70,30,15,5),H(c,-15,15,['#fff','#c3d0d8','#6b7d8c']),'#53677a',null,1.6);
 port(c,0,40,8,'#3a6f86');port(c,-17,36,5,'#3a6f86');port(c,17,36,5,'#3a6f86');
 for(const s of [-1,1])form(c,rr(c,s*46-9,22,18,9,3),V(c,22,31,['#dbe5ea','#7b8b97','#2d3944']),'#222c36',null,1.2);
 line(c,[[36,30],[50,46],[40,58+sin(t)*2]],4.4,'#3c4854');line(c,[[35,29],[49,45],[39,57+sin(t)*2]],1.4,'#cad6dc');c.restore()},
(c,t)=>{c.save();c.translate(0,sin(t*.9)*3);for(const s of [-1,1]){beam(c,s*46,31,PI/2-s*.18,95,.36,'214,240,255',.55);SEA.glowDot(c,s*46,30,12,'240,250,255',1)}SEA.glowDot(c,0,40,18,'255,214,140',.55);c.restore()});

// 18 阿爾文手臂 6500
M('alvin-arm',6500,'阿爾文號的手','阿爾文號現在能載人到 6,500 公尺，一趟最長十小時。全世界 99% 的海床，它的手都搆得到。',200,'right',
[['WHOI：HOV Alvin','https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/']],(c,t)=>{
 silt(c,64,113,['#a39c8e','#5f5e66','#2b2d3c']);const S=['#f2f6f7','#97a7b2','#3e4c59'],a=sin(t*.7)*3;
 for(const [x,y,r] of [[60,58,12],[82,63,8],[38,65,7],[-60,66,9]])form(c,blob(c,[[x-r,y+3],[x-r*.6,y-r*.7],[x+r*.4,y-r*.8],[x+r,y],[x+r*.6,y+r*.6],[x-r*.6,y+r*.6]]),RG(c,x,y,r*1.3,['#a3a0a8','#55535f','#1f1f2b']),'#1a1a26',()=>brush(c,x+90,5,x-r,y-r,x,y,6,1.6,'rgba(220,214,220,.4)'),1.4);
 form(c,blob(c,[[-104,-64],[-72,-60],[-58,-40],[-58,-6],[-72,16],[-104,20]]),V(c,-62,20,['#ffffff','#d3dde2','#7d90a0']),'#4a5d6e',()=>{brush(c,3,10,-100,-58,-76,-30,18,4,'rgba(255,255,255,.7)');c.fillStyle='#d83a2a';c.fillRect(-104,-12,60,7)});
 port(c,-76,-32,8,'#244a5e');
 limb(c,[-66,0],[-40,-34],[-14,-44],22,16,S);limb(c,[-14,-44+a*.4],[14,-42],[40,-8+a],16,11,S);
 for(const [x,y,r] of [[-62,2,13],[-14,-44+a*.4,12],[40,-8+a,9]]){form(c,circ(c,x,y,r),RG(c,x,y,r,['#ffe39a','#e79a26','#8a4614']),'#6b3210',null,1.6);oval(c,x,y,r*.42,r*.42,'#37424d');oval(c,x-r*.13,y-r*.15,r*.17,r*.17,'#e8f0f2')}
 c.beginPath();c.moveTo(-58,-10);c.bezierCurveTo(-46,-62,-26,-66,-10,-56+a*.4);c.bezierCurveTo(20,-58,40,-40,44,-14+a);c.lineWidth=3;c.strokeStyle='#1c242d';c.stroke();c.lineWidth=.9;c.strokeStyle='#8fa1ad';c.stroke();
 const g=(sin(t*.9)+1)*.16;for(const s of [-1,1]){c.save();c.translate(46,0+a);c.rotate(1.05+s*(.24+g));form(c,blob(c,[[0,-4],[14,-6+s*5],[30,-3+s*5],[41,-1-s*3],[29,3+s*2],[14,4+s*4],[0,4]]),V(c,-9,9,S),'#2f3b46',()=>{for(let i=0;i<4;i++)line(c,[[22+i*4,-6],[22+i*4,8]],1,'rgba(30,40,52,.5)')},1.4);c.restore()}},
(c,t)=>{beam(c,-60,-54,.62,190,.3,'214,240,255',.5);SEA.glowDot(c,-60,-54,15,'240,250,255',1);SEA.glowDot(c,-76,-32,14,'255,214,140',.5)});

// 19 塞繆爾羅伯茲號
M('sammy-b',6865,'羅伯茲號驅逐艦','1944 年在菲律賓外海戰沉的美國軍艦，2022 年在 6,865 公尺找到，當時是已知最深的沉船。',290,'left',
[['Guinness World Records：World’s deepest shipwreck','https://www.guinnessworldrecords.com/news/2022/7/worlds-deepest-shipwreck-found-almost-7-km-beneath-the-waves-710330']],(c,t)=>{
 silt(c,46,123,['#9d9688','#595a64','#272a3a']);const S=['#c0ccd2','#74858f','#3a4857'];
 c.save();c.translate(22,17);c.rotate(-.13);
 form(c,rr(c,-34,-32,34,24,2),V(c,-32,-8,S),'#273441',()=>{for(let i=0;i<4;i++)oval(c,-28+i*7,-22,1.7,1.7,'#111a24');rust(c,4,10,-34,-30,0,-10,8)},1.4);form(c,rr(c,-28,-46,21,15,2),V(c,-46,-31,S),'#273441',()=>{c.fillStyle='#111a24';for(let i=0;i<3;i++)c.fillRect(-25+i*6,-42,4,4);rust(c,14,6,-28,-44,-8,-32,6)},1.4);
 line(c,[[-22,-46],[-27,-78]],2.6,'#8f9da6');line(c,[[-35,-66],[-15,-68]],1.8,'#aab7be');line(c,[[-26,-76],[-6,-46]],.8,'rgba(200,214,220,.6)');
 line(c,[[24,-16],[52,-25]],3.4,'#4b5a66');line(c,[[24,-17],[52,-26]],1.2,'#d2dde2');form(c,blob(c,[[8,-8],[10,-20],[22,-23],[29,-17],[30,-8]]),V(c,-23,-8,S),'#273441',()=>rust(c,24,5,10,-20,28,-10,6),1.4);
 form(c,pl(c,[[-46,-8],[-20,-8],[30,-9],[78,-20],[66,8],[58,32],[-30,34],[-42,26],[-34,18],[-46,12],[-37,3]]),V(c,-18,34,['#a7b6be','#63747f','#4a4450','#1d2030']),'#1a2230',()=>{rust(c,31,30,-44,-8,66,16,11);line(c,[[-46,13],[66,8]],1.4,'rgba(20,24,38,.6)');SEA.text(c,'413',46,2,11,'#f2f6f8');brush(c,71,10,-40,20,40,32,18,3,'rgba(8,10,24,.3)')});c.restore();
 // 斷開的船尾
 c.save();c.translate(-66,24);c.rotate(.2);form(c,pl(c,[[-34,-10],[22,-8],[30,-1],[19,6],[27,13],[17,24],[-24,24]]),V(c,-10,24,['#94a3ab','#5a6772','#463f4a','#1b1e2c']),'#1a2230',()=>rust(c,51,18,-32,-8,20,12,9));form(c,pl(c,[[-18,-9],[-15,-19],[0,-17],[6,-8]]),V(c,-19,-8,S),'#273441',null,1.2);line(c,[[-15,-14],[-31,-22]],2.4,'#9fadb5');c.restore();
 for(let i=0;i<9;i++){const x=-34+R(i+2)*36,y=46+R(i+5)*9;c.save();c.translate(x,y);c.rotate(R(i)*3);c.fillStyle=i%2?'#7f8c95':'#8b4f34';poly(c,[[-4,-1.5],[3,-2.5],[5,1.5],[-3,2]]);c.fill();c.restore()}
 for(let i=0;i<5;i++){const k=(t*.05+i/5)%1;c.globalAlpha=.5*sin(k*PI);oval(c,-90+R(i)*180,-70+k*110,1.3,1.3,'#dce6ea')}c.globalAlpha=1},
(c,t)=>{SEA.glowDot(c,20+sin(t*.35)*40,4,54,'150,190,215',.2)});

// 20 深海挑戰者號
M('deepsea-challenger',8221,'卡麥隆的綠色魚雷','拍《鐵達尼號》的導演卡麥隆，2012 年 3 月先獨自試潛到 8,221 公尺，同月再潛到馬里亞納海溝底。',330,'right',
[['DEEPSEA CHALLENGE 探險日誌：破紀錄下潛','https://deepseachallenge.com/expedition-journal/record-breaking-dive/'],['Guinness：首次單人下潛挑戰者深淵','https://www.guinnessworldrecords.com/world-records/613583-first-dive-to-the-challenger-deep-by-a-crewed-vessel-solo']],(c,t)=>{c.save();c.rotate(sin(t*.7)*.025);
 const G=['#efff9e','#a4d62e','#4e8f22','#1c4a2a'];
 form(c,blob(c,[[-13,-92],[0,-99],[13,-92],[17,-60],[18,0],[17,48],[12,60],[-12,60],[-17,48],[-18,0],[-17,-60]]),H(c,-18,18,G),'#1c4426',()=>{brush(c,3,16,-13,-90,-6,40,24,3,'rgba(255,255,220,.5)',PI/2);brush(c,33,14,8,-88,16,44,24,3.4,'rgba(10,50,40,.28)',PI/2);line(c,[[1,-96],[1,60]],1.4,'rgba(24,70,36,.7)');for(let i=0;i<8;i++){c.fillStyle='rgba(20,60,34,.55)';c.fillRect(-12,-62+i*13,9,10);c.fillStyle='rgba(236,255,170,.5)';c.fillRect(-12,-62+i*13,9,1.4)}c.fillStyle='#f6faf2';c.fillRect(-20,46,40,6);c.fillStyle='#22303a';c.fillRect(-20,52,40,9);c.save();c.translate(8.5,-20);c.rotate(PI/2);SEA.text(c,'DEEPSEA',0,0,8,'#fbffe8');c.restore()});
 // 燈板
 form(c,rr(c,14,-84,13,82,4),H(c,14,27,['#5c6872','#2c363f','#10161c']),'#0d1217',()=>{for(let i=0;i<10;i++){oval(c,21.5,-78+i*7.8,3.4,2.7,'#fffbe4')}},1.6);
 for(const y of [-50,18]){form(c,rr(c,-29,y,13,18,4),H(c,-29,-16,['#b7c3ca','#55636d','#1e2830']),'#18212a',null,1.3);oval(c,-22.5,y+9,2.4,Math.abs(cos(t*8))*6+1.5,'#dfe9ee')}
 line(c,[[-9,58],[-8,72]],4,'#4b5862');line(c,[[9,58],[8,72]],4,'#4b5862');
 form(c,circ(c,0,74,17),RG(c,0,74,18,['#ffffff','#b8c6cd','#5a6d7a','#1c2a36']),'#16222c',()=>brush(c,9,5,-12,62,0,72,9,2.4,'rgba(255,255,255,.5)',-.5));port(c,7,75,5.5,'#6b4a26');oval(c,7,76.2,2.8,3.4,SKIN[1]);
 line(c,[[14,82],[30,88],[36,80+sin(t)*3]],3,'#6c7984');form(c,rr(c,-15,90,30,8,3),V(c,90,98,['#8a969e','#454f58','#1a2026']),'#141a20',null,1.2);c.restore()},
(c,t)=>{c.save();c.rotate(sin(t*.7)*.025);beam(c,24,-44,.5,120,.42,'224,246,255',.42);for(let i=0;i<10;i++)SEA.glowDot(c,21.5,-78+i*7.8,9,'245,250,255',.75);SEA.glowDot(c,7,75,14,'255,206,120',.7);beam(c,12,88,.9,55,.4,'224,246,255',.4);c.restore()});

// 21 聖母峰倒放
M('everest',8849,'聖母峰也不夠深','把 8,849 公尺的聖母峰倒插進海裡，世界最高的山頂只到這裡，離最深處還差兩公里。',340,'left',
[['半島電視台：中尼聯合公布 8,848.86 公尺','https://www.aljazeera.com/news/2020/12/8/mt-everest-nepal-china-announce-revised-height-at-8848-metres']],(c,t)=>{c.save();c.rotate(sin(t*.45)*.006);c.scale(1,-1);
 const O=[[-100,72],[-82,50],[-70,44],[-56,14],[-44,4],[-34,-22],[-20,-42],[-6,-78],[2,-82],[12,-62],[24,-44],[30,-24],[48,-8],[60,18],[76,34],[86,56],[100,72]];
 form(c,pl(c,O),V(c,-82,72,['#e6edf4','#aebccd','#77869e','#4d5b78','#2c3856']),'#24304c',()=>{
  c.fillStyle='rgba(255,244,226,.6)';poly(c,[[2,-84],[-2,-50],[6,-24],[-10,0],[-2,28],[-26,72],[-100,72],[-56,14],[-34,-22],[-6,-78]]);c.fill();
  c.fillStyle='rgba(30,44,84,.42)';poly(c,[[2,-84],[-2,-50],[6,-24],[-10,0],[-2,28],[-26,72],[100,72],[60,18],[30,-24],[12,-62]]);c.fill();
  // 黃帶
  line(c,[[-24,-46],[-10,-50],[0,-46],[10,-51],[26,-46]],5,'rgba(222,176,104,.7)');
  for(let i=0;i<56;i++){const k=.1+R(i+2)*.9,x=(R(i+6)-.5)*175*k,y=-72+k*132,q=5+k*13,d=x<0?-1:1;poly(c,[[x,y],[x+d*q*.9,y+q*1.1],[x+d*q*.2,y+q*1.7]]);c.fillStyle=i%2?'rgba(255,250,240,.26)':'rgba(26,36,66,.3)';c.fill();poly(c,[[x,y],[x-d*q*.55,y+q*1.2],[x+d*q*.2,y+q*1.7]]);c.fillStyle='rgba(22,32,60,.24)';c.fill()}
  // 雪溝、冰河
  c.fillStyle='#fff';poly(c,[[2,-84],[11,-64],[7,-60],[4,-66],[0,-57],[-5,-64],[-10,-58],[-6,-78]]);c.fill();
  SEA.blob(c,[[-60,34],[-44,24],[-34,36],[-24,30],[-14,48],[-22,74],[-80,74],[-74,52]],true);c.fillStyle='rgba(248,252,255,.85)';c.fill();SEA.blob(c,[[34,34],[48,26],[60,42],[80,60],[84,76],[24,76],[26,54]],true);c.fillStyle='rgba(176,200,234,.8)';c.fill();
  brush(c,81,14,-76,44,-24,70,14,1.6,'rgba(120,150,190,.5)',.4)});
 // 山頂旗串
 const cs=['#3f7fd0','#fff','#e0452f','#3f9a55','#f3c33c'];line(c,[[2,-82],[2,-94]],1.6,'#8a5a34');c.beginPath();c.moveTo(2,-92);c.quadraticCurveTo(20,-76,40,-34);c.lineWidth=.8;c.strokeStyle='#f0e6d0';c.stroke();
 for(let i=0;i<9;i++){const k=(i+.8)/10,u=1-k,x=u*u*2+2*u*k*20+k*k*40,y=u*u*-92+2*u*k*-76+k*k*-34,w=sin(t*3+i)*1.4;c.fillStyle=cs[i%5];poly(c,[[x,y],[x+3.2,y+4],[x+8+w,y-1],[x+5+w,y-6]]);c.fill()}c.restore();bubbles(c,t,-50,0,3,60,141,2);bubbles(c,t,52,6,3,60,146,2)});

// 22 的里雅斯特號
M('trieste',9400,'一聲巨響，窗裂了','1960 年兩人乘的里雅斯特號下沉，到約 9,400 公尺時一聲巨響，入口通道的窗裂了。他們照樣潛到底。',320,'right',
[['IEEE Spectrum：Don Walsh 口述','https://spectrum.ieee.org/don-walsh-describes-the-trip-to-the-bottom-of-the-mariana-trench']],(c,t)=>{c.save();c.translate(0,sin(t*.6)*2);
 form(c,circ(c,8,42,19),RG(c,8,42,20,['#f6f8f4','#a9b8bc','#566874','#1a2632']),'#141e28',()=>brush(c,6,6,-6,28,8,40,10,3,'rgba(255,255,255,.4)',-.5));line(c,[[-4,20],[-6,30]],5,'#58666f');line(c,[[20,20],[22,30]],5,'#58666f');port(c,20,42,5.5,'#7a5a2c');
 form(c,blob(c,[[-98,-4],[-90,-18],[-70,-24],[60,-24],[88,-18],[99,-2],[90,14],[66,22],[-68,22],[-90,13]]),V(c,-26,24,['#ffffff','#e4e4de','#9fabb4','#4b5a6a']),'#3b4a5a',()=>{
  c.fillStyle='rgba(214,66,44,.88)';for(const x of [-74,-46,-18,34,62])c.fillRect(x,-28,9,54);c.fillStyle=V(c,-26,24,['rgba(255,255,255,.4)','rgba(255,255,255,0)','rgba(20,34,56,.5)']);c.fillRect(-100,-28,200,54);
  brush(c,3,18,-88,-20,60,-8,24,3,'rgba(255,255,255,.45)');rust(c,61,16,-84,4,74,16,9);SEA.text(c,'TRIESTE',8,-2,12,'#f4fbff')});
 for(const x of [-58,54]){form(c,pl(c,[[x-9,20],[x+9,20],[x+5,38],[x-5,38]]),H(c,x-9,x+9,['#cfd8da','#7b8a94','#303d49']),'#2a3640',null,1.3);for(let i=0;i<5;i++){const k=(t*.7+i/5)%1;c.globalAlpha=1-k;oval(c,x+(R(i)-.5)*5,39+k*34,1.2,1.2,'#d8cbb6')}c.globalAlpha=1}
 form(c,rr(c,-8,-46,24,23,3),H(c,-8,16,['#fff','#c9d2d4','#6c7b88']),'#3b4a5a',null,1.5);line(c,[[-22,-24],[-22,-34],[30,-34],[30,-24]],1.4,'#dfe6e8');line(c,[[4,-46],[4,-62]],1.8,'#c8d2d6');c.fillStyle='#e0452f';poly(c,[[4,-62],[19+sin(t*3)*1.5,-58],[4,-53]]);c.fill();
 form(c,pl(c,[[-98,-4],[-86,-34],[-74,-34],[-72,-22]]),V(c,-34,-4,['#ff9a78','#d4402c','#7a1c1e']),'#6d1418',null,1.4);
 // 裂窗
 port(c,4,-35,7,'#9fc6d2');const k=(t*.25)%1;for(const a of [.3,1.4,2.6,3.7,5]){line(c,[[4,-35],[4+cos(a)*3.4,-35+sin(a)*3.4+.8],[4+cos(a+.2)*7,-35+sin(a+.2)*7]],1,'#10202a')}
 if(k<.3){c.globalAlpha=1-k/.3;for(const a of [3.7,4.2,5.2,5.7])line(c,[[4+cos(a)*(12+k*20),-35+sin(a)*(12+k*20)],[4+cos(a)*(19+k*26),-35+sin(a)*(19+k*26)]],2.4,'#ffd35e');c.globalAlpha=1}
 c.restore()},
(c,t)=>{c.save();c.translate(0,sin(t*.6)*2);beam(c,34,24,.95,95,.32,'255,236,184',.55);SEA.glowDot(c,34,24,12,'255,246,214',1);SEA.glowDot(c,20,42,14,'255,206,120',.7);c.restore()});

// 23 塑膠袋
M('plastic-bag',10898,'塑膠袋也到了','馬里亞納海溝 10,898 公尺深的地方，發現過一個塑膠袋。金氏世界紀錄把它列為最深的塑膠垃圾。',150,'left',
[['Guinness World Records：最深的塑膠垃圾','https://www.guinnessworldrecords.com/world-records/562338-deepest-plastic-debris-found-in-the-sea']],(c,t)=>{const w=(i,a=4)=>sin(t*1.1+i*1.3)*a;c.save();c.rotate(.12+sin(t*.6)*.07);
 const B=[[-36,-34+w(0,2)],[-20,-26],[0,-22+w(1,2)],[20,-26],[36,-34+w(2,2)],[48+w(3),-4],[54+w(4),32],[44+w(5),66],[18,74+w(6)],[-10,68+w(7)],[-40,74+w(8)],[-54+w(9),40],[-47+w(10),4]];
 for(const s of [-1,1]){SEA.blob(c,[[s*37,-28],[s*34,-62+w(s)],[s*27+w(s+2,3),-88],[s*17+w(s+2,3),-88],[s*13,-62+w(s)],[s*15,-24],[s*21,-26],[s*21,-60+w(s)],[s*22+w(s+2,3),-76],[s*27,-58+w(s)],[s*29,-28]],true);c.fillStyle=V(c,-90,-24,['rgba(255,255,255,.92)','rgba(196,222,230,.7)']);c.fill();c.lineWidth=1.3;c.strokeStyle='rgba(240,250,255,.9)';c.stroke()}
 form(c,blob(c,B),lg(c,-50,-34,50,74,['rgba(255,255,255,.92)','rgba(206,228,234,.72)','rgba(140,176,196,.66)','rgba(84,116,150,.72)']),'rgba(240,250,255,.85)',()=>{
  for(let i=0;i<11;i++){const x=-44+i*9;c.beginPath();c.moveTo(x*.7,-32);c.bezierCurveTo(x+w(i,5),0,x*.8-w(i+2,6),34,x*1.1+w(i+1,5),76);c.lineWidth=1+R(i)*3;c.strokeStyle=i%2?'rgba(255,255,255,.65)':'rgba(56,90,124,.3)';c.stroke()}
  c.save();c.translate(0,24);c.transform(1,w(1,.03),w(2,.05),1,0,0);c.fillStyle='rgba(224,58,44,.82)';c.beginPath();c.arc(0,-2,21,0,7);c.fill();SEA.text(c,'謝謝',0,-8,13,'#fff');SEA.text(c,'光臨',0,7,13,'#fff');c.restore();
  brush(c,5,8,-42,-20,-22,40,28,3,'rgba(255,255,255,.6)',1.4);oval(c,2,68,40,9,'rgba(40,66,100,.3)')},1.8);
 c.restore();for(let i=0;i<8;i++){const k=(t*.04+i/8)%1;c.globalAlpha=.6*sin(k*PI);oval(c,-85+R(i)*170,-80+k*160,1.4,1.4,'#e8f0f2')}c.globalAlpha=1});

// 24 底
M('challenger-bottom',10935,'到底了','挑戰者深淵，海洋最深的地方。2020 年用潛艇量出 10,935 公尺，誤差正負 6 公尺。',260,'right',
[['Greenaway et al. 2021，Deep-Sea Research I（NOAA 典藏）','https://repository.library.noaa.gov/view/noaa/33477']],(c,t)=>{
 silt(c,58,151,['#d9c49a','#97805f','#4a3e44']);brush(c,7,18,-90,60,70,70,12,1.4,'rgba(255,244,210,.4)');
 // 測深鉛錘
 const d=Math.abs(sin(t*.7))*2;line(c,[[-34,-100],[-35+sin(t)*1.5,-50],[-34,-8-d]],3,'#8c7a58');line(c,[[-35,-100],[-36+sin(t)*1.5,-50],[-35,-8-d]],1,'#f3e4b8');for(let i=0;i<4;i++){c.fillStyle=['#e0452f','#fff','#3f7fd0','#f3c33c'][i];const y=-88+i*20,w=sin(t*1.6+i)*3;poly(c,[[-34,y],[-20,y+2+w],[-34,y+6]]);c.fill()}
 c.save();c.translate(0,-d);c.beginPath();c.arc(-34,-6,6,0,7);c.lineWidth=3.4;c.strokeStyle='#c98f3a';c.stroke();
 form(c,blob(c,[[-42,0],[-26,0],[-19,22],[-17,46],[-24,58],[-34,62],[-44,58],[-51,46],[-49,22]]),H(c,-51,-17,['#fff0b4','#e9b44a','#a0651f','#4d2a16']),'#46260f',()=>{brush(c,5,8,-46,4,-38,44,20,3,'rgba(255,255,230,.5)',PI/2);for(const y of [14,40])line(c,[[-54,y],[-34,y+3],[-14,y]],2,'rgba(80,42,14,.55)')});c.restore();
 for(let i=0;i<9;i++){const k=(t*.13+i/9)%1,s=i%2?1:-1;c.globalAlpha=.5*(1-k);oval(c,-34+s*(14+k*34),60-sin(k*PI*.6)*17+R(i)*4,5+k*12,3+k*7,'#c9b48c')}c.globalAlpha=1;
 // 告示牌
 form(c,rr(c,36,2,8,60,2),H(c,36,44,['#c79a68','#855a38','#3f2822']),'#38221c',()=>brush(c,9,6,36,6,42,50,16,1.2,'rgba(40,20,16,.5)',PI/2),1.4);
 c.save();c.translate(40,-14);c.rotate(-.05);form(c,blob(c,[[-44,-20],[0,-22],[43,-20],[46,0],[43,19],[0,21],[-43,20],[-46,0]]),V(c,-22,21,['#f3cd92','#c58d55','#7b4d33']),'#4d2c20',()=>{for(let i=0;i<5;i++)brush(c,20+i*9,6,-44,-18+i*8,30,-14+i*8,26,1.2,i%2?'rgba(80,42,24,.35)':'rgba(255,238,200,.4)');line(c,[[-46,0],[46,1]],1.4,'rgba(70,36,22,.6)')},2.2);
 SEA.text(c,'10,935 m',0,-8,14,'#fff6d8');SEA.text(c,'海底到了',0,9.5,12,'#ffe08a');for(const x of [-37,37])oval(c,x,-14,1.8,1.8,'#4a3a34');c.restore();
 // 端足類小蝦
 for(let i=0;i<3;i++){const x=70+i*9-(t*3+i*30)%50,y=57+i*4;c.save();c.translate(x,y);form(c,blob(c,[[-6,1],[-3,-4],[3,-4],[6,0],[3,2],[-3,3]]),V(c,-4,3,['#fff4ec','#e3a99a']),'#a8685e',null,.9);for(let j=0;j<4;j++)line(c,[[-3+j*2,2],[-4+j*2+sin(t*9+j)*1.2,5]],.7,'#e3a99a');oval(c,4,-1.4,.7,.7,'#2a1a1c');c.restore()}},
(c,t)=>{SEA.glowDot(c,40,-14,62,'255,214,140',.2);SEA.glowDot(c,-34,30,48,'255,214,140',.16)});
})();
