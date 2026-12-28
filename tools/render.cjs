// node tools/render.cjs z3 [生物id]  → out/z3-body.png（本體）與 out/z3-<id>.png（三場景×兩時刻）
const load=require('./load.cjs'),fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const [,,z,only]=process.argv,S=load([z]),O=load.R+'/out/';const save=(c,n)=>{fs.writeFileSync(O+n,c.toBuffer('image/png'));console.log('out/'+n)};
const L=S.list;if(!only&&L.length){const C=createCanvas(1440,Math.ceil(L.length/2)*400),c=C.getContext('2d');
 L.forEach((o,i)=>{const x=i%2*720,y=(i>>1)*400;c.save();c.beginPath();c.rect(x,y,720,400);c.clip();const G=c.createLinearGradient(0,y,0,y+400);G.addColorStop(0,'#1b6a8f');G.addColorStop(1,'#08283f');c.fillStyle=G;c.fillRect(x,y,720,400);
 c.save();c.translate(x+360,y+(o.move=='sit'?330:200));c.scale(2.7,2.7);o.draw(c,2.2);if(o.glow){c.globalCompositeOperation='lighter';o.glow(c,2.2)}c.restore();S.text(c,o.name,x+20,y+26,22,'#fff','left');c.restore()});save(C,z+'-body.png')}
for(const o of L){if(only&&o.id!==only)continue;const C=createCanvas(1920,840),c=C.getContext('2d');
 o.pages.forEach((p,i)=>{const s={},m={x:320,y:210,down:false,inside:false,clicks:0};for(let k=0;k<=300;k++){if(k>120){m.inside=true;m.x=320+180*Math.sin(k/40);m.y=210+90*Math.cos(k/30);m.down=k>200;if(k==201||k==240)m.clicks++}
  const draw=k==100||k==300;const T=createCanvas(640,420),d=T.getContext('2d');if(draw||k%2==0){p.scene(d,640,420,k/60,m,s)}if(draw)c.drawImage(T,i*640,k==100?0:420)}});save(C,`${z}-${o.id}.png`)}
