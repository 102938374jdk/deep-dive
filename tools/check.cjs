const load=require('./load.cjs'),{createCanvas}=require('@napi-rs/canvas');
const f=process.argv[2]?[process.argv[2]]:['z1','z1b','z2','z3','z4','z5','z6','z7','z8','marks','env'];
const S=load(f);let bad=0;const e=(...a)=>{bad++;console.log('✗',...a)};
const run=(n,fn)=>{try{fn()}catch(x){e(n,x.message)}};
const ids=new Set();
for(const o of S.list){const n=o.id;if(ids.has(n))e(n,'id 重複');ids.add(n);
 for(const k of ['id','name','latin','depth','range','size','len','move','tag','draw','pages','src'])if(!o[k])e(n,'缺',k);
 if([...o.tag||''].length>14)e(n,'tag 太長');if((o.src||[]).length<2)e(n,'來源少於 2');if((o.pages||[]).length!==3)e(n,'頁數不是 3');
 const c=createCanvas(400,300).getContext('2d');
 for(const t of [0,1.3,777.7]){run(n+' draw',()=>{c.save();c.translate(200,150);o.draw(c,t);c.restore()});if(o.glow)run(n+' glow',()=>o.glow(c,t))}
 (o.pages||[]).forEach((p,i)=>{const L=[...p.p||''].length;if(L<40||L>100)e(n,`第${i+1}頁 ${L} 字（要 45–90）`);if(!p.h||!p.tip)e(n,`第${i+1}頁缺 h/tip`);if(/——|！.*！/.test(p.p))e(n,`第${i+1}頁標點`);
  for(const [w,h] of [[640,420],[340,300]]){const c=createCanvas(w,h).getContext('2d'),s={},m={x:0,y:0,down:false,inside:false,clicks:0};
   const t0=Date.now();run(`${n} scene${i+1}`,()=>{for(let k=0;k<80;k++){if(k>20){m.inside=true;m.x=w*(.5+.5*Math.sin(k/6));m.y=h*(.5+.5*Math.cos(k/8));m.down=k%20>10;if(k%20==11)m.clicks++}c.save();p.scene(c,w,h,k/20,m,s);c.restore()}});
   const ms=(Date.now()-t0)/80;if(ms>14)e(n,`scene${i+1} 太慢 ${ms.toFixed(1)}ms`)}})}
console.log(`${S.list.length} 種、${S.marks.length} 標記，${bad?bad+' 個問題':'全部通過'}`);process.exit(bad?1:0);
