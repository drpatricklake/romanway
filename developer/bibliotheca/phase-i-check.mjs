import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const {readings}=read('phase-i-editorial.json');
const {readings:base}=read('phase-h-integration-manifest.json');
const words=s=>s.toLowerCase().match(/\p{L}+/gu)??[];
const key=a=>[a.line,a.start,a.end].join('/');
const flagged='6.3 20.4 29.8 37.6 50.8 53.4 10.3 20.3 20.8 23.10 26.5 28.7 29.3 29.11 33.8 35.7 36.3 36.4 37.11 39.8 46.6 48.8 49.1 50.1 50.5 53.3 53.7 54.11'.split(' ');
// Reference behavior only. Use candidate IDs, never the displayed position of a question.
function visible(r,open=[],checked=false){
 const block=new Set();
 if(!checked)for(const id of open){
  const q=r.questions.find(q=>q.candidateId===id);
  assert(q);
  for(const ref of q.withhold)block.add(ref.join('/'));
 }
 return r.annotations.filter(a=>!block.has(key(a)));
}
let lines=0,glosses=0,count=0,affected=0,bindings=0;
assert.equal(readings.length,55);
for(const [i,r] of readings.entries()){
 const b=base[i];
 assert.deepEqual([r.step,r.id,r.L,r.gate,r.lines.length,r.questions.length],[i+1,b.id,b.L,b.gate,b.lines,b.questionCount]);
 assert.equal(new Set(r.questionOrder).size,r.questions.length);
 assert.deepEqual([...r.questionOrder].sort(),r.questions.map(q=>q.candidateId).sort());
 const occupied=new Set();
 for(const a of r.annotations){
  const tokens=r.lines[a.line-1].match(/\p{L}+/gu);
  assert(a.start>=1&&a.end>=a.start&&a.end<=tokens.length&&a.gloss.trim());
  assert.equal(a.surface,tokens.slice(a.start-1,a.end).join(' '));
  for(let k=a.start;k<=a.end;k++){
   const pos=a.line+'/'+k;
   assert(!occupied.has(pos));occupied.add(pos);
  }
 }
 const all=visible(r);
 assert.deepEqual(all,r.annotations);
 const allHidden=new Set();
 for(const [idx,q] of r.questions.entries()){
  const ref=r.step+'.'+(idx+1);
  assert.equal(q.reviewNumber,idx+1);
  assert.equal(new Set(q.options).size,4);
  assert(q.options.length===4&&q.options[q.correctIndex]&&q.explanation.trim(),ref);
  assert(q.background||q.lines.length,ref);
  for(const j of q.lines)assert(r.lines[j-1],ref);
  for(const [,quote] of q.prompt.matchAll(/<u>(.*?)<\/u>/g)){
   const chunks=quote.split('…').map(x=>words(x).join(' '));
   assert(q.lines.some(j=>chunks.every(x=>(' '+words(r.lines[j-1]).join(' ')+' ').includes(' '+x+' '))),ref+' '+quote);
  }
  const open=visible(r,[q.candidateId]);
  if(flagged.includes(ref))assert(open.length<all.length,ref);
  for(const span of q.withhold){
   assert(all.some(a=>key(a)===span.join('/')),ref);
   assert(!open.some(a=>key(a)===span.join('/')),ref);
   allHidden.add(span.join('/'));
  }
  assert.equal(open.length+q.withhold.length,all.length);
  assert.deepEqual(visible(r,[q.candidateId],true),all);
  count++; affected+=Number(!!q.withhold.length);bindings+=q.withhold.length;
 }
 assert.equal(visible(r,r.questionOrder).length+allHidden.size,all.length);
 assert.deepEqual(visible(r,r.questionOrder,true),all);
 lines+=r.lines.length;glosses+=all.length;
}
assert.deepEqual([lines,glosses,count],[536,1192,622]);
console.log({lines,glosses,count,affected,bindings,flagged:flagged.length});
