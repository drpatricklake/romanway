import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {harness,action,plain} from './harness.mjs'
const file=fileURLToPath(new URL('../../index.html',import.meta.url))
const forum=existsSync(new URL('../../local-progress.js',import.meta.url))
const json=name=>JSON.parse(readFileSync(new URL('../tabernae/'+name,import.meta.url)))
const {items,LATN}=json('market.json'),{rules,SH,rooms}=json('bindings.json')
assert.equal(new Set(items.map(i=>i.id)).size,15)
assert.equal(items.reduce((a,i)=>a+i.p,0),462)
const options={edition:forum?'public-practice':'classroom',configure(c){c.URLSearchParams=URLSearchParams}}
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
const S=p.model.state,x=p.context.__tabernae,render=()=>p.model.render()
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
 assert(p.markup().includes(SH['exp1_'+i.id].u.replace('art/','/assets/tabernae/')))
 assert(buttonDisabled(i.id))
 buyItem(i.id);assert(!S.av.owned[i.id]);assert.equal(S.forum.coins,462)
}
assert.equal(p.markup().includes('fh-item-note'),forum)
assert(!x.move('glirarium','culina'))
S.circus={stats:{w:1}};S.arena={w:0}

render();assert(buttonDisabled('gladiator_cup'));assert(buttonDisabled('faction_scarf_albata'))
const access=faction=>p.context.RomanWayAuthApp.databaseHooks.access({teacher:false,member:{status:'active',faction},classInfo:{threshold:80,circus:{assign:'choice'}}})
if(!forum){
  action(p,'te-join',{id:'red'});assert(!x.faction())
  access(null)
}
action(p,'te-join',{id:'invalid'});assert(!x.faction())
action(p,'te-join',{id:'green'});assert.equal(x.faction(),'green')
render();assert(!buttonDisabled('faction_scarf_albata'))
if(!forum){
  access('white');action(p,'te-join',{id:'red'});assert.equal(x.faction(),'white')
}
assert.equal(forum?p.context.__circusFactionId():x.faction(),forum?'green':'white')
const sheet=id=>p.model.worksheets.find(w=>w.id===id)
assert.equal(sheet('w182').code,'XVIII.1')
assert.equal(sheet('w183').code,'XVIII.2')
assert(!sheet('w182').items.some(i=>i.custom==='boxes'))
assert.equal(sheet('w183').items.filter(i=>i.custom==='boxes').length,1)
S.arena.w=1
S.ws.w182={vals:{cl0:'A',fn2:'glirarium'},sub:{res:{fn2:{state:'ok'}}}}
S.ws.w183={vals:{fn2:'garum'}}
render();assert(!buttonDisabled('glirarium'))
x.recoverDraft()
assert.equal(S.ws.w183.vals.cl0,'A');assert.equal(S.ws.w183.vals.fn2,'garum')
action(p,'ws-submit',{id:'w183'});assert(S.glirariumSolved)
assert.equal(S.ws.w182.sub.res.fn2.state,'ok')
action(p,'ws-submit',{id:'w182'})
assert.equal(S.ws.w182.priorCuisine.res.fn2.state,'ok')
delete S.glirariumSolved;delete S.ws.w182
render();assert(buttonDisabled('glirarium'))
S.ws.w183.vals.fn2='glirarium'
action(p,'ws-submit',{id:'w183'});assert(S.glirariumSolved)
assert.equal(S.ws.w183.sub.res.fn2.state,'ok')
S.ws.w183={};render()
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
 action(p,'av-tab',{t:'market'})
 S.forum.coins=i.p-1;render();assert(buttonDisabled(i.id))
 buyItem(i.id);assert(!S.av.owned[i.id]);assert.equal(S.forum.coins,i.p-1)
 S.forum.coins=remaining;render();assert(!buttonDisabled(i.id))
 writes.length=0
 buyItem(i.id);buyItem(i.id);remaining-=i.p
 assert.equal(S.forum.coins,remaining);assert(S.av.owned[i.id])
 assert(writes.length>=1&&writes.every(s=>s.forum.coins===remaining&&s.av.owned[i.id]),i.id+' split save')
 assert.equal(S.av.worn.Prop,oldSlot)
 assert.equal(x.where(S.av,i.id),'arca')
 assert.match(p.markup(),/Stored in Arca/)
 assert(!x.move(i.id,'invalid'))
 for(const dest of rules[i.id].destinations){
  action(p,'te-place',{id:i.id,dest})
  assert.equal(x.where(S.av,i.id),dest)
  if(dest!=='persona')assert(p.markup().includes(rooms.find(r=>r.id===dest).background))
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
for(const [id,count] of Object.entries({roman_dodecahedron:24,sacred_chickens:3,glirarium:2,roman_multitool:3,defixio_lead_tablet:2})){
 action(p,'te-inspect',{id})
 for(let frame=1;frame<count;frame++){
  const prev=p.markup();action(p,'te-frame',{id,frame:String(frame)})
  assert(p.markup()!==prev,id)
 }
}
assert.match(p.markup(),/Grammar opens/)
done.add(46);render();assert(!p.markup().includes('Grammar opens'))
action(p,'te-inspect',{id:'egnatius_mouthwash'})
assert(!p.markup().includes('data-act="te-lab"'))
S.opened[38]=true;render()
assert(p.markup().includes('data-act="te-lab"'))
action(p,'te-inspect',{id:'poppaeanum'})
assert(!p.markup().includes('milk.png'))
S.av.owned['vesta-donkey']=1;render()
action(p,'te-frame',{id:'poppaeanum',frame:'1'});assert(p.markup().includes('milk.png'))
assert(!x.move('garum_amphora','merchant'))
S.av.owned.C29=1;S.av.worn.Setting='C29'
assert(x.move('garum_amphora','merchant'))
action(p,'te-inspect',{id:'garum_amphora'})
assert(p.markup().includes('class="te-setting"'))
assert(!x.room('culina').includes('aligned/culina/garum_amphora.png'))
action(p,'av-wear',{id:'faction_scarf_veneta'})
assert.equal(x.where(S.av,'faction_scarf_albata'),'arca')
assert.equal(x.where(S.av,'faction_scarf_veneta'),'persona')
assert.equal(x.faction(),forum?'green':'white')
// Simulate a blocked browser write for a fresh test purchase. Retry persistence, never debit twice.
delete S.av.owned.glirarium;S.forum.coins=36
let blocked=0
storage.setItem=()=>{blocked++;throw Error('Test storage failure')}
buyItem('glirarium');assert(blocked>0)
assert.equal(S.forum.coins,0);assert(S.av.owned.glirarium)
storage.setItem=write
buyItem('glirarium');p.context.__persist()
assert.equal(S.forum.coins,0)
const expected=JSON.stringify(S.av)
assert([...p.saved.values()].some(v=>v.includes('glirarium')))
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
console.log('PASS',forum?'Forum':'Classroom','15 purchases, gates, 36 presentations, placements, views, failure and restore')
// Imported grades are partitioned by field, never recomputed from the draft.
const puzzleResults=Object.fromEntries([...Array.from({length:12},(_,i)=>'cl'+i),'fn1','fn2','fn3'].map(k=>[k,k==='fn2'?{state:'ok'}:{state:'bad',empty:true}]))
const homeResults=Object.fromEntries([...Array.from({length:10},(_,i)=>'h18m'+i),...Array.from({length:8},(_,i)=>'h18b'+i)].map(k=>[k,k==='h18b0'?{state:'ok'}:{state:'bad',empty:true}]))
const oldGrade={t:100,total:15,correct:1,res:puzzleResults}
const combined={t:101,total:33,correct:2,res:{...homeResults,...puzzleResults}}
const migrated={ws:{w182:{vals:{fn2:'glirarium'},sub:oldGrade}}}
x.reconcileCuisine(migrated)
assert(!migrated.ws.w182.sub)
assert.equal(migrated.ws.w182.priorCuisine,oldGrade)
assert.equal(migrated.ws.w183.sub.correct,1)
assert.equal(migrated.ws.w183.sub.total,15)
assert.equal(migrated.ws.w183.vals.fn2,'glirarium')
const mixed={ws:{w182:{vals:{fn2:'glirarium',h18b0:'compluvium',h18e:'Essay'},sub:combined}}}
x.reconcileCuisine(mixed)
assert.equal(mixed.ws.w182.vals.h18e,'Essay')
assert.equal(mixed.ws.w182.sub.total,18)
assert.equal(mixed.ws.w182.sub.correct,1)
assert.equal(mixed.ws.w183.sub.correct,1)
assert.equal(mixed.ws.w183.sub.total,15)
assert.equal(mixed.ws.w182.priorCuisine,combined)
const previous={vals:{fn2:'another answer'},sub:{t:102,total:15,correct:0,res:{fn2:{state:'bad'}}}}
const locked=JSON.stringify(previous)
const savedWork={ws:{w182:{vals:{fn2:'glirarium'},sub:combined},w183:previous}}
x.reconcileCuisine(savedWork)
assert.equal(JSON.stringify(savedWork.ws.w183),locked)
const once=JSON.stringify(savedWork)
x.reconcileCuisine(savedWork);assert.equal(JSON.stringify(savedWork),once)
const houseOnly={ws:{w182:{vals:{h18b0:'compluvium',fn3:'  l     '},sub:{...combined,res:{...combined.res,fn2:{state:'bad',empty:true}}}}}}
x.reconcileCuisine(houseOnly)
assert.equal(houseOnly.ws.w182.sub.total,18)
assert(!houseOnly.ws.w183?.sub)
const incomplete={ws:{w182:{vals:{fn2:'draft'},sub:{res:{fn2:{state:'bad'}}}}}}
const intact=JSON.stringify(incomplete)
x.reconcileCuisine(incomplete);assert.equal(JSON.stringify(incomplete),intact)
console.log('PASS historical XVIII.1 and XVIII.2 separation, original archive, existing grades, mixed work, prefilled cells and repeated restore')
