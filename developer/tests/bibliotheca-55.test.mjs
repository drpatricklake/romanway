import {checkLessonCounts} from './lesson-counts.mjs';
// Exercise the generated application. Only login and class settings are simulated.
import {readFileSync as read} from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const file=f=>read(new URL('../../'+f,import.meta.url),'utf8');
const data=JSON.parse(file('developer/bibliotheca/phase-i-editorial.json')).readings;
const edits=JSON.parse(file('developer/bibliotheca/assessment-revisions.json'));
const review=JSON.parse(file('developer/bibliotheca/question-review.json'));
const gates=JSON.parse(file('developer/bibliotheca/gate-opening-revisions.json'));
const decisions=JSON.parse(file('developer/bibliotheca/decisions-28-december.json'));
const update=JSON.parse(file('developer/bibliotheca/catalogue-decisions.json'));
const beforeGates=JSON.parse(JSON.stringify(data));
assert.equal(Object.values(review.revisions).flat().length,19);
for(const row of data){
 for(const changes of [edits,review.revisions,gates.revisions]){
  for(const q of changes[row.id]||[]){
   const i=row.questions.findIndex(old=>old.candidateId===q.candidateId);
   assert.equal(i+1,q.reviewNumber);
   row.questions[i]=q;
  }
 }
 // Independently reconstruct the three approved moves in displayed order.
 const move={gt24:[10,9],rs44:[5,9],rs51:[5,12],gt30:[1,3],gt52:[1,3],gt57:[1,8]}[row.id];
 if(move){
  const [from,to]=move;
  const [question]=row.questionOrder.splice(from-1,1);
  row.questionOrder.splice(to-1,0,question);
 }
 if(gates.passages[row.id])row.lines[gates.passages[row.id].line-1]=gates.passages[row.id].to;
 for(const q of decisions.revisions[row.id]||[]){
  const i=row.questions.findIndex(old=>old.candidateId===q.candidateId);
  assert.ok(i>=0,row.id+' candidate');
  row.questions[i]=q;
 }
 if(decisions.questionOrder[row.id])row.questionOrder=decisions.questionOrder[row.id];
 assert.ok(row.questions.every(q=>q.lines.length && !q.background),row.id+' passage evidence');
}
for(const row of data){
 const entry=update.catalogue[row.step-1];
 assert.equal(row.id,entry.id);
 assert.equal(row.title,entry.previousTitle);
 row.title=entry.title;
 for(const q of update.revisions[row.id]||[]){
  assert.equal(row.questionOrder[q.reviewNumber-1],q.candidateId);
  row.questions[row.questions.findIndex(x=>x.candidateId===q.candidateId)]=q;
 }
 if(row.id==='ld56')row.lines[2]=row.lines[2].replace('siti dēfessī','sitī dēfessī');
}
for(const [step,n,mask] of [[6,1,[[1,6,7]]],[33,9,[[4,7,9],[5,1,1]]],[53,7,[[6,1,1]]]]){
 const row=data[step-1];
 row.questions.find(q=>q.candidateId===row.questionOrder[n-1]).withhold=mask;
}
const forum=file('index.html').includes('function beginLocalPractice()');
const mock=file('developer/tests/browser.test.mjs').split('const mock=`')[1].split('`;')[0];
const browser=await chromium.launch({headless:true,executablePath:process.env.ROMANWAY_CHROMIUM_PATH,args:['--no-sandbox']});
const errors=[],external=[];
function hook(){

 window.qa={syncRewards:window.syncLessonRewards,NOTES_BY,GRIDS,TSETS,setState,LABSETS,labState,
  scrollEntry,history:BibliothecaHistory,render,ACT,rdState,lessonProgress,nleState,nleScore,nleItems,readingById,screen:()=>screenBiblioteca(),
  get state(){return S},get view(){return V},get ladder(){return LADDER},get sets(){return NLESETS},
  body:n=>LREG[n].body('gate'),tabs:n=>LREG[n].tabs(),persist,

 };
}
let html=file('index.html')
 .replace('function monEarned(m){','window.syncLessonRewards=sync; function monEarned(m){')
 .replace(' function rungs(){return LADDER.map',' window.qaBib={unlocked,isDone,lessonComplete,task,settle,bs}; function rungs(){return LADDER.map')
 .replace('\nrender();\n})();\n</script>',()=> '\n('+hook.toString()+')();\nrender();\n})();\n</script>');
const origin='http://127.0.0.1:18977';
async function newPage(){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(30000);
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()),name=url.pathname.slice(1);
  if(url.hostname==="fonts.googleapis.com")return route.abort();
  if(url.origin!==origin||forum&&/firebase|^api\//.test(name)){external.push(name);return route.abort()}
  if(!name)return route.fulfill({contentType:'text/html',body:html});
  if(name==='firebase-auth.js')return route.fulfill({contentType:'text/javascript',body:mock});
  if(['app-config.js','pilot-core.js','word-forms.js','app-bootstrap.js','local-progress.js'].includes(name))return route.fulfill({contentType:'text/javascript',body:file(name)});
  return route.fulfill({status:404,body:''});
 });
 return page;
}
const page=await newPage();
async function login(pageToOpen=page){
 await pageToOpen.goto(origin,{waitUntil:'domcontentloaded'});
 if(forum)await pageToOpen.locator('[data-act="local-start"]').click();
 else await pageToOpen.getByRole('button',{name:'Continue with Google'}).click();
 await pageToOpen.waitForFunction(()=>window.qa?.state.user);
}
try{
 const countsPage=await newPage();
 await checkLessonCounts(countsPage,()=>login(countsPage),forum);
 await countsPage.close();
 await login();

 assert.deepEqual(await page.evaluate(()=>qa.ladder.map(r=>[r.id,r.L,r.title,r.lines])),data.map(r=>[r.id,r.L,r.title,r.lines]));
 assert.deepEqual(await page.evaluate(()=>qa.ladder.map(r=>[r.latinTitle,r.teaser])),update.catalogue.map(r=>[r.latinTitle,r.teaser]));
 assert.equal(await page.evaluate(()=>qa.scrollEntry('ld56','sitī',3,8)?.g[2]),'thirst');
 assert.equal(await page.evaluate(()=>qa.ladder.find(r=>r.id==='ld56').annotations.find(a=>a.line===3&&a.start===8).surface),'sitī dēfessī');
 const carthage=await page.evaluate(()=>({
  current:qa.ladder.find(r=>r.id==='gt36').lines[0],
  prior:qa.history.previousPaper('gt36')?.lines[0],
  priorRevision:qa.history.previousPaper('gt36')?.revision,
  currentRevision:qa.history.revision('gt36'),
  old:qa.history.originalPaper('gt36')?.lines[0],
  dictionary:qa.scrollEntry('gt36','habitābam',1,7)?.g
 }));
 assert.match(carthage.current,/Carthāgine habitābam/);
 assert.match(carthage.prior,/Carthāgine habitābam/);
 assert.notEqual(carthage.priorRevision,carthage.currentRevision);
 assert.deepEqual(carthage.dictionary,['habitō','1st sg. imperfect active','I used to live']);
 assert.ok(carthage.old && carthage.old!==carthage.current);
 const authorRegister=JSON.parse(file('developer/bibliotheca/introduction-register.json')).records;
 const manifest=JSON.parse(file('developer/bibliotheca/phase-h-integration-manifest.json')).readings;
 assert.ok(authorRegister.every((record,i)=>record.id===manifest[i].id&&
  record.status===manifest[i].introStatus&&record.status==='author-approved assembled'));
 const authorText=Object.fromEntries(authorRegister.filter(r=>r.paragraphs).map(r=>[r.id,[r.paragraphs,r.status]]));
 const renderedText=await page.evaluate(ids=>Object.fromEntries(ids.map(id=>{
  const row=qa.ladder.find(item=>item.id===id);
  return [id,[row.intro,row.introStatus]];
 })),Object.keys(authorText));
 assert.deepEqual(renderedText,authorText);
 const context=JSON.parse(file('developer/bibliotheca/context.json'));
 Object.assign(context,gates.context);
 const coverage=await page.evaluate(expected=>{
  const missing=[];
  let count=0;
  for(const row of qa.ladder) for(const [n,line] of row.lines.entries()) for(const [i,word] of line.match(/\p{L}+/gu).entries()){
   count++;
   const entry=qa.scrollEntry(row.id,word,n+1,i+1)?.g;
   const key=[row.id,n+1,i+1].join('.');
   if(expected[key]){
    if(JSON.stringify([word,...entry])!==JSON.stringify(expected[key]))throw Error(key);
    delete expected[key];
   }
   if(!entry?.[0] || !entry[2] || entry[0].includes(' / '))missing.push([row.id,word]);
  }
  if(Object.keys(expected).length)throw Error('Unused contextual entries');
  return {count,missing};
 },context);
 assert.deepEqual(coverage,{count:5299,missing:[]});
 assert.deepEqual(await page.evaluate(()=>qa.scrollEntry('rs7','Priamī').g),['Priamus','gen. sg.','Priamus']);
 assert.deepEqual(await page.evaluate(()=>qa.scrollEntry('rs30','Pyrrhus').g),['Pyrrhus','nom. sg.','Pyrrhus']);
 assert.deepEqual(await page.evaluate(()=>[
  qa.scrollEntry('rs43','eam',4,9).g[0], qa.scrollEntry('rs38','eam',2,17).g[0],
  qa.scrollEntry('gt36','Poena',1,2).g[2], qa.scrollEntry('rs37','lēge',7,4).g[0],
  qa.scrollEntry('gt47','lege',10,5).g[0]
 ]),['eō','is, ea, id','Carthaginian woman','lēx','legō']);
 console.log('Dictionary coverage',coverage.count);
 const summary=await page.evaluate(({forum,dataForTest})=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const el=document.createElement('div'),score=[0,0,0,0],stats={cases:0,gateBoundary:0,quizSlots:0,masked:0,restored:0,score};
  const b=window.__biblioteca;
  b.settings={...b.settings,mode:'all',paid:2};b.loaded=true;
  const state=qa.state;state.forumMode='off';
  function mode(t){if(forum)qaBib.bs().forumTask=t;else b.settings.task=t}
  const testModes=forum?['read','tr','mc','both']:['tr','mc','both'];
  const select=s=>Array.from(el.querySelectorAll(s));
  for(const r of qa.ladder){
   const id=r.id,items=qa.nleItems(qa.sets[id]);
   const rd=qa.readingById(id),st=qa.nleState(id);
   check(rd.lines===r.lines&&rd.title===r.title&&items.length===r.questions.length,id+' metadata');
   const approved=dataForTest.find(reading=>reading.id===id);
   check(r.questionOrder.join()===approved.questionOrder.join()&&rd.scroll.questionOrder.join()===approved.questionOrder.join(),id+' display order');
   for(const q of r.questions){
    const expected=approved.questions.find(item=>item.candidateId===q.candidateId);
    check(JSON.stringify(q)===JSON.stringify(expected),id+' approved question');
   }
   st.done=false;st.ans={};
   const keys={};
   items.forEach((x,i)=>{
    const q=r.questions.find(q=>q.candidateId===r.questionOrder[i]);
    check(x.c===q.category&&x.o[x.a]===q.options[q.correctIndex]&&x.q===q.prompt&&x.e===q.explanation,id+' key '+i);
    check(JSON.stringify([...x.o].sort())===JSON.stringify([...q.options].sort()),id+' choices '+i);
    keys[i]=x.a;score[x.a]++;stats.quizSlots++;
   });
   const hidden=new Set(r.questions.flatMap(q=>q.withhold.map(v=>v.join('-'))));
   const all=r.annotations.map(a=>[a.line,a.start,a.end].join('-'));
   state.ladderOpen=id;
   for(const t of testModes){
    mode(t);el.innerHTML=qa.screen();
    const mc=['both','mc'].includes(t),tr=['both','tr'].includes(t);
    const label=id+' '+t;
    if(id==='gt45')check(el.textContent.includes('Caesar records their appeal to the Romans in a single sentence')&&!el.textContent.includes('his own refusal to admit them'),label+' introduction');
    const intro=el.querySelector('.scroll-reader details');
    check(intro&&!/End of revision copy|Editorial note|\*Source:/.test(intro.textContent),label+' editorial material');
    if(id==='gt10'){
     check(select('.scroll-reader details strong').map(x=>x.textContent).join(' ')==='MA PU VE Ma Pu Ve',label+' signature');
     check(intro.querySelector('i')?.textContent==='Aeneid'&&!intro.textContent.includes('*'),label+' emphasis');
     check(intro.querySelector('a')?.href.startsWith('https://www.academia.edu/73398934/'),label+' article');
    }
    if(id==='rs33'){
     const inline=n=>select('[data-line="2"] [data-token="'+n+'"]').length;
     check(inline(2)===Number(!mc)&&inline(7)===Number(!mc)&&inline(8)===1,label+' Rhône word masks');
     check(select('[data-span="3-2-2"]').length===1,label+' rafting help');
    }
    if(id==='gt45')check(select('[data-span="11-4-4"]')[0]?.textContent==='pallēre',label+' restored lexical gloss');
    if(id==='rs44')check(select('[data-span="6-13-19"]').length===Number(!mc),label+' full purpose clause');
    if(id==='rs49'){
     check(select('[data-span="3-2-7"]').length===Number(!mc),label+' ablative absolute');
     check(!el.textContent.includes('when the false report of Cleopatra’s death had been heard'),label+' premature translation');
    }
    check(select('.ltxt').map(x=>x.textContent).join('\n')===r.lines.join('\n'),label+' Latin');
    check(select('.scroll-source')[0].textContent===r.source,label+' source');
    check(select('[data-trans]').length===Number(tr),label+' translation');
    check(select('[data-act="nle-pick"]').length===(mc?items.length*4:0),label+' options');
    check(select('[data-act="bb-mark-read"]').length===Number(t==='read'),label+' read');
    check(select('[data-span]').map(x=>x.dataset.span).join()===all.filter(k=>!mc||!hidden.has(k)).join(),label+' mask');
    const maskedWords=mc ? [...hidden].reduce((count,span)=>{
     const [,start,end]=span.split('-').map(Number);
     return count+end-start+1;
    },0) : 0;
    const wordCount=text=>(text.match(/\p{L}+/gu)||[]).length;
    check(select('.ltxt button').reduce((n,b)=>n+wordCount(b.textContent),0)===wordCount(r.lines.join(' '))-maskedWords,label+' dictionary coverage');
    // Check that inline words and multiword glosses carry the actual token positions.
    for(const line of select('.scroll-reader .ln')){
     const words=r.lines[Number(line.dataset.line)-1].match(/\p{L}+/gu);
     for(const button of line.querySelectorAll('.ltxt button')){
      const start=Number(button.dataset.token || button.dataset.span.split('-')[1]);
      const text=button.textContent.match(/\p{L}+/gu);
      check(text.every((word,j)=>words[start-1+j]===word),label+' lookup position');
     }
    }
    stats.cases++;
   }
   stats.masked+=hidden.size;
   mode('mc');st.done=true;st.ans=keys;
   check(qa.nleScore(id).ok===items.length,id+' perfect');
   el.innerHTML=qa.screen();
   check(select('.nleopt.ok').length===items.length,id+' feedback');
   check(select('[data-span]').length===all.length,id+' restored');
   if(id==='rs33')check(select('[data-line="2"] [data-token="2"],[data-line="2"] [data-token="7"]').map(x=>x.textContent).join()==='lātum,vīs','Rhône help after Check');
   if(id==='rs49')check(el.textContent.includes('when the false report of Cleopatra’s death had been heard'),'translation after Check');
   stats.restored+=all.length;
   st.ans=Object.fromEntries(items.map((x,i)=>[i,(x.a+1)%4]));
   check(qa.nleScore(id).ok===0,id+' wrong');
   if(r.gate){
    qa.via=true;
    check(qa.tabs(r.L).some(x=>x[0]==='gate'),id+' tab');
    for(let k of [6,7]){
     st.ans=Object.fromEntries(items.map((x,i)=>[i,i<k?x.a:(x.a+1)%4]));
     check(Boolean(window.__gateCleared(r.L))===(k===7),id+' threshold '+k);
     el.innerHTML=qa.body(r.L);
     check(select('.ltxt').map(x=>x.textContent).join('\n')===r.lines.join('\n')&&select('.nleq').length===10&&el.textContent.includes(r.title),id+' Gate body');
     stats.gateBoundary++;
    }
    st.done=false;st.ans={};el.innerHTML=qa.body(r.L);
    check(select('[data-span]').length===all.filter(key=>!hidden.has(key)).length,id+' Gate suppression');
    qa.via=false;
   }
   st.done=false;st.ans={};
  }
  state.ladderOpen=null;
  return stats
 },{forum,dataForTest:data});
 console.log('matrix',JSON.stringify(summary));
 const access=await page.evaluate(forum=>{
  const s=qa.state,b=window.__biblioteca;
  const report={unavailable:[],dependsOnOptional:[],unlocked:0,assigned:0};
  b.settings={task:'mc',mode:'sequence',paid:2};if(forum)s.biblio.forumTask='mc';
  s.biblio.seen={};
  for(const r of qa.ladder){
   const info=window.__rinfo(r.L);if(!info.live||!info.total)report.unavailable.push(r.id);
  }
  const totals=qa.ladder.map(r=>qa.lessonProgress(r.L).done);
  for(const r of qa.ladder)qa.nleState(r.id).done=true;
  qa.ladder.forEach((r,i)=>{if(qa.lessonProgress(r.L).done!==totals[i])report.dependsOnOptional.push(r.id)});
  for(const r of qa.ladder)qa.nleState(r.id).done=false;
  const actual=window.__rinfo;
  window.__rinfo=()=>({live:true,done:0,total:1});
  const locked=document.createElement('div');
  locked.innerHTML=qa.screen();
  if(locked.querySelector('[data-act="bb-read"]'))throw Error('Locked reading accessible');
  for(const r of qa.ladder){
   for(const value of [r.title,r.latinTitle,r.teaser]){
    if(locked.textContent.includes(value)!==forum)throw Error('Locked catalogue '+r.id+' '+value);
   }
  }
  // Supply a deterministic core completion boundary for each lesson independently.
  for(const r of qa.ladder){
   for(const done of [0,1]){
    window.__rinfo=n=>({live:true,done:Number(n===r.L&&done),total:1});
    if(qaBib.unlocked(r)!==Boolean(done))throw Error('unlock '+r.id+' '+done);
   }
   report.unlocked++;
   if(!forum){
    window.__rinfo=()=>({live:true,done:0,total:1});
    for(const task of ['mc','tr','both']){
     RomanWayAuthApp.databaseHooks.classInfo({threshold:80,biblioteca:{task,mode:'sequence',paid:2}});
     __pilot.assignments=[{id:'one',kind:'reading',source:'biblioteca',targetId:r.id,readingRevision:qa.nleState(r.id).revision,readingTask:task,lesson:r.L,title:r.title,audience:['student']}];
     if(!qaBib.unlocked(r)||qaBib.task()!==task||__biblioteca.canEdit)throw Error('teacher assignment '+r.id);
     report.assigned++;
    }
    __pilot.assignments=[];
   }
  }
  window.__rinfo=actual;
  return report;
 },forum);
 console.log('access',JSON.stringify(access));
 assert.deepEqual(access.unavailable,[]);
 assert.equal(access.unlocked,55);assert.equal(access.assigned,forum?0:165);
 assert.deepEqual(access.dependsOnOptional,[]);
 assert.equal(summary.quizSlots,622);assert.equal(summary.restored,1192);assert.equal(summary.gateBoundary,20);
 assert.equal(summary.cases,forum?220:165);

 await page.evaluate(({forum})=>{
  const s=qa.state;
  s.forumMode='coins';s.biblio={init:true,paid:{},days:{},seen:{},forumTask:'mc'};
  qa.rdState().help=true;
  if(!forum)RomanWayAuthApp.databaseHooks.classInfo({threshold:80,biblioteca:{mode:'all',task:'mc',paid:2}});
  window.__biblioteca.settings={mode:'all',task:'mc',paid:2};
  window.__biblioteca.loaded=true;
  qa.ACT['open-biblioteca']({dataset:{}});
 },{forum});
 const act=(name,attr='')=>page.locator('[data-act="'+name+'"]'+attr).first();
 const open=async id=>{await act('bb-read','[data-id="'+id+'"]').click();await page.locator('#rd-'+id).waitFor()};
 const rows=await page.locator('[data-act="bb-read"]').evaluateAll(els=>els.map(el=>el.dataset.id));
 assert.deepEqual(rows,data.map(r=>r.id));
 assert.deepEqual(await page.locator('[data-act="bb-read"]').evaluateAll(els=>els.map(el=>{
  const card=el.closest('.panel');
  return [card.querySelector('b').textContent.split(': ').slice(1).join(': '),card.querySelector('.scroll-teaser').textContent];
 })),update.catalogue.map(r=>[r.latinTitle+' · '+r.title,r.teaser]));
 const initial=await page.evaluate(()=>__fc.coins());
 const r=data[5],key='[data-span="'+r.questions[2].withhold[0].join('-')+'"]';
 await open(r.id);
 assert.equal(await page.locator(key).count(),0);
 await act('help-toggle').click();
 assert.equal(await page.locator('.rcard [data-span]').count(),0);
 assert.equal(await page.locator('.scroll-word,.scroll-tools').count(),0);
 await act('help-toggle').click();
 const word=act('scroll-word');
 await word.tap();
 assert.ok((await page.locator('output.scroll-help').textContent()).includes(await word.textContent()));
 await page.locator('output.scroll-help button').click();
 await word.evaluate(el=>el.scrollIntoView({block:'center'}));
 const position=await page.evaluate(()=>scrollY);
 const search=page.locator('.scroll-tools button');
 assert.ok(await search.evaluate(el=>{const box=el.getBoundingClientRect();return box.top>=0 && box.bottom<=innerHeight}));
 await search.tap();
 await page.locator('#vxp-q').fill('sum');
 await page.locator('#vxp-x').click();
 assert.equal(await page.evaluate(()=>scrollY),position);
 const help=page.locator('.rcard [data-span]').first();
 await help.focus();await page.keyboard.press('Enter');
 assert.ok(await page.locator('output.scroll-help').textContent());
 const before=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
 console.log('mobile widths',before);
 assert(before[0]<=before[1]);
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  const layout=await page.evaluate(()=>{
   const overflow=[];
   for(const row of qa.ladder){
    qa.state.ladderOpen=row.id;
    const frame=document.createElement('section');frame.innerHTML=qa.screen();
    document.body.appendChild(frame);
    if(frame.scrollWidth>innerWidth+1)overflow.push([row.id,frame.scrollWidth]);
    frame.remove();
   }
   qa.state.ladderOpen='gt10';return overflow;
  });
  assert.deepEqual(layout,[]);
  console.log('overflow',width,layout.length,JSON.stringify(layout.slice(0,4)));
 }
 await act('nle-pick').tap();
 assert.equal(await page.locator(key).count(),0);
 const turnusVerbs=page.locator('.scroll-reader [data-line="10"] button[data-token="6"], .scroll-reader [data-line="11"] button[data-token="7"]');
 assert.equal(await turnusVerbs.count(),0,'unanswered Gate hides both dictionary buttons');
 await act('nle-check').click();
 assert.deepEqual(await turnusVerbs.allTextContents(),['parat','parātur']);
 await turnusVerbs.last().click();
 assert.match(await page.locator('.scroll-help').textContent(),/parāre|parō/);
 await page.locator(key).tap();
 assert.equal(await page.locator('output.scroll-help').evaluate(o=>o.firstChild.textContent),'I have a daughter');
 await page.locator(key).tap();
 const lookup=await page.locator(key).getAttribute('data-span');
 assert.equal(await page.evaluate(span=>qa.rdState().looked['bib-a7d1c0e1-gt10:'+span],lookup),2);
 assert.equal(await page.evaluate(()=>__fc.coins()),initial+3);
 await act('nle-redo').click();
 assert.equal(await page.locator('.scroll-reader').innerHTML().then(html=>html.includes('I have a daughter')),false);
 assert.equal(await page.locator(key).count(),0);
 assert.equal(await turnusVerbs.count(),0,'unanswered Gate hides both dictionary buttons');
 await act('nle-check').click();
 assert.equal(await page.evaluate(()=>__fc.coins()),initial+3);
 await act('ld-back').click();
 await page.setViewportSize({width:1366,height:900});
 if(forum){
  await act('bb-forum-task','[data-k="read"]').click();
  await open('rs7');await act('bb-mark-read').click();
  assert.equal(await page.evaluate(()=>__fc.coins()),initial+3);
  await act('bb-forum-task','[data-k="both"]').click();
 }else{
  assert.equal(await act('bb-forum-task').count(),0);
  await page.evaluate(()=>RomanWayAuthApp.databaseHooks.classInfo({threshold:80,biblioteca:{mode:'all',task:'both',paid:2}}));
  await open('rs7');
 }
 const field=page.locator('textarea[data-rd="rs7"]');
 await field.fill('too short');await act('bb-trdone').click();
 assert.equal(await page.evaluate(()=>!!qa.state.biblio.tr?.rs7),false);
 await field.fill('My synthetic translation for testing only. '.repeat(20));await act('bb-trdone').click();
 assert.equal(await page.evaluate(()=>!!qa.state.biblio.tr?.rs7),true);
 assert.equal(await page.evaluate(()=>qaBib.isDone('rs7')),false);
 await act('nle-check').click();
 assert.equal(await page.evaluate(()=>qaBib.isDone('rs7')),true);
 assert.equal(await page.evaluate(()=>__fc.coins()),initial+6);
 await act('ld-back').click();
 await page.evaluate(()=>{qa.nleState('rs26').done=true;qa.state.biblio.tr.rs26=123;qaBib.settle();qa.persist()});
 console.log('daily cap',await page.evaluate(()=>[__fc.coins(),qa.state.biblio.days,qa.state.biblio.paid]));
 assert.equal(await page.evaluate(()=>__fc.coins()),initial+6);
 console.log('interactive help, selection, submission, retry, task modes and rewards passed');

 if(!forum){
  await page.evaluate(()=>{
   RomanWayAuthApp.databaseHooks.classInfo({threshold:80,biblioteca:{task:'both',mode:'sequence',paid:2}});
   __pilot.assignments=[{id:'new',kind:'reading',source:'biblioteca',targetId:'rs-regulus',readingRevision:qa.nleState('rs-regulus').revision,readingTask:'both',lesson:32,title:'Regulus',audience:['student']}];
   qa.ACT['pilot-open-assignment']({dataset:{id:'new'}});
  });
  await page.locator('#rd-rs-regulus').waitFor();
  assert.equal(await page.locator('.nleq').count(),10);
  assert.equal(await page.locator('textarea[data-rd="rs-regulus"]').count(),1);
  assert.equal(await page.locator('[data-act="bb-task"]').count(),0);
 }
 const saved=await page.evaluate(forum=>{
  qa.state.av={...qa.state.av,name:'Test Livia'};qa.state.notes.bibMarker='unrelated';
  qa.state.forum.owned.sandals=true;
  qa.state.forum.worn.sandals=true;
  qa.persist();
  return forum?null:RomanWayAuthApp.snapshot();
 },forum);
 await login();
 const resumed=await page.evaluate(({forum,saved})=>{
  if(!forum)RomanWayAuthApp.databaseHooks.apply(saved);
  const s=qa.state;
  return [!!qa.nleState('rs7').done,!!s.biblio.tr.rs7,qa.rdState().tr.rs7?.length,s.biblio.paid.rs7,s.forum.owned.sandals,s.av.name,s.notes.bibMarker,forum?s.biblio.forumTask:null,!!s.forum.worn.sandals];
 },{forum,saved});
 console.log('resume',resumed);
 assert.deepEqual(resumed,[true,true,'My synthetic translation for testing only. '.repeat(20).length,2,true,'Test Livia','unrelated',forum?'both':null,true]);

 // Restore actual pre-release papers into the activated app and reload.
 const recent=await page.evaluate(ids=>{
  const s=qa.state;
  const snapshot=JSON.stringify([s.forum.coins,s.forum.gp,s.biblio.paid,s.attempts]);
  for(const id of ids){
   const row=qa.readingById(id).scroll;
   const newer=qa.history.revision(id);
   const prev=qa.history.previousPaper(id);
   if(!prev||prev.revision===newer)throw Error(id+' paper version');
   s.biblio.revision[id]=prev.revision;
   delete s.biblio.history?.[id];
   const oldItems=qa.nleItems(prev.set);
   const answers=Object.fromEntries(oldItems.map((q,index)=>[index,q.a]));
   const partial=id==='rs31'||id==='rs44', translationOnly=id==='rs35';
   if(partial)for(const i of Object.keys(answers).slice(1))delete answers[i];
   if(translationOnly)delete s.nle[id];
   else s.nle[id]={revision:prev.revision,done:!partial,ans:answers};
   s.reads.tr[id]='Prior 55-reading edition '+id;
   s.biblio.tr[id]=24680;
   const versions=s.biblio.translationRevision||={};
   if(id==='rs31')delete versions[id];
   else versions[id]=prev.revision;
   const st=qa.nleState(id);
   const work=s.biblio.history[id][0];
   if(st.done||Object.keys(st.ans).length||work?.translationRevision!==prev.revision||work.submitted!==24680||
      work.translation!=='Prior 55-reading edition '+id)throw Error(id+' prior submission');
   if(!translationOnly&&(work.revision!==prev.revision||JSON.stringify(work.quiz.ans)!==JSON.stringify(answers)||
      (partial ? work.score!=null : work.score!==oldItems.length)))throw Error(id+' prior paper score');
   if(row.gate&&!__gateCleared(row.L))throw Error(id+' prior gate pass');
   if(qa.history.paper(id,prev.revision)!==prev)throw Error(id+' pin resolution');
   const task=partial?'mc':translationOnly?'tr':'both';
   const status=RomanWayPilot.assignmentStatus(s,{kind:'reading',targetId:id,readingRevision:prev.revision,readingTask:task},{readingRevision:qa.history.revision});
   if(status!==(partial?'started':'completed'))throw Error(id+' prior assignment status '+status);
   qa.nleState(id);
   if(s.biblio.history[id].length!==1)throw Error(id+' repeated migration');
  }
  return snapshot===JSON.stringify([s.forum.coins,s.forum.gp,s.biblio.paid,s.attempts]);
 },Object.keys({...edits,...review.revisions,...decisions.revisions,...decisions.questionOrder,...update.revisions}));
 assert.ok(recent,'previous assessment migration and rewards');
 if(!forum){
  const pinned=await page.evaluate(()=>{
   const id='gt10', paper=qa.history.previousPaper(id);
   const assignment={id:'prior-gate',kind:'reading',targetId:id,lesson:10,readingRevision:paper.revision,readingTask:'both',audience:['student']};
   __pilot.assignments=[assignment];
   qa.ACT['pilot-open-assignment']({dataset:{id:assignment.id}});
   const view=qa.screen();
   qa.ACT['open-biblioteca']({dataset:{}});
   __pilot.assignments=[];
   return view.includes('Earlier assignment · completed')&&view.includes('Prior 55-reading edition gt10')&&
    view.includes(paper.title)&&!view.includes(qa.readingById(id).title);
  });
  assert.ok(pinned,'pinned Classroom assignment displays the earlier paper and submission');
 }

 // Alba Longa changed in both rounds. Use the actual released revision IDs
 // to catch both a missing archive and any inadvertent change to an old key.
 await page.evaluate(forum=>{
  const id='gt17',s=qa.state;
  const recent=qa.history.paper(id,'66d3513d9744ab33');
  const first=qa.history.paper(id,'ac64202ac91c7f58');
  if(!first||!recent||qa.history.paper(id,'unknown'))throw Error('Alba Longa archive lookup');
  const items=qa.nleItems(first.set);
  s.biblio.revision[id]=first.revision;
  s.nle[id]={revision:first.revision,done:true,ans:Object.fromEntries(items.map((q,i)=>[i,i<7?q.a:(q.a+1)%4]))};
  qa.nleState(id);
  const work=s.biblio.history[id];
  if(work.length!==2||work[0].score!==10||work[1].score!==7||!work[1].gatePassed)throw Error('Alba Longa earlier scores');
  if(!forum){
   for(const paper of [recent,first]){
    const assignment={id:'alba',kind:'reading',targetId:id,lesson:17,readingRevision:paper.revision,readingTask:'mc',audience:['student']};
    __pilot.assignments=[assignment];
    qa.ACT['pilot-open-assignment']({dataset:{id:assignment.id}});
    const view=qa.screen();
    if(!view.includes('Earlier assignment · ')||!view.includes(qa.nleItems(paper.set)[2].q)||
       view.includes(qa.nleItems(qa.sets[id])[0].q))throw Error('Alba Longa pinned assignment '+paper.revision);
    qa.ACT['open-biblioteca']({dataset:{}});
   }
   __pilot.assignments=[];
  }
 },forum);

 const legacy=await page.evaluate(forum=>{
  const s=qa.state;
  // The preceding cap exercise completed a new reading that has no archived
  // counterpart. Isolate the legacy wallet check from that pending reward.
  qa.nleState('rs26').done=false;
  delete s.biblio.tr.rs26;
  const snapshot=JSON.stringify([s.forum.coins,s.forum.gp,s.biblio.paid,s.attempts]);
  s.biblio.history={};
  s.biblio.revision={};
  s.biblio.translationRevision={};
  let records=0;
  for(const row of qa.ladder){
   const original=qa.history.originalPaper(row.id);
   if(!original)continue;
   records++;
   const answers=Object.fromEntries(qa.nleItems(original.set).map((q,index)=>[index,q.a]));
   s.nle[row.id]={revision:original.revision,done:true,ans:answers};
   s.reads.tr[row.id]='Earlier draft '+row.id;
   s.biblio.tr[row.id]=12345;
  }
  for(const row of qa.ladder){
   const old=qa.history.originalPaper(row.id);
   if(!old)continue;
   const current=qa.nleState(row.id);
   const work=s.biblio.history[row.id]?.[0];
   if(current.done||work?.score!==qa.nleItems(old.set).length||work?.submitted!==12345||
      work.translation!=='Earlier draft '+row.id||s.reads.tr[row.id]||s.biblio.tr[row.id])throw Error(row.id+' migration');
   if(row.gate&&!__gateCleared(row.L))throw Error(row.id+' prior pass');
  }
  if(snapshot!==JSON.stringify([s.forum.coins,s.forum.gp,s.biblio.paid,s.attempts]))throw Error('Account changed');
  qa.persist();
  return {records,cloud:forum?null:RomanWayAuthApp.snapshot(),coins:s.forum.coins};
 },forum);
 assert.equal(legacy.records,52);
 await login();
 const after=await page.evaluate(({forum,legacy})=>{
  if(!forum)RomanWayAuthApp.databaseHooks.apply(legacy.cloud);
  const s=qa.state;
  qaBib.settle();
  return [Object.keys(s.biblio.history).length,qa.ladder.filter(row=>row.gate&&__gateCleared(row.L)).length,
   s.biblio.history.rs47.length,s.biblio.history.rs47[0].translation,qa.nleState('rs47').done,s.forum.coins];
 },{forum,legacy});
 assert.deepEqual(after,[52,10,1,'Earlier draft rs47',false,legacy.coins]);
 assert.deepEqual(errors,[]);
 assert.deepEqual(external,[]);
 console.log('PASS',forum?'Forum':'Classroom','55 readings');
}finally{await browser.close()}
