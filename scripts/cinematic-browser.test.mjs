import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ico':'image/x-icon','.mp4':'video/mp4','.xml':'application/xml','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),rel=decodeURIComponent(url.pathname).replace(/^\/+/, '');
  let p=resolve(root,rel);
  if(p!==root&&!p.startsWith(root+sep))throw Error('invalid');
  if((await stat(p)).isDirectory())p=join(p,'index.html');
  const data=await readFile(p);res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream','cache-control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
test.after(()=>new Promise(r=>server.close(r)));
const views=[['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]];
for(const [engine,browserType] of [['Chromium',chromium],['WebKit',webkit]]){
 for(const [name,viewport] of views){
  test(engine+' '+name+' cinematic EN/PT, scroll, navigation, reduced motion', {timeout:90000},async()=>{
   const browser=await browserType.launch({headless:true});
   try{
    const context=await browser.newContext({viewport,hasTouch:name==='mobile',deviceScaleFactor:1,reducedMotion:'no-preference'});
    const page=await context.newPage();const errors=[],failures=[],csp=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))csp.push(m.text())});
    page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)failures.push([r.status(),r.url()])});
    await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
    for(const lang of ['en','pt']){
     const route=lang==='en'?'/':'/pt/';
     const started=Date.now();await page.goto(origin+route,{waitUntil:'load',timeout:20000});await page.waitForFunction(()=>!!document.querySelector('.cinema-story.cinema-active'));await page.evaluate(()=>document.fonts.ready);
     const perf=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {loadMs:Math.round(n.duration),transferBytes:n.transferSize||0}});
     assert(Date.now()-started<20000,'local page load did not complete within 20s');
     assert.equal(await page.locator('.premium-card-grid .premium-card').count(),8);
     assert.equal(await page.locator('.cinema-product').count(),3);
     assert(await page.locator('.cinema-disclaimer').isVisible());
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),true,'horizontal overflow');
     const frameData=[];
     for(const p of [0,.5,1]){
      await page.evaluate(p=>{const el=document.querySelector('.cinema-story'),stage=el.querySelector('.cinema-stage');const y=window.scrollY+el.getBoundingClientRect().top-74+(el.getBoundingClientRect().height-stage.getBoundingClientRect().height)*p;window.scrollTo(0,y)},p);
      await page.waitForFunction(p=>{const el=document.querySelector('.cinema-story'),progress=el.style.getPropertyValue('--apw-p'),c=el.querySelector('canvas');if(!progress||Math.abs(Number(progress)-p)>=.03||!el.querySelector('.cinema-visual').classList.contains('cinema-rendered'))return false;const ctx=c.getContext('2d');return c.width>10&&c.height>10&&ctx.getImageData(Math.floor(c.width*.51),Math.floor(c.height*.5),1,1).data[3]>0},p);
      const d=await page.evaluate(()=>{const el=document.querySelector('.cinema-story'),c=el.querySelector('canvas'),r=c.getBoundingClientRect(),ctx=c.getContext('2d'),data=ctx.getImageData(Math.floor(c.width*.51),Math.floor(c.height*.5),1,1).data;return {stage:el.dataset.stage,p:Number(el.style.getPropertyValue('--apw-p')),w:r.width,h:r.height,pixel:Array.from(data),sticky:getComputedStyle(el.querySelector('.cinema-stage')).position,overflow:document.documentElement.scrollWidth>window.innerWidth+2}});
      assert.equal(d.sticky,'sticky');assert(d.w>=200&&d.h>=180);assert(d.pixel[3]>0,'canvas should render nontransparent sphere');assert(!d.overflow);frameData.push(d);
     }
     assert.equal(frameData[0].stage,'0');assert.ok(['1','2'].includes(frameData[1].stage));assert.equal(frameData[2].stage,'3');
     assert(frameData[0].p<frameData[1].p&&frameData[1].p<frameData[2].p);
     assert.notDeepEqual(frameData[0].pixel,frameData[2].pixel,'sphere center should change with scroll');
     // Existing service link shortcut and real destination, no external contact submission.
     await page.locator('a[href="#services"]').first().click();await page.waitForFunction(()=>location.hash==='#services');
     const first=page.locator('.premium-card-grid .premium-card').first();
     await first.click();await page.waitForURL(origin+(lang==='en'?'/services/web-design-jersey/':'/pt/servicos/criacao-websites-jersey/'));
     assert(await page.locator('main h1').isVisible());
     assert.equal(await page.locator('script[src="/premium-motion-v2.js"]').count(),0,'static service retains script-none');
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),true);
     console.log(engine,name,lang,'local load ms',perf.loadMs,'HTML transfer',perf.transferBytes,'stage frames',frameData.map(f=>f.stage).join(','));
     await page.emulateMedia({reducedMotion:'reduce'});await page.goto(origin+route,{waitUntil:'load'});
     const reduced=await page.evaluate(()=>{const e=document.querySelector('.cinema-story'),s=e.querySelector('.cinema-stage');return {active:e.classList.contains('cinema-active'),position:getComputedStyle(s).position,chapters:[...e.querySelectorAll('.cinema-chapters li')].map(n=>({opacity:getComputedStyle(n).opacity,position:getComputedStyle(n).position})),overflow:document.documentElement.scrollWidth>window.innerWidth+2}});
     assert(!reduced.active);assert.equal(reduced.position,'relative');assert(reduced.chapters.every(x=>x.opacity==='1'&&x.position==='static'));assert(!reduced.overflow);
     await page.emulateMedia({reducedMotion:'no-preference'});
    }
    assert.deepEqual(errors,[],'JavaScript runtime errors');assert.deepEqual(failures,[],'same-origin assets HTTP errors');assert.deepEqual(csp,[],'CSP console errors');
    await context.close();
   }finally{await browser.close()}
  })
 }
}
