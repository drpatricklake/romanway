// Editorial staging validator. No runtime writes or deployment.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const m=JSON.parse(read('working-corpus.json'));
const sets=JSON.parse(read('contextual-assessment-drafts.json'));
const audit=read('token-audit.csv');
assert.equal(m.readings.length,54);
assert.equal(new Set(m.readings.map(r=>r.id)).size,54);
assert.equal(m.readings.filter(r=>r.id.startsWith('gt')).length,10);
const expected={rs7:6,rs8:7,rs6:8,rs21:21,rs25:25,rs26:26,rs29:27,rs28:28,'rs-manlius':29};
for(const [id,L] of Object.entries(expected))assert.equal(m.readings.find(r=>r.id===id)?.L,L,id);
const tokenCount=m.readings.reduce((n,r)=>n+r.lines.join(' ').match(/\p{L}+/gu).length,0);
assert.equal(audit.trimEnd().split('\n').length-1,tokenCount);
for(const r of Object.values(sets)){
 const original=m.readings.find(x=>x.id===r.id);
 assert.deepEqual(r.lines,original.lines);
 for(const [n,t] of r.lineGloss){assert(n>=1&&n<=r.lines.length&&t.trim(),r.id);}
 for(const item of r.q){
   assert.equal(item.length,7);
   assert.equal(new Set(item.slice(2,6)).size,4);
   assert(item.slice(1).every(s=>typeof s==='string'&&s.trim()));
   const n=Number(item[1].match(/\(line (\d+)\)$/)?.[1]);
   const evidence=item[6].split(' Latin: ').at(-1);
   assert(r.lines[n-1]?.includes(evidence),'Question evidence mismatch: '+r.id+' '+item[1]);
 }
}
console.log('Validated draft structure: '+m.readings.length+' readings, '+tokenCount+' token occurrences, '+Object.keys(sets).length+' contextual assessment drafts.');
if(process.argv.includes('--release')){
 assert.equal(Object.keys(sets).length,54,'Release blocked: incomplete contextual assessment sets');
 assert(m.readings.every(r=>r.editorialStatus==='approved'&&r.glossStatus==='verified'&&r.assessmentStatus==='verified'),'Release blocked: unresolved editorial verification');
}
