// node tools/render-marks.cjs [id]  → out/marks-1..4.png（左半打光、右半全黑只看 glow＋微光）
const load=require('./load.cjs'),fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const only=process.argv[2],S=load(['marks']),L=S.marks.filter(o=>!only||o.id==only),W=640,H=460,per=only?1:6;
for(let g=0;g*per<L.length;g++){const A=L.slice(g*per,g*per+per),C=createCanvas(W*Math.min(3,A.length),H*Math.ceil(A.length/3)),c=C.getContext('2d');
 A.forEach((o,i)=>{const x=i%3*W,y=(i/3|0)*H,deep=o.depth>=200;c.save();c.beginPath();c.rect(x,y,W,H);c.clip();const G=c.createLinearGradient(0,y,0,y+H);G.addColorStop(0,deep?'#12384c':'#2a87a8');G.addColorStop(1,deep?'#071a28':'#0f4763');c.fillStyle=G;c.fillRect(x,y,W,H);
  c.translate(x+W/2,y+H/2+12);c.scale(2.05,2.05);c.save();o.draw(c,2.2);c.restore();if(o.glow){c.globalCompositeOperation='lighter';o.glow(c,2.2)}c.restore();S.text(c,o.depth+' '+o.name,x+14,y+22,20,'#fff','left')});
 const n=`out/marks-${only||g+1}.png`;fs.writeFileSync(load.R+'/'+n,C.toBuffer('image/png'));console.log(n)}
let bad=0;const ids=new Set();for(const o of S.marks){const n=[...o.p].length,m=[...o.name].length;if(n<25||n>60||m>10||o.len<80||o.len>380||!o.src.length||ids.has(o.id)){bad++;console.log('✗',o.id,'p',n,'name',m,'len',o.len)}ids.add(o.id);
 const c=createCanvas(400,400).getContext('2d'),t0=Date.now();for(let k=0;k<30;k++){o.draw(c,k*7.77);o.glow&&o.glow(c,k*7.77)}const ms=(Date.now()-t0)/30;if(ms>6)console.log('慢',o.id,ms.toFixed(1))}
console.log(S.marks.length+' 標記，問題 '+bad);
