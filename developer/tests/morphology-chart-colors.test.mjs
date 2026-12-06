import assert from 'node:assert/strict';
import {action,harness} from './harness.mjs';

for (const edition of ['classroom','public-practice']) {
  const p = harness(new URL('../../index.html',import.meta.url).pathname,{
    edition, configure(context) { context.URLSearchParams = URLSearchParams; },
  });
  if (edition === 'public-practice') action(p,'local-start');
  else {
    p.model.state.user = {role:'student'};
    p.context.RomanWayAuthApp.databaseReady();
  }

  for (const [lesson,expected] of [
    ['18', /class="cs">mitt<\/span><span class="cv">ē<\/span><span class="ci ce">ba<\/span><span class="ce">m</],
    ['23', /class="cs">aud<\/span><span class="cv">iē<\/span><span class="ce">bam</],
    ['25', /class="cs">cap<\/span><span class="cv">i<\/span><span class="ce">mus</],
    ['28', /class="cs">corn<\/span><span class="ce">ua</],
  ]) {
    action(p,'open-lesson',{l:lesson});
    action(p,'tab',{tab:'text'});
    assert.match(p.markup(),expected,edition+' lesson '+lesson);
  }

  action(p,'open-lesson',{l:'33'});
  action(p,'tab',{tab:'text'});
  assert.match(p.markup(),/Irregular adverb comparison/);
  assert.match(p.markup(),/<span class="lat">diūtissimē<\/span>/);

  action(p,'open-lesson',{l:'18'});
  action(p,'charts-toggle');
  action(p,'chart-pick',{id:'conj3'});
  assert.match(p.markup(),/class="ci ce">ba<\/span><span class="ce">m</);
  console.log('PASS textbook chart cues in '+edition+' lesson and reference views');
}
