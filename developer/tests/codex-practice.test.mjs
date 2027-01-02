// Exercise the generated application. Only login and class settings are simulated.
import {checkOptionalForms} from './codex-forms.mjs';
import {readFileSync as read} from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const file=f=>read(new URL('../../'+f,import.meta.url),'utf8');
const forum=file('index.html').includes('function beginLocalPractice()');
const mock=file('developer/tests/browser.test.mjs').split('const mock=`')[1].split('`;')[0];
const browser=await chromium.launch({headless:true,executablePath:process.env.ROMANWAY_CHROMIUM_PATH,args:['--no-sandbox']});
const errors=[],external=[];
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
page.setDefaultTimeout(30000);
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
function hook(){
 window.qa={
  ACT, render, CP, APX, NOTES_BY, TSETS, gridCells, tabText19, tabText25, gradeLatin, credit, get state(){return S}, get view(){return V},
  finish(n){
   for(const group of NOTES_BY['l'+n]||[]) for(const c of group.checks) S.checks[c.id]={done:true};
  }
 };
}
let html=file('index.html')
 .replace('\nrender();\n})();\n</script>',()=> '\n('+hook.toString()+')();\nrender();\n})();\n</script>');
const origin='http://127.0.0.1:18977';
await page.route('**/*',async route=>{
 const url=new URL(route.request().url()),name=url.pathname.slice(1);
 if(url.hostname==="fonts.googleapis.com")return route.abort();
 if(url.origin!==origin||forum&&/firebase|^api\//.test(name)){external.push(name);return route.abort()}
 if(!name)return route.fulfill({contentType:'text/html',body:html});
 if(name==='firebase-auth.js')return route.fulfill({contentType:'text/javascript',body:mock});
 if(['app-config.js','pilot-core.js','word-forms.js','app-bootstrap.js','local-progress.js'].includes(name))return route.fulfill({contentType:'text/javascript',body:file(name)});
 return route.fulfill({status:404,body:''});
});
async function login(){
 await page.goto(origin,{waitUntil:'domcontentloaded'});
 if(forum)await page.locator('[data-act="local-start"]').click();
 else await page.getByRole('button',{name:'Continue with Google'}).click();
 await page.waitForFunction(()=>window.qa?.state.user);
}

const bookmark=file('docs/circus-first-declension.txt').trim();
async function useBookmark(){
 assert.match(bookmark,/^javascript:/);
 await page.evaluate(url=>{location.href=url},bookmark);
 await page.waitForSelector('main [data-act=cir-train][data-tab=l3A][aria-selected=true]',{timeout:5000});
 assert.deepEqual(await page.evaluate(()=>[qa.view.lesson,qa.view.tab,__circus.race]),[3,'l3A',null]);
}
const map=JSON.parse(file('developer/codex-practice.json'));
const link='[data-act="codex-train"]',back='[data-act="codex-return"]';
// Independent anchors in the reference and actual exercise bodies catch index or content drift.
const headings={
 10:'First Declension',11:'Second Declension',12:'Third Declension',13:'Fourth Declension',
 14:'Fifth Declension',16:'Adjectives of the First',61:'Adjectives of the Third',17:'Comparison of Adjectives',
 18:'Numerals',22:'Demonstratives',23:'Identifying',24:'Intensive',25:'Personal',26:'Relative',
 31:'Present System',32:'Perfect System',33:'Participles',34:'Infinitives',35:'Deponent',36:'Irregular'
};
const prompts={
 l3A:'mēnsa',l6A:'bellum',l15A:'pānis',l16A:'flūmen angustum',l28A:'exercitūs',l7A:'puella mala',l7D:'ferārum',
 l20A:'lēx omnis',l20B:'ācer',l31B:'crueler',l32B:'better',l34A:'in Roman numerals',l34B:'DCCCLXXVII',
 dA:'hic agricola',l14A:'ipsa spēlunca',l9C:'I rout the troops',l21B:'relative pronoun',
 C:'you (pl.) frighten',l2D:'active indicative of maneō',l8A:'present passive indicative',
 l43A:'Imperfect passive subjunctive',l11A:'Future perfect',l12C:'Passive: Perfect',
 l26A:'future active',l38A:'Present passive infinitives',l49C:'Infinitives of fruor',
 l45A:'pluperfect passive subjunctive',l4A:'indicative of possum',l48A:'Referō'
};
try {
 await login();
 await page.evaluate(()=>{
  // The race fixture seeds two placeholder results without answers. Start as a new learner.
  qa.state.attempts=[];
  qa.ACT['open-appendix']();
 });
 assert.equal(await page.locator(link).count(),0);
 const hints=page.locator('.codex-unlock');
 const firstHint=page.locator('details.apx-g').filter({has:page.locator('summary',{hasText:'First Declension ('})}).locator('.codex-unlock');
 assert.equal(await hints.count(),Object.keys(headings).length);
 assert.equal(await firstHint.textContent(),'Complete the guided notes for Lesson III to unlock this practice.');
 await firstHint.evaluate(el=>el.closest('details').open=true);
 assert.ok(await firstHint.isVisible());
 assert.ok(await firstHint.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
 // The regular training menu is accessible before the Codex shortcut unlocks.
 await useBookmark();
 assert.equal(await page.locator(back).count(),0);
 assert.deepEqual(await page.evaluate(()=>[qa.state.attempts,qa.state.checks,!!qa.state.codex.ch[10]]),[[],{},false]);
 await page.evaluate(()=>{qa.ACT['open-appendix']()});
 await checkOptionalForms(page,file);
 await page.evaluate(()=>{qa.finish(1);qa.render()});
 assert.equal(await page.locator('details.apx-g:has([data-act=codex-train][data-tab=C]) .codex-unlock').textContent(),
  'Complete the guided notes for Lesson II to unlock more practice.');
 assert.deepEqual(await page.locator(link).evaluateAll(nodes=>nodes.map(b=>b.dataset.tab)),['C']);
 await page.evaluate(()=>{
  qa.ACT['codex-train']({dataset:{section:'31',tab:'l43A'}});
  qa.ACT['codex-train']({dataset:{section:'10',tab:'C'}});
 });
 assert.equal(await page.evaluate(()=>qa.view.screen),'appendix');
 const inventory=await page.evaluate(()=>{
  for(let n=1;n<=57;n++) qa.finish(n);
  qa.render();
  return [Object.keys(__cxKeep).length,Array.from({length:57},(_,i)=>__circusAPI.drillTabs(i+1).length).reduce((a,b)=>a+b)];
 });
 assert.deepEqual(inventory,[49,71]);
 assert.equal(await page.locator(link).count(),map.length);
 assert.equal(await hints.count(),0);
 await page.evaluate(()=>{
  qa.CP.mode='live';qa.render();
 });
 assert.equal(await page.locator(link).count(),0);
 assert.equal(await hints.count(),0);
 await page.evaluate(()=>{
  qa.CP.mode=null;
  const tabs=__circusAPI.drillTabs;
  delete qa.state.codex.ch[10];
  qa.state.checks={};
  __circusAPI.drillTabs=()=>[];
  qa.render();
  __circusAPI.drillTabs=tabs;
 });
 assert.equal(await page.locator(link).count(),0);
 assert.equal(await hints.count(),0);
 await page.evaluate(()=>{for(let n=1;n<=57;n++) qa.finish(n);qa.render()});
 for(const [section,n,tab,label] of map){
  const selector=link+'[data-section="'+section+'"][data-tab="'+tab+'"]';
  const button=page.locator(selector);
  assert.equal(await button.count(),1,selector);
  assert.ok((await button.textContent()).includes(label));
  const title=await button.evaluate(b=>{
   const details=b.closest('details');
   details.open=true;
   return details.querySelector('summary').textContent;
  });
  assert.ok(title.includes(headings[section]),title);
  await button.click();
  assert.deepEqual(await page.evaluate(()=>[qa.view.screen,__circus.view,qa.view.lesson,qa.view.tab,__circus.race]),['circus','train',n,tab,null]);
  assert.equal(await page.locator('main [aria-selected=true][data-act=cir-train]').getAttribute('data-tab'),tab);
  assert.ok((await page.locator('main').textContent()).includes(prompts[tab]),tab);
  await page.locator(back).click();
  assert.ok(await button.evaluate(b=>b===document.activeElement && b.closest('details').open),tab);
 }
 assert.deepEqual(await page.evaluate(()=>qa.state.attempts),[]);
 await page.setViewportSize({width:1280,height:800});
 await page.fill('#apx-q','first declension');
 const noun=page.locator(link+'[data-tab=l3A]'),cell=page.locator('input[data-ref=l3A]').first();
 await useBookmark();
 await cell.fill('mēnsa');
 await page.locator('[data-act=codex-peek]').first().click();
 assert.equal(await page.locator('#codex-peek '+link).count(),0);
 await page.locator('#cxp-x').click();
 await page.locator(back).click();
 assert.equal(await page.inputValue('#apx-q'),'first declension');
 await noun.click();
 assert.equal(await cell.inputValue(),'mēnsa');
 await page.locator('[data-act=submit-grid][data-gid=l3A]').click();
 const first=await page.evaluate(()=>qa.state.attempts);
 assert.equal(first.length,1);
 assert.equal(first[0].ref,'l3A');
 assert.equal(first[0].correct,1);
 await page.locator(back).click();
 await noun.click();
 assert.ok(await cell.isDisabled());
 assert.deepEqual(await page.evaluate(()=>qa.state.attempts),first);
 await page.locator('[data-act=cir-train][data-tab=l3B]').click();
 assert.equal(await page.locator(back).count(),0);
 await page.evaluate(()=>qa.ACT.home());
 await useBookmark();
 assert.ok(await cell.isDisabled());
 assert.deepEqual(await page.evaluate(()=>qa.state.attempts),first);
 assert.deepEqual(errors,[]);
 assert.deepEqual(external,[]);
 console.log((forum?'Forum':'Classroom')+' passed '+map.length+' Codex routes, lesson boundaries, search, drafts and first-attempt review.');
} finally {
 await browser.close();
}
