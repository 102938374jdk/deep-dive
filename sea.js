// 共用工具與登記處
(function(g){
const S=g.SEA={list:[],marks:[],env:null};
S.add=o=>S.list.push(o); S.mark=o=>S.marks.push(o);
S.rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
S.lerp=(a,b,k)=>a+(b-a)*k; S.clamp=(v,a,b)=>v<a?a:v>b?b:v;
S.blob=(c,p,closed)=>{const n=p.length;c.beginPath();if(n<3){p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));return}
 const at=i=>closed?p[(i+n)%n]:p[S.clamp(i,0,n-1)];c.moveTo(p[0][0],p[0][1]);
 for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),d=at(i+1),e=at(i+2);
  c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}
 if(closed)c.closePath()};
S.glowDot=(c,x,y,r,rgb,a=1)=>{if(!(r>0))return;const G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,`rgba(${rgb},${a})`);G.addColorStop(.35,`rgba(${rgb},${a*.4})`);G.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=G;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
S.text=(c,s,x,y,px,col='#fff',al='center')=>{c.save();c.font=`700 ${px}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=px*.28;c.strokeStyle='rgba(4,18,34,.72)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);c.restore()};
S.bg=(c,w,h,cs)=>{const G=c.createLinearGradient(0,0,0,h);cs.forEach((k,i)=>G.addColorStop(cs.length<2?0:i/(cs.length-1),k));c.fillStyle=G;c.fillRect(0,0,w,h)};
})(typeof window!=='undefined'?window:globalThis);
