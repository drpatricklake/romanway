// Phase C deterministic text/metadata/provenance validation; no runtime writes.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
function validateCorpus(read){
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const j=n=>JSON.parse(read(n));
 const base=j("working-corpus.json"),eff=j("effective-corpus.json");
 const names=[...Array.from({length:5},(_,i)=>`contextual-review-batch-0${i+2}.json`),...Array.from({length:4},(_,i)=>`effective-text-overlay-batch-${String(i+7).padStart(2,"0")}.json`)];
 const os=names.map(j);
 const map=new Map(base.readings.map(r=>[r.id,{id:r.id,L:r.L,title:r.title,sub:r.sub,lines:r.lines.slice(),source:"working-corpus.json"}]));
 const touched=new Set();
 const apply=(id,r,source)=>{const a=map.get(id);assert(a&&!touched.has(id),"Duplicate or missing "+id);touched.add(id);if(r.baselineLines)assert(JSON.stringify(a.lines)===JSON.stringify(r.baselineLines),"Baseline mismatch "+id);a.lines=(r.proposedLines??r.effectiveLines??r.lines).slice();a.title=r.effectiveTitle??r.title??a.title;a.sub=r.effectiveSource??(typeof r.source==="string"?r.source:r.sub??a.sub);a.source=source;for(const k of ["editorialReflection","optionalAuthenticComparison"])if(r[k])a[k]=r[k];};
 for(const [id,r] of Object.entries(os[0].earlierApproved))apply(id,r,names[0]+"#earlierApproved");
 for(const [i,o] of os.entries())for(const [id,r] of Object.entries(o.records))apply(id,r,names[i]);
 assert(touched.size===54,"Overlay coverage");
 const gate=os[0].records.gt10.pendingAuthorDecision;for(const p of [gate.line3,gate.line5]){const a=map.get("gt10"),i=a.lines.indexOf(p.before);assert(i>=0,"Gate I patch precondition");a.lines[i]=p.after;}
 const shield=os[1].records.rs16.pendingSourceFidelityEdit;map.get("rs16").lines[3]=shield.line4;map.get("rs16").lines[7]=shield.line8;
 const d=os[5].drepanaOverride,a=map.get(d.id);assert(a.lines[d.line-1]===d.old,"Drepana precondition");a.lines[d.line-1]=d.approved;
 map.get("rs32").sub="Adapted from Cicero, de Natura Deorum 2.3.7, and Valerius Maximus 1.4.3 (epitome tradition; edition verification pending)";
 map.get("rs22").sub="Adapted from Livy, ab Urbe Condita 1.56, 1.60";
 const expected=[...map.values()];assert(eff.readings.length===54,"Effective size");
 for(const [i,a] of expected.entries()){const b=eff.readings[i];for(const k of ["id","L","title","sub","lines","editorialReflection","optionalAuthenticComparison"])assert(JSON.stringify(a[k])===JSON.stringify(b[k]),`Overlay mismatch ${a.id}:${k}`);assert(a.source===b.textSource,"Text provenance "+a.id);}
 for(const [id,n] of [["rs13",1],["gt57",3]])assert(JSON.stringify(map.get(id).lines.slice(-n))===JSON.stringify(base.readings.find(x=>x.id===id).lines.slice(-n)),"Protected ending "+id);
 for(const [id,needle] of [["rs7","fēmina Hectoris"],["rs15","multa verba habēbat"],["rs16","rapere"],["rs21","noc"],["rs31","vestem suam super corpus rēgis posuit"],["rs32","Sī edere nōlunt"],["gt10","Allectōn"],["gt52","Nōs vigilēs nōn cantāvimus; labōrāvimus."]])assert(map.get(id).lines.join(" ").includes(needle),"Protected expression "+id);
 return {readings:expected.length,lines:expected.reduce((n,r)=>n+r.lines.length,0),positions:expected.reduce((n,r)=>n+r.lines.join(" ").match(/\p{L}+/gu).length,0),gateCount:expected.filter(x=>x.id.startsWith("gt")).length,sourceFiles:names.length,exactTextAndMetadataMatch:true};
}
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const eff=JSON.parse(read('effective-corpus.json'));
const blob=name=>{const b=Buffer.from(read(name),'utf8');return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
if(blob('working-corpus.json')!==eff.baselineBlob)throw Error('Baseline blob drift');
for(const [name,sha] of Object.entries(eff.sourceBlobs))if(blob(name)!==sha)throw Error('Overlay blob drift: '+name);
console.log(JSON.stringify(validateCorpus(read),null,2));
