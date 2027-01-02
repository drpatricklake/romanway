import assert from 'node:assert/strict';

// Use an isolated local account on the intercepted test origin. Classroom uses
// the same snapshot/apply path as the reading-history test.
export async function checkLessonCounts(page, login, forum) {
  await login();
  const totals = [6,5,6,6,7,7,7,7,6,7,6,7,7,5,5,7];
  const saved = await page.evaluate(({forum,totals}) => {
    const check = (ok,label) => { if (!ok) throw Error(label); };
    const s = qa.state;
    const lessons = totals.map((_,i)=>i+16);
    const rows = qa.ladder.filter(r=>lessons.includes(r.L));
    window.__biblioteca.settings.mode = 'sequence';
    s.forumMode = 'coins';
    s.attempts = [];
    const readings = {oh:17,mt:20,lc:21,cm:22,hc:23,ms:25,cm27:27,pr:31};
    const labs = ['M','O','N','P','Q','R','S','T','U','V','Y','Z','AB','AC','AD','AE'];
    const full = n => totals[n-16] + Number(forum);
    for (const n of lessons) {
      const label = 'Lesson '+n;
      check(__rinfo(n).total===full(n),label+' total');
      for (const group of qa.NOTES_BY['l'+n]||[]) {
        for (const c of group.checks) s.checks[c.id]={done:true};
      }
      s.attempts.push({kind:'vocab',lesson:n,game:'quiz',correct:10,total:10,t:n});
      const prefix = 'l'+n;
      for (const ref of Object.keys(qa.GRIDS).filter(k=>k.startsWith(prefix))) {
        s.attempts.push({kind:'exercise',ref,correct:10,total:10,t:n});
      }
      for (const ref of Object.keys(qa.TSETS).filter(k=>k.startsWith(prefix))) {
        const set=qa.setState(ref);
        qa.TSETS[ref].items.forEach((_,i)=>set.a[i]='Saved response');
      }
      for (const id of qa.LABSETS[labs[n-16]].ids) qa.labState(id).done=true;
      if (forum) s.lessonReading[n]=12345;
    }
    for (const id of Object.keys(readings)) qa.rdState().tr[id]='Saved lesson translation';
    // Even a finished optional quiz cannot replace the final required NLE task.
    for (const n of lessons) {
      const p=__rinfo(n);
      check(p.done===full(n)-1 && !qaBib.lessonComplete(n),'Missing NLE '+n+' '+JSON.stringify(p));
      if (forum) check(__lessonChecklist(n).required.length===p.total,'Group count '+n);
    }
    for (const r of rows) {
      check(!qaBib.unlocked(r),'Early unlock '+r.id);
      const quiz=qa.nleState(r.id);
      quiz.done=true;
      check(!qaBib.lessonComplete(r.L),'Optional work counted '+r.id);
      quiz.done=false;
    }
    for (const n of lessons) qa.nleState('nle'+n).done=true;
    for (const [id,n] of Object.entries(readings)) {
      delete s.reads.tr[id];
      check(!qaBib.lessonComplete(n),'Missing required translation '+n);
      s.reads.tr[id]='Saved lesson translation';
    }
    if (forum) {
      delete s.lessonReading[19];
      check(!qaBib.lessonComplete(19),'Missing Forum text acknowledgement');
      s.lessonReading[19]=12345;
    }
    for (const n of lessons) {
      check(__rinfo(n).done===full(n) && qaBib.lessonComplete(n),'Complete '+n);
      check(!__gateCleared(n),'Lesson completion cleared Gate '+n);
    }
    for (const r of rows) check(qaBib.unlocked(r),'Still locked '+r.id);

    // Pre-fix saves track paid groups. Leave only the final XIX task unpaid.
    // Settle unrelated credits first (XIII also counts translation sets).
    qa.nleState('nle19').done=false;
    for (const n of lessons) s.forum.paid[n]=totals[n-16]-Number(n===19);
    qa.syncRewards();
    const coins=s.forum.coins;
    qa.nleState('nle19').done=true;
    qa.syncRewards();
    check(s.forum.coins===coins+4,'Final XIX increment out of 23 denarii');
    for (const n of lessons) check(s.forum.paid[n]===totals[n-16],'Paid count '+n);
    qa.syncRewards();
    check(s.forum.coins===coins+4,'Repeated payment');
    qa.persist();
    return {cloud:forum?null:RomanWayAuthApp.snapshot(),coins:s.forum.coins,attempts:s.attempts,
      paid:s.forum.paid};
  },{forum,totals});
  // Allow the app’s short-lived XP cache to pick up the completed work.
  const earned = async () => {
    await page.waitForFunction(()=>__xpLesson(19)>0);
    return page.evaluate(()=>Array.from({length:16},(_,i)=>__xpLesson(i+16)));
  };
  const xp=await earned();
  await login();
  const actual = await page.evaluate(({forum,cloud})=>{
    if (!forum) RomanWayAuthApp.databaseHooks.apply(cloud);
    qa.syncRewards();
    const s=qa.state;
    const lessons=Array.from({length:16},(_,i)=>16+i);
    return {coins:s.forum.coins,paid:s.forum.paid,attempts:s.attempts,
      complete:lessons.filter(n=>qaBib.lessonComplete(n))};
  },{forum,cloud:saved.cloud});
  assert.deepEqual(actual.complete,totals.map((_,i)=>i+16));
  assert.deepEqual(await earned(),xp);
  for (const key of ['coins','paid','attempts']) assert.deepEqual(actual[key],saved[key],key);
  console.log('PASS XVI–XXXI required groups, reading unlocks, saved work and reward ledger');
}
