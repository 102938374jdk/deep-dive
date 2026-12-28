// 重畫岩壁圖檔：改了 zones/env.js 的岩壁後要跑一次
const {createCanvas}=require("@napi-rs/canvas"),fs=require("fs");globalThis.__mk=(w,h)=>createCanvas(w,h);const l=require("./load.cjs"),S=l(["env"]);fs.mkdirSync(l.R+"/img",{recursive:true});for(const k of ["d","m"])for(const [n,c] of S.env.bake(k))fs.writeFileSync(l.R+"/img/"+k+"-"+n+".webp",c.toBuffer("image/webp",90));
