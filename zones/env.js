// 海的背景、前景與聲音
(function(){
const G=typeof window!=='undefined'?window:globalThis,SEA=G.SEA,{rnd,lerp,clamp}=SEA;
const mk=(w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 return G.__mk(w,h)};
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const TAU=Math.PI*2,hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const css=(c,a)=>a===undefined?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const ramp=(R,v)=>{v=clamp(v,0,.9999)*(R.length-1);const i=v|0;return mix(R[i],R[i+1],v-i)};
const seq=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};

/* ---------- 雜訊（y 方向可無縫） ---------- */
const hsh=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const wr=(a,n)=>((a%n)+n)%n;
function vn(x,y,p,s){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=wr(j,p),b=wr(j+1,p);
 return lerp(lerp(hsh(i,a,s),hsh(i+1,a,s),u),lerp(hsh(i,b,s),hsh(i+1,b,s),u),v)}
function fbm(x,y,p,s,o){let r=0,a=.5,n=0;for(let i=0;i<o;i++){r+=a*vn(x,y,p,s+i*7);n+=a;a*=.5;x*=2;y*=2;p*=2}return r/n}
const V=[0,0,0,0,0];// f1,f2,id,dx,dy
function vor(x,y,p,s){const i=Math.floor(x),j=Math.floor(y);let f=9,g=9,id=0,X=0,Y=0;
 for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=wr(j+b,p),dx=i+a+.1+.8*hsh(i+a,q,s)-x,dy=j+b+.1+.8*hsh(i+a,q,s+1)-y,d=dx*dx+dy*dy;
  if(d<f){g=f;f=d;id=hsh(i+a,q,s+2);X=dx;Y=dy}else if(d<g)g=d}
 V[0]=Math.sqrt(f);V[1]=Math.sqrt(g);V[2]=id;V[3]=X;V[4]=Y}

/* ---------- 顏色 ---------- */
const COL=[[-20,'#8fe6dc','#3fb9cb','#1c86b4'],[8,'#7fded8','#35aec8','#1a7fb0'],[40,'#4fc0d2','#2490b9','#17659c'],[100,'#3290c0','#1f6aa6','#1a4a86'],
[200,'#2f6bad','#28508f','#273a74'],[450,'#46509c','#383a80','#2c2861'],[900,'#33366f','#27285a','#1d1c45'],[1500,'#22345c','#1b2748','#141b36'],[2700,'#26314f','#1d233c','#17182b'],
[4300,'#1f4152','#183140','#12222f'],[6000,'#1c3a4e','#162c3e','#101e2d'],[8200,'#293450','#1f273f','#161b2e'],[10935,'#33404e','#29323f','#20262f']].map(r=>[r[0],hex(r[1]),hex(r[2]),hex(r[3])]);
function water(d){let i=0;while(i<COL.length-2&&d>COL[i+1][0])i++;const a=COL[i],b=COL[i+1],k=clamp((d-a[0])/(b[0]-a[0]),0,1);return[mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k)]}

// 岩壁種類：明暗色階（暗→亮）、岩塊大小、縱橫比、第二色、裝飾
const TYPE={
 reef:{r:['#123a5e','#1d5a78','#3b8088','#7fae98','#d9dcae'],alt:['#3a2f62','#6b4b80','#a86f88','#dba08e','#f6dcb4'],cx:95,cy:75,lay:.25,round:.8},
 cliff:{r:['#0f2850','#1b4470','#2f688c','#5b97a4','#a9cdbb'],alt:['#12304a','#23564f','#47805f','#84a873','#c9d59a'],cx:80,cy:150,lay:.35,round:.35},
 dusk:{r:['#191a48','#2f2f6e','#4f4a92','#8074b0','#bcaed2'],alt:['#2a1a4a','#4c2c6c','#7a4886','#ad749c','#dcb0ba'],cx:90,cy:170,lay:.3,round:.3},
 deep:{r:['#121a33','#23304f','#3e4d6c','#6b7a92','#aeb8bf'],alt:['#251a2c','#46303f','#6f4d50','#a07a6a','#cfae90'],cx:88,cy:64,lay:.1,round:1},
 trench:{r:['#12202c','#243643','#455861','#788580','#c0bfa6'],alt:['#1c1e2e','#343752','#595c78','#8c8c9c','#c4bfc0'],cx:120,cy:130,lay:.8,round:.15}};
for(const k in TYPE){TYPE[k].r=TYPE[k].r.map(hex);TYPE[k].alt=TYPE[k].alt.map(hex)}

/* ---------- 岩壁：先算出高低與受光，再用一筆一筆的筆觸厚塗 ---------- */
let Q=null; // 目前尺寸的快取
// 岩壁事先畫好存在 img/（node tools/bake.cjs 產生）；載入後縮放使用，沒載到才現畫
const REF={d:[1920,1080],m:[390,800]};let BK=null;
function setup(w,h){setup0(w,h);const k=w<700?"m":"d";if(!BK||!BK[k])return;const now=Q;setup0(REF[k][0],REF[k][1]);const ref=Q;Q=now;Q.bk=BK[k];Q.edge=y=>{const cur=Q;Q=ref;const v=ref.edge(y*ref.H/now.H)*now.W/ref.W;Q=cur;return v}}
function setup0(w,h){
 const u=clamp(Math.min(h/900,.45+w/1600),.55,1.35),M=Math.round(w*.16),W=Math.round(w*.43),H=Math.round(h*1.15/8)*8;
 Q={w,h,u,M,W,H,t:{},scroll:0,ld:null,lp:0,yS:-1e4,n:0};
 // 平台（岩棚）：所有種類共用，換層時輪廓才不會跳
 const nL=Math.max(3,Math.round(H/(250*u)));Q.led=[];
 Q.tilt=(i,X)=>((rnd(i*5+2)-.35)*.42*(M+w*.13-X)+(fbm(X/(70*u),i*3+.5,99,51,3)-.5)*46*u);
 for(let i=0;i<nL;i++)Q.led.push(((i+.2+.6*rnd(i+3))/nL)*H);
 Q.edge=y=>{y=wr(y,H);let i=nL-1;while(i>=0&&Q.led[i]>y)i--;const a=i<0?Q.led[nL-1]-H:Q.led[i],ii=wr(i,nL),b=i+1<nL?Q.led[i+1]:Q.led[0]+H,s=(y-a)/(b-a);
  const out=.35+.65*rnd(ii*3+9),k=Math.pow(1-s,1.5)*out*ss(-.06,.17,s);
  Q.s=s;Q.sp=y-a;Q.next=b-y;
  return M+w*(.085+.085*k+.05*fbm(1.3,y/H*5,5,77,2))+ (fbm(3.1,y/H*24,24,31,3)-.5)*30*u};
}
function wall(name){if(Q.t[name])return Q.t[name];if(Q.bk&&Q.bk[name]){const c=mk(Q.W,Q.H);c.getContext('2d',{willReadFrequently:true}).drawImage(Q.bk[name],0,0,Q.W,Q.H);return Q.t[name]=c}const T=TYPE[name],{W,H,u,M,w}=Q,c=mk(W,H),x=c.getContext('2d',{willReadFrequently:true}),q=4,gw=Math.ceil(W/q)+2,gh=H/q;
 const hs=new Float32Array(gw*gh),col=new Array(gw*gh),E=new Float32Array(gh),sd=name.length*13+name.charCodeAt(0);
 const py=Math.max(2,Math.round(H/(T.cy*u))),py2=Math.max(3,Math.round(H/(T.cy*.42*u))),pw=Math.max(2,Math.round(H/(160*u)));
 const cr=new Float32Array(gw*gh),SP=new Float32Array(gw*gh).fill(1e4),NX=new Float32Array(gw*gh).fill(1e4);
 Q.led.forEach((ly,li)=>{for(let i=0;i<gw;i++){const tl=Q.tilt(li,i*q);for(let j=0;j<gh;j++){let v=wr(j*q-ly-tl,H);const k=j*gw+i;if(v<SP[k])SP[k]=v;v=H-v;if(v<NX[k])NX[k]=v}}});
 for(let j=0;j<gh;j++){const Y=j*q;E[j]=Q.edge(Y);
  for(let i=0;i<gw;i++){const X=i*q,wx=fbm(X/(120*u),Y/H*pw,pw,sd,3)-.5,wy=fbm(X/(120*u)+9,Y/H*pw,pw,sd+40,3)-.5;
   vor(X/(T.cx*u)+wx*1.1,Y/H*py+wy*1.1,py,sd);const c1=V[1]-V[0],id=V[2],f1=V[0],tx=(hsh((id*9999)|0,1,3)-.5),ty=(hsh((id*9999)|0,2,3)-.35);
   let z=id*26+(V[3]*tx*105+V[4]*ty*110)*(1-T.round)+T.round*46*Math.sqrt(Math.max(0,1-f1*f1*1.2));
   vor(X/(T.cx*.42*u)+wx*2.2+5,Y/H*py2+wy*2.2,py2,sd+9);const c2=V[1]-V[0];
   z+=V[2]*9+T.round*14*(1-V[0]);z+=fbm(X/(26*u),Y/H*pw*6,pw*6,sd+5,3)*(name==='reef'?14:6);
   const st=Y/H*pw*7+wx*3+X*.004;z+=T.lay*16*Math.pow(wr(st,1),2);
   const k=j*gw+i;hs[k]=z*u;cr[k]=Math.min(ss(0,.13,c1),.45+.55*ss(0,.16,c2))}}
 // 受光（光從上方、略偏中央）
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const k=j*gw+i,X=i*q,Y=j*q,l=hs[j*gw+Math.max(0,i-1)],r=hs[j*gw+Math.min(gw-1,i+1)],a=hs[wr(j-1,gh)*gw+i],b=hs[wr(j+1,gh)*gw+i];
  let nx=(l-r)/(2*q),ny=(a-b)/(2*q);const e=(E[j]-X)/(Math.max(30,w*.045));if(e<1)nx+=(1-clamp(e,0,1))*.9;
  const inv=1/Math.sqrt(nx*nx+ny*ny+1);let L=.38*inv+(-ny*.75+nx*.32)*inv*.75+.06;
  L+=ss((9+16*vn(X/(30*u),1,99,6))*u,0,SP[k])*.36*ss(W*.05,W*.4,X+20);          // 岩棚頂面亮
  L-=ss(16*u,40*u,SP[k])*ss(150*u,50*u,SP[k])*.08;
  L*=.3+.7*cr[k];L*=.62+.38*ss(M*.6,M+w*.1,X);L+=(fbm(X/(200*u),Y/H*pw,pw,sd+60,2)-.5)*.3;
  const m=ss(.48,.68,fbm(X/(90*u)+4,Y/H*pw*2,pw*2,sd+80,3));L=clamp(name==='reef'?L*1.12:(L-.4)*1.55+.45,0,1);col[k]=mix(ramp(T.r,L),ramp(T.alt,L),m*(name==='deep'?.55:.8));hs[k]=Math.atan2(ny,nx)+Math.PI/2}
 const R=seq(sd*7919+5);x.lineCap='round';
 // 輪廓底色
 x.fillStyle=css(T.r[0]);x.beginPath();x.moveTo(0,-2);for(let j=-1;j<=gh;j++)x.lineTo(E[wr(j,gh)]-3,j*q);x.lineTo(0,H+2);x.fill();
 const A=W*H/(u*u),lay=[[A/210,17,26,.95],[A/75,8,17,.9],[A/34,3.6,10,.85],[A/40,1.6,7,.8]];
 for(const [n,lw,ln,al] of lay){x.globalAlpha=al;for(let s=0;s<n;s++){const X=R()*W,Y=R()*H,j=(Y/q)|0,lim=E[j]-lw*u*.45;if(X>lim){continue}
   const k=j*gw+((X/q)|0),a=hs[k]+(R()-.5)*(name==='reef'?.7:.35),v=.93+R()*.14,C=col[k],len=ln*u*(.5+R()*.8)*.5,dx=Math.cos(a)*len,dy=Math.sin(a)*len;
   x.strokeStyle=css([Math.min(255,C[0]*v),Math.min(255,C[1]*v),Math.min(255,C[2]*v)]);x.lineWidth=lw*u*(.6+R()*.7);
   for(const o of Y<30*u?[0,H]:Y>H-30*u?[0,-H]:[0]){x.beginPath();x.moveTo(X-dx,Y-dy+o);x.quadraticCurveTo(X+dy*.25,Y-dx*.25+o,X+dx,Y+dy+o);x.stroke()}}}
 x.globalAlpha=1;deco(name,x,R);return Q.t[name]=c}

/* ---------- 附著在岩棚上的東西 ---------- */
function dab(x,X,Y,r,c,a=1){x.globalAlpha=a;x.fillStyle=css(c);x.beginPath();x.arc(X,Y,Math.max(.1,r),0,TAU);x.fill();x.globalAlpha=1}
const PAINT={
 brain(x,X,Y,r,C,R){x.save();x.translate(X,Y);x.beginPath();x.ellipse(0,-r*.35,r,r*.78,0,0,TAU);const g=x.createRadialGradient(r*.1,-r*.95,r*.1,0,-r*.3,r*1.15);g.addColorStop(0,css(C[2]));g.addColorStop(.5,css(C[1]));g.addColorStop(1,css(C[0]));x.fillStyle=g;x.fill();x.clip();
  x.lineCap='round';for(let i=0;i<46;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.95,px=Math.cos(a)*d,py=-r*.35+Math.sin(a)*d*.78,l=r*.16;const b=R()*3;x.strokeStyle=css(i%2?C[0]:C[2],i%2?.55:.5*(1-(py+r*1.1)/(r*1.6)));x.lineWidth=r*.05;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(b)*l,py+Math.sin(b)*l,px+Math.cos(b+1)*l*1.6,py+Math.sin(b+1)*l*1.4);x.stroke()}x.restore()},
 table(x,X,Y,r,C,R){for(let k=0;k<3;k++){const yy=Y-r*(.28+k*.24),rr=r*(1.15-k*.25),ox=X+(R()-.5)*r*.5;x.fillStyle=css(C[0]);x.beginPath();x.moveTo(ox-r*.12,yy);x.lineTo(ox-r*.2,yy+r*.35);x.lineTo(ox+r*.2,yy+r*.35);x.lineTo(ox+r*.12,yy);x.fill();
  x.beginPath();x.ellipse(ox,yy+r*.05,rr,r*.15,0,0,TAU);x.fill();x.fillStyle=css(C[1]);x.beginPath();x.ellipse(ox,yy-r*.01,rr*.98,r*.11,0,0,TAU);x.fill();
  for(let i=0;i<34;i++){const a=R()*TAU,d=Math.sqrt(R());dab(x,ox+Math.cos(a)*d*rr*.95,yy-r*.05+Math.sin(a)*d*r*.09,r*.045,C[2],.8)}}},
 stag(x,X,Y,r,C,R){x.lineCap='round';const br=(px,py,a,l,wd,n)=>{const ex=px+Math.cos(a)*l,ey=py+Math.sin(a)*l;for(const[o,c,s]of[[0,C[0],1],[-wd*.14,C[1],.66]]){x.strokeStyle=css(c);x.lineWidth=wd*s;x.beginPath();x.moveTo(px+o,py);x.quadraticCurveTo((px+ex)/2+l*.12,(py+ey)/2,ex+o,ey);x.stroke()}
   if(n>0)for(let i=0;i<2+(R()>.55);i++)br(ex,ey,a+(R()-.5)*1.5,l*(.62+R()*.25),wd*.74,n-1);else dab(x,ex,ey,wd*.5,C[2],.95)};
  for(let i=0;i<5;i++)br(X+(i-2)*r*.16,Y+r*.08,-Math.PI/2+(i-2)*.36+(R()-.5)*.25,r*.42,r*.13,2)},
 fan(x,X,Y,r,C,R){x.lineCap='round';const br=(px,py,a,l,wd,n)=>{const ex=px+Math.cos(a)*l,ey=py+Math.sin(a)*l;x.strokeStyle=css(mix(C[0],C[2],clamp((Y-ey)/(r*1.7),0,1)));x.lineWidth=wd;x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();if(n>0){br(ex,ey,a-.12-R()*.4,l*.84,wd*.74,n-1);br(ex,ey,a+.12+R()*.4,l*.84,wd*.74,n-1)}};br(X,Y,-Math.PI/2+.1,r*.36,r*.1,7)},
 tube(x,X,Y,r,C,R){for(let i=0;i<5;i++){const px=X+(i-2)*r*.3+(R()-.5)*r*.1,hh=r*(.6+R()*.8),wd=r*(.13+R()*.05),lean=(i-2)*r*.1;const g=x.createLinearGradient(px-wd,0,px+wd*1.4,0);g.addColorStop(0,css(C[0]));g.addColorStop(.55,css(C[1]));g.addColorStop(1,css(C[2]));x.fillStyle=g;x.beginPath();x.moveTo(px-wd*.7,Y+3);x.quadraticCurveTo(px-wd,Y-hh*.5,px+lean-wd*1.05,Y-hh);x.lineTo(px+lean+wd*1.05,Y-hh);x.quadraticCurveTo(px+wd,Y-hh*.5,px+wd*.7,Y+3);x.fill();
  x.fillStyle=css(C[2]);x.beginPath();x.ellipse(px+lean,Y-hh,wd*1.08,wd*.45,0,0,TAU);x.fill();x.fillStyle=css(mix(C[0],[10,14,40],.45));x.beginPath();x.ellipse(px+lean,Y-hh+wd*.06,wd*.72,wd*.27,0,0,TAU);x.fill()}},
 soft(x,X,Y,r,C,R){for(let i=0;i<70;i++){const k=i/70,a=-Math.PI*R(),d=r*(.95-k*.35)*Math.sqrt(R());const px=X+Math.cos(a)*d*.85,py=Y-r*.12+Math.sin(a)*d*1.05;dab(x,px,py,r*(.15-.08*k),ramp(C,clamp(k*.7+(Y-py)/r*.35,0,1)),.92)}},
 whip(x,X,Y,r,C,R){x.lineCap='round';for(let i=0;i<4;i++){const l=r*(1+R()*1.1),b=(R()-.2)*r*.7;x.strokeStyle=css(C[i%2]);x.lineWidth=r*.055;x.beginPath();x.moveTo(X+i*r*.1,Y+2);x.bezierCurveTo(X+i*r*.1+b*.1,Y-l*.4,X+b*1.4,Y-l*.6,X+b,Y-l);x.stroke();for(let k=1;k<9;k++){const q=k/9;dab(x,X+i*r*.1*(1-q)+b*q*q*1.05,Y-l*q,r*.045,C[2],.75)}}},
 glass(x,X,Y,r,C,R){for(let i=0;i<3;i++){const px=X+(i-1)*r*.55,hh=r*(.8+R()*.6),wd=r*.24;const g=x.createLinearGradient(px-wd,0,px+wd,0);g.addColorStop(0,css(C[0],.9));g.addColorStop(.6,css(C[2],.85));g.addColorStop(1,css(C[1],.9));x.fillStyle=g;x.beginPath();x.moveTo(px-wd*.3,Y+2);x.bezierCurveTo(px-wd*1.5,Y-hh*.4,px-wd*1.2,Y-hh*.8,px-wd*.8,Y-hh);x.lineTo(px+wd*.8,Y-hh);x.bezierCurveTo(px+wd*1.2,Y-hh*.8,px+wd*1.5,Y-hh*.4,px+wd*.3,Y+2);x.fill();
  x.strokeStyle=css(C[0],.4);x.lineWidth=Math.max(.6,r*.02);x.beginPath();for(let k=1;k<7;k++){x.moveTo(px-wd,Y-hh*k/7);x.lineTo(px+wd,Y-hh*(k+.7)/7);x.moveTo(px+wd,Y-hh*k/7);x.lineTo(px-wd,Y-hh*(k+.7)/7)}x.stroke();x.fillStyle=css(C[0],.85);x.beginPath();x.ellipse(px,Y-hh,wd*.7,wd*.22,0,0,TAU);x.fill()}}
};
const KIT={reef:[1,['brain','table','stag','fan','tube','soft','stag','brain','soft'],[['#7a2f5c','#d8627c','#ffc2a0'],['#8a4a1e','#e09a3e','#ffe69a'],['#4a2f86','#9a68c4','#e4bdf0'],['#1f6a62','#4fb48e','#cdf0b0'],['#96362f','#ee7a50','#ffd19a'],['#2c5a92','#5c9cd0','#c4ecf2']]],
 cliff:[.62,['soft','fan','tube','whip','brain'],[['#5a2a5e','#a0508a','#e0a0b0'],['#23506a','#4a8c96','#a8d8c4'],['#6a3a30','#b06c4c','#e6bc88']]],
 dusk:[.5,['whip','fan','glass','whip'],[['#3c2a6a','#7a60a8','#cbb8e4'],['#5c2a58','#a05a84','#e6b0bc']]],
 deep:[.3,['glass','whip'],[['#34405c','#7888a0','#d0dadc'],['#4c3440','#946a66','#d8b498']]],trench:[0,[],[]]};
function deco(name,x,R){const[den,kinds,cols]=KIT[name],{u,W,H,M,w}=Q,pal=cols.map(c=>c.map(hex)),wrapDraw=(f,Y)=>{for(const o of[0,H,-H]){if(Y+o<-20*u||Y+o>H+130*u)continue;x.save();f(Y+o);x.restore()}};
 if(den)Q.led.forEach((ly,li)=>{const n=Math.max(1,Math.round(5*den*(w>700?1:.7)));const ex=Q.edge(ly+16*u);
  for(let i=0;i<n;i++){const X=M*.95+(ex-M*.95-8*u)*((i+.35+R()*.5)/n),r=(name==='reef'?25+R()*20:19+R()*14)*u*(w<700?.8:1),k=kinds[(li*2+i*3+(R()*2|0))%kinds.length],C=pal[(R()*pal.length)|0],s=(R()*1e6)|0;
   wrapDraw(Y=>PAINT[k](x,X,Y,r,C,seq(s)),ly+Q.tilt(li,X)+7*u+R()*4*u)}});
 if(name==='reef')for(let i=0;i<46;i++){const Y=R()*H,ex=Q.edge(Y),X=M*.8+R()*(ex-M*.8-14*u),r=(9+R()*13)*u,k=['soft','brain','soft','stag'][i%4],C=pal[(R()*pal.length)|0],s=(R()*1e6)|0;wrapDraw(y=>PAINT[k](x,X,y,r,C,seq(s)),Y)}
 if(name==='trench'||name==='deep'){Q.led.forEach((l0,li)=>{for(let i=0;i<70;i++){const X=M*.6+R()*(Q.edge(l0+22*u)-M*.6-10*u),ly=l0+Q.tilt(li,X)+R()*R()*26*u;wrapDraw(Y=>{x.globalAlpha=.3;x.fillStyle=css(name==='deep'?[150,158,160]:[196,190,164]);x.beginPath();x.ellipse(X,Y+R()*8*u,(9+R()*20)*u,(.8+R()*1.7)*u,.05,0,TAU);x.fill()},ly+3*u)}})}}

/* ---------- 其他快取 ---------- */
function cache(k,f){return Q.t[k]||(Q.t[k]=f())}
const spr=(k,rgb,p=.4)=>cache('sp'+k,()=>{const c=mk(64,64),x=c.getContext('2d',{willReadFrequently:true}),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(p,`rgba(${rgb},.42)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return c});
// 天空：每一朵雲都用筆觸堆
const sky=()=>cache('sky',()=>{const{w,h,u}=Q,H=Math.round(h*1.05),c=mk(w,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(77);SEA.bg(x,w,H,['#2f7fb6','#5caacb','#a5d3d3','#f3e3bd','#ffd3a0']);x.lineCap='round';
 for(let i=0;i<700;i++){const Y=R()*H,k=Y/H,C=ramp(['#3a8abf','#66b0cf','#b0d8d2','#f7e6c0','#ffd7a6'].map(hex),k);x.globalAlpha=.22;x.strokeStyle=css(mix(C,[255,250,235],R()*.35));x.lineWidth=(6+R()*16)*u;const X=R()*w,l=(40+R()*120)*u;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+l*.5,Y-8*u,X+l,Y+R()*6);x.stroke()}
 const sx=w*.7,sy=H*.66,g=x.createRadialGradient(sx,sy,0,sx,sy,h*.42);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.085,'rgba(255,246,205,1)');g.addColorStop(.12,'rgba(255,232,170,.55)');g.addColorStop(.4,'rgba(255,214,150,.2)');g.addColorStop(1,'rgba(255,214,150,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(0,0,w,H);
 const cl=(cx,cy,s,sd)=>{const r=seq(sd),P=[];for(let i=0;i<13;i++){const q=(i-6)/6,rr=(.075+.13*Math.exp(-Math.pow((q+.12)*2,2)))*(.75+r()*.55);P.push([q*.46+(r()-.5)*.05,.07-rr*(.75+r()*.7),rr])}
  P.sort((a,b)=>a[1]-b[1]);for(const p of P){const n=130;for(let i=0;i<n;i++){const k=i/n,a=r()*TAU,d=Math.sqrt(r())*(1-.45*k)*p[2],px=p[0]+Math.cos(a)*d+p[2]*.16*k,yy=p[1]+Math.sin(a)*d*.85-p[2]*.26*k;if(yy>.1)continue;const lit=clamp((p[1]-yy)/p[2]*.6+.45+k*.25,0,1);dab(x,cx+px*s,cy+yy*s,s*p[2]*(.3-.16*k),ramp(['#8fa9c2','#bcc3cd','#efdcc4','#fff3dc','#fffdf6'].map(hex),lit+(r()-.5)*.12),.3)}}};
 cl(w*.2,H*.5,w*.2+60*u,5);cl(w*.55,H*.3,w*.12+50*u,11);cl(w*.93,H*.42,w*.15+50*u,23);cl(w*.42,H*.72,w*.07+30*u,31);cl(w*.03,H*.76,w*.08+30*u,37);return c});
// 龜山島：右邊龜首、中間龜甲、左邊拖著龜尾
const isle=()=>cache('isle',()=>{const s=Math.max(.5,Q.u*(Q.w<700?.75:1.05)),c=mk(330*s,130*s),x=c.getContext('2d',{willReadFrequently:true}),R=seq(9);x.scale(s,s);
 const top=[[4,120],[40,116],[70,108],[96,88],[122,58],[146,30],[164,22],[182,34],[204,60],[224,88],[238,99],[250,92],[262,76],[276,70],[290,80],[302,100],[312,120]];
 SEA.blob(x,top);x.lineTo(4,122);x.closePath();const g=x.createLinearGradient(0,20,0,122);g.addColorStop(0,'#5f8b98');g.addColorStop(.6,'#7ba3a5');g.addColorStop(1,'#c0cdbd');x.fillStyle=g;x.fill();x.save();x.clip();x.lineCap='round';
 for(let i=0;i<520;i++){const X=R()*320,Y=20+R()*100,right=X>165&&X<240||X>276;x.globalAlpha=.4;x.strokeStyle=css(mix(hex(right?'#d9c9a0':'#3f6f80'),hex(right?'#93aa98':'#6f9a92'),R()));x.lineWidth=1.5+R()*4;const sl=X<164?-1:1;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(5+R()*9)*sl,Y+8+R()*10);x.stroke()}
 x.restore();return c});
// 焦散光紋
const caus=()=>cache('caus',()=>{const n=192,c=mk(n,n),x=c.getContext('2d',{willReadFrequently:true}),I=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i/n*4,Y=j/n*4;let f=9,g=9;const wx=X+.16*Math.sin(Y*Math.PI/2*2),wy=Y+.16*Math.sin(X*Math.PI/2*2),a0=Math.floor(wx),b0=Math.floor(wy);
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const p=wr(a0+a,4),q=wr(b0+b,4),dx=a0+a+hsh(p,q,8)-wx,dy=b0+b+hsh(p,q,9)-wy,d=dx*dx+dy*dy;if(d<f){g=f;f=d}else if(d<g)g=d}
  const v=Math.pow(1-clamp((Math.sqrt(g)-Math.sqrt(f))*2.6,0,1),2.2),k=(j*n+i)*4;I.data[k]=225;I.data[k+1]=255;I.data[k+2]=225;I.data[k+3]=v*255}x.putImageData(I,0,0);const o=mk(n*3,n*3),y=o.getContext('2d',{willReadFrequently:true});for(let i=0;i<9;i++)y.drawImage(c,(i%3)*n,(i/3|0)*n);return o});
const beam=()=>cache('beam',()=>{const c=mk(128,256),x=c.getContext('2d',{willReadFrequently:true}),I=x.createImageData(128,256);for(let j=0;j<256;j++)for(let i=0;i<128;i++){const X=(i-63.5)/64,k=(j*128+i)*4,s=.35+.65*vn(i/9,1,99,4);I.data[k]=235;I.data[k+1]=255;I.data[k+2]=232;I.data[k+3]=255*Math.pow(1-Math.abs(X),1.4)*s*Math.pow(1-j/256,1.15)*Math.min(1,j/14)}x.putImageData(I,0,0);return c});
const skin=()=>cache('skin',()=>{const K=caus(),c=mk(576,96),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(K,0,0,576,576,0,0,576,300);x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,96);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,576,96);return c});
// 水中的雲霧狀筆觸（白色、可著色濃淡），讓水不是平的
const murk=()=>cache('murk',()=>{const W=Math.round(Q.w/4),H=Math.round(Q.h*1.3/4),c=mk(W,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(41),A=spr('mA','214,240,255',.5),B=spr('mB','3,12,38',.5);for(let i=0;i<620;i++){const X=R()*W*1.2-W*.1,Y=R()*H,n=fbm(X/70,Y/H*4,4,3,3)-.5,l=(26+R()*60),b=l*(.16+R()*.16);x.globalAlpha=Math.min(1,Math.abs(n)*1.5);for(const o of[0,H,-H]){if(Y+o<-b||Y+o>H+b)continue;x.save();x.translate(X,Y+o);x.rotate(-.12+R()*.1);x.drawImage(n>0?A:B,-l,-b,l*2,b*2);x.restore()}}return c});
// 遠方海底山（厚塗剪影，三座重疊）
const mount=()=>cache('mount',()=>{const{w,h,u}=Q,H=Math.round(h*.8),c=mk(w,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(19);x.lineCap='round';
 const L=[[.24,.34,.10,['#24304e','#33456a','#50668a']],[.66,.44,.04,['#1f2844','#2e3c5e','#4c5f82']],[.40,.24,.42,['#1a2036','#28324e','#46536e']]];
 L.forEach(([cx,wd,ty,cs],li)=>{const P=cs.map(hex),top=X=>{const k=Math.abs(X/w-cx)/wd*Math.min(1,w/h*.95);return H*(ty+.95*Math.pow(k,1.12))+(fbm(X/(70*u),li*5+.5,99,li+2,4)-.5)*110*u};
  x.globalAlpha=1;const g=x.createLinearGradient(0,H*ty,0,H);g.addColorStop(0,css(P[1]));g.addColorStop(.55,css(P[0]));g.addColorStop(1,css(P[0],0));x.fillStyle=g;x.beginPath();x.moveTo(0,H);for(let X=0;X<=w+6;X+=6)x.lineTo(X,Math.min(H,top(X)));x.lineTo(w,H);x.fill();
  for(let i=0;i<1500;i++){const X=R()*w,T=top(X),d=Math.pow(R(),1.6)*H*.62,Y=T+d+4*u;if(Y>H)continue;const side=X/w<cx?-1:1,n=fbm(X/(38*u)+side*Y/(120*u),Y/(90*u),99,li+20,3);x.globalAlpha=.55*(1-Y/H)*(1-d/(H*.66));x.strokeStyle=css(ramp(P,clamp((n-.3)*2.2+(side>0?.12:-.12),0,1)));x.lineWidth=(2+R()*7)*u;const l=(10+R()*20)*u;x.beginPath();x.moveTo(X,Y);x.lineTo(X+l*.55*side,Y+l);x.stroke()}});return c});
// 黑煙囪
const VENT=[[.30,1,0],[.44,.72,3],[.60,.86,7]];
const vent=()=>cache('vent',()=>{const u=Q.vu=Q.u*(Q.w<700?.62:1),W=Math.round(420*u),H=Math.round(300*u),c=mk(W,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(63);x.scale(u,u);x.lineCap='round';
 const P=['#1a1420','#33242e','#5c3c3c','#96604a','#d8915c'].map(hex);const dr=(cx,top,bw,tw)=>{for(let i=0;i<1100;i++){const k=Math.pow(R(),.85),Y=top+k*(262-top),wd=lerp(tw,bw,Math.pow(k,1.8))*(1+.22*Math.sin(Y*.13+cx)+.16*Math.sin(Y*.31)),o=(R()*2-1),X=cx+o*wd+Math.sin(Y*.03+cx)*6,n=fbm(X/12,Y/22,99,5,3);x.globalAlpha=.85*(1-ss(.72,1,k));x.strokeStyle=css(ramp(P,clamp(.5*n+.32*o*o+.35*Math.pow(1-k,3)+(o>0?.08:-.08)-.08,0,1)));x.lineWidth=2+R()*6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*7,Y+5+R()*12);x.stroke()}};
 for(let i=0;i<900;i++){const X=R()*420,e=Math.abs(X-210)/210,T=232+34*e*e+10*Math.sin(X*.05),Y=T+R()*R()*(300-T),n=fbm(X/16,Y/12,99,8,3);x.globalAlpha=.8*(1-ss(.6,1,e))*(1-ss(244,286,Y))*.9;x.strokeStyle=css(ramp(P,clamp(n*.7-.12+(1-(Y-T)/50)*.2,0,1)));x.lineWidth=2+R()*6;x.beginPath();x.moveTo(X-8,Y);x.quadraticCurveTo(X,Y-3,X+8,Y+2);x.stroke()}
 dr(110,96,40,7);dr(140,176,30,5);dr(222,138,36,6);dr(312,74,46,8);dr(276,168,34,5);dr(192,204,26,4);return c});
// 沉積物海床
const bed=(k,cs,nod)=>cache(k,()=>{const{w,h,u}=Q,H=Math.round(h*.62),c=mk(w,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(k.length*97+3),P=cs.map(hex);x.lineCap='round';const hz=X=>(16+30*fbm(X/(260*u),1.5,99,k.length,3))*u;Q[k+'h']=hz;
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,css(P[2]));g.addColorStop(.3,css(P[1]));g.addColorStop(1,css(P[0]));x.fillStyle=g;x.beginPath();x.moveTo(0,H);for(let X=0;X<=w+8;X+=8)x.lineTo(X,hz(X));x.lineTo(w,H);x.fill();
 for(let i=0;i<5200;i++){const X=R()*w,z=Math.pow(R(),1.5),Y=hz(X)+3*u+z*(H-50*u),sc=.25+1.5*z,n=fbm(X/(150*sc*u),Y/(34*sc*u),999,12,4),e=n-fbm(X/(150*sc*u),(Y+9*sc*u)/(34*sc*u),999,12,4);x.globalAlpha=.5;x.strokeStyle=css(ramp(P,clamp(.52-z*.3+e*2.4+(n-.5)*.7,0,1)));x.lineWidth=(1.5+R()*6)*sc*u;const l=(12+R()*34)*sc*u;x.beginPath();x.moveTo(X-l,Y+R()*3);x.quadraticCurveTo(X,Y-3*sc*u,X+l,Y);x.stroke()}
 const it=[];for(let i=0;i<nod;i++)it.push([R()*w,Math.pow(R(),1.4),R()]);it.sort((a,b)=>a[1]-b[1]);
 for(const[X,z,q]of it){const Y=hz(X)+8*u+z*(H-70*u),r=(2+17*z)*u*(.6+q*.7);x.globalAlpha=.5;x.fillStyle=css(P[0]);x.beginPath();x.ellipse(X-r*.2,Y+r*.55,r*1.5,r*.4,0,0,TAU);x.fill();x.globalAlpha=1;if(k==='plain'){const gg=x.createRadialGradient(X+r*.2,Y-r*.5,0,X,Y,r*1.15);gg.addColorStop(0,'#8d8478');gg.addColorStop(.45,'#4a4648');gg.addColorStop(1,'#1c2028');x.fillStyle=gg;x.beginPath();x.ellipse(X,Y,r*1.1,r*.8,q,0,TAU);x.fill()}
  else{x.globalAlpha=.75;x.fillStyle=css(P[3]);x.beginPath();x.ellipse(X,Y,r*1.7,r*.75,0,Math.PI,TAU);x.fill();x.fillStyle=css(P[0]);x.beginPath();x.ellipse(X,Y-r*.5,r*.4,r*.18,0,0,TAU);x.fill()}}
 x.globalAlpha=1;return c});
// 最前面失焦的暗色岩角
const near=()=>cache('near',()=>{const{w,h,u}=Q,W=Math.round(w*.13/2),H=Math.round(h*1.9/2),c=mk(W,H),x=c.getContext('2d',{willReadFrequently:true}),R=seq(29);for(const[y0,a,l]of[[.18,.85,.15],[.52,.5,.09],[.8,1,.17]])for(let i=0;i<260;i++){const q=R()*2-1,Y=(y0+q*l)*H,m=W*a*Math.pow(1-q*q,.7)*(.75+.4*fbm(1,Y/(26*u),99,3,3)),X=R()*m,r=(5+R()*12)*u,e=X/m;x.globalAlpha=.16;x.fillStyle=css(mix([8,16,38],[36,56,88],e*e*(q<0?1:.4)));x.beginPath();x.arc(X-r*.6,Y,r,0,TAU);x.fill()}const o=mk(W*2,H*2);o.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0,W*2,H*2);return o});

/* ---------- 逐格繪製 ---------- */
const ZN=[['reef',0,0],['cliff',55,100],['dusk',190,320],['deep',900,1400],['trench',5400,6500]];
const far=(n,W,H)=>cache('far-'+n,()=>{const c=mk(W,H);c.getContext('2d',{willReadFrequently:true}).drawImage(wall(n),0,0,W,H);return c});
function walls(ctx,w,h,d,t){let i=0;while(i<4&&d>ZN[i+1][1])i++;const A=ZN[i][0],B=i&&d<ZN[i][2]?ZN[i-1][0]:null,k=B?ss(ZN[i][1],ZN[i][2],d):1;const{H,W,M}=Q,op=ss(3700,4400,d)*(1-ss(5300,6400,d)),tr=ss(5600,10500,d);
 const sh=.29*tr*Math.min(1,w/h*.8),L=[];if(B)L.push([B,k<.5?1:2-2*k]);L.push([A,Math.min(1,k*2)]);
 // 遠層：同一張岩壁縮小、半透明，就像隔著海水
 const fs=.74,fH=Math.round(H*fs),fW=Math.round(W*fs),fa=(d<150?.42:.5)*(1-op*.8),fin=w*(.005+.05*tr-.05*op);
 for(let s=0;s<2;s++){const off=wr(Q.scroll*.45+s*H*.37+H*.2,fH);for(const[n,a]of L){const T=far(n,fW,fH);ctx.globalAlpha=fa*a;ctx.save();if(s){ctx.translate(w,0);ctx.scale(-1,1)}if(sh>.001)ctx.transform(1,0,sh,1,-sh*h*.5,0);for(let y=-Math.round(off);y<h;y+=fH)ctx.drawImage(T,Math.round(fin),y);ctx.restore()}}
 const inn=w*(.045*tr-.075*op);
 for(let s=0;s<2;s++){const off=Math.round(wr(Q.scroll+s*H*.43,H));for(const[n,a]of L){const T=wall(n);ctx.globalAlpha=a;ctx.save();if(s){ctx.translate(w,0);ctx.scale(-1,1)}if(sh>.001)ctx.transform(1,0,sh,1,-sh*h*.5,0);const X=Math.round(inn-M);for(let y=-off;y<h;y+=H)ctx.drawImage(T,X,y);ctx.restore()}}
 ctx.globalAlpha=1}
const eachLedge=(h,f)=>{const{H,led}=Q;for(let s=0;s<2;s++){const off=wr(Q.scroll+s*H*.43,H);for(let n=0;n<3;n++)for(let i=0;i<led.length;i++){const y=led[i]-off+n*H;if(y>-20&&y<h+260*Q.u)f(s,i,y)}}};
function weeds(ctx,w,h,d,t){const a=ss(12,60,d)*(1-ss(190,300,d));if(a<=0)return;const{u,M}=Q;ctx.globalAlpha=a;
 eachLedge(h,(s,i,y0)=>{if(y0<Q.yS+60)return;const ex=Q.edge(Q.led[i]+16*u)-M;for(let n=0;n<3;n++){const sd=i*9+n+s*50,X0=ex*(.3+.26*n)+rnd(sd)*8*u,y=y0+Q.tilt(i,X0+M),X=s?w-X0:X0,l=(90+rnd(sd+2)*120)*u*(w<700?.75:1),dir=s?-1:1,N=9,ph=sd*1.7,dk=n%2;
  const px=k=>X+dir*(k*k*l*.16)+Math.sin(t*.9+ph-k*2.6)*l*.1*k+Math.sin(t*1.7+ph-k*4)*l*.03*k,py=k=>y+6*u-l*k;
  ctx.fillStyle=dk?'#2f6a52':'#5d8a4a';ctx.beginPath();for(let q=1;q<=N;q++){const k=q/N,xx=px(k),yy=py(k),sg=q%2?1:-1,ll=(17-9*k)*u,an=Math.sin(t*1.2+ph+q)*.25;const c=Math.cos(an)*ll*sg,z=-Math.abs(ll)*.55+Math.sin(an)*ll*.5;ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+c*.35,yy+z-ll*.25,xx+c,yy+z);ctx.quadraticCurveTo(xx+c*.7,yy+z*.2+ll*.2,xx,yy)}ctx.fill();
  ctx.strokeStyle=dk?'#4d9068':'#a3bd68';ctx.lineWidth=2.2*u;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px(0),py(0));for(let q=1;q<=N;q++)ctx.lineTo(px(q/N),py(q/N));ctx.stroke();
  ctx.fillStyle='#d7d584';ctx.beginPath();for(let q=2;q<=N;q+=2){const k=q/N,xx=px(k)+3*u,yy=py(k)+3*u;ctx.moveTo(xx+2.4*u,yy);ctx.arc(xx,yy,2.4*u,0,TAU)}ctx.fill()}});ctx.globalAlpha=1}
const wave=(x,t,w,u)=>Math.sin(x/(150*u)+t*.9)*8*u+Math.sin(x/(67*u)-t*1.3+1)*4*u+Math.sin(x/(31*u)+t*2.1)*1.6*u;
function above(ctx,w,h,d,t,yS){const{u}=Q,st=h*.17*clamp((9-d)/16,.12,1),hz=yS-st,S=sky();
 ctx.drawImage(S,0,Math.round(hz-S.height*.985));if(hz-S.height*.985>0){ctx.fillStyle='#2f7fb6';ctx.fillRect(0,0,w,hz-S.height*.985+1)}
 const I=isle(),ix=w*.36-I.width*.5;ctx.drawImage(I,ix,hz-I.height*.925);
 let g=ctx.createLinearGradient(0,hz,0,yS+12*u);g.addColorStop(0,'#c9ddc8');g.addColorStop(.12,'#82bfc4');g.addColorStop(.55,'#3b9fb8');g.addColorStop(1,'#2387ab');ctx.fillStyle=g;ctx.fillRect(0,hz,w,yS-hz+16*u);
 // 海面筆觸：越近越大，太陽下方有碎光
 ctx.lineCap='round';for(let pass=0;pass<3;pass++){ctx.strokeStyle=['rgba(19,98,138,.5)','rgba(178,228,220,.6)','rgba(255,240,196,.9)'][pass];for(let b=0;b<3;b++){ctx.lineWidth=(1+b*1.5)*u*(pass?.8:1.3);ctx.beginPath();const n=pass===2?20:30;for(let i=0;i<n;i++){const id=i+b*61+pass*200,z=(b+rnd(id))/3,z2=z*z,Y=hz+3*u+z2*(st-4*u)+Math.sin(t*1.1+id)*2*u*z,sp=pass===2?(rnd(id+.5)-.5)*w*(.05+.2*z):0;const X=pass===2?w*.7+sp:wr(rnd(id+.5)*w*1.2+t*(4+14*z)*u,w*1.2)-w*.1,l=(6+38*z)*u*(.6+.4*Math.sin(t*1.7+id*2.3));ctx.moveTo(X-l,Y);ctx.quadraticCurveTo(X,Y-5*u*z,X+l,Y+u*z)}ctx.stroke()}}}
function surfPath(ctx,w,t,yS,u,o){for(let x=-10;x<=w+14;x+=14)ctx.lineTo(x,yS+o+wave(x,t,w,u))}

// 從水面斜射下來的光柱
function beams(c,w,h,t,la,top,u){const B=beam();for(let i=0;i<7;i++){const p=.5+.5*Math.sin(t*(.21+i*.05)+i*2.1),X=w*(.02+.17*i)+Math.sin(t*.12+i)*w*.03,bw=(w*(.1+.09*rnd(i+4))+40*u),len=h*(1.05-.2*rnd(i))*(.55+.45*la);c.globalAlpha=la*(.16+.26*p);c.save();c.transform(1,0,-.26,1,X+w*.12,Math.max(top,-40*u));c.drawImage(B,-bw/2,0,bw,len);c.restore()}}
// 每呼叫一次就多備好一張快取；全部備好回傳 false
function prep(){const n=ZN.find(z=>!Q.t[z[0]]);if(n){wall(n[0]);far(n[0],Math.round(Q.W*.74),Math.round(Q.H*.74));return true}
 for(const f of[murk,mount,vent,near,caus,skin,beam,()=>bed('plain',PL,170),()=>bed('floor',FL,60)]){const b=Object.keys(Q.t).length;f();if(Object.keys(Q.t).length>b)return true}return false}

SEA.env={
bake(k){setup0(...REF[k]);return ZN.map(n=>[n[0],wall(n[0])])},
load(w){const k=w<700?"m":"d";if(BK&&BK[k])return Promise.resolve();return Promise.all(ZN.map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([n[0],i]);i.onerror=no;i.src="img/"+k+"-"+n[0]+".webp"}))).then(a=>{(BK=BK||{})[k]=Object.fromEntries(a);if(Q)Q=null})},
// 可選：載入畫面時呼叫，每次備一張，回傳 false 表示備好了
warm(w,h){if(!Q||Q.w!==w||Q.h!==h)setup(w,h);return prep()},
back(ctx,w,h,d,t,ppm){
 if(!Q||Q.w!==w||Q.h!==h)setup(w,h);const{u}=Q;ppm=ppm>0?ppm:1;
 if(Q.ld===null)Q.scroll=d*ppm;else Q.scroll+=(d-Q.ld)*(ppm+Q.lp)/2;Q.ld=d;Q.lp=ppm;Q.d=d;Q.n++;
 // 趁空檔先把後面的岩壁畫好，免得下潛時卡住
 if(Q.n%25===0)prep()
 const yS=h/2-d*ppm;Q.yS=yS;const vis=yS>-30*u;ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 const C=water(d),y0=vis?Math.min(h,yS-14*u):0;
 if(vis)above(ctx,w,h,d,t,yS);
 if(vis){ctx.save();ctx.beginPath();ctx.moveTo(-10,h+5);surfPath(ctx,w,t,yS,u,0);ctx.lineTo(w+20,h+5);ctx.closePath();ctx.clip()}
 const la=1-ss(60,260,d);
 // 漸層、水的濃淡、光柱先在四分之一大小的畫布合成，再一次放大貼上
 const lw=Math.ceil(w/4),lh=Math.ceil(h/4),lo=cache('low',()=>mk(lw,lh)),z=Q.lx||(Q.lx=lo.getContext('2d',{willReadFrequently:true})),q0=Math.max(0,y0)/4;
 let g=z.createLinearGradient(0,vis?Math.max(-h*.2,y0)/4:0,0,lh+q0*.4);g.addColorStop(0,css(C[0]));g.addColorStop(.5,css(C[1]));g.addColorStop(1,css(C[2]));z.globalCompositeOperation='source-over';z.globalAlpha=1;z.fillStyle=g;z.fillRect(0,0,lw,lh);
 {const m=murk(),o=wr(Q.scroll*.05+t*.75,m.height);z.globalAlpha=.36;for(let y=-o;y<lh;y+=m.height)z.drawImage(m,Math.sin(t*.05)*3-3,y,lw+7,m.height)}
 if(la>.01){z.globalCompositeOperation='lighter';beams(z,lw,lh,t,la,vis?yS/4:-10,u/4)}
 ctx.drawImage(lo,0,0,lw,lh,0,0,lw*4,lh*4);
 // 海底山
 const ma=ss(850,1300,d)*(1-ss(3500,4300,d));if(ma>0){const m=mount(),k=(d-850)/3450;ctx.globalAlpha=ma*.95;ctx.drawImage(m,Math.sin(t*.03)*4,Math.round(h*(.62-.5*k)));ctx.globalAlpha=1}
 // 黑煙囪熱泉
 const va=ss(2050,2400,d)*(1-ss(2950,3300,d));if(va>0){const V0=vent(),u=Q.vu,vx=w*.5-V0.width*.5,vy=h*(1.02-(d-2050)/1250*.72)-V0.height*.3,gl=spr('v','255,86,40',.35),sm=spr('s','20,14,24',.5);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=va*(.34+.05*Math.sin(t*1.3));ctx.drawImage(gl,vx-70*u,vy-60*u,V0.width+140*u,V0.height+110*u);ctx.globalCompositeOperation='source-over';
  const T=[[110,96],[222,138],[312,74]];for(const[a,b]of T)for(let i=0;i<9;i++){const k=wr(t*.09+i/9+a*.01,1),r=(12+74*k)*u;ctx.globalAlpha=va*.8*(1-k)*Math.min(1,k*9);ctx.drawImage(sm,vx+a*u+Math.sin(k*7+a+t*.3)*18*k*u+k*34*u-r,vy+b*u-k*230*u-r,r*2,r*2)}
  ctx.globalAlpha=va*.9;ctx.drawImage(V0,vx,vy);ctx.globalCompositeOperation='lighter';for(const[a,b]of T){const r=(17+2*Math.sin(t*2+a))*u;ctx.globalAlpha=va*.5;ctx.drawImage(gl,vx+a*u-r,vy+b*u-r,r*2,r*2)}ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 // 深淵平原
 const pa=ss(3700,4200,d)*(1-ss(5700,6500,d));if(pa>0){const p=bed('plain',PL,170),y=d<4600?lerp(1.05,.66,ss(3650,4600,d)):lerp(.66,.2,Math.pow((d-4600)/1900,2));ctx.globalAlpha=pa;ctx.drawImage(p,0,Math.round(h*y));const yb=Math.round(h*y)+p.height;if(yb<h){ctx.fillStyle=PL[0];ctx.fillRect(0,yb,w,h-yb)}ctx.globalAlpha=1}
 walls(ctx,w,h,d,t);weeds(ctx,w,h,d,t);
 // 焦散：只落在岩壁上
 const ca=(1-ss(15,75,d))*.17;if(ca>.01){const K=caus();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=ca*1.3*(.85+.15*Math.sin(t*1.1));const ox=wr(t*14,192),oy=wr(Q.scroll-t*5,192),st=10;
  // 切成細橫條貼上，寬度跟著岩壁輪廓走（比裁切路徑快很多）
  for(let s=0;s<2;s++){const off=Q.scroll+s*Q.H*.43;for(let y=Math.max(0,Math.floor(yS));y<h;y+=st){const e=Math.min(380,Math.round(Q.edge(y+st/2+off)-Q.M-3));if(e>0)ctx.drawImage(K,s?ox+380-e:ox,wr(y+oy,192),e,st,s?w-e:0,y,e,st)}}ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 // 海床
 const fy=h*.8+(10935-d)*Math.max(ppm,.3);if(fy<h+40*u&&d>9500){const f=bed('floor',FL,60);ctx.drawImage(f,0,Math.round(fy-30*u));const cl=spr('c','190,186,164',.45);for(let i=0;i<7;i++){const r=(90+50*rnd(i))*u;ctx.globalAlpha=.13+.05*Math.sin(t*.4+i);ctx.drawImage(cl,wr(rnd(i+7)*w+t*5,w+r*2)-r*2,fy-r*.42+8*u,r*3.2,r*.8)}ctx.globalAlpha=1}
 if(vis){// 水面正下方的亮霧與水線
  g=ctx.createLinearGradient(0,yS-10*u,0,yS+190*u);g.addColorStop(0,'rgba(214,250,232,.95)');g.addColorStop(.12,'rgba(150,232,224,.72)');g.addColorStop(.5,'rgba(96,204,212,.3)');g.addColorStop(1,'rgba(80,190,205,0)');ctx.fillStyle=g;ctx.fillRect(0,yS-20*u,w,212*u);
  const K=skin();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;for(let x=-Math.round(wr(t*22,576));x<w;x+=576)ctx.drawImage(K,x,yS-8*u,576,110*u);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.restore();
  ctx.lineJoin='round';for(const[o,lw,c]of[[-5,9,'rgba(28,120,156,.55)'],[0,6,'rgba(236,255,244,.95)'],[6,3,'rgba(255,255,255,.4)']]){ctx.strokeStyle=c;ctx.lineWidth=lw*u;ctx.beginPath();surfPath(ctx,w,t,yS,u,o*u);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,250,.85)';ctx.beginPath();for(let i=0;i<40;i++){const x=wr(rnd(i+90)*w+t*9*u,w),y=yS+wave(x,t,w,u)+(rnd(i+50)-.3)*13*u,r=(1+2.6*rnd(i+20))*u;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU)}ctx.fill()}
 ctx.restore()},
front(ctx,w,h,d,t){
 if(!Q||Q.w!==w||Q.h!==h){setup(w,h);Q.d=d}const{u}=Q,sc=Q.scroll,yS=Q.yS;ctx.save();
 // 失焦的近景岩角
 const na=ss(20,90,d);if(na>0){const N=near(),nH=N.height;ctx.globalAlpha=na*.92;for(let s=0;s<2;s++){const o=wr(sc*1.5+s*nH*.47,nH);ctx.save();if(s){ctx.translate(w,0);ctx.scale(-1,1)}for(let y=-Math.round(o);y<h;y+=nH)ctx.drawImage(N,-Math.round(w*.03),y);ctx.restore()}}
 // 海洋雪：三種遠近，慢慢往下飄
 const sa=ss(60,400,d),cnt=Math.round(clamp(w*h/11000,34,130)),sn=spr('n','226,234,232',.3),pl=spr('p','190,240,190',.3);
 for(let i=0;i<cnt;i++){const z=rnd(i+.3),z2=.5+z*z*1.6,X=wr(rnd(i+40)*w+Math.sin(t*.25+i)*16+t*(3+5*z),w+20)-10,Y=wr(rnd(i+80)*h+t*(7+13*z)-sc*z2,h+20)-10;if(Y<yS+30*u)continue;const r=(1.6+4.6*Math.pow(z,3)+(i%31===0?6:0))*u,tw=.7+.3*Math.sin(t*.8+i*1.9);ctx.globalAlpha=(.3+.45*(1-z*.6))*tw*(i%3?Math.max(sa,.3):1);ctx.drawImage(sa<.5&&i%3===0?pl:sn,X-r,Y-r,r*2,r*(2+.8*rnd(i)))}
 // 一叢叢的絮狀雪
 if(sa>0)for(let i=0;i<12;i++){const X=wr(rnd(i+300)*w+t*4,w+40)-20,Y=wr(rnd(i+340)*h+t*13-sc*1.2,h+40)-20,a=Math.sin(t*.3+i)*.5+i;ctx.globalAlpha=sa*.42;for(let k=0;k<4;k++){const l=(k-1.5)*3.4*u,r=(2.4+3*rnd(i*4+k))*u;ctx.drawImage(sn,X+Math.cos(a)*l+(rnd(i+k*9)-.5)*4*u-r,Y+Math.sin(a)*l-r,r*2,r*2)}}
 // 泡泡
 const ba=1-ss(40,130,d);if(ba>0){const n=w<700?14:26;for(let i=0;i<n;i++){const g=i%5,X=w*(.1+.2*g)+rnd(g)*w*.08+Math.sin(t*2+i*1.3)*7*u+(rnd(i+5)-.5)*50*u,Y=h+30-wr(rnd(i+12)*h+t*(46+34*rnd(i+3))*u+sc,h+60),r=(2+6*Math.pow(rnd(i+66),2))*u;if(Y<yS+16*u+r)continue;ctx.globalAlpha=ba*.8;ctx.fillStyle='rgba(200,245,250,.2)';ctx.strokeStyle='rgba(232,255,255,.8)';ctx.lineWidth=1.1*u;ctx.beginPath();ctx.ellipse(X,Y,r*1.08,r*.94,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(X-r*.35,Y-r*.35,r*.22,0,TAU);ctx.fill()}}
 // 中深層偶爾閃一下的發光浮游生物
 const ga=ss(250,600,d)*(1-ss(4500,8000,d)*.7);if(ga>0){ctx.globalCompositeOperation='lighter';const b=spr('b','96,214,255',.25);for(let i=0;i<16;i++){const X=wr(rnd(i+500)*w+Math.sin(t*.3+i)*30,w),Y=wr(rnd(i+530)*h-sc*.8-t*4,h),f=Math.pow(Math.max(0,Math.sin(t*.7+i*2.4)),6),r=(5+7*rnd(i+9))*u;if(f<.02)continue;ctx.globalAlpha=ga*f*.8;ctx.drawImage(b,X-r,Y-r,r*2,r*2)}}
 ctx.restore()},
sound:null};
const PL=['#142430','#2c4250','#58706f','#a0aa92'],FL=['#33343a','#5d5a55','#91897a','#d2c6a8'];

/* ---------- 聲音 ---------- */
SEA.env.sound=(()=>{let A=null,out,echo,N={},muted=false,D=0,tW=0,tC=0,last=0;const safe=f=>(...a)=>{try{return f(...a)}catch(e){if(G.__envDebug)throw e}};
 const gain=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to||out);return g};
 const noise=(sec,brown)=>{const b=A.createBuffer(1,A.sampleRate*sec,A.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){const n=Math.random()*2-1;if(brown){l=(l+.02*n)/1.02;x[i]=l*3.4}else x[i]=n}const f=Math.min(4000,x.length>>2);for(let i=0;i<f;i++){const k=i/f;x[i]=x[i]*k+x[x.length-f+i]*(1-k)}b._end=(x.length-f)/A.sampleRate;return b};
 const loop=(buf,to)=>{const s=A.createBufferSource();s.buffer=buf;s.loop=true;s.loopEnd=buf._end;s.connect(to);s.start();return s};
 const filt=(ty,f,q,to)=>{const b=A.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const lfo=(f,amt,p)=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.value=amt;o.connect(g);g.connect(p);o.start()};
 // 一個音：頻率路徑 fs 平均分布在 dur 內
 const tone=(ty,fs,dur,v,o={})=>{const n=A.currentTime+(o.at||0),s=A.createOscillator(),g=A.createGain();s.type=ty;s.frequency.setValueAtTime(fs[0],n);fs.slice(1).forEach((f,i)=>s.frequency.exponentialRampToValueAtTime(f,n+dur*(i+1)/(fs.length-1)));g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+(o.a||.01));if(o.hold)g.gain.setValueAtTime(v,n+dur*o.hold);g.gain.exponentialRampToValueAtTime(.0001,n+dur);
  let e=s;if(o.lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);e=f}e.connect(g);g.connect(out);if(o.echo){const k=A.createGain();k.gain.value=o.echo;g.connect(k);k.connect(echo)}s.start(n);s.stop(n+dur+.05)};
 const puff=(ty,f0,f1,q,dur,v,o={})=>{const n=A.currentTime+(o.at||0),s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=N.white;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+(o.a||dur*.3));g.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(b);b.connect(g);g.connect(out);if(o.echo){const k=A.createGain();k.gain.value=o.echo;g.connect(k);k.connect(echo)}s.start(n,Math.random()*2);s.stop(n+dur+.05)};
 const whale=()=>{const b=150+Math.random()*110,v=.035;[[b,b*1.5,b*1.3,b*.8],[b*1.2,b*.9,b*1.7],[b*.7,b*.62,b*.8,b*.5]].forEach((f,i)=>{const at=i*2.7+Math.random()*.5;tone('sine',f,2.3,v,{a:.5,hold:.6,echo:.8,at});tone('triangle',f.map(q=>q*2.01),2.3,v*.18,{a:.6,echo:.8,at})})};
 const creak=()=>{const b=60+Math.random()*50,n=4+(Math.random()*7|0);let at=0;for(let i=0;i<n;i++){at+=.05+Math.random()*.13;tone('sawtooth',[b*(1+i*.05),b*(.86+i*.05)],.1,.05,{lp:420,echo:.5,at})}tone('sine',[b*.8,b*.5],1.6,.07,{a:.12,echo:.6,at:at+.05})};
 return{
 start:safe(()=>{if(A){if(A.state==='suspended')A.resume();return}const K=G.AudioContext||G.webkitAudioContext;if(!K)return;A=new K();const cp=A.createDynamicsCompressor();cp.connect(A.destination);out=A.createGain();out.gain.value=muted?0:.0001;out.connect(cp);if(!muted)out.gain.setTargetAtTime(.85,A.currentTime,.8);
  // 兩條互相餵的延遲，做出空曠的水下回音
  echo=A.createGain();const d1=A.createDelay(2),d2=A.createDelay(2),f1=filt('lowpass',1300,.4,d2),f2=A.createGain(),wet=gain(.5);d1.delayTime.value=.37;d2.delayTime.value=.53;f2.gain.value=.58;echo.connect(d1);d1.connect(f1);d2.connect(f2);f2.connect(d1);d1.connect(wet);d2.connect(wet);
  N.white=noise(4);const br=noise(6,true);
  N.wave=gain(0);const sw=gain(.55,N.wave);lfo(.11,.3,sw.gain);lfo(.067,.16,sw.gain);const wf=filt('lowpass',1500,.3,sw);lfo(.11,650,wf.frequency);loop(N.white,wf);
  N.under=gain(0);N.uf=filt('lowpass',420,.6,N.under);lfo(.07,70,N.uf.frequency);loop(br,N.uf);
  N.drone=gain(0);const dg=gain(.5,N.drone);lfo(.05,.22,dg.gain);for(const[f,v]of[[41,.5],[41.6,.4],[61.7,.22],[82.6,.1]]){const o=A.createOscillator(),g=A.createGain();o.type=f>80?'triangle':'sine';o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(dg);o.start()}
  N.rum=gain(0);loop(br,filt('lowpass',95,1.2,N.rum));tW=A.currentTime+9;tC=A.currentTime+14}),
 depth:safe(d=>{D=d;if(!A||A.state!=='running')return;const n=A.currentTime;if(n-last<.1)return;last=n;const s=(p,v)=>p.setTargetAtTime(v,n,.5),up=1-ss(-3,5,d);
  s(N.wave.gain,.2*up+.035*(1-ss(5,45,d)));s(N.under.gain,(.42-.2*ss(300,3000,d))*(1-up*.85));s(N.uf.frequency,lerp(620,150,ss(0,1500,d)));s(N.drone.gain,.3*ss(150,2500,d));s(N.rum.gain,.55*ss(1500,8000,d));
  if(n>tW){tW=n+26+Math.random()*30;if(!muted&&d>40&&d<2200)whale()}if(n>tC){tC=n+16+Math.random()*26;if(!muted&&d>700)creak()}}),
 play:safe(k=>{if(!A||muted)return;if(A.state==='suspended')A.resume();
  if(k==='open'){puff('bandpass',300,1900,.8,.5,.13,{echo:.3});[392,523,659].forEach((f,i)=>tone('sine',[f,f],.9,.055,{at:.08+i*.07,echo:.5}))}
  else if(k==='flip'){puff('bandpass',900,3600,.7,.22,.13);puff('highpass',2600,1700,.5,.1,.06,{at:.17,a:.008})}
  else if(k==='close'){puff('bandpass',1700,260,.8,.42,.12);tone('sine',[440,262],.45,.06,{echo:.3})}
  else if(k==='ping'){tone('sine',[1180,1150],1.3,.13,{a:.006,echo:.9});tone('sine',[2360,2300],.4,.02,{echo:.6})}
  else if(k==='bottom'){tone('sine',[92,38],2.4,.42,{a:.02,echo:.5});puff('lowpass',700,110,.7,2.6,.3,{a:.05});[196,294,392,587].forEach((f,i)=>tone('sine',[f,f],4,.04,{at:.7+i*.28,a:.5,echo:.8}))}}),
 mute:safe(b=>{muted=!!b;if(A)out.gain.setTargetAtTime(muted?0:.85,A.currentTime,.08)})}})();
})();
