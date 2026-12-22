import puppeteer from 'puppeteer-core';import { pathToFileURL } from 'node:url';import path from 'node:path';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--hide-scrollbars']});
const p=await b.newPage();
const only=process.argv[2]; // 'light' renders only the light set
for(const [t,tag] of [['dark',''],['light',' (light)']]) if(!only||only===t) for(const [k,name0] of [['xmas','Merry Christmas'],['ny','Happy New Year 2027']]) for(const [w,h,s] of [[1080,1350,'feed 4x5'],[1080,1920,'story 9x16'],[1600,900,'X and LinkedIn 16x9']]){
  const name=name0+tag;
  await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  await p.goto(pathToFileURL(path.join(here,'flyer.html')).href+`?k=${k}&t=${t}&w=${w}&h=${h}`,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.join(here,'out',`${name} - ${s}.png`)});console.log(name,s);
}
await b.close();
