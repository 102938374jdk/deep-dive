// node tools/test.cjs  → 桌機＋手機並行（同一個 Edge）
const {chromium}=require('../../scholar-duel/tests/node_modules/playwright-core'),path=require('path');
const url='file:///'+path.join(__dirname,'../index.html').replace(/\\/g,'/'),out=path.join(__dirname,'../out/');
(async()=>{const srv=await chromium.launchServer({channel:'msedge',args:['--disable-gpu','--disable-extensions','--mute-audio']}),b=await chromium.connect(srv.wsEndpoint()),bye=c=>{srv.kill().finally(()=>process.exit(c));setTimeout(()=>process.exit(c),4000)};process.on('unhandledRejection',e=>{console.log('!!',e.message.split('\n')[0]);bye(1)});setTimeout(()=>{console.log('!! 超時');bye(1)},85000);const bad=[];
const run=async(n,vp,touch)=>{const x=await b.newContext({viewport:vp,hasTouch:touch,isMobile:touch}),p=await x.newPage();p.setDefaultTimeout(15000);
 p.on('pageerror',e=>bad.push(n+' '+e.message));p.on('console',m=>m.type()=='error'&&bad.push(n+' '+m.text()));
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>__dive.warm.done,null,{timeout:40000});await p.screenshot({path:out+`t-${n}-0.png`});
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(ov)bad.push(n+' 橫向溢出');
 for(const d of [20,120,450,1100,2900,5000,8000,10935]){await p.evaluate(d=>__dive.go(__dive.yOf(d)+__dive.start()),d);await p.mouse.move(vp.width*.6,vp.height*.5);await p.waitForTimeout(500);await p.screenshot({path:out+`t-${n}-${d}.png`})}
 const ids=await p.evaluate(()=>__dive.all.filter(a=>a.kind=='c').map(a=>a.o.id));
 for(const id of ids){await p.evaluate(id=>{const a=__dive.all.find(a=>a.o.id==id);__dive.open(a.o)},id);for(let i=0;i<3;i++){await p.evaluate(i=>__dive.page(i),i);await p.waitForTimeout(40)}
  const o=await p.evaluate(()=>{const k=document.getElementById('book');return [k.scrollWidth>k.clientWidth+1,k.scrollHeight-k.clientHeight]});if(o[0])bad.push(n+' '+id+' 書橫向溢出');if(!touch&&o[1]>4)bad.push(n+' '+id+' 書要捲 '+o[1])}
 if(ids.length){await p.screenshot({path:out+`t-${n}-book.png`});await p.click('#bX');}
 await p.click('#logBtn');await p.waitForTimeout(600);await p.screenshot({path:out+`t-${n}-log.png`});await p.click('#logX');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);await p.click('#dive');await p.waitForTimeout(2500);const y=await p.evaluate(()=>scrollY);if(!(y>50))bad.push(n+' 下潛按鈕沒動');
 // 真的點一隻
 const hit=await p.evaluate(()=>{const a=__dive.all.filter(a=>a.kind=='c'&&a.p&&a.p.y>100&&a.p.y<innerHeight-120)[0];return a&&[a.p.x,a.p.y,a.o.id]});if(hit){await p.mouse.click(hit[0],hit[1]-(5));await p.waitForTimeout(400);if(!await p.evaluate(()=>book.open))bad.push(n+' 點不開 '+hit[2])}
 console.log(n,'生物',ids.length)};
const only=process.argv[2];if(only!='m')await run('pc',{width:1440,height:860},false);if(only!='pc')await run('m',{width:390,height:800},true);console.log(bad.length?[...new Set(bad)].join('\n'):'全部通過');await Promise.race([srv.kill(),new Promise(r=>setTimeout(r,3000))]);process.exit(bad.length?1:0)})();
