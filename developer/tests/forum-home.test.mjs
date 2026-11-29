import assert from 'node:assert/strict';
import { harness, action, plain } from './harness.mjs';

const p=harness(process.argv[2]||'index.html',{
  edition:'public-practice',
  configure(c){c.URLSearchParams=URLSearchParams}
});
action(p,'local-start');
assert.match(p.markup(),/<main[^>]*><section class="panel avbar cta">/);
assert.doesNotMatch(p.markup(),/class="avlinks"|>Device progress<|Choose your calling/);
assert.equal((p.markup().match(/data-act="open-spectacula"/g)||[]).length,1);
assert.match(p.markup(),/id="cloud-status" class="fh-storage"[^>]*>Saved on this device/);
assert.doesNotMatch(p.markup(),/Only the Introduction and Lessons I and XIII are built|Chiseled into the Codex/);
action(p,'open-avatar');
action(p,'av-pick',{id:'textile'});
action(p,'av-create');
action(p,'home');
const next=p.context.__lessonChecklist(1).next;
assert.match(plain(p.markup()),/Continue: Lesson text/);
assert.equal(next.id,'text');
assert.match(p.markup(),/<h1 id="fh-title">Latin: The Roman Way<\/h1>/);
assert.match(p.markup(),/<svg class="fh-via-map"[^>]*>/);
assert.match(plain(p.markup()),/Latin: The Roman Way .*Continue: Lesson text .*Via Prologue .*Byzantium .*Forum/);
assert.match(p.markup(),/role="progressbar"[^>]*aria-valuenow="0"/);
assert.match(p.markup(),/data-act="fh-chapter"[^>]*aria-current="location" aria-label="Prologue"/);
assert.match(plain(p.markup()),/Lesson checklist .*Mark as read at the end of the lesson text/);
assert.match(p.markup(),/aria-label="Roman date"/);
assert.match(p.markup(),/data-act="forum-day"/);
assert.match(p.markup(),/fh-signature/);
assert.match(p.markup(),/All six virtues count equally toward rank/);
assert.match(p.markup(),/Auctōritās \(XP\)/);
assert.match(p.markup(),/data-act="open-arca" title="Open Arca in the Ātrium"/);
assert.equal((p.markup().match(/class="fh-virtue(?: |")/g)||[]).length,6);
const controls=[...p.markup().matchAll(/<button class="btn([^"]*)"/g)].filter(m=>!m[1].includes('ghost'));
assert.equal(controls.length,1);

action(p,'fh-chapter',{i:'7'});
assert.match(p.markup(),/data-act="fh-chapter" data-i="7" aria-pressed="true" aria-label="Carthage"/);
assert.match(p.markup(),/id="fh-chapter-picker"[^>]*>.*<option value="7" selected>Carthage<\/option>/);
assert.match(p.markup(),/<h3>Carthage<\/h3>/);
action(p,'fh-chapter-open',{i:'7'});
assert.equal(p.model.view.screen,'via');
assert.equal(p.model.view.roadSel,7);

const beforeReading=p.context.__lessonChecklist(1).denarii;
action(p,'lesson-checklist-go',{l:'1',tab:'text'});
assert.match(p.markup(),/data-act="lesson-mark-read">Mark as read/);
action(p,'lesson-mark-read');
assert.match(p.markup(),/Marked as read/);
assert.equal(p.context.__lessonChecklist(1).done,1);
assert.equal(p.context.__lessonChecklist(1).next.id,'notes');
assert.deepEqual(p.context.__lessonChecklist(1).denarii,beforeReading);
action(p,'lesson-mark-read');
assert.equal(p.context.__lessonChecklist(1).done,1);

action(p,'lesson-checklist-go',{l:'1',tab:'notes'});
assert.equal(p.model.view.tab,'notes');
for(const segment of p.model.notes.l1){
  for(const check of segment.checks)p.model.state.checks[check.id]={done:true,ok:true,first:true,wrong:[],tries:1};
}
p.model.render();
assert.match(p.markup(),/Chiseled into the Codex/);
action(p,'home');
assert.doesNotMatch(p.markup(),/Chiseled into the Codex/);
assert.match(p.markup(),/role="progressbar"[^>]*aria-valuenow="2"/);
action(p,'open-appendix');
assert.equal(p.model.view.screen,'appendix');
action(p,'open-road');
assert.match(p.markup(),/id="roadpanel"/);
assert.match(p.markup(),/data-act="open-lesson" data-l="57"/);
assert.match(p.markup(),/Jump to current lesson/);
assert.match(p.markup(),/y="-40">Volume I/);
assert.match(p.markup(),/<title>Lesson I · First and second conjugation/);
assert.match(p.markup(),/Fābula/);
assert.doesNotMatch(p.markup(),/Only the Introduction and Lessons I and XIII are built/);
action(p,'open-palaestra');
assert.match(p.markup(),/<h1>Palaestra<\/h1>/);
action(p,'rev-start');
assert.equal(p.model.view.screen,'review');
assert.match(p.markup(),/<h1[^>]*>Palaestra<\/h1>/);

action(p,'home');
const correct=[...p.markup().matchAll(/data-act="forum-day" data-o="(\d+)" data-tg="(\d+)"/g)].find(m=>m[1]===m[2]);
const before=p.model.state.forum.coins;
action(p,'forum-day',{o:correct[1],tg:correct[2]});
assert.equal(p.model.state.forum.coins,before+1);
action(p,'forum-day',{o:correct[1],tg:correct[2]});
assert.equal(p.model.state.forum.coins,before+1);
action(p,'forum-monuments');
assert.equal(p.model.view.fTab,'map');
assert.equal(p.model.view.screen,'forum');

action(p,'open-tabernae');
assert.equal(p.model.view.screen,'tabernae');
assert.match(p.markup(),/<h1>Tabernae<\/h1>/);
assert.match(p.markup(),/data-market-category="0" open/);
assert.match(p.markup(),/aria-label="Requires Lesson/);
const progress=p.context.__rinfo;
// Open the market's lesson gates for the purchase checks only.
p.context.__rinfo=()=>({live:true,total:1,done:1});
p.model.state.forum.coins=0;
p.model.render();
assert.match(p.markup(),/Insufficient funds/);
p.model.state.forum.coins=500;
p.model.render();
const item=p.markup().match(/data-act="av-buy" data-id="([^"]+)"(?![^>]*disabled)/);
assert.ok(item,'Marketplace has an available item');
action(p,'av-buy',{id:item[1]});
assert.ok(p.model.state.av.owned[item[1]]);
assert.ok(Object.values(p.model.state.av.worn).includes(item[1]));
assert.ok(p.model.state.forum.coins<500);
const balance=p.model.state.forum.coins;
action(p,'av-wear',{id:item[1]});
assert.ok(!Object.values(p.model.state.av.worn).includes(item[1]));
p.context.__rinfo=progress;
action(p,'open-arca');
assert.equal(p.model.view.screen,'domus');
assert.equal(p.context.__domus.room,'atrium');
assert.match(p.markup(),/<h2 id="arca"[^>]*>Arca<\/h2>/);
assert.match(plain(p.markup()),/the Ātrium introduces Roman patronage/);
assert.doesNotMatch(plain(p.markup()),/where students help one another/);
assert.ok(plain(p.markup()).includes(balance+' dēnāriī'));
assert.doesNotMatch(p.markup(),/No possessions yet/);
action(p,'open-domus',{r:'atrium'});
assert.match(p.markup(),/Honōrēs/);
const reopened=harness(process.argv[2]||'index.html',{edition:'public-practice',
  seedStorage:Object.fromEntries(p.saved),configure(c){c.URLSearchParams=URLSearchParams}
});
action(reopened,'local-start');
assert.equal(reopened.model.state.forum.coins,balance);
assert.equal(reopened.model.state.lessonReading[1],'read');
assert.ok(reopened.model.state.av.owned[item[1]]);
assert.ok(!Object.values(reopened.model.state.av.worn).includes(item[1]));

action(p,'open-lesson',{l:'6'});
action(p,'tab',{tab:'l6D'});
assert.match(p.markup(),/data-act="comp-open" data-set="l6D" data-i="2"/);
action(p,'comp-open',{set:'l6D',i:'2'});
assert.match(p.markup(),/data-act="comp-back">← Back to Drill D/);
assert.match(p.markup(),/class="c2opts compose-bank"/);
action(p,'comp-back');
assert.equal(p.model.view.tab,'l6D');
action(p,'tab',{tab:'l6C'});
assert.match(plain(p.markup()),/3\. vocābunt\./);
action(p,'tab',{tab:'notes'});
assert.match(p.markup(),/Nauta librum <input[^>]*id="wf-f61"[^>]*> dabat\./);
assert.match(p.markup(),/<details open><summary>Required activities/);
assert.match(p.markup(),/Interactive worksheet/);
action(p,'open-biblioteca');
assert.match(p.markup(),/bb-era/);
assert.match(plain(p.markup()),/The Sacred Chickens.*Opens after the core work in Lesson XXXII/);
action(p,'open-spectacula');
assert.match(plain(p.markup()),/Spectācula.*Win streak · 0.*Prasina.*dēnāriī/);

// Simulate an older device save with all Lesson I work finished and an existing payout.
const key='romanway:public-practice:progress:v1';
const old=JSON.parse(p.saved.get(key));
delete old.progress.lessonReading;
const work=p.context.__lessonChecklist(1);
const drills=work.required.filter(group=>group.title.startsWith('Drill')).flatMap(group=>group.links);
old.progress.attempts.push({lesson:1,kind:'vocab',game:'quiz',correct:10,total:10,t:1});
for(const drill of drills){
  old.progress.attempts.push({ref:drill.id,kind:'exercise',correct:10,total:10,t:1});
}
old.progress.forum.paid[1]=work.total-1;
const legacy=harness(process.argv[2]||'index.html',{edition:'public-practice',
  seedStorage:{[key]:JSON.stringify(old)},configure(c){c.URLSearchParams=URLSearchParams}
});
action(legacy,'local-start');
assert.equal(legacy.model.state.lessonReading[1],'legacy');
assert.equal(legacy.model.state.lessonReading[2],undefined);
assert.equal(legacy.context.__lessonChecklist(1).done,work.total);
assert.equal(legacy.context.__rinfo(1).done,work.total);
assert.equal(legacy.model.state.forum.coins,old.progress.forum.coins);
assert.ok(legacy.context.__lessonChecklist(1).xp.some(item=>item.type==='done'&&item.done));
action(legacy,'open-lesson',{l:'1'});
assert.match(legacy.markup(),/Reading requirement satisfied by prior completion/);
const updated={...old,progress:{...old.progress,lessonReading:{}}};
const unfinished=harness(process.argv[2]||'index.html',{edition:'public-practice',
  seedStorage:{[key]:JSON.stringify(updated)},configure(c){c.URLSearchParams=URLSearchParams}
});
action(unfinished,'local-start');
assert.equal(unfinished.context.__lessonChecklist(1).done,work.total-1);
assert.equal(unfinished.context.__lessonChecklist(1).next.id,'text');
assert.ok(!unfinished.context.__lessonChecklist(1).xp.find(item=>item.type==='done').done);
action(unfinished,'open-lesson',{l:'1'});
action(unfinished,'lesson-mark-read');
assert.equal(unfinished.context.__lessonChecklist(1).done,work.total);
assert.ok(unfinished.context.__lessonChecklist(1).xp.find(item=>item.type==='done').done);
assert.equal(unfinished.context.__lessonChecklist(1).denarii.remaining,0);

console.log('PASS Forum home: onboarding, next task, civic reward, Via, Codex notice, marketplace, ledger, honors, and reload.');
