// Run against the generated Classroom and Forum applications after login.
import assert from 'node:assert/strict';

export async function checkOptionalForms(page, file) {
  const {sets} = JSON.parse(file('developer/circus-practice/review.json'));
  const launch = '[data-act=codex-forms-open]';
  const available = () => page.locator(launch).evaluateAll(bs => bs.map(b=>b.dataset.set).sort());
  const record = () => page.evaluate(() => JSON.parse(JSON.stringify(qa.state)));
  const headings = ['Interrogative Pronoun','V. Adverbs','Comparison of Adverbs','Reflexive','Adverbs of Place','Indefinite Pronoun'];
  assert.deepEqual(sets.map(s=>s.items.length),[11,10,10,10,9,12]);
  assert.deepEqual(sets.flatMap(s=>s.items.filter(r=>r.requireMacron).map(r=>r.id)),['E02','F10']);
  assert.deepEqual(await available(),[]);
  const prior = await page.evaluate(() => {
    qa.ACT['codex-forms-open']({dataset:{set:'A'}});
    return [qa.view.screen,qa.state.settings.macrons];
  });
  assert.equal(prior[0],'appendix');
  for (const n of [22,33,37,40,41]) {
    await page.evaluate(n=>{qa.finish(n);qa.render()},n);
    assert.deepEqual(await available(),sets.filter(s=>s.lesson<=n).map(s=>s.id));
  }
  assert.deepEqual(await page.evaluate(() => [22,33,37,40,41].map(n=>__circusAPI.drillTabs(n).length)),[0,0,0,0,0]);
  assert.deepEqual(await page.evaluate(() => __circusAPI.drillTabs(36).map(t=>t[0])),
    ['l36A','l36B','l36C','l36D','l36E','l36F']);
  assert.ok(file('index.html').includes('as we shall learn in Lesson XXXIX when'));
  await page.evaluate(()=>{qa.CP.mode='ghost';qa.render()});
  assert.deepEqual(await available(),[]);
  await page.evaluate(()=>{qa.CP.mode=null;qa.render()});
  for (const [i,set] of sets.entries()) {
    await page.setViewportSize({width: i===2 ? 320 : 390, height:844});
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
    const trial = {A:{A01:'quid',A11:'qui'}, B:{B01:'laete'}, D:{D03:''}, E:{E02:'hic',E08:'ibi'}, F:{F10:'quoque'}};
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
        assert.equal(await el.inputValue(),['A11','E02','F10'].includes(id)?overrides[id]:'');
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
  console.log('Passed 62 optional forms, guided notes, retries, macron policy and unchanged student records.');
}
