// Read-only structural preflight. No production or learner-state changes.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const root=dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(readFileSync(join(root,'phase-h-preflight-report.json'),'utf8'));
const data={},hashes={};
for(const [name,expected] of Object.entries(manifest.pins)){const bytes=readFileSync(join(root,name));const actual=createHash('sha1').update('blob '+bytes.length+'\\0'.replace('\\0','\0')).update(bytes).digest('hex');if(actual!==expected)throw Error('Changed input '+name+': '+actual+'; explicitly refresh the pins after review');hashes[name]=actual;data[name]=JSON.parse(bytes.toString('utf8'));}
function validate(data,hashes){
const errors=[],holds=[],check=(ok,msg)=>{if(!ok)errors.push(msg)};
const corpus=data["phase-e-effective-corpus.json"],summary=data["phase-f-consolidated-validation.json"],intro=data["introduction-register.json"],inv=data["phase-g-assessment-inventory.json"],tr=data["phase-g-translation-audit.json"];
const cr=corpus.readings,byId=new Map(cr.map(x=>[x.id,x])),f=summary.sources.flatMap(s=>{check(hashes[s.file]===s.blob,"annotation pin "+s.file);return data[s.file].readings}),g=Object.keys(data).filter(x=>x.startsWith("phase-g-reviewed-")).flatMap(x=>data[x].reviewed),tokenize=s=>s.normalize("NFC").match(/[\p{L}\p{M}]+/gu)||[];
check(cr.length===54&&byId.size===54,"corpus IDs");check(cr.reduce((n,r)=>n+r.lines.length,0)===520,"line total");check(summary.corpusBlob===hashes["phase-e-effective-corpus.json"],"corpus pin");check(summary.reconciliationBlob===hashes["phase-f-contextual-reconciliation.json"],"reconciliation pin");check(summary.introductionBlob===hashes["introduction-register.json"],"intro pin");
check(JSON.stringify(f.map(x=>x.id))===JSON.stringify(cr.map(x=>x.id)),"annotation order");check(new Set(g.map(x=>x.id)).size===54&&g.length===54&&g.every(x=>byId.has(x.id)),"assessment coverage");
// Keep the historical E–G audits intact and validate the new supplement alongside them.
const reg=data["phase-h-regulus.json"];
check(reg.id==="rs-regulus"&&reg.L===32&&!byId.has(reg.id)&&reg.lines.length===10&&reg.questions.length===10,"Regulus supplement");
byId.set(reg.id,reg);
g.push(reg);
check(reg.translations.length===reg.lines.length&&reg.translations.every(x=>x.trim()),"Regulus translations");
for(const a of reg.annotations){
  check(a.start>=1&&a.end>=a.start&&tokenize(reg.lines[a.line-1]).slice(a.start-1,a.end).join(" ")===a.surface&&a.gloss.trim(),"Regulus gloss "+a.surface);
}
holds.push("Regulus needs introduction approval, source, vocabulary, morphology and assessment review");
const integration=JSON.parse(readFileSync(join(root,"phase-h-integration-manifest.json"),"utf8"));
const ladder=integration.readings;
for(const [file,pin] of Object.entries(integration.sourcePins)){
  const bytes=readFileSync(join(root,file));
  check(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")===pin,"integration source "+file);
}
const unlocks=new Map([["rs37",35],["rs35",36],["rs38",41],["rs51",55],["rs53",55]]);
check(ladder.length===55&&ladder.every((r,n)=>r.id===intro.records[n]?.id&&intro.records[n].ordinal===n+1&&r.L===(unlocks.get(r.id)??byId.get(r.id)?.L)&&(!n||r.L>=ladder[n-1].L)),"reading order, ordinal or unlock mismatch");
for(const [step,ids] of [
  [10,["gt17","rs17"]],
  [20,["gt30","rs30","rs31"]],
  [23,["rs-regulus","rs32"]],
  [26,["rs34","rs37","rs36","rs35","gt36"]],
  [31,["rs39","rs40","rs41","rs38","rs42","gt42"]],
  [47,["rs52","gt52","ld54","ld55","rs51","rs53"]]
]){
  check(ids.every((id,i)=>ladder[step-1+i]?.id===id),"chronology at step "+step);
}
check(ladder[21]?.L===31,"Darius accompanies Alexander in XXXI");
const headings=readFileSync(join(root,"proposed-introductions-16-54.md"),"utf8").match(/^### .*$/gm)||[];
function lessonLabel(n){
  return ["","X","XX","XXX","XL","L"][Math.floor(n/10)]+["","I","II","III","IV","V","VI","VII","VIII","IX"][n%10];
}
check(headings.length===40&&ladder.slice(15).every((r,n)=>
  headings[n]===`### ${n+16} · ${r.title} (${r.id} · ${lessonLabel(r.L)})`
),"author revision headings");
const chronology=readFileSync(join(root,"phase-h-chronology.md"),"utf8").split("\n").filter(x=>/^\| \d+ \|/.test(x));
check(chronology.length===55&&ladder.every((r,n)=>chronology[n]?.startsWith("| "+(n+1)+" | "+r.title+" (`"+r.id+"`) |")),"chronology coverage");
const oppian=ladder.find(r=>r.id==="rs37");
const passage=byId.get("rs37").lines;
const support=oppian.supplementalGlosses;
check(support.map(a=>a.surface).join(" ")==="vetābat suās suōs iterum","XXXV gloss coverage");
for(const a of support){
  check(a.start===a.end&&tokenize(passage[a.line-1])[a.start-1]===a.surface&&a.gloss.trim(),"XXXV gloss "+a.surface);
}
const set=g.find(r=>r.id==="rs37");
const replacements=oppian.assessmentReplacements;
check(replacements.map(q=>q.replaces).join(",")===[3,4,9].map(i=>"rs37:candidate:"+i).join(","),"XXXVII reflexive questions");
const originalIds=new Set(g.flatMap(r=>r.questions.map(q=>q.candidateId)));
for(const q of replacements){
  const index=set.questions.findIndex(x=>x.candidateId===q.replaces);
  check(index>=0&&!!q.candidateId&&!originalIds.has(q.candidateId)&&!!passage[q.line-1],"replacement "+q.replaces);
  if(index>=0)set.questions[index]={...q,evidence:[{line:q.line,latin:passage[q.line-1]}]};
}
check(set.questions.length===12,"Oppian question count");
holds.push("Verify staged XXXV supports, replacement questions and XXXVI ordering in both editions");
const counts={readings:byId.size,lines:520+reg.lines.length,positions:0,annotations:0,noRoutine:0,conditional:0,annotate:0,questions:0,gates:0,gateQuestions:0,sourceHolds:0,approvedIntroductions:0,referenceTranslations:0};
for(const r of f){const base=byId.get(r.id);check(r.L===base.L,"lesson mismatch "+r.id);const expected=base.lines.flatMap((s,i)=>tokenize(s).map((surface,j)=>({line:i+1,position:j+1,surface})));const key=(l,p)=>l+":"+p;const seen=new Set(),covered=new Set();check(expected.length===r.positions.length,"token count "+r.id);for(let i=0;i<r.positions.length;i++){const x=r.positions[i],e=expected[i];check(!!e&&x.line===e.line&&x.position===e.position&&x.surface.normalize("NFC")===e.surface,"position "+r.id+":"+i);const k=key(x.line,x.position);check(!seen.has(k),"duplicate position "+r.id+":"+k);seen.add(k);counts.positions++;if(x.decision==="no routine gloss")counts.noRoutine++;else if(x.decision==="conditional fallback")counts.conditional++;else if(x.decision==="annotate")counts.annotate++;else errors.push("decision "+r.id+" "+x.decision);}
for(const a of r.annotations){check(Number.isInteger(a.line)&&Number.isInteger(a.start)&&Number.isInteger(a.end)&&a.start>=1&&a.end>=a.start,"span shape "+r.id);const tokens=tokenize(base.lines[a.line-1]||"");check(a.end<=tokens.length&&tokens.slice(a.start-1,a.end).join(" ").normalize("NFC")===a.surface.normalize("NFC")&&!!a.gloss.trim(),"span surface "+r.id+":"+a.line+":"+a.start);for(let p=a.start;p<=a.end;p++){const k=key(a.line,p);check(!covered.has(k)&&seen.has(k),"overlap or missing "+r.id+":"+k);covered.add(k);}counts.annotations++;}
for(const x of r.positions){const active=covered.has(key(x.line,x.position));check(x.decision==="no routine gloss"?!active:active,"annotation decision/span mismatch "+r.id+":"+x.line+":"+x.position);}
}
// Historical E–G pins remain reproducible. Grade only the selected version.
const active=new Map(byId);
const retired=new Set(["rs47","gt47"]);
for(const [id,version,size] of [["rs47","porcia-v1",12],["gt47","artemidorus-v1",10]]){
  const slot=ladder[id==="rs47"?41:42];
  const row=data[slot.corpus];
  check(slot.id===id&&slot.L===47&&slot.gate===(id==="gt47")&&slot.version===version&&slot.corpus===slot.annotations&&slot.corpus===slot.assessment,"XLVII slot "+id);
  check(row.id===id&&row.version===version&&row.L===47&&row.title===slot.title&&row.lines.length===slot.lines&&row.questions.length===size&&slot.questionCount===size,"XLVII content "+id);
  check(row.translations.length===row.lines.length&&row.translations.every(x=>x.trim()),"XLVII translation "+id);
  const used=new Set();
  for(const a of row.annotations){
    const words=tokenize(row.lines[a.line-1]||"");
    check(a.start>=1&&a.end<=words.length&&words.slice(a.start-1,a.end).join(" ")===a.surface&&a.gloss.trim(),"XLVII gloss "+a.surface);
    for(let j=a.start;j<=a.end;j++){
      const key=a.line+":"+j;
      check(!used.has(key),"XLVII overlap "+key);
      used.add(key);
    }
  }
  check(row.questions.every(q=>q.candidateId.startsWith(id+":"+version+":")&&!originalIds.has(q.candidateId)&&q.evidence.length),"XLVII version "+id);
  active.set(id,row);
  g[g.findIndex(x=>x.id===id)]=row;
}
holds.push("Review XLVII drafts, curricular coverage and migration of prior attempts before activation");
const ids=new Set();for(const r of g){const base=active.get(r.id);check(r.L===base.L,"assessment lesson "+r.id);if(r.id.startsWith("gt")){counts.gates++;counts.gateQuestions+=r.questions.length;check(r.questions.length===10,"gate count "+r.id);}for(const q of r.questions){counts.questions++;check(!ids.has(q.candidateId),"duplicate question "+q.candidateId);ids.add(q.candidateId);check(q.options.length===4&&new Set(q.options.map(x=>x.trim().toLowerCase())).size===4&&q.options.every(x=>x.trim())&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4&&!!q.prompt&&!!q.explanation,"item "+q.candidateId);const evidence=Array.isArray(q.evidence)?q.evidence:[q.evidence];for(const e of evidence)check(!!e&&base.lines[e.line-1]===e.latin,"question evidence "+q.candidateId);if(!evidence.length||q.status?.startsWith("external")){counts.sourceHolds++;holds.push(q.candidateId+" source verification");}}}
check(counts.questions===622&&counts.gates===10&&counts.gateQuestions===100,"assessment totals");check(inv.readings.reduce((n,r)=>n+r.questionRecords.length,0)===624,"inventory count");check(intro.records.length===55&&new Set(intro.records.map(r=>r.id)).size===55&&intro.records.every(x=>byId.has(x.id)),"intro coverage");counts.approvedIntroductions=intro.records.filter(r=>r.status==="author-approved assembled").length;check(counts.approvedIntroductions===15,"approved intro count");
check(tr.readings.length===54&&new Set(tr.readings.map(x=>x.id)).size===54,"translation coverage");for(const r of tr.readings){const base=byId.get(r.id);check(r.lines.length===base.lines.length,"translation line count "+r.id);for(const x of r.lines){check(base.lines[x.line-1]===x.latin,"translation anchor "+r.id+":"+x.line);if(x.referenceTranslation)counts.referenceTranslations++;}}
for(const k of ["positions","annotations","noRoutine","conditional","annotate"])check(counts[k]===summary.counts[k],"summary count "+k);
const entry=ladder[22];
check(entry.gate===false&&entry.questionCount===reg.questions.length&&entry.lines===reg.lines.length&&entry.title===reg.title&&entry.corpus==="phase-h-regulus.json"&&entry.annotations===entry.corpus&&entry.assessment===entry.corpus,"Regulus manifest");
counts.positions+=reg.lines.reduce((n,line)=>n+tokenize(line).length,0);
counts.annotations+=reg.annotations.length;
counts.referenceTranslations+=reg.translations.length;
// Keep Phase F classification totals separate from the effective span count.
for(const id of retired){
  const previous=f.find(r=>r.id===id), next=active.get(id);
  counts.lines+=next.lines.length-byId.get(id).lines.length;
  counts.annotations+=next.annotations.length-previous.annotations.length;
  counts.positions+=next.lines.reduce((n,l)=>n+tokenize(l).length,0)-previous.positions.length;
}
counts.referenceTranslations=tr.readings.filter(r=>!retired.has(r.id)).flatMap(r=>r.lines).filter(l=>l.referenceTranslation).length+reg.translations.length+Array.from(retired,id=>active.get(id).translations.length).reduce((a,b)=>a+b,0);
counts.revisedIntroductions=intro.records.filter(r=>r.status==="author revision awaiting confirmation").length;
for(const r of intro.records.filter(r=>["author-approved assembled","author revision awaiting confirmation"].includes(r.status))){
  check(Array.isArray(r.paragraphs)&&r.paragraphs.length>0&&r.paragraphs.every(p=>p.trim()),"missing introduction "+r.id);
}
const drafts=intro.records.length-counts.approvedIntroductions-counts.revisedIntroductions;
if(counts.revisedIntroductions||drafts)holds.push(`${counts.revisedIntroductions} author revisions await confirmation and ${drafts} working drafts remain`);
holds.push("Independent semantic/grammar and curricular verification pending",`${counts.lines-counts.referenceTranslations} model reference translations not prepared (optional; not automatic grading)`,"Runtime integration, browser regressions, and migration verification not executed","Release and merge require owner approval");
return {counts,errors,holds};}
const report=validate(data,hashes);console.log(JSON.stringify(report,null,2));if(report.errors.length||(process.argv.includes('--release')&&report.holds.length))process.exitCode=1;
