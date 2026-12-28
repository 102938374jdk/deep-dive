// 用法：node tools/render-env.cjs [深度…]  → out/env.png、out/env-m.png（加 dark 模擬探照燈）
const C=require('@napi-rs/canvas'),fs=require('fs'),path=require('path');globalThis.__mk=(w,h)=>C.createCanvas(w,h);
const load=require('./load.cjs'),SEA=load(['env']),a=process.argv.slice(2),dark=a.includes('dark'),D=a.map(Number).filter(x=>!isNaN(x));
const P=d=>d<200?14:d<1000?3:d<4000?1.2:.6;
const T0=Date.now();
// 先讓所有快取建好，量到的才是平時的速度
const warm=(w,h)=>{for(;;){const s=performance.now();if(!SEA.env.warm(w,h))break;process.stdout.write((performance.now()-s|0)+' ')}console.log('← 快取 ms')};
function sheet(w,h,ds,cols,z,f){const rows=Math.ceil(ds.length/cols),o=C.createCanvas(cols*w*z,rows*h*z),x=o.getContext('2d'),c=C.createCanvas(w,h),y=c.getContext('2d');warm(w,h);
 ds.forEach((d,i)=>{const t=12.3+i;SEA.env.back(y,w,h,d,t,P(d));SEA.env.front(y,w,h,d,t);
  if(dark&&d>200){const g=y.createRadialGradient(w*.25,h*.5,0,w*.25,h*.5,h*.5);g.addColorStop(0,'rgba(2,4,12,0)');g.addColorStop(.5,'rgba(2,4,12,.15)');g.addColorStop(1,'rgba(2,4,12,.9)');y.fillStyle=g;y.fillRect(0,0,w,h)}
  x.drawImage(c,(i%cols)*w*z,(i/cols|0)*h*z,w*z,h*z);
  let ms=0;const n=16,c0=process.cpuUsage();for(let k=0;k<n;k++){const s=performance.now();SEA.env.back(y,w,h,d,t+k/60,P(d));SEA.env.front(y,w,h,d,t+k/60);y.getImageData(0,0,1,1);ms+=performance.now()-s}const c1=process.cpuUsage(c0);console.log(w+'x'+h,d,'牆鐘',(ms/n).toFixed(1),'CPU',((c1.user+c1.system)/1000/n).toFixed(1)+'ms')});
 fs.writeFileSync(path.join(load.R,'out',f),o.toBuffer('image/png'))}
const big=D.length?D:[-10,5,40,150,400,900,1800,2600,4500,7000,9800,10930];
sheet(1440,900,big,D.length?Math.min(2,D.length):3,D.length?(D.length>1?.7:1):.45,D.length?'env-x.png':'env.png');
if(!D.length)sheet(390,800,[-10,30,150,1000,2600,10930],6,.75,'env-m.png');console.log('總計',Date.now()-T0);
