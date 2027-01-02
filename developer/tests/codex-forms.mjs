// Run against the generated Classroom and Forum applications after login.
import assert from 'node:assert/strict';

export async function checkOptionalForms(page, file) {
  const {sets} = JSON.parse(file('developer/circus-practice/review.json'));
  const launch = '[data-act=codex-forms-open]';
  const available = () => page.locator(launch).evaluateAll(bs => bs.map(b=>b.dataset.set).sort());
  const record = () => page.evaluate(() => JSON.parse(JSON.stringify(qa.state)));
  const headings = ['Interrogative Pronoun','V. Adverbs','Comparison of Adverbs','Reflexive','Adverbs of Place','Indefinite Pronoun',
    'Present System','Perfect System','Present System','Perfect System','Present System','Perfect System'];
  assert.deepEqual(sets.map(s=>s.items.length),[11,10,10,10,9,12,10,10,10,10,11,10]);
  assert.deepEqual(sets.flatMap(s=>s.items.filter(r=>r.requireMacron).map(r=>r.id)),['E02','F10','I02','I03','L09','L10']);
  assert.deepEqual(await available(),[]);
  const prior = await page.evaluate(() => {
    qa.ACT['codex-forms-open']({dataset:{set:'A'}});
    return [qa.view.screen,qa.state.settings.macrons];
  });
  assert.equal(prior[0],'appendix');
  const original = await record();
  const lesson = await page.evaluate(()=>{
    const future=qa.gridCells('l25A').find(c=>c.key==='l25A|2|2');
    const check=qa.NOTES_BY.l18.flatMap(g=>g.checks).find(c=>c.id==='k18b');
    const notes=[qa.tabText19(),qa.tabText25()].join(' ');
    return {
      prompt:check.q, hint:check.opts[1].hint, explanation:check.expl,
      verbs:['l19A','l19B','l19C'].map(id=>qa.TSETS[id].items[10].p),
      item8:qa.TSETS.l19C.items[7].m,
      key:future.ans, grade:qa.gradeLatin('conicietur',future.ans).state,
      misplaced:/<sup>(37|49)<|where .*?erint.*?is used rather than/.test(notes),
      passive:['missī, -ae, -a erunt','captī, -ae, -a erunt'].every(t=>notes.includes(t))
    };
  });
  assert.equal(lesson.prompt,'What does dūcēs mean?');
  assert.match(lesson.hint,/dēlēs.*Dūcēs/);
  assert.match(lesson.explanation,/dūcēs/);
  assert.deepEqual(lesson.verbs,['cecidit','cecidit','cecidit']);
  assert.deepEqual(lesson.item8,['reddita est','redditum est']);
  assert.deepEqual(lesson.key,['coniciētur']);
  assert.equal(lesson.grade,'macron');
  assert.equal(lesson.misplaced,false);
  assert.equal(lesson.passive,true);

  // Set notes alone cannot bypass either article. The articles unlock independently.
  await page.evaluate(()=>{qa.finish(18);qa.render();qa.ACT['codex-forms-open']({dataset:{set:'G'}})});
  assert.equal(await page.evaluate(()=>qa.view.screen),'appendix');
  assert.deepEqual(await available(),[]);
  await page.evaluate(()=>{qa.finish(1);qa.render()});
  assert.deepEqual(await available(),['G']);
  await page.evaluate(()=>{qa.finish(11);qa.render()});
  assert.deepEqual(await available(),['G','H']);
  for (const id of ['G','H']) {
    const article=page.locator('details.apx-g').filter({has:page.locator(launch+'[data-set='+id+']')});
    for(const n of ['XIX','XXV'])assert.ok((await article.textContent()).includes('guided notes for Lesson '+n+' to unlock'));
  }
  for (const n of [19,22,25,33,37,40,41]) {
    await page.evaluate(n=>{qa.finish(n);qa.render()},n);
    assert.deepEqual(await available(),sets.filter(s=>s.lesson<=n).map(s=>s.id));
  }
  await page.evaluate(()=>{for(const n of [2,8,12,43,45])qa.finish(n);qa.render()});
  for (const [section,ids] of [[31,['G','I','K']],[32,['H','J','L']]]) {
    const training='[data-act=codex-train][data-section="'+section+'"]';
    const article=page.locator('details.apx-g').filter({has:page.locator(training)});
    assert.deepEqual(await article.locator(launch).evaluateAll(bs=>bs.map(b=>b.dataset.set)),ids);
    assert.equal(await article.locator(training).count(),section===31?4:3);
    const panel=article.locator('.panel').filter({hasText:'Your first submission counts toward accuracy'});
    assert.equal(await panel.count(),1);
    assert.equal(await panel.locator(launch).count(),0);
    assert.equal(await panel.locator(training).count(),section===31?4:3);
  }
  assert.deepEqual(await page.evaluate(() => [22,33,37,40,41].map(n=>__circusAPI.drillTabs(n).length)),[0,0,0,0,0]);
  assert.deepEqual(await page.evaluate(() => __circusAPI.drillTabs(36).map(t=>t[0])),
    ['l36A','l36B','l36C','l36D','l36E','l36F']);
  assert.ok(file('index.html').includes('as we shall learn in Lesson XXXIX when'));
  await page.evaluate(()=>{qa.CP.mode='ghost';qa.render()});
  assert.deepEqual(await available(),[]);
  await page.evaluate(()=>{qa.CP.mode=null;qa.render()});
  for (const [i,set] of sets.entries()) {
    await page.setViewportSize({width: i===2 || i>=6 ? 320 : 390, height:844});
    const strict = i===0;
    await page.evaluate(strict=>{qa.state.settings.macrons=strict?'strict':'lenient'},strict);
    const button=page.locator(launch+'[data-set="'+set.id+'"]');
    const header=await button.evaluate(b=>{
      const d=b.closest('details');d.open=true;return d.querySelector('summary').textContent;
    });
    assert.ok(header.includes(headings[i]),header);
    const before=await record();
    await button.click();
    const main=page.locator('#forms-practice');
    const fields=main.locator('input[data-form-item]');
    assert.equal(await fields.count(),set.items.length);
    assert.equal(await main.locator('.callout, #cir-clock').count(),0);
    assert.doesNotMatch(await main.innerText(),/first submission|training run/i);
    if(set.id==='C') {
      await main.locator('summary').click();
      const table=await main.locator('table').innerText();
      assert.ok(table.includes('diūtius') && table.includes('plūs'));
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const trial = {A:{A01:'quid',A11:'qui'}, B:{B01:'laete'}, D:{D03:''}, E:{E02:'hic',E08:'ibi'}, F:{F10:'quoque'},
      I:{I02:'mittēris',I03:'mitteris'}, L:{L05:' Fugere ',L09:'cecīdī',L10:'cecidī'}};
    const overrides=trial[set.id]||{};
    await fields.evaluateAll((inputs,{rows,overrides})=>{
      inputs.forEach((el,k)=>{
        const r=rows[k];
        if(el.dataset.formItem!==r.id || !el.labels[0].textContent.includes(r.cue))throw Error(r.id);
        el.value=overrides[r.id]??r.answers.at(-1).toUpperCase();
        el.dispatchEvent(new Event('input',{bubbles:true}));
      });
    },{rows:set.items,overrides});
    await main.locator('[data-act=codex-forms-check]').click();
    const mistakes=Object.keys(overrides).filter(k=>k!=='B01');
    assert.equal(await main.locator('.callout.warn').count(),mistakes.length,set.id);
    const feedback=await main.locator('.callout').allTextContents();
    for (const [i,row] of set.items.entries()) {
      assert.ok(feedback[i].includes(row.feedback),row.id);
      assert.ok(feedback[i].includes(row.answers.join(' / ')),row.id);
    }
    if (mistakes.length) {
      await main.locator('[data-act=codex-forms-retry]').first().click();
      assert.deepEqual(await fields.evaluateAll(els=>els.map(el=>el.dataset.formItem)),mistakes);
      for (const id of mistakes) {
        const el=main.locator('#form-'+id);
        assert.equal(await el.inputValue(),['A11','E02','F10','I02','I03','L05','L09','L10'].includes(id)?overrides[id]:'');
        if(id==='E08')assert.match(await el.evaluate(e=>e.labels[0].textContent),/Nūntius ad castra it/);
        const key=set.items.find(r=>r.id===id).answers[0];
        if(id==='E02') {
          await el.fill('');
          await el.pressSequentially('hi-c');
          assert.equal(await el.inputValue(),key);
        } else await el.fill(key.normalize('NFD'));
      }
      await main.locator('[data-act=codex-forms-check]').click();
      assert.equal(await main.locator('.callout.warn').count(),0);
    }
    await main.locator('[data-act=codex-forms-again]').click();
    assert.equal(await fields.count(),set.items.length);
    assert.ok(await fields.evaluateAll(els=>els.every(e=>!e.value)));
    if (set.id==='L') {
      for (const [policy,value,count] of [['lenient','fugerunt',0],['strict','fugerunt',1],['strict','fūgēre',0]]) {
        await page.evaluate(policy=>{qa.state.settings.macrons=policy},policy);
        await main.locator('#form-L05').fill(value);
        await main.locator('#form-L09').fill('cecidi');
        await main.locator('#form-L10').fill('cecīdi');
        await main.locator('[data-act=codex-forms-check]').click();
        assert.equal(await main.locator('.sec:has(#form-L05) .warn').count(),count);
        assert.equal(await main.locator('.sec:has(#form-L09),.sec:has(#form-L10)').locator('.warn').count(),2);
        await main.locator('[data-act=codex-forms-again]').click();
      }
      await page.evaluate(()=>{qa.state.settings.macrons='lenient'});
    }
    await main.locator('[data-act=codex-forms-back]').first().click();
    assert.ok(await button.evaluate(b=>b.closest('details').open && b===document.activeElement));
    assert.deepEqual(await record(),before,'Optional set '+set.id+' changed the student record');
  }
  // A header exit must also discard partial answers and preserve earlier work.
  await page.evaluate(()=>{
    qa.state.attempts.push({ref:'l3A',kind:'exercise',correct:1,total:1,items:[],t:123});
    qa.state.drafts.l3B={existing:'keep'};
  });
  const existing=await record();
  await page.locator(launch+"[data-set=F]").evaluate(b=>b.closest("details").open=true);
  await page.locator(launch+'[data-set=F]').click();
  await page.fill('#form-F01','aliquis');
  await page.evaluate(()=>qa.ACT.home());
  assert.equal(await page.evaluate(()=>!!qa.view.codexForms),false);
  await page.evaluate(()=>qa.ACT['open-appendix']());
  const after=await record();
  assert.deepEqual(after.attempts,existing.attempts);
  assert.deepEqual(after.drafts,existing.drafts);
  await page.evaluate(()=>{qa.state.attempts.pop();delete qa.state.drafts.l3B});
  await page.evaluate(macrons=>{qa.state.settings.macrons=macrons},prior[1]);
  // Restore prerequisites before testing the ordinary training links.
  await page.evaluate(({checks,codex})=>{
    qa.state.checks=checks;
    qa.state.codex=codex;
    qa.render();
  },original);
  console.log('Passed 123 optional forms, guided notes, retries, macron policy and unchanged student records.');
}
