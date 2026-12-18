import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const read = name => readFileSync(new URL('../../'+name,import.meta.url),'utf8');
// Load the original registration first to seed a pre-upgrade save.
const source=read('index.html').replace(/\/\* START SCROLLS \*\/[\s\S]*?\/\* END SCROLLS \*\//,'');
// Supply the Phase I editorial JSON path to exercise the actual replacement questions.
const replacementRows=process.argv[2] ? JSON.parse(readFileSync(process.argv[2],'utf8')).readings : [];
const forum=source.includes('function beginLocalPractice()');
const mock=read('developer/tests/browser.test.mjs').split('const mock=`')[1].split('`;')[0];
const html=source
  .replace("function monEarned(m){","window.testRewardSync=sync;\n function monEarned(m){")
  .replace('\nrender();\n})();\n</script>',`
 window.testReading = {
   get state(){return S},
   rows:LADDER, sets:NLESETS, itemList:nleItems, quiz:nleState, progress:lessonProgress,
   revised(id){
     const row=window.testRows.find(r=>r.id===id);
     if (row) {
       const q=row.questionOrder.map(key=>{
         const item=row.questions.find(entry=>entry.candidateId===key);
         return [item.category,item.prompt,item.options[item.correctIndex],
           ...item.options.filter((option,index)=>index!==item.correctIndex),item.explanation];
       });
       const old=LADDER.findIndex(r=>r.id===id);
       LADDER.splice(old,1);
       READINGS.splice(READINGS.findIndex(r=>r.id===id),1);
       ladderAdd({...row,gloss:{},lineGloss:[],q});
       return;
     }
     const replacement=JSON.parse(JSON.stringify(NLESETS[id]));
     if(!replacement.parts[0].items[0])throw Error(id);
     replacement.parts[0].items[0].q+=' Revised';
     NLESETS[id]=replacement;
   },
   open(id,task='both') {
     CP.assignments=[{id:'test-'+id,targetId:id,kind:'reading',title:'Original paper',audience:[],
       readingRevision:BibliothecaHistory.originalRevision(id),readingTask:task}];
     ACT['pilot-open-assignment']({dataset:{id:'test-'+id}});
   },
   teacherStatus() {
     const saved=[CLOUD.student,CLOUD.selected];
     try {
       CLOUD.student=RomanWayAuthApp.snapshot();
       CLOUD.selected='student';
       const root=document.createElement('div');
       root.innerHTML=studentExtra();
       return [...root.querySelectorAll('tr')].find(row=>row.textContent.includes('Original paper')).lastElementChild.textContent;
     } finally {
       [CLOUD.student,CLOUD.selected]=saved;
     }
   },
   status(id) {
     return RomanWayPilot.summarize(S,readingAssignmentRegistry({assignments:CP.assignments})).assignments['test-'+id];
   },
   summaryHistory:id=>BibliothecaHistory.history(id)
 };
 render();
 })();
 </script>`);
assert.notEqual(html,source);
const browser=await chromium.launch({
 ...(process.env.ROMANWAY_CHROMIUM_PATH ? {executablePath:process.env.ROMANWAY_CHROMIUM_PATH} : {}),
 headless:true,args:['--no-sandbox']
});
try {
 const page=await browser.newPage({viewport:{width:320,height:800}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(rows=>{ window.testRows=rows; },replacementRows);
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=='127.0.0.1')return route.abort();
  const name=url.pathname.slice(1);
  if(!name)return route.fulfill({contentType:'text/html',body:html});
  if(name==='firebase-auth.js')return route.fulfill({contentType:'text/javascript',body:mock});
  if(['app-config.js','pilot-core.js','word-forms.js','app-bootstrap.js','local-progress.js'].includes(name)){
   return route.fulfill({contentType:'text/javascript',body:read(name)});
  }
  return route.fulfill({status:404,body:''});
 });
 await page.goto('http://127.0.0.1:18977/');
 if(forum)await page.locator('[data-act="local-start"]').click();
 else await page.getByRole('button',{name:'Continue with Google'}).click();
 const result=await page.evaluate(forum=>{
  const t=window.testReading,s=t.state;
  const legacy=t.rows.map(row=>({id:row.id,lesson:row.L,revision:t.quiz(row.id).revision,
    answers:Object.fromEntries(t.itemList(t.sets[row.id]).map((q,i)=>[i,q.a]))}));
  const check=(ok,what)=>{if(!ok)throw Error(what)};
  check(!s.nleReviewArchive?.length,'Fresh profile contains archived papers '+JSON.stringify(s.nleReviewArchive?.slice(0,3)));
  const before=t.rows.map(row=>JSON.stringify(t.progress(row.L)));
  for(const {id} of legacy)t.quiz(id).done=true;
  check(t.rows.every((row,i)=>JSON.stringify(t.progress(row.L))===before[i]),'Optional work changed core progress');
  const unknown='gt10',failed='gt47',draft='rs47',oldId='rs46';
  for(const row of legacy){
   const {id,revision,answers}=row;
   if(id===failed)for(let i=6;i<10;i++)answers[i]=(answers[i]+1)%4;
   s.nle[id]={ans:id===draft?{0:answers[0]}:answers,done:id!==draft,revision:id===unknown?undefined:revision};
   s.reads.tr[id]='Translation of original '+id;
   t.revised(id);
  }
  s.biblio.init=true;
  s.biblio.tr={[oldId]:171};
  s.biblio.paid={[oldId]:2};
  const originalWallet=JSON.stringify(s.forum);
  for(const {id} of legacy)check(!t.quiz(id).done&&!Object.keys(t.quiz(id).ans).length,'Original quiz leaked '+id+' '+JSON.stringify([t.quiz(id),legacy.find(x=>x.id===id).revision,s.biblio.revision?.[id]]));
  const archive=JSON.stringify(s.biblio.history);
  for(const {id} of legacy)t.quiz(id);
  check(JSON.stringify(s.biblio.history)===archive,'Repeated migration changed history');
  check(JSON.stringify(s.forum)===originalWallet,'Migration changed wallet');
  const gates=legacy.filter(row=>row.id.startsWith('gt'));
  for(const row of gates)check(Boolean(__gateCleared(row.lesson))===(row.id!==unknown&&row.id!==failed),'Wrong Gate status '+row.id);
  check(!s.reads.tr[draft]&&s.biblio.history[draft][0].translation.includes(draft),'Lost or leaked translation draft');
  check(!s.biblio.tr[oldId]&&s.biblio.history[oldId][0].submitted===171,'Lost or leaked submission');
  check(s.biblio.history[unknown][0].score===undefined,'Scored ambiguous paper');
  check(t.summaryHistory(draft).includes('Translation of original'),'Earlier work unavailable in UI');
  const registry={readingRevision:id=>t.quiz(id).revision,originalReadingRevision:id=>legacy.find(row=>row.id===id).revision};
  const grade=(id,options)=>RomanWayPilot.assignmentStatus(s,{kind:'reading',targetId:id,id:'assignment',...options},registry);
  check(grade(oldId,{readingTask:'both'})==='completed','Historical assignment lost completion');
  check(grade(oldId,{readingRevision:t.quiz(oldId).revision})==='not-started','Historical credit applied to revision');
  check(grade(unknown,{})==='review needed','Ambiguous assignment not held');
  const priorCoins=s.forum.coins,priorPayments=JSON.stringify(s.forum.gp);
  window.testRewardSync();window.testRewardSync();
  check(s.forum.coins===priorCoins&&JSON.stringify(s.forum.gp)===priorPayments,'Repeated reward payment');
  s.forum.gp[10]=1;
  check(__gateCleared(10),'Existing Gate award did not preserve access');
  return {edition:forum?'Forum':'Classroom',papers:legacy.length,gates:gates.length,revision:t.quiz(oldId).revision};
 },forum);
 assert.equal(result.papers,52);
 assert.equal(result.gates,10);
 if (!forum) {
  const open = async id => page.evaluate(id=>testReading.open(id),id);
  await open('rs47');
  const translation=page.locator('#earlier-translation');
  assert.equal(await translation.inputValue(),'Translation of original rs47');
  if (replacementRows.length) {
   assert.match(await page.locator('main h1').innerText(),/Ides/);
   assert.equal(await page.evaluate(()=>testReading.rows.find(r=>r.id==='rs47').title),'Porcia’s Wound');
  }
  assert.equal(await page.locator('[data-act="earlier-pick"][aria-checked="true"]').count(),1);
  assert.equal(await page.locator('.nleq').first().textContent().then(text=>text.includes(' Revised')),false);
  await page.locator('[data-act="earlier-pick"][data-i="1"]').first().click();
  await translation.fill('Too short');
  await page.locator('[data-act="earlier-submit"]').click();
  assert.match(await page.locator('#earlier-feedback').textContent(),/at least/);
  const draft='My earlier translation. '.repeat(55);
  await translation.fill(draft);
  const saved=await page.evaluate(()=>RomanWayAuthApp.snapshot());
  await page.reload();
  await page.getByRole('button',{name:'Continue with Google'}).click();
  await page.evaluate(saved=>{
   testReading.revised('rs47');
   testReading.revised('gt10');
   RomanWayAuthApp.databaseHooks.apply(saved);
  },saved);
  await open('rs47');
  assert.equal(await translation.inputValue(),draft);
  assert.equal(await page.locator('[data-act="earlier-pick"][aria-checked="true"]').count(),2);
  await page.locator('[data-act="earlier-submit"]').click();
  assert.equal(await page.locator('[data-act="earlier-submit"]').count(),0);
  assert.equal(await page.evaluate(()=>testReading.status('rs47')), 'started');
  await page.locator('[data-act="earlier-check"]').click();
  assert.equal(await page.evaluate(()=>testReading.status('rs47')), 'completed');
  assert.equal(await page.evaluate(()=>testReading.teacherStatus()),'completed');
  await open('rs47');
  assert.equal(await page.locator('[data-act="earlier-check"],[data-act="nle-redo"]').count(),0);
  assert.deepEqual(await page.evaluate(()=>{
   const s=testReading.state;
   return [s.nle.rs47.done,!!s.biblio.tr.rs47,!!s.reads.tr.rs47,
    s.attempts.filter(a=>a.ref==='nle:rs47').length,window.__pilotReadingAssigned('rs47')];
  }),[false,false,false,1,false]);
  await page.evaluate(()=>{
   const t=testReading;
   for (const id of ['rs7','rs8']) {
    delete t.state.biblio.history[id];
    delete t.state.biblio.revision[id];
    delete t.state.nle[id];
    t.revised(id);
   }
   t.open('rs7','tr');
  });
  assert.equal(await page.locator('.nleq').count(),0);
  await translation.fill(draft);
  await page.locator('[data-act="earlier-submit"]').click();
  assert.equal(await page.evaluate(()=>testReading.teacherStatus()),'completed');
  await page.evaluate(()=>testReading.open('rs8','mc'));
  assert.equal(await translation.count(),0);
  await page.locator('[data-act="earlier-pick"]').first().click();
  await page.evaluate(()=>{__pilot.assignments=[];});
  await page.locator('[data-act="earlier-check"]').click();
  assert.equal(await page.evaluate(()=>testReading.state.biblio.history.rs8[0].quiz.done),false);
  await page.evaluate(()=>testReading.open('rs8','mc'));
  await page.locator('[data-act="earlier-check"]').click();
  assert.equal(await page.evaluate(()=>testReading.teacherStatus()),'completed');
  await open('gt10');
  assert.equal(await page.locator('[data-act="earlier-check"],#earlier-translation').count(),0);
  assert.match(await page.locator('main').innerText(),/confirm the version/);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',result);
}finally {
 await browser.close();
}
