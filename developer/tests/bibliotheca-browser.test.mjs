import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {extname} from 'node:path';
import {chromium} from 'playwright';

// Exercise the actual public package and its policy in a real browser.
// Hosted Vercel routing, headers, and injected scripts still need a live check.
const root=new URL('../../.vercel/output/',import.meta.url);
const config=JSON.parse(readFileSync(new URL('config.json',root)));
const manifest=JSON.parse(readFileSync(new URL('static/assets/manifest.json',root)));
const allowed=new Set([
 '/','/index.html','/app-config.js','/app-bootstrap.js','/local-progress.js','/pilot-core.js','/romanway-app.js','/word-forms.js',
 ...manifest.images.concat(manifest.worksheets).map(asset=>'/'+asset.path),
]);
const contentTypes={
 '.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg',
 '.webp':'image/webp','.pdf':'application/pdf',
};
const server=http.createServer((req,res)=>{
 for(const [k,v] of Object.entries(config.routes[0].headers))res.setHeader(k,v);
 const path=new URL(req.url,'http://localhost').pathname;
 if(!allowed.has(path)){res.writeHead(404);res.end(readFileSync(new URL('static/404.html',root)));return}
 const file=path==='/'?'index.html':path.slice(1);
 res.setHeader('Content-Type',contentTypes[extname(file)]);
 res.end(readFileSync(new URL('static/'+file,root)));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({...(process.env.ROMANWAY_CHROMIUM_PATH?{executablePath:process.env.ROMANWAY_CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
 const requests=[],errors=[],policyFailures=[];
 page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()}));
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.__policyFailures=[];
  document.addEventListener('securitypolicyviolation',e=>window.__policyFailures.push(e.violatedDirective+': '+e.blockedURI));
 });

 const key='romanway:public-practice:progress:v1';
 const stored={schema:1,progress:{biblio:{seen:{rs7:true},paid:{},init:true,days:{},forumTask:'both'},reads:{help:true,tr:{}}}};
 await page.addInitScript(({key,stored})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(stored));
 },{key,stored});
 await page.goto(base);
 page.setDefaultTimeout(5000);
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:844});
   await page.reload();
   await page.getByRole('button',{name:'Start or resume practice'}).click();
   await page.locator('[data-act="open-biblioteca"]').first().click();
   await page.locator('[data-act="bb-read"][data-id="rs7"]').click();
   const card=page.locator('#rd-rs7');
   await card.waitFor({timeout:4000});
   const phrase=card.getByRole('button',{name:'galeam patris',exact:true});
   if(width===390)await phrase.tap();else await phrase.press('Enter');
   await card.getByText("his father's helmet",{exact:true}).waitFor({timeout:3000});
   await phrase.press('Space');
   assert.equal(await card.locator('.bib-note[aria-expanded="true"]').count(),0);
   await card.locator('[data-act="help-toggle"]').click();
   assert.equal(await card.locator('.bib-note').count(),0);
   await card.locator('[data-act="help-toggle"]').click();
   assert.ok(await card.locator('.bib-note').count()>0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===390){
    await card.locator('textarea').fill('The Greeks prepare to destroy Troy.');
    await page.locator('[data-act="nle-pick"][data-s="rs7"]').first().click();
   }else{
    assert.equal(await card.locator('textarea').inputValue(),'The Greeks prepare to destroy Troy.');
    assert.equal(await page.locator('[data-act="nle-pick"][aria-checked="true"]').count(),1);
   }
  }
  console.log('PASS Bibliotheca phrase help, keyboard, toggle, reload, 390 and 1280 px');
  policyFailures.push(...await page.evaluate(()=>window.__policyFailures));
 assert.deepEqual(errors,[]);
 assert.deepEqual(policyFailures,[]);
 assert.ok(requests.length>0);
 assert.ok(requests.some(r=>new URL(r.url).pathname.startsWith('/assets/')),'Browser requested reviewed artwork');
 for(const r of requests){
  assert.equal(new URL(r.url).origin,base,r.url);
  assert.ok(allowed.has(new URL(r.url).pathname),r.url);
  assert.equal(r.method,'GET');assert.equal(r.body,null);
  assert.ok(!r.url.includes('824619'));
 }
 console.log(`PASS isolated scroll, ${requests.length} same-origin static GETs, zero response uploads or third-party requests, zero script/CSP errors.`);
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
