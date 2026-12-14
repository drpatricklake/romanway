import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {action,harness} from './harness.mjs';
const root=new URL('../bibliotheca-review/',import.meta.url);
const corpus=JSON.parse(readFileSync(new URL('phase-e-effective-corpus.json',root))).readings;
const baseline=harness(process.argv[2]).model;
const pack=x=>JSON.parse(JSON.stringify(x));
const original=baseline.inputs.ladder;
assert.equal(original.length,52);
const target=process.argv[3];
for(const edition of (target==='classroom'?['classroom']:target==='forum'?['public-practice']:['public-practice','classroom'])){
 const p=harness('index.html',{edition}),m=p.model,s=m.state;
 if(edition==='public-practice')action(p,'local-start');
 else {s.user={role:'student'};p.context.RomanWayAuthApp.databaseReady()}
 const rungs=m.inputs.ladder;
 assert.equal(rungs.length,54);
 let questions=0,spans=0,gates=0;
 for(const r of corpus){
   const rd=m.readingById(r.id);
   assert.deepEqual(pack(rd.lines),r.lines);
   assert.equal(rd.L,r.L);assert.equal(rd.sub,r.sub);
   spans+=rd.notes.length;
   const st=m.nleState(r.id),items=m.nleItems(m.NLESETS[r.id]);
   assert.equal(st.bibVersion,rd.version);
   for(const [i,item] of items.entries()){
     assert.equal(item.o[item.a],rd.q[i][2]);
     assert.ok(item.lines.every(n=>rd.lines[n-1]));
     for(let k=0;k<4;k++){
       st.ans[i]=k;assert.equal(m.nleScore(r.id).ok,Number(k===item.a),item.id);
     }
     delete st.ans[i];questions++;
   }
   if(r.id.startsWith('gt')){
     gates++;assert.equal(items.length,10);
     st.done=true;
     for(let i=0;i<7;i++){
       st.ans[i]=items[i].a;
       assert.equal(p.context.__gateCleared(r.L),i===6,r.id);
     }
   }
 }
 assert.deepEqual([questions,spans,gates],[612,1081,10]);
 s.nle={};s.reads={tr:{rs7:'My unfinished work',rs8:'Submitted work'}};
 s.biblio={paid:{rs8:2},tr:{rs8:true},days:{yesterday:1},init:true,seen:{},forumTask:'both'};
 for(const [i,r] of original.entries()){
   const prior=baseline.nleState(r.id);
   const qs=baseline.nleItems(baseline.NLESETS[r.id]);
   prior.done=i%2===0;prior.ans[0]=qs[0].a;
   if(i%3===0)delete prior.revision;
   s.nle[r.id]=pack(prior);
 }
 const snapshot=()=>JSON.stringify([s.nle,s.reads.tr,s.biblio,s.nleReviewArchive,s.attempts,s.forum,s.persona]);
 const before=snapshot();
 for(let pass=0;pass<2;pass++)for(const r of original){
   assert.deepEqual(pack(m.readingById(r.id).lines),pack(baseline.readingById(r.id).lines));
   assert.deepEqual(pack(m.nleItems(m.NLESETS[r.id])),pack(baseline.nleItems(baseline.NLESETS[r.id])));
   assert.equal(m.nleScore(r.id).ok,1);
 }
 assert.equal(snapshot(),before);
 delete s.nle.rs7;delete s.nle.rs8;
 assert.ok(!m.readingById('rs7').version && !m.readingById('rs8').version);
 if(edition==='public-practice'){
   action(p,'open-biblioteca');
   const next=harness('index.html',{edition,seedStorage:Object.fromEntries(p.saved)});
   action(next,'local-start');
   for(const r of original)assert.ok(!next.model.readingById(r.id).version,r.id);
   assert.equal(next.model.state.reads.tr.rs7,'My unfinished work');
   assert.equal(next.model.state.biblio.paid.rs8,2);
 }
 console.log('PASS',edition,'54 readings, 1081 spans, 2448 choices, 10 Gate boundaries, 52 legacy sets');
}

// The sixth completed scroll must not be paid on the same day. Reopening
// the device and switching task cannot circumvent the cap.
if(target!=='classroom'){
const cap=harness('index.html',{edition:'public-practice'});
action(cap,'local-start');
action(cap,'open-biblioteca');
const state=cap.model.state, coins=state.forum.coins;
const ids=cap.context.__bibRungs().slice(0,6).map(r=>r.id);
for(const id of ids)cap.model.nleState(id).done=true;
cap.model.render();
assert.equal(state.forum.coins,coins+15);
assert.equal(Object.keys(state.biblio.paid).length,5);
const again=harness('index.html',{edition:'public-practice',seedStorage:Object.fromEntries(cap.saved)});
action(again,'local-start');
action(again,'open-biblioteca');
for(const k of ['read','both','mc'])action(again,'bb-forum-task',{k});
assert.equal(again.model.state.forum.coins,coins+15);
assert.equal(Object.keys(again.model.state.biblio.paid).length,5);
console.log('PASS five-scroll payout cap across mode changes and device reload');
}
if(target!=='forum'){
 const c=harness('index.html',{edition:'classroom'});
 const auth=c.context.RomanWayAuthApp;
 c.model.state.user={role:'student'};
 auth.databaseReady();
 action(c,'open-biblioteca');
 for(const task of ['mc','tr','both']){
   auth.databaseHooks.classInfo({threshold:80,biblioteca:{task,mode:'all',paid:5}});
   action(c,'bb-read',{id:'rs7'});
   assert.equal(c.markup().includes('data-trans="1"'),task!=='mc',task);
   assert.equal(c.markup().includes('data-act="nle-check"'),task!=='tr',task);
   assert.doesNotMatch(c.markup(),/data-act="bb-(forum-task|task)"/);
 }
 console.log('PASS student exercise display follows all three instructor settings');
}
