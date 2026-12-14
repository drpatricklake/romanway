// Run against the staged app. All browser requests stay inside this test fixture.
const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('fs'),path=require('path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const repo=path.resolve(__dirname,'../..'),forum=fs.existsSync(path.join(repo,'local-progress.js'))
 const edition=forum?'forum':'classroom',root=path.join(repo,forum?'.vercel/output/static':'public')
 const shots=process.env.TABERNAE_SCREENSHOTS
 assert(fs.existsSync(path.join(root,'index.html')),'Stage the static site first')
 const p=await b.newPage({viewport:{width:1220,height:880},serviceWorkers:'block'})
 const errors=[]
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,450))})
 await p.route('**/*',route=>{
  const u=new URL(route.request().url())
  if(u.hostname!=='fixture.invalid')return route.abort()
  const f=path.join(root,u.pathname==='/'?'index.html':u.pathname)
  if(!fs.existsSync(f)){errors.push(u.pathname);return route.abort()}
  if(f.endsWith('index.html')||f.endsWith('romanway-app.js')){
   const body=fs.readFileSync(f,'utf8').replace(/<script type='text\/javascript' >[\s\S]*?<\/script>/,'').replace(/<script type="module"[^>]*><\/script>/,'').replace('\nrender();\n})();','\nwindow.testAction=(key,dataset={})=>ACT[key]({dataset});render();\n})();')
   return route.fulfill({body,contentType:(f.endsWith('.js')?'application/javascript':'text/html')+'; charset=utf-8'})
  }
  return route.fulfill({path:f})
 })
 await p.goto('https://fixture.invalid/',{timeout:45000,waitUntil:'domcontentloaded'})
 const act=(k,data)=>p.evaluate(([k,d])=>{testAction(k,d)},[k,data])
 const click=async s=>p.locator(s).first().click()
 const shot=async (name,sel='.te-detail')=>{
  await p.locator(sel).first().evaluate(el=>Promise.all([...el.querySelectorAll('img[src]')].map(im=>im.decode())))
  if(shots)await p.locator(sel).first().screenshot({path:path.resolve(shots,edition+'-'+name+'.png')})
 }
 await p.evaluate(forum=>{
 if(forum)testAction('local-start')
 else{
  const app=window.RomanWayAuthApp,watch=()=>()=>{}
  window.RomanWayData={queue(){},classroom:{watchAssignments:watch,watchClassmates:watch,watchRooms:watch,watchGhosts:watch,watchResults:watch,async profile(){},async syncClock(){},now:()=>Date.now()}}
  app.setUser({uid:'sample',name:'Test',email:'sample@example.invalid'})
  app.databaseHooks.access({teacher:false,member:{status:'active'},classInfo:{threshold:80,circus:{assign:'choice'}}})
  app.databaseReady()
 }
 testAction('open-avatar');testAction('av-pick',{id:'baker'});testAction('av-create')
 const s=__getS();s.forum.coins=462
 window.__rinfo=n=>({live:true,total:1,done:+(+n===22)})
 testAction('av-tab',{t:'market'})
 },forum)
 if(forum)await click('[data-market-category="2"] summary')
 await click('[data-act="av-buy"][data-id="egnatius_mouthwash"]')
 await click('[data-dest="tablinum"]')
 await shot('bottle')
 assert.equal(await p.locator('[data-act=te-lab]').count(),0)
 await click('[data-dest="arca"]')
 await p.evaluate(()=>{__getS().opened[38]=true;__tabernae.inspect('egnatius_mouthwash')})
 await click('[data-act="te-lab"]')
 assert(await p.evaluate(()=>__V.lab==='LAL7' && document.body.textContent.includes('Egnātius')))
 await act('open-avatar')
 await act('av-tab',{t:'market'})
 await click('.te-enroll summary');await click('[data-act=te-join][data-id=green]')
 assert.deepEqual(await p.evaluate(()=>[__tabernae.faction(),window.__circusFactionId?.()||window.__pilotFaction?.().id]),['green','green'])
 await p.evaluate(items=>{
  const s=__getS();window.__rinfo=n=>({live:true,total:1,done:1});s.arena={w:1};s.glirariumSolved=true
  for(const {id} of items)testAction('av-buy',{id})
 },require('../tabernae/market.json').items)
 assert.equal(await p.evaluate(()=>__getS().forum.coins),0)
 for(const id of ['faction_scarf_veneta','bronze_strigil']){
  await click('.te-card[data-id="'+id+'"]');await click('[data-dest=persona]')
  assert(await p.evaluate(async()=>!!(await __avatarFigure())),id)
 }
 await shot('persona')
 const fits=await p.evaluate(async()=>{
  const a=__getS().av,ids=[]
  for(const calling of ['farmer','soldier','sailor','baker','scribe','priest','merchant','metalworker','hunter','musician','household','dancer','actor','banker','herder','stoneworker','textile','service'])
   for(const pres of ['m','f']){
    Object.assign(a,{calling,pres})
    const fit=await __avatarFigure()
    if(!fit)throw Error(calling+pres)
    ids.push(fit.length)
   }
  Object.assign(a,{calling:'baker',pres:'m'});return ids.length
 })
 console.log(edition,fits,'figures')
 const data=require('../tabernae/bindings.json')
 for(const room of data.rooms){
  await p.evaluate(r=>{for(const {id} of r.items)__tabernae.move(id,r.id);testAction('open-domus',{r:r.id})},room)
  await shot(room.id,'.te-room')
  await click('.te-room .te-hit')
  assert(await p.locator('.te-detail').count())
 }
 await p.setViewportSize({width:375,height:810})
 await click('.te-card[data-id=roman_dodecahedron]')
 await click('[data-frame="1"]')
 await shot('mobile')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await click('[data-act=te-market]')
 assert(await p.locator('[data-act=av-buy]').count())
 const stale=await p.evaluate(forum=>{const key=forum?RomanWayLocalProgress.key:Object.keys(localStorage).find(k=>k.endsWith(":firebase:sample")); const prior=localStorage.getItem(key);const updated=JSON.parse(prior);(forum?updated.progress:updated).forum.coins=49;const next=JSON.stringify(updated);localStorage.setItem(key,next);window.dispatchEvent(new StorageEvent("storage",{key,oldValue:prior,newValue:next}));__persist();return __tabernae.stale()&&!__tabernae.move("glirarium","arca")&&!!document.getElementById("te-stale")&&localStorage.getItem(key)===next},forum);assert(stale)
 assert.deepEqual(errors,[])
 console.log('PASS',edition,'market, lab, faction, five rooms, mobile viewer, stale save')
 await p.close()
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
