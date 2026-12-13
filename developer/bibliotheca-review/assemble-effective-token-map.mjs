// Reproducible Phase C token-map assembly. Does not touch runtime files.
import {readFileSync,writeFileSync} from 'node:fs';
function assembleTokenMap(read){
 const assert=(condition,message)=>{if(!condition)throw Error(message)};
 const baseline=JSON.parse(read("working-corpus.json")).readings,effective=JSON.parse(read("effective-corpus.json")).readings;
 const csvRows=name=>read(name).trimEnd().split("\n").slice(1).map((line,index)=>{
 const f=[...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"'));
 assert(f.length>=6&&f.slice(0,6).every(Boolean),`${name}:${index+2} invalid row`);
 return {key:f.slice(0,4).join(":"),surface:f[4],parse:f[5],origin:f[6]??"",file:name};
 });
 const baseNames=Array.from({length:6},(_,i)=>`contextual-audit-batch-0${i+1}.csv`),earlyName="effective-contextual-audit-batches-01-06-changed.csv",lateNames=Array.from({length:4},(_,i)=>`effective-contextual-audit-batch-${String(i+7).padStart(2,"0")}.csv`);
 const keyed=names=>{const m=new Map();for(const n of names)for(const r of csvRows(n)){assert(!m.has(r.key),`Duplicate ${r.key}`);m.set(r.key,r);}return m;};
 const b=keyed(baseNames),early=keyed([earlyName]),late=keyed(lateNames),words=l=>l.match(/\p{L}+/gu)??[],q=s=>'"'+String(s).replace(/"/g,'""')+'"';
 const expectedBase=new Map();for(const r of baseline.slice(0,28))for(const [i,l] of r.lines.entries())for(const [j,w] of words(l).entries())expectedBase.set(`${r.id}:${r.L}:${i+1}:${j+1}`,w);
 assert(expectedBase.size===2744&&b.size===expectedBase.size,"Earlier baseline size");for(const [k,w] of expectedBase)assert(b.get(k)?.surface===w,`Baseline mismatch ${k}`);
 assert(effective.length===54&&effective.filter(r=>r.id.startsWith("gt")).length===10,"Corpus shape");assert(effective.every((r,i)=>r.id===baseline[i].id&&r.L===baseline[i].L),"Identity or unlock change");
 const rows=["reading_id,unlock_lesson,effective_line,word_position,surface,contextual_lemma_and_parse,parse_source,source_position,parse_origin,verification_status"],seen=new Set(),usedEarly=new Set(),usedLate=new Set(),counts={};let baselineReuse=0,earlierChanged=0,laterEffective=0,drepanaOverlap=0;
 for(const [index,r] of effective.entries()){const prior=baseline[index];counts[r.id]=0;for(const [i,l] of r.lines.entries())for(const [j,w] of words(l).entries()){
 const key=`${r.id}:${r.L}:${i+1}:${j+1}`;assert(!seen.has(key),`Duplicate effective ${key}`);seen.add(key);let a,origin;
 if(index>=28){a=late.get(key);usedLate.add(key);laterEffective++;origin=a?.origin;}
 else if(l!==prior.lines[i]){a=early.get(key);usedEarly.add(key);earlierChanged++;origin=a?.origin;if(late.has(key)){const alt=late.get(key);assert(r.id==="rs32"&&i===5&&alt.surface===a?.surface&&alt.parse===a?.parse,`Conflicting overlapping parse ${key}`);a=alt;usedLate.add(key);drepanaOverlap++;origin="approved Drepana revised line; agrees with earlier changed-line audit";}}
 else {a=b.get(key);baselineReuse++;origin="exact unchanged baseline line";}
 assert(a?.surface===w&&a?.parse.includes(":"),`Missing or mismatched parse ${key} ${w}`);
 rows.push([r.id,r.L,i+1,j+1,w,a.parse,a.file,a.key,origin,"aligned; final linguistic verification pending"].map(q).join(","));counts[r.id]++;
 }}
 assert(usedEarly.size===early.size&&usedLate.size===late.size,"Orphan revised records");return {csv:rows.join("\n")+"\n",stats:{readings:effective.length,gates:10,earlierBaselinePositions:b.size,effectivePositions:seen.size,baselineReuse,earlierChanged,laterEffective,drepanaOverlap,missing:0,duplicates:0,counts}};
}
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const result=assembleTokenMap(read);
if(process.argv.includes('--write'))writeFileSync(new URL('effective-token-map.csv',import.meta.url),result.csv);
else if(read('effective-token-map.csv')!==result.csv)throw Error('Committed token map differs from reproducible assembly');
console.log(JSON.stringify(result.stats,null,2));
