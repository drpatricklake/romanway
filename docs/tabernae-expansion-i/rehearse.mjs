// Offline integration rehearsal only. Nothing is written in either input checkout.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const read=file=>readFileSync(new URL(file,import.meta.url))
const json=file=>JSON.parse(read(file))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const market=json('market.json'), bindings=json('bindings.json'),art=json('artwork.json')
const {items,LATN}=market,{rules,SH,AT}=bindings
assert.equal(new Set(items.map(i=>i.id)).size,15)
assert.equal(items.reduce((a,i)=>a+i.p,0),462)
assert.equal(items.filter(i=>i.slot==='Prop').length,10)
assert.equal(Object.keys(art).length,64)
for(const [path,digest] of Object.entries(art))assert.equal(hash(read(path)),digest,path)
for(const i of items){
 const [key,x,y,w,h]=AT['shop_'+i.id],sheet=SH[key],png=read(sheet.u)
 assert.deepEqual([x,y,w,h],[0,0,png.readUInt32BE(16),png.readUInt32BE(20)])
 assert.ok(art[sheet.u]&&rules[i.id].alt&&LATN[i.fam]&&i.note)
}
for(const r of bindings.rooms){
 for(const path of [r.background,...r.items.map(i=>i.layer)]){
  const a=read('art/'+path)
  assert.deepEqual([a.readUInt32BE(16),a.readUInt32BE(20)],[r.width,r.height])
 }
 for(const i of r.items)assert(rules[i.id].destinations.includes(r.id))
}
const neck=json('scarf-fit.json'),hand=json('strigil-fit.json')
assert.equal(Object.keys(neck).length,36)
assert.deepEqual(Object.keys(neck).sort(),Object.keys(hand).sort())
console.log('PASS 15 candidates, 462 denarii, 64 artwork hashes, 5 room canvases, 36 shared pose keys')
const pins=['ea210c2591e7d62306706d3c7a39dc4a73ebb2cd9e40a63c426a7854d306c990','fb5faaf1916a13788520e0d189f27a6c8e61a9443eed83cbd301d504aebcbc3d']
const args=process.argv.slice(2)
assert.equal(args.length,2,'node rehearse.mjs CLASSROOM_ROOT FORUM_ROOT')
const temp=mkdtempSync(join(tmpdir(),'tabernae-test-'))
try{
for(const [j,root] of args.entries()){
 const forum=!!j,edition=forum?'Forum':'Classroom'
 const {harness,action,plain}=await import(pathToFileURL(resolve(root,'developer/tests/harness.mjs')))
 const source=readFileSync(resolve(root,'index.html'),'utf8')
 assert.equal(hash(source),pins[j],edition+' changed. Review the incoming page before retesting.')
 let html=source
 function replaceOnce(a,b){
  assert.equal(html.split(a).length,2,'Unexpected anchor count '+a.slice(0,60))
  html=html.replace(a,()=>b)
 }
 // Insert only into the temporary test fixture. Use the native market and balance functions.
 const anchor='function latn(i){return LATN[i.fam]||i.fam}'
 replaceOnce(anchor,anchor+`
 var sample=${JSON.stringify({items,LATN,rules,SH,AT})};
 var review=window.testExpansion={membership:null,allowChoice:false};
 sample.items.forEach(function(i){
   if(D.items.some(x=>x.id===i.id||x.fam===i.fam)||CP.companions.some(x=>x.id===i.id)||WD.items.some(x=>x.id===i.id)||LATN[i.fam]||AT['shop_'+i.id]||SH['exp1_'+i.id])throw Error('Name collision '+i.id);
   D.items.push(i)
 });
 Object.assign(LATN,sample.LATN);Object.assign(SH,sample.SH);Object.assign(AT,sample.AT);
 function xr(i){return Object.prototype.hasOwnProperty.call(sample.rules,i.id)?sample.rules[i.id]:null}
 function expansionClue(){return ['w182','w183'].some(k=>S.ws?.[k]?.sub?.res?.fn2?.state==='ok')}
 review.retain=function(){if(expansionClue()){A().glirariumSolved=true;persist()}}
 function expansionOpen(i){
  const r=xr(i);if(!r)return done(i.n)
  if(r.gate==='arena')return Number.isInteger(S.arena?.w)&&S.arena.w>0
  if(r.gate==='clue')return A().glirariumSolved===true||expansionClue()
  if(r.gate==='faction'){
   const m=review.membership
   return !!m&&['red','blue','green','white'].includes(m.color)&&
    ((m.source==='choice'&&(${forum}||review.allowChoice))||(m.source==='assignment'&&${!forum}))
  }
  return r.gate==='lesson'&&done(i.n)
 }
 function expansionLockText(i){
  return {clue:'Solve the Glirarium clue in the Lesson XVIII cuisine puzzle',arena:'Win an Arena match',faction:'Join a Circus faction'}[xr(i).gate]||'Complete Lesson '+ROMAN[i.n-1]
 }
 review.move=function(id,dest){
  const a=A(),r=Object.hasOwn(sample.rules,id)&&sample.rules[id]
  if(!r||!a.owned[id]||(dest!=='arca'&&!r.destinations.includes(dest)))return false
  const places=a.placements=a.placements||{}
  delete places[id]
  if(r.slot&&a.worn[r.slot]===id)delete a.worn[r.slot]
  if(dest==='persona')a.worn[r.slot]=id
  else if(dest!=='arca')places[id]=dest
  persist();return true
 };
 `)
 replaceOnce('var open=done(i.n),own=!!a.owned[i.id]', 'var open=xr(i)?(!!a.owned[i.id]||expansionOpen(i)):done(i.n),own=!!a.owned[i.id]')
 const old=forum?"(open?'':(PUBLIC_PRACTICE?":"(open?'':'opens after Lesson '"
 replaceOnce(old,old.replace("open?'':","open?'':xr(i)?esc(expansionLockText(i))+' · ':"))
 const buy="Ac['av-buy']=function(t){var a=A(),i=D.items.filter(function(x){return x.id===t.dataset.id})[0],f=fc();"
 replaceOnce(buy,buy+`if(i&&xr(i)){
  if(a.owned[i.id]||!f||!f.coinsOn()||!expansionOpen(i)||!Number.isSafeInteger(f.coins())||f.coins()<i.p)return;
  S.forum.coins-=i.p;a.owned[i.id]=1;review.lastSaved=persist();go();return;
 };`)
 const wear="Ac['av-wear']=function(t){"
 replaceOnce(wear,wear+"if(Object.hasOwn(sample.rules,t.dataset.id))return;")
 const file=join(temp,edition+'.html')
 writeFileSync(file,html)
 const options={edition:'public-practice',configure(c){c.URLSearchParams=URLSearchParams}}
 const p=harness(file,options)
 p.context.URLSearchParams=URLSearchParams;p.context.location={search:''}
 if(forum)action(p,'local-start')
 else {
  const app=p.context.RomanWayAuthApp
  const watch=()=>()=>{}
  p.context.RomanWayData={queue(){},classroom:{watchAssignments:watch,watchClassmates:watch,watchRooms:watch,watchGhosts:watch,watchResults:watch,async profile(){},async syncClock(){},now:()=>Date.now()}}
  app.setUser({uid:'sample',name:'Test',email:'sample@example.invalid'})
  app.databaseHooks.access({teacher:false,member:{status:'active'},classInfo:{threshold:80}})
  app.databaseReady()
 }
 action(p,'open-avatar');action(p,'av-pick',{id:'baker'});action(p,'av-create');action(p,'av-tab',{t:'market'})
 const S=p.model.state,x=p.context.testExpansion,render=()=>p.model.render()
 const buyItem=id=>action(p,'av-buy',{id})
 const buttonDisabled=id=>{
  const needle='data-act="av-buy" data-id="'+id+'"'
  const index=p.markup().indexOf(needle);assert(index>=0,id)
  return p.markup().slice(index,p.markup().indexOf('>',index)).includes('disabled')
 }
 const done=new Set()
 p.context.__rinfo=n=>({live:true,done:+done.has(+n),total:1})
 S.forum.coins=462
 render()
 for(const i of items){
  assert(plain(p.markup()).includes(LATN[i.fam]),i.id)
  assert(plain(p.markup()).includes(i.note),i.id)
  assert(p.markup().includes(SH['exp1_'+i.id].u))
  assert(buttonDisabled(i.id))
  buyItem(i.id);assert(!S.av.owned[i.id]);assert.equal(S.forum.coins,462)
 }
 assert.equal(p.markup().includes('fh-item-note'),forum)
 assert(!x.move('glirarium','culina'))
 S.circus={stats:{w:1}};S.arena={w:0}
 x.membership={source:'automatic',color:'red'}
 render();assert(buttonDisabled('gladiator_cup'));assert(buttonDisabled('faction_scarf_albata'))
 x.membership={source:forum?'assignment':'choice',color:'red'}
 render();assert(buttonDisabled('faction_scarf_veneta'))
 x.allowChoice=true;x.membership={source:'choice',color:'green'}
 render();assert(!buttonDisabled('faction_scarf_albata'))
 if(!forum)x.membership={source:'assignment',color:'white'}
 S.arena.w=1
 for(const id of ['w182','w183']){
  S.ws.w182={};S.ws.w183={}
  S.ws[id]={vals:{fn2:'garum'}};action(p,'ws-submit',{id});render();assert(buttonDisabled('glirarium'))
  S.ws[id]={vals:{fn2:'glirarium'}};action(p,'ws-submit',{id});render()
  assert.equal(S.ws[id].sub.res.fn2.state,'ok');assert(!buttonDisabled('glirarium'))
 }
 x.retain();S.ws.w183={};render()
 for(const i of items)assert.equal(buttonDisabled(i.id),rules[i.id].gate==='lesson')
 S.forumMode='off';buyItem('glirarium');assert(!S.av.owned.glirarium);S.forumMode='coins'
 for(const i of items)if(rules[i.id].gate==='lesson')done.add(i.n)
 const oldSlot=S.av.worn.Prop='L18-A';S.av.owned[oldSlot]=1
 const original=JSON.stringify(S.forum.owned)
 for(const calling of ['farmer','soldier','sailor','baker','scribe','priest','merchant','metalworker','hunter','musician','household','dancer','actor','banker','herder','stoneworker','textile','service']){
  for(const pres of ['m','f']){
   Object.assign(S.av,{calling,pres});render()
   const page=p.markup()
   for(const i of items)assert.equal(page.split('data-act="av-buy" data-id="'+i.id+'"').length,2)
  }
 }
 Object.assign(S.av,{calling:'baker',pres:'m'});render()
 let remaining=462
 const writes=[],storage=p.context.localStorage,write=storage.setItem.bind(storage)
 storage.setItem=(key,v)=>{const rec=JSON.parse(v),s=forum?rec.progress:rec;if(s?.av)writes.push(s);write(key,v)}
 for(const i of items){
  S.forum.coins=i.p-1;render();assert(buttonDisabled(i.id))
  buyItem(i.id);assert(!S.av.owned[i.id]);assert.equal(S.forum.coins,i.p-1)
  S.forum.coins=remaining;render();assert(!buttonDisabled(i.id))
  writes.length=0
  buyItem(i.id);buyItem(i.id);remaining-=i.p
  assert.equal(S.forum.coins,remaining);assert(S.av.owned[i.id])
  assert(writes.length>=1&&writes.every(s=>s.forum.coins===remaining&&s.av.owned[i.id]),i.id+' split save')
  assert.equal(S.av.worn.Prop,oldSlot)
  assert(!x.move(i.id,'invalid'))
  for(const dest of rules[i.id].destinations){
   assert(x.move(i.id,dest))
   if(dest==='persona'){assert(!S.av.placements[i.id]);assert.equal(S.av.worn[rules[i.id].slot],i.id)}
   else assert.equal(S.av.placements[i.id],dest)
  }
 }
 assert.equal(remaining,0);assert.equal(S.forum.coins,0)
 assert.equal(JSON.stringify(S.forum.owned),original)
 assert.equal(S.av.worn.neck,'faction_scarf_albata');assert.equal(S.av.worn.hand,'bronze_strigil')
 assert(x.move('bronze_strigil','thermae'));assert(!S.av.worn.hand)
 assert(x.move('glirarium','arca'));assert(!S.av.placements.glirarium);assert(S.av.owned.glirarium)
 assert.equal(S.forum.coins,0)
 // Simulate a blocked browser write for a fresh test purchase. Retry persistence, never debit twice.
 delete S.av.owned.glirarium;S.forum.coins=36
 storage.setItem=()=>{throw Error('Test storage failure')}
 buyItem('glirarium')
 assert.equal(x.lastSaved,false)
 assert.equal(S.forum.coins,0);assert(S.av.owned.glirarium)
 storage.setItem=write
 buyItem('glirarium');p.context.__persist()
 assert.equal(S.forum.coins,0)
 const expected=JSON.stringify(S.av)
 if(forum){
  assert(p.context.__householdArca().includes(LATN['Bronze Strigil']))
  const q=harness(file,{...options,seedStorage:Object.fromEntries(p.saved)})
  action(q,'local-start');assert.equal(JSON.stringify(q.model.state.av),expected);assert.equal(q.model.state.forum.coins,0)
 }else{
  const hooks=p.context.RomanWayAuthApp.databaseHooks,snap=hooks.snapshot()
  assert(!('user' in snap));assert(!JSON.stringify(hooks.summary()).includes('glirarium'))
  hooks.apply({av:{owned:{},worn:{}}});assert(!p.context.__getS().av.owned.glirarium)
  hooks.apply(snap);assert.equal(JSON.stringify(p.context.__getS().av),expected)
 }
 assert.equal(hash(readFileSync(resolve(root,'index.html'))),pins[j])
 console.log('PASS',edition,'native test harness, notes, 36 calling/presentation combinations, eligibility, both graded clues, exact balance, duplicate attempts, placement state, blocked local write and retry, '+(forum?'local reload':'snapshot reapply'))
}
}finally{rmSync(temp,{recursive:true,force:true})}
