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
const ladder=JSON.parse(readFileSync(join(root,"phase-h-integration-manifest.json"),"utf8")).readings;
check(ladder.length===54&&ladder.every((r,n)=>r.id===intro.records[n]?.id&&intro.records[n].ordinal===n+1&&r.L===byId.get(r.id)?.L),"reading order, ordinal or unlock mismatch");
check(ladder.slice(24,29).map(r=>r.id).join(",")==="rs34,rs37,rs36,rs35,gt36","Cannae to Carthage chronology");
holds.push("Confirm unlock policy for reordered steps 26–29 before activation");
const counts={readings:cr.length,lines:520,positions:0,annotations:0,noRoutine:0,conditional:0,annotate:0,questions:0,gates:0,gateQuestions:0,sourceHolds:0,approvedIntroductions:0,referenceTranslations:0};
for(const r of f){const base=byId.get(r.id);check(r.L===base.L,"lesson mismatch "+r.id);const expected=base.lines.flatMap((s,i)=>tokenize(s).map((surface,j)=>({line:i+1,position:j+1,surface})));const key=(l,p)=>l+":"+p;const seen=new Set(),covered=new Set();check(expected.length===r.positions.length,"token count "+r.id);for(let i=0;i<r.positions.length;i++){const x=r.positions[i],e=expected[i];check(!!e&&x.line===e.line&&x.position===e.position&&x.surface.normalize("NFC")===e.surface,"position "+r.id+":"+i);const k=key(x.line,x.position);check(!seen.has(k),"duplicate position "+r.id+":"+k);seen.add(k);counts.positions++;if(x.decision==="no routine gloss")counts.noRoutine++;else if(x.decision==="conditional fallback")counts.conditional++;else if(x.decision==="annotate")counts.annotate++;else errors.push("decision "+r.id+" "+x.decision);}
for(const a of r.annotations){check(Number.isInteger(a.line)&&Number.isInteger(a.start)&&Number.isInteger(a.end)&&a.start>=1&&a.end>=a.start,"span shape "+r.id);const tokens=tokenize(base.lines[a.line-1]||"");check(a.end<=tokens.length&&tokens.slice(a.start-1,a.end).join(" ").normalize("NFC")===a.surface.normalize("NFC")&&!!a.gloss.trim(),"span surface "+r.id+":"+a.line+":"+a.start);for(let p=a.start;p<=a.end;p++){const k=key(a.line,p);check(!covered.has(k)&&seen.has(k),"overlap or missing "+r.id+":"+k);covered.add(k);}counts.annotations++;}
for(const x of r.positions){const active=covered.has(key(x.line,x.position));check(x.decision==="no routine gloss"?!active:active,"annotation decision/span mismatch "+r.id+":"+x.line+":"+x.position);}
}
const ids=new Set();for(const r of g){const base=byId.get(r.id);check(r.L===base.L,"assessment lesson "+r.id);if(r.id.startsWith("gt")){counts.gates++;counts.gateQuestions+=r.questions.length;check(r.questions.length===10,"gate count "+r.id);}for(const q of r.questions){counts.questions++;check(!ids.has(q.candidateId),"duplicate question "+q.candidateId);ids.add(q.candidateId);check(q.options.length===4&&new Set(q.options.map(x=>x.trim().toLowerCase())).size===4&&q.options.every(x=>x.trim())&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4&&!!q.prompt&&!!q.explanation,"item "+q.candidateId);const evidence=Array.isArray(q.evidence)?q.evidence:[q.evidence];for(const e of evidence)check(!!e&&base.lines[e.line-1]===e.latin,"question evidence "+q.candidateId);if(!evidence.length||q.status?.startsWith("external")){counts.sourceHolds++;holds.push(q.candidateId+" source verification");}}}
check(counts.questions===612&&counts.gates===10&&counts.gateQuestions===100,"assessment totals");check(inv.readings.reduce((n,r)=>n+r.questionRecords.length,0)===624,"inventory count");check(intro.records.length===54&&new Set(intro.records.map(r=>r.id)).size===54&&intro.records.every(x=>byId.has(x.id)),"intro coverage");counts.approvedIntroductions=intro.records.filter(r=>r.status==="author-approved assembled").length;check(counts.approvedIntroductions===15,"approved intro count");
check(tr.readings.length===54&&new Set(tr.readings.map(x=>x.id)).size===54,"translation coverage");for(const r of tr.readings){const base=byId.get(r.id);check(r.lines.length===base.lines.length,"translation line count "+r.id);for(const x of r.lines){check(base.lines[x.line-1]===x.latin,"translation anchor "+r.id+":"+x.line);if(x.referenceTranslation)counts.referenceTranslations++;}}
for(const k of ["positions","annotations","noRoutine","conditional","annotate"])check(counts[k]===summary.counts[k],"summary count "+k);
counts.revisedIntroductions=intro.records.filter(r=>r.status==="author revision awaiting confirmation").length;
for(const r of intro.records.filter(r=>["author-approved assembled","author revision awaiting confirmation"].includes(r.status))){
  check(Array.isArray(r.paragraphs)&&r.paragraphs.length>0&&r.paragraphs.every(p=>p.trim()),"missing introduction "+r.id);
}
const drafts=intro.records.length-counts.approvedIntroductions-counts.revisedIntroductions;
if(counts.revisedIntroductions||drafts)holds.push(`${counts.revisedIntroductions} author revisions await confirmation and ${drafts} working drafts remain`);
holds.push("Independent semantic/grammar and curricular verification pending","504 model reference translations not prepared (optional; not automatic grading)","Runtime integration, browser regressions, and migration verification not executed","Release and merge require owner approval");
return {counts,errors,holds};}
const report=validate(data,hashes);console.log(JSON.stringify(report,null,2));if(report.errors.length||(process.argv.includes('--release')&&report.holds.length))process.exitCode=1;
