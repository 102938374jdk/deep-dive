const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'..');
// 同時最多 4 個算圖行程，其餘排隊（8GB 記憶體）
(()=>{const w=new Int32Array(new SharedArrayBuffer(4)),t0=Date.now();for(;;){for(let i=0;i<4;i++){const d=path.join(R,'out/.slot'+i);
 try{if(Date.now()-fs.statSync(d).mtimeMs>90000)fs.rmdirSync(d)}catch{}
 try{fs.mkdirSync(d);process.on('exit',()=>{try{fs.rmdirSync(d)}catch{}});return}catch{}}
 if(Date.now()-t0>45000)return;Atomics.wait(w,0,0,250)}})();
module.exports=f=>{delete globalThis.SEA;for(const p of ['sea.js',...f.map(x=>`zones/${x}.js`)])vm.runInThisContext(fs.readFileSync(path.join(R,p),'utf8'),{filename:p});return globalThis.SEA};
module.exports.R=R;
