// Local-only integration fixture. Pass a built edition checkout. Nothing is written into it.
import {readFileSync as read} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]);
const {chromium}=await import(pathToFileURL(join(root,'developer/tests/node_modules/playwright/index.mjs')));
const file=f=>read(join(root,f),'utf8');
const get=name=>JSON.parse(read(new URL(name,import.meta.url)));
const data=get('phase-i-editorial.json').readings;
const sources=get('phase-h-integration-manifest.json').readings;
const intros=get('introduction-register.json').records;
const drafts=read(new URL('proposed-introductions-16-54.md',import.meta.url),'utf8').split(/^### /m).slice(1);
for(const r of data){
 r.source=sources.find(x=>x.id===r.id).sourceLabel;
 r.intro=intros.find(x=>x.id===r.id).paragraphs??drafts.find(t=>t.split('\n')[0].includes('('+r.id+' ·')).trim().split('\n\n').slice(1).filter(p=>p!=='---');
 assert(r.intro.length,r.id);
}
const forum=file('index.html').includes('function beginLocalPractice()');
const mock=file('developer/tests/browser.test.mjs').split('const mock=`')[1].split('`;')[0];
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[],external=[];
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
page.setDefaultTimeout(10000);
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
function hook(){
 const old=LADDER.slice(),oldSets=Object.fromEntries(old.map(r=>[r.id,NLESETS[r.id]]));
 const snapshot=()=>old.map(r=>({id:r.id,L:r.L,revision:nleState(r.id).revision,lines:r.lines,title:r.title,items:nleItems(oldSets[r.id]).map(x=>({q:x.q,a:x.a}))}));
 const core=READINGS.filter(x=>!old.some(r=>r.id===x.id));
 const gate=window.qaGates;
 window.qa={snapshot,core,READINGS,gate,render,ACT,rdState,lessonProgress,nleState,nleScore,nleItems,readingById,screen:()=>screenBiblioteca(),
  get state(){return S},get view(){return V},get ladder(){return LADDER},get sets(){return NLESETS},
  body:n=>LREG[n].body('gate'),tabs:n=>LREG[n].tabs(),persist,
  mount(rows){
   const ids=new Set(old.map(r=>r.id));
   if(core.some(x=>rows.some(r=>x.id===r.id)))throw Error('core collision');
   LADDER.length=0;
   for(let i=READINGS.length-1;i>=0;i--)if(ids.has(READINGS[i].id))READINGS.splice(i,1);
   for(const id of ids)delete NLESETS[id];
   for(const r of rows){
    const questions=r.questionOrder.map(id=>r.questions.find(x=>x.candidateId===id));
    // ladderAdd expects the answer first and then rotates it. Normalize nonzero keys too.
    const q=questions.map(x=>[x.category,x.prompt,x.options[x.correctIndex],...x.options.filter((_,i)=>i!==x.correctIndex),x.explanation]);
    const record={...r,sub:r.source,gloss:{},lineGloss:[],q};
    if(r.gate){
     const g=gate.find(g=>g.id===r.id);
     if(!g||g.n!==r.L)throw Error('gate ID or lesson mismatch '+r.id);
     Object.assign(g,{title:r.title,intro:esc(r.source),lines:r.lines,sub:r.source,gloss:{},lineGloss:[],q});
    }
    ladderAdd(record);
    const rd=readingById(r.id);
    Object.assign(rd,{lesson:ROMAN[r.L-1],context:r.source,qa:r});
   }
   // Exercise occurrence-level help and quiz suppression in the existing reading and Gate views.
   const card=readingCard,text=latinText,history=lookedList,attrib=attribution,translation=translateBox;
   let blocked;
   readingCard=function(rd,options){
    if(!rd.qa)return card(rd,options);
    const r=rd.qa,task=window.qaBib.task();
    const quiz=window.qa.via||task==='mc'||task==='both';
    blocked=new Set(quiz&&!nleState(r.id).done?r.questions.flatMap(q=>q.withhold.map(a=>a.join('-'))):[]);
    if(window.qa.via)options={translation:false};
    return card(rd,options);
   };
   attribution=rd=>rd.qa?'<p class="qa-source">'+esc(rd.qa.source)+'</p><details><summary>Introduction · editorial draft</summary>'+rd.qa.intro.map(p=>'<p>'+esc(p)+'</p>').join('')+'</details>':attrib(rd);
   lookedList=rd=>rd.qa?'':history(rd);
   translateBox=rd=>rd.qa?translation(rd).replace(/<button [^>]*data-act="model-show"[^>]*>.*?<\/button>/g,''):translation(rd);
   latinText=rd=>{
    if(!rd.qa)return text(rd);
    const r=rd.qa,help=rdState().help;
    return '<div class="ltext" translate="no">'+r.lines.map((line,i)=>{
     let end=0,out='',tokens=[...line.matchAll(/\p{L}+/gu)];
     if(help)for(const a of r.annotations.filter(a=>a.line===i+1)){
      const key=[a.line,a.start,a.end].join('-');
      if(blocked.has(key))continue;
      const first=tokens[a.start-1].index,last=tokens[a.end-1],stop=last.index+last[0].length;
      out+=esc(line.slice(end,first))+'<button type="button" class="gw '+(['On demand','Extra','Fallback'].includes(a.mode)?'lx':'bk')+'" style="white-space:normal;max-width:100%;overflow-wrap:anywhere" data-qa="'+key+'">'+esc(line.slice(first,stop))+'</button>';
      end=stop;
     }
     return '<div class="ln"><span class="lnum">'+(i+1)+'</span><span class="ltxt">'+out+esc(line.slice(end))+'</span></div>';
    }).join('')+'</div><output role="status" class="qa-help"></output>';
   };
   document.addEventListener('click',event=>{
    const t=event.target.closest('[data-qa]');if(!t)return;
    const el=t.closest('.rcard'),r=readingById(el.id.slice(3)).qa;
    const a=r.annotations.find(a=>[a.line,a.start,a.end].join('-')===t.dataset.qa);
    el.querySelector('output.qa-help').textContent=a.gloss+(a.note?' '+a.note:'');
   });
  }
 };
}
const inject=(src,anchor,prefix)=>{
 assert.equal(src.split(anchor).length,2,anchor);
 return src.replace(anchor,()=>prefix+anchor);
};
let html=inject(file('index.html'),' GATES.forEach(function(g){byN',' window.qaGates=GATES;');
// The legacy pass projection is present only during the isolated migration trial.
html=inject(html,'var st=nleState(g.id);if(!st||!st.done)', 'if(S.qaHistory?.gates[g.id])return true;');
html=inject(html,' function rungs(){return LADDER.map',' window.qaBib={unlocked,isDone,lessonComplete,task,settle,bs};\n');
html=inject(html,'\nrender();\n})();\n</script>','\n('+hook.toString()+')(); if(window.revisedForReload)qa.mount(window.revisedForReload);');
if(!forum)html=inject(html,'function studentExtra(){',`
window.qaTeacher=function(student){
 const previous=[CLOUD.student,CLOUD.selected,CP.settings.biblioteca.task,CP.assignments];
 try{
  CLOUD.student=student;CLOUD.selected='student';CP.settings.biblioteca.task='both';
  CP.assignments=[{kind:'reading',id:'earlier',targetId:'gt47',title:'XLVII Gate',audience:[]}];
  const root=document.createElement('section');
  root.innerHTML=studentExtra();
  return [...root.querySelectorAll('tr')].find(row=>row.textContent.includes('XLVII Gate')).lastElementChild.textContent;
 }finally{
  [CLOUD.student,CLOUD.selected,CP.settings.biblioteca.task,CP.assignments]=previous;
 }
};
`);

html=inject(html,"function sync(){\n  if(!window.__rinfo||!S.user)return;", "window.qaRewardSync=sync;\n ");
// Diagnostic switch for missing prior Gate payments. Defer settlement if evidence is absent.
const rewardAnchor='if(!f.mon[m.id]&&monEarned(m))';
html=inject(html,rewardAnchor,"if(window.qaHoldUnverified && m.t==='gate' && S.qaHistory?.gates['gt'+m.n] && !f.gp[m.n])return;");
if(process.env.PROBE_FIX){
 const anchor='ids.forEach(function(id){S.nle[id]={ans:{},done:true}});var b=o.progress()';
 assert(html.includes(anchor));
 html=html.replace(anchor,'ids.forEach(function(id){nleState(id).done=true});var b=o.progress()');
 html=html.replace('</head>','<style>.bb-options .seg{display:flex;flex-wrap:wrap;max-width:100%}.bb-options .seg button{white-space:normal;max-width:100%}</style></head>');
}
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
try{
 await login();
 const boot=await page.evaluate(()=>({
  archive:qa.state.nleReviewArchive?.length||0,
  dependent:[...new Set(qa.ladder.map(r=>r.L))].filter(n=>{
   const ids=qa.ladder.filter(r=>r.L<=n).map(r=>r.id);
   const a=qa.lessonProgress(n).done;
   ids.forEach(id=>qa.nleState(id).done=true);
   const b=qa.lessonProgress(n).done;
   ids.forEach(id=>qa.nleState(id).done=false);
   return a!==b;
  })
 }));
 console.log('boot probe',JSON.stringify(boot));
 // The production progress detector may create an archive from a brand-new user.
 if(!process.env.PROBE_FIX)assert(boot.archive>0&&boot.dependent.length>0);
 if(process.env.PROBE_FIX)assert.deepEqual(boot,{archive:0,dependent:[]});
 const base=await page.evaluate(()=>qa.snapshot());
 console.log(forum?'Forum':'Classroom','old',base.length,'IDs outside draft',base.filter(b=>!data.some(r=>r.id===b.id)).map(x=>x.id));
 console.log('new IDs',data.filter(r=>!base.some(b=>b.id===r.id)).map(x=>x.id));
 console.log('gate pairings',await page.evaluate(()=>qa.gate.map(g=>g.id+'@'+g.n)));
 await page.evaluate(rows=>qa.mount(rows),data);
 console.log('mounted',await page.evaluate(()=>[qa.ladder.length,qaBib.task(),qa.state.user.role,qaBib.bs().init,qa.state.ladderOpen,qa.view.screen]));
 const migration=await page.evaluate(({base,forum})=>{
  const s=qa.state;
  const full=JSON.stringify(s);
  const stats=[];
  for(const versioned of [true,false]){
   s.nleReviewArchive=[];s.biblio={init:true,tr:{},paid:{},days:{},seen:{}};
   qa.rdState().tr.rs47='My Ides of March translation';s.biblio.tr.rs47=12345;
   const trial={versioned,reset:0,stale:0,archived:0,gatesReopened:[],translations:[],paid:0,partial:null};
   for(const old of base){
    const id=old.id;
    s.nle[id]={done:true,ans:Object.fromEntries(old.items.map((x,i)=>[i,x.a]))};
    if(versioned)s.nle[id].revision=old.revision;
    s.biblio.paid[id]=2;
    const cur=qa.nleState(id);
    if(cur.done)trial.stale++;else trial.reset++;
    if(id.startsWith('gt')&&!window.__gateCleared(old.L))trial.gatesReopened.push(old.L);
   }
   trial.archived=s.nleReviewArchive.length;
   trial.paid=Object.keys(s.biblio.paid).length;
   const id='rs47';if(forum)s.biblio.forumTask='tr';else __biblioteca.settings.task='tr';
   if(qaBib.isDone(id)&&qa.rdState().tr[id])trial.translations.push(qa.readingById(id).title);
   s.nle[id]={done:false,ans:{1:2},...(versioned?{revision:base.find(r=>r.id===id).revision}:{})};
   trial.partial=Object.keys(qa.nleState(id).ans).length?'reused':'reset';
   stats.push(trial);
  }
  for(const k of Object.keys(s))delete s[k];Object.assign(s,JSON.parse(full));
  return stats;
 },{base,forum});
 console.log('unsafe swap',JSON.stringify(migration));
 // Preview the raw failure above only with synthetic old state. Restore the clean snapshot before the matrix.
 // Non-production dry run. Keep the previous paper and evidence outside the active quiz state.
 const protection=await page.evaluate(({base,forum})=>{
  const s=qa.state, snapshot=JSON.stringify(s);
  const check=(v,label)=>{if(!v)throw Error(label)};
  function project(){
   if(s.qaHistory)return;
   const history={records:{},gates:{},held:[]};
   for(const paper of base){
    const id=paper.id,quiz=s.nle[id],text=s.reads.tr[id],submitted=s.biblio.tr[id];
    if(!quiz&&!text&&!submitted)continue;
    const verified=quiz?.revision===paper.revision&&!!paper.revision;
    const record={quiz,text,submitted};
    if(verified){
     record.paper=paper.revision;
     if(quiz.done){
      record.score=paper.items.filter((x,i)=>quiz.ans[i]===x.a).length;
      record.total=paper.items.length;
      if(id.startsWith('gt')&&record.score*10>=7*record.total)history.gates[id]=true;
     }
    }else history.held.push(id);
    history.records[id]=record;
    delete s.nle[id];delete s.reads.tr[id];delete s.biblio.tr[id];
   }
   s.qaHistory=history;
  }
  const reports=[];
  for(const scenario of ['complete','mixed','unversioned']){
   s.biblio={init:true,days:{},seen:{},tr:{},paid:{},forumTask:'both'};
   s.forumMode='coins';
   const initial=__fc.coins();
   const before=JSON.stringify([s.attempts,s.nleReviewArchive,s.av,s.forum,s.notes]);
   for(const paper of base){
    const id=paper.id,done=scenario!=='mixed'||id!=='rs47';
    const ans={};
    for(const [i,x] of paper.items.entries()){
     if(!done&&i>1)break;
     ans[i]=scenario==='mixed'&&id==='gt47'&&i>=6?(x.a+1)%4:x.a;
    }
    s.nle[id]={ans,done};
    if(scenario!=='unversioned')s.nle[id].revision=paper.revision;
    s.reads.tr[id]='Earlier work on '+paper.title;
    if(done)s.biblio.tr[id]=100;
    s.biblio.paid[id]=2;
   }
   project();
   const first=JSON.stringify(s);project();check(JSON.stringify(s)===first,'not idempotent');
   const hist=s.qaHistory;
   for(const paper of base){
    const id=paper.id,record=hist.records[id];
    check(!qa.nleState(id).done&&!Object.keys(qa.nleState(id).ans).length,'old answer leaked');
    check(!s.reads.tr[id]&&!s.biblio.tr[id]&&record.text==='Earlier work on '+paper.title,'translation leaked');
    check(s.biblio.paid[id]===2,'wallet ledger changed');
    if(scenario==='complete')check(record.score===paper.items.length,'prior score changed');
    if(scenario==='unversioned')check(!record.paper&&record.score===undefined,'unverifiable score inferred');
    if(scenario==='mixed'&&id==='rs47')check(!record.quiz.done&&Object.keys(record.quiz.ans).length===2,'partial lost');
    if(id.startsWith('gt'))check(Boolean(__gateCleared(paper.L))===(scenario==='complete'||scenario==='mixed'&&id!=='gt47'),'prior pass '+id);
   }
   if(scenario==='mixed')window.historyFixture=JSON.parse(JSON.stringify(hist));
   qa.nleState('rs47').done=true;s.biblio.tr.rs47=200;
   qaBib.settle();
   check(__fc.coins()===initial&&before===JSON.stringify([s.attempts,s.nleReviewArchive,s.av,s.forum,s.notes]),'unrelated changes');
   reports.push([scenario,Object.keys(hist.records).length,Object.keys(hist.gates).length,hist.held.length]);
   for(const k of Object.keys(s))delete s[k];Object.assign(s,JSON.parse(snapshot));
  }
  return reports;
 },{base,forum});
 console.log('isolated history trial',JSON.stringify(protection));
 const summary=await page.evaluate(({base,forum})=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const el=document.createElement('div'),score=[0,0,0,0],stats={cases:0,countsChanged:0,differentPrompts:0,gateBoundary:0,quizSlots:0,masked:0,restored:0,score};
  const b=window.__biblioteca;
  b.settings={...b.settings,mode:'all',paid:2};b.loaded=true;
  const state=qa.state;state.forumMode='off';
  function mode(t){if(forum)qaBib.bs().forumTask=t;else b.settings.task=t}
  const testModes=forum?['read','tr','mc','both']:['tr','mc','both'];
  const select=s=>Array.from(el.querySelectorAll(s));
  check(qa.core.every((x,i)=>qa.READINGS[i]===x),'core changed');
  for(const r of qa.ladder){
   const id=r.id,old=base.find(x=>x.id===id),items=qa.nleItems(qa.sets[id]);
   const rd=qa.readingById(id),st=qa.nleState(id);
   check(rd.lines===r.lines&&rd.title===r.title&&items.length===r.questions.length,id+' metadata');
   if(old){
    stats.countsChanged+=Number(old.items.length!==items.length);
    stats.differentPrompts+=Number(old.items.some((x,i)=>items[i]?.q!==x.q));

   }
   st.done=false;st.ans={};
   const keys={};
   items.forEach((x,i)=>{
    const q=r.questions.find(q=>q.candidateId===r.questionOrder[i]);
    check(x.o[x.a]===q.options[q.correctIndex]&&x.q===q.prompt&&x.e===q.explanation,id+' key '+i);
    keys[i]=x.a;score[x.a]++;stats.quizSlots++;
   });
   const hidden=new Set(r.questions.flatMap(q=>q.withhold.map(v=>v.join('-'))));
   const all=r.annotations.map(a=>[a.line,a.start,a.end].join('-'));
   state.ladderOpen=id;
   for(const t of testModes){
    mode(t);el.innerHTML=qa.screen();
    const mc=['both','mc'].includes(t),tr=['both','tr'].includes(t);
    const label=id+' '+t;
    check(select('.ltxt').map(x=>x.textContent).join('\n')===r.lines.join('\n'),label+' Latin');
    check(select('.qa-source')[0].textContent===r.source,label+' source');
    check(select('[data-trans]').length===Number(tr),label+' translation');
    check(select('[data-act="nle-pick"]').length===(mc?items.length*4:0),label+' options');
    check(select('[data-act="bb-mark-read"]').length===Number(t==='read'),label+' read');
    check(select('[data-qa]').map(x=>x.dataset.qa).join()===all.filter(k=>!mc||!hidden.has(k)).join(),label+' mask');
    stats.cases++;
   }
   stats.masked+=hidden.size;
   mode('mc');st.done=true;st.ans=keys;
   check(qa.nleScore(id).ok===items.length,id+' perfect');
   el.innerHTML=qa.screen();
   check(select('.nleopt.ok').length===items.length,id+' feedback');
   check(select('[data-qa]').length===all.length,id+' restored');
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
    check(select('[data-qa]').length===all.length-hidden.size,id+' Gate suppression');
    qa.via=false;
   }
   st.done=false;st.ans={};
  }
  state.ladderOpen=null;
  return stats
 },{base,forum});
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
     __pilot.assignments=[{id:'one',kind:'reading',source:'biblioteca',targetId:r.id,lesson:r.L,title:r.title,audience:['student']}];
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
 assert.equal(access.unlocked,55);assert.equal(access.assigned,forum?0:165);
 if(process.env.PROBE_FIX)assert.deepEqual(access.dependsOnOptional,[]);
 assert.equal(summary.quizSlots,622);assert.equal(summary.restored,1192);assert.equal(summary.gateBoundary,20);
 assert.equal(summary.cases,forum?220:165);
 assert.deepEqual(migration.map(m=>[m.reset,m.stale,m.gatesReopened.length]),[[52,0,10],[17,35,5]]);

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
 const initial=await page.evaluate(()=>__fc.coins());
 const r=data[5],key='[data-qa="'+r.questions[2].withhold[0].join('-')+'"]';
 await open(r.id);
 assert.equal(await page.locator(key).count(),0);
 await act('help-toggle').click();
 assert.equal(await page.locator('.rcard [data-qa]').count(),0);
 await act('help-toggle').click();
 const help=page.locator('.rcard [data-qa]').first();
 await help.focus();await page.keyboard.press('Enter');
 assert.ok(await page.locator('output.qa-help').textContent());
 const before=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
 console.log('mobile widths',before);
 if(process.env.PROBE_FIX)assert(before[0]<=before[1]);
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
  if(process.env.PROBE_FIX)assert.deepEqual(layout,[]);
  console.log('overflow',width,layout.length,JSON.stringify(layout.slice(0,4)));
 }
 await act('nle-pick').tap();
 assert.equal(await page.locator(key).count(),0);
 await act('nle-check').click();
 await page.locator(key).tap();
 assert.equal(await page.locator('output.qa-help').textContent(),'I have a daughter');
 assert.equal(await page.evaluate(()=>__fc.coins()),initial+3);
 await act('nle-redo').click();
 assert.equal(await page.locator(key).count(),0);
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
   __pilot.assignments=[{id:'new',kind:'reading',source:'biblioteca',targetId:'rs-regulus',lesson:32,title:'Regulus',audience:['student']}];
   qa.ACT['pilot-open-assignment']({dataset:{id:'new'}});
  });
  await page.locator('#rd-rs-regulus').waitFor();
  assert.equal(await page.locator('.nleq').count(),10);
  assert.equal(await page.locator('textarea[data-rd="rs-regulus"]').count(),1);
  assert.equal(await page.locator('[data-act="bb-task"]').count(),0);
 }
 const history=await page.evaluate(()=>window.historyFixture);
 const saved=await page.evaluate(forum=>{
  qa.state.av={...qa.state.av,name:'Test Livia'};qa.state.notes.bibMarker='unrelated';
  qa.state.forum.owned.sandals=true;
  qa.state.forum.worn.sandals=true;
  qa.persist();
  return forum?null:RomanWayAuthApp.snapshot();
 },forum);
 await page.addInitScript(rows=>{window.revisedForReload=rows},data);
 await login();
 const resumed=await page.evaluate(({forum,saved})=>{
  if(!forum)RomanWayAuthApp.databaseHooks.apply(saved);
  const s=qa.state;
  return [!!qa.nleState('rs7').done,!!s.biblio.tr.rs7,qa.rdState().tr.rs7?.length,s.biblio.paid.rs7,s.forum.owned.sandals,s.av.name,s.notes.bibMarker,forum?s.biblio.forumTask:null,!!s.forum.worn.sandals];
 },{forum,saved});
 console.log('resume',resumed);
 assert.deepEqual(resumed,[true,true,'My synthetic translation for testing only. '.repeat(20).length,2,true,'Test Livia','unrelated',forum?'both':null,true]);
 const scorecard=await page.evaluate(({forum,history})=>{
  const s=qa.state;
   // Exercise an inconsistent legacy copy separately, before creating a fully paid test fixture.
  const prior=JSON.stringify(s.forum);
  s.qaHistory=history;
  window.qaRewardSync();
  const delta=__fc.coins()-JSON.parse(prior).coins;
  s.forum=JSON.parse(prior);
  window.qaHoldUnverified=true;
  window.qaRewardSync();window.qaRewardSync();
  const guarded=__fc.coins()-JSON.parse(prior).coins;
  if(JSON.stringify(s.forum.gp)!==JSON.stringify(JSON.parse(prior).gp))throw Error('invented payment');
  window.qaHoldUnverified=false;
  s.forum=JSON.parse(prior);
  // Simulate a save that already recorded each prior bonus and monument.
  for(const id of Object.keys(history.gates)){
    const n=Number(id.slice(2));s.forum.gp[n]=1;s.forum.mon['m'+n]=12345;
  }
  qa.persist();
  return {delta,guarded,cloud:forum?null:RomanWayAuthApp.snapshot(),coins:__fc.coins(),log:JSON.stringify(s.attempts)};
 },{forum,history});
 await login();
 console.log("missing payment records, before and after hold",scorecard.delta,scorecard.guarded);
 assert.equal(scorecard.delta,240);assert.equal(scorecard.guarded,0);
 const historyCheck=await page.evaluate(({forum,scorecard,base})=>{
  if(!forum)RomanWayAuthApp.databaseHooks.apply(scorecard.cloud);
  window.qaRewardSync();window.qaRewardSync();
  const s=qa.state, h=s.qaHistory;
  if(!h||!h.records)throw Error('prior records missing after resume');
  // An earlier-version assignment must resolve against the original course paper.
  const prior={nle:{},biblio:{tr:{}},reads:{tr:{}}};
  for(const [id,r] of Object.entries(h.records)){
   if(!base.some(p=>p.id===id&&p.revision===r.paper))throw Error('unknown revision');
   prior.nle[id]=r.quiz;
   prior.reads.tr[id]=r.text;
   if(r.submitted)prior.biblio.tr[id]=r.submitted;
  }
  const oldAssessment={id:'legacy',kind:'reading',targetId:'gt47'};
  const newAssessment={id:'current',kind:'reading',targetId:'gt47'};
  const registry={assignments:[oldAssessment,newAssessment],readingTask:'both',rungs:qa.ladder};
  const current=RomanWayPilot.summarize(s,registry);
  const legacy=RomanWayPilot.summarize(prior,{...registry,rungs:base});
  const draft=RomanWayPilot.assignmentStatus(prior,{kind:'reading',targetId:'rs47'},registry);
  return {
    teacher:forum?null:[window.qaTeacher(s),window.qaTeacher(prior)],history:h, wallet:[scorecard.coins,__fc.coins()], ledger:s.biblio.paid, logMatch:JSON.stringify(s.attempts)===scorecard.log, gatePasses:qa.gate.filter(g=>__gateCleared(g.n)).length, failedGateStillOpen:!__gateCleared(47),
    unrelated:__fc.coins()===scorecard.coins&&JSON.stringify(s.attempts)===scorecard.log,
    leaked:!!(s.reads.tr.rs47||s.biblio.tr.rs47||qa.nleState('rs47').done),
    historical:legacy.biblioteca.completed,priorTask:legacy.assignments.legacy,draft,
    oldInCurrentOnly:current.assignments.legacy,newTask:current.assignments.current
  };
 },{forum,scorecard,base});
 assert.deepEqual(historyCheck.history,history);
 delete historyCheck.history;

 if(!forum)assert.deepEqual(historyCheck.teacher,[historyCheck.oldInCurrentOnly,historyCheck.priorTask]);
 assert.equal(historyCheck.gatePasses,9);
 assert(historyCheck.failedGateStillOpen&&historyCheck.unrelated&&!historyCheck.leaked);
 assert.equal(historyCheck.historical,51);
 assert.equal(historyCheck.priorTask,'completed');assert.equal(historyCheck.draft,'started');
 assert.notEqual(historyCheck.newTask,'completed');
 console.log('protected reload and summary',JSON.stringify(historyCheck));
 assert.deepEqual(errors,[]);
 assert.deepEqual(external,[]);console.log('PASS',forum?'Forum':'Classroom',process.env.PROBE_FIX?'isolated patch':'issues reproduced');
}finally{await browser.close()}
