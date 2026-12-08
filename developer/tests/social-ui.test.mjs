import assert from 'node:assert/strict';
import {harness,action} from './harness.mjs';
const p=harness(process.argv[2]),AR=p.context.__arena.state(),api=p.context.__arena;
const ids=Array.from(api.drawIds('hoplomachus',1,10,Math.random));
const run={ids,res:ids.map(()=>0),cls:'hoplomachus',upto:1,t:1};
const cp={id:'seed',name:'Test checkpoint',upto:1,ids};
const ghost={name:'Nauta',rating:1000,practice:run,ranked:{...run,set:'seed',baseline:true}};
let writes=[],failNext=false;
const snap=d=>({exists:!!d,data:()=>d});
const own={name:'Agricola',furthest:0,mastered:0,done:{},asks:[],replies:[],thanks:[],reports:[],earned:[],hist:[],clients:[]};
const social={user:{id:async()=>'player',canEdit:async()=>false,isOwner:async()=>false},db:{doc(path){return {async get(){return snap(path==='settings/arena'?{cp}:path==='settings/atrium'?{approve:true,ok:{},hidden:{}}:null)},async set(d){if(failNext){failNext=false;throw Object.assign(new Error('Access denied'),{code:'permission-denied'});}writes.push({path,d})},async delete(){}}},collection(path){return {async get(){return {docs:path==='arena'?[{id:'opponent',data:()=>ghost}]:[{id:'player',data:()=>own}]}}}}}};
p.context.RomanWayData={social,queue(){},async flush(){},stop(){}};
p.context.RomanWayAuthApp.setUser({uid:'player',name:'Player',email:'p@example.test'});
const settle=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));};
action(p,'open-arena');await settle();action(p,'ar-find');await settle();
assert.equal(AR.all[0].id,'opponent');assert.equal(AR.canEdit,false);
action(p,'ar-share',{ });
// The change handler reads checked rather than dataset.
p.model.actions['ar-share']({checked:true});
action(p,'ar-ghost',{i:'0'});await settle();
assert.equal(AR.m.mode,'ghost');assert.deepEqual(Array.from(AR.m.ids),ids);
for(let i=0;i<ids.length;i++){action(p,'ar-ans',{k:String(AR.m.items[i].a)});action(p,'ar-next');}await settle();
assert.equal(AR.m.r,1);assert.ok(writes.some(x=>x.path==='arena/player'));assert.ok(writes.some(x=>x.path==='data/users/player/arena'));
action(p,'ar-menu');action(p,'ar-ranked');await settle();assert.equal(AR.m.mode,'ranked','First unrated seed ghost must bootstrap a rated match');
for(let i=0;i<ids.length;i++){action(p,'ar-ans',{k:String(AR.m.items[i].a)});action(p,'ar-next');}await settle();
assert.ok(p.model.state.arena.ranked.seed);assert.ok(p.model.state.arena.rating>1000);
action(p,'ar-menu');action(p,'ar-ranked');assert.equal(AR.m,null,'The same rated checkpoint cannot be played twice');
action(p,'at-refresh');await settle();assert.equal(p.context.__atriumState.loaded,true);assert.equal(p.context.__atriumState.me,'player');
// Slow progress writes must not block reading the discussion or permit an early claim.
const docBefore=social.db.doc;let finishSync;
social.db.doc=path=>{const d=docBefore(path);return path==='atrium/player'?{...d,set:()=>new Promise(resolve=>{finishSync=resolve})}:d};
action(p,'at-refresh');await settle();
assert.equal(p.context.__atriumState.busy,false,'A slow progress write does not block the discussion');
assert.equal(p.context.__atriumState.syncing,true);
const replyBefore=p.context.__atriumState.reply;
action(p,'at-reply',{u:'friend',a:'early'});await settle();
assert.equal(p.context.__atriumState.reply,replyBefore,'A helper cannot claim while eligibility is still uploading');
finishSync();await settle();
assert.equal(p.context.__atriumState.syncing,false);
social.db.doc=docBefore;
let finishNames;const editBefore=social.user.canEdit;
social.user.canEdit=async()=>true;social.user.profiles=()=>new Promise(resolve=>{finishNames=resolve});
action(p,'at-refresh');await settle();
assert.equal(p.context.__atriumState.busy,false,'A teacher name lookup does not block the discussion');
finishNames({});await settle();social.user.canEdit=editBefore;delete social.user.profiles;
// A cold reward server must never hold the Atrium loading screen open.
let finishRewards,settleCalls=0,ledgerReads=0,threadReads=0;
const originalCollection=social.db.collection;
social.db.collection=path=>{
 if(path==='atrium-ledger')return {async get(){ledgerReads++;return {docs:[{id:'player',data:()=>({earned:[{xp:5,v:'lib',why:'reply'}]})}]}}};
 if(path==='atrium')threadReads++;
 return originalCollection(path);
};
social.settle=()=>{settleCalls++;return new Promise(resolve=>{finishRewards=resolve})};
own.asks=[{id:'speed',lesson:1,q:'What case is required?',to:'all',open:true}];
action(p,'at-refresh');await settle();
assert.equal(settleCalls,1);
assert.equal(p.context.__atriumState.busy,false,'Atrium is usable while reward settlement is still pending');
action(p,'at-refresh');await settle();
assert.equal(settleCalls,1,'A second settlement waits for the in-flight request');
assert.equal(p.context.__atriumState.busy,false);
const readsBefore=threadReads;
p.context.__atriumState.reply={text:'Still typing',kind:'rule'};
p.context.document.getElementById('app').innerHTML='Draft currently being typed';
finishRewards({applied:1});await settle();
assert.equal(p.context.document.getElementById('app').innerHTML,'Draft currently being typed','Background XP does not redraw an active reply form');
p.context.__atriumState.reply=null;
assert.equal(ledgerReads,1,'A reward refresh reads the ledger only');
assert.equal(threadReads,readsBefore,'A reward refresh does not reload every thread');
assert.equal(settleCalls,2,'Changes requested during settlement are processed afterward');
finishRewards({applied:0});await settle();
assert.equal(p.context.__atriumState.docs.player.asks[0].id,'speed','Reward refresh preserves loaded discussion');
social.settle=async()=>({applied:0});own.asks=[];
failNext=true;action(p,'at-reply',{u:'friend',a:'test'});await settle();assert.match(p.context.__atriumState.msg,/could not access/);assert.equal(p.context.__atriumState.err,'');
action(p,'at-reply',{u:'friend',a:'test'});await settle();assert.equal(p.context.__atriumState.err,'','Successful retry clears an earlier save error');
const AT=p.context.__atriumState;
AT.canEdit=true;AT.docs.friend={asks:[{id:'test',lesson:1,q:'Why this case?',to:'all',open:true}],replies:[],thanks:[]};
AT.reply={uid:'friend',id:'test',kind:'rule',text:'A reply draft that must survive a failed save.'};
const draft=AT.reply.text;
const lookup=p.context.document.getElementById.bind(p.context.document);
p.context.document.getElementById=id=>id==='at-rtext'?{value:draft}:lookup(id);
failNext=true;action(p,'at-send',{u:'friend',a:'test'});await settle();
assert.equal(AT.reply.text,draft,'A rejected reply keeps the typed draft');
assert.match(AT.msg,/could not access/);
assert.equal(AT.err,'','A save failure does not replace the reply form with a load-error screen');
action(p,'at-send',{u:'friend',a:'test'});await settle();
assert.equal(AT.reply,null,'A successful retry clears the submitted draft');
assert.equal(AT.docs.player.replies.filter(r=>r.ask==='test').length,1);
// Exercise the Classroom discussion through the Ātrium UI. The separate
// Firestore emulator test covers the corresponding permission checks.
const classPosts=[];
let postingOpen=false, teacherView=true;
social.user.profiles=async()=>({player:{name:'Test student'}});
social.discussion={
  read:async()=>({open:postingOpen,canModerate:teacherView,posts:classPosts.filter(post=>teacherView||!post.hidden)}),
  setOpen:async open=>{postingOpen=open},
  post:async(text,parent)=>{classPosts.push({id:'post'+classPosts.length,author:'player',teacher:teacherView,text,parent,hidden:false})},
  moderate:async(id,hidden)=>{classPosts.find(post=>post.id===id).hidden=hidden}
};
const watchClassroom=()=>()=>{};
p.context.RomanWayData.classroom={
  now:()=>Date.now(),syncClock:async()=>{},profile:async()=>{},
  watchAssignments:watchClassroom,watchClassmates:watchClassroom,
  watchRooms:watchClassroom,watchGhosts:watchClassroom,watchResults:watchClassroom,
  publishGhost:async()=>{}
};
const classroomAuth=p.context.RomanWayAuthApp;
classroomAuth.databaseHooks.access({teacher:false,member:{status:'active'},classInfo:{threshold:80}});
classroomAuth.databaseReady();
action(p,'open-domus',{r:'atrium'});await settle();
assert.match(p.markup(),/Lesson XI class discussion/);
await action(p,'class-discussion-load');
assert.match(p.markup(),/Closed for posting/);
await action(p,'class-discussion-toggle');
assert.match(p.markup(),/Open for replies/);
p.input('class-discussion-draft','Rome could draw on its allies for soldiers.');
assert.equal(classPosts.length,0,'Typing a draft never posts to the class');
await action(p,'class-discussion-post');
assert.match(p.markup(),/Rome could draw on its allies for soldiers/);
teacherView=false;
await action(p,'class-discussion-load');
assert.doesNotMatch(p.markup(),/data-act="class-discussion-toggle"/);
action(p,'class-discussion-reply',{id:'post0'});
assert.match(p.markup(),/<blockquote[^>]*>Rome could draw on its allies for soldiers/);
p.input('class-discussion-draft','What did the allies gain in return?');
await action(p,'class-discussion-post');
assert.equal(classPosts[1].parent,'post0');
teacherView=true;
await action(p,'class-discussion-load');
await action(p,'class-discussion-moderate',{id:'post1',hidden:'true'});
assert.match(p.markup(),/>Hidden</);
await action(p,'class-discussion-toggle');
teacherView=false;
await action(p,'class-discussion-load');
assert.doesNotMatch(p.markup(),/What did the allies gain in return|data-act="class-discussion-post"/);
assert.match(p.markup(),/Rome could draw on its allies for soldiers/);
console.log('PASS Classroom Lesson XI UI: private drafting, posting, replies, teacher controls, and closed thread.');

own.asks=[{id:'late',lesson:1,q:'A pending reward request',to:'all',open:true}];
let lateStarted=false;social.settle=()=>{lateStarted=true;return new Promise(resolve=>{finishRewards=resolve})};
action(p,'at-refresh');await settle();
assert.equal(lateStarted,true);
const ledgerBeforeSignout=ledgerReads;
p.context.RomanWayAuthApp.setUser(null);
finishRewards({applied:1});await settle();
assert.equal(ledgerReads,ledgerBeforeSignout,'An old background response cannot read data after sign-out');
assert.equal(p.context.__arena.state().all,null);assert.equal(Object.keys(p.context.__atriumState.docs).length,0);
console.log('PASS Firebase-only UI wiring, exact ghost question replay, shared/private Arena saves, first-seed ranked bootstrap, one rated attempt, Atrium loading, and sign-out cache clearing.');
