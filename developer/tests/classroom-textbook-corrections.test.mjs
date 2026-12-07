import assert from 'node:assert/strict';
import {action, harness} from './harness.mjs';

const probe = harness(process.argv[2] ?? new URL('../../index.html', import.meta.url).pathname);
probe.model.state.user = {role:'student'};
probe.context.RomanWayAuthApp.databaseReady();

for (const [lesson, expected] of [
  ['18', /class="cs">mitt<\/span><span class="cv">ē<\/span><span class="ci ce">ba<\/span><span class="ce">m</],
  ['23', /class="cs">aud<\/span><span class="cv">iē<\/span><span class="ce">bam</],
  ['25', /class="cs">cap<\/span><span class="cv">i<\/span><span class="ce">mus</],
  ['28', /class="cs">corn<\/span><span class="ce">ua</],
  ['33', /Irregular adverb comparison[\s\S]*?<span class="lat">diūtissimē<\/span>/],
  ['12', /Domus Augustana[\s\S]*?Domus Augusti[\s\S]*?separate residence[\s\S]*?A\.D\. 54–68/],
]) {
  action(probe, 'open-lesson', {l:lesson});
  action(probe, 'tab', {tab:'text'});
  assert.match(probe.markup(), expected, 'Classroom lesson '+lesson);
}

action(probe, 'open-lesson', {l:'18'});
action(probe, 'charts-toggle');
action(probe, 'chart-pick', {id:'conj3'});
assert.match(probe.markup(), /class="ci ce">ba<\/span><span class="ce">m</);

console.log('PASS Classroom lesson corrections and reference chart cues');
