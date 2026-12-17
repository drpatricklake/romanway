// Phase D provisional curriculum cross-reference, not automatic gloss or assessment authorization.
import {readFileSync,writeFileSync} from 'node:fs';
function audit(read){
 const source=JSON.parse(read("phase-d-vocabulary-source.json")),curr=JSON.parse(read("phase-d-curricular-evidence.json")),corpus=JSON.parse(read("effective-corpus.json")).readings;
 const normalize=s=>s.normalize("NFC").toLowerCase().trim(),fold=s=>normalize(s).normalize("NFD").replace(/\p{M}/gu,"");
 const alias={"ab":"ā","ex":"ē","nec":"neque","estō":"sum","aliquid":"aliquis","aliquī":"aliquis","ego+cum":"ego","tū+cum":"tū","sē+cum":"sē","litterae":"littera","cēterī":"cēterus","spolia":"spolium","īnferī":"īnferus","pūblicum":"pūblicus","factum":"factum","malum":"malum"};
 const index=new Map(),bare=new Map(),undated=new Map();
 const add=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
 for(const row of source.rows){const m=row.entry.trim().match(/^(\p{L}+)(.*)$/u);if(!m)continue;const tail=m[2].trim();if(tail&&!/^[,(]/.test(tail))continue;const k=normalize(m[1]);if(row.lessons.length){add(index,k,row);add(bare,fold(k),row);}else add(undated,fold(k),row);}
 const annotation=new Map();for(const ev of curr.evidence)for(const [lemma,surface,meaning] of ev.entries)add(annotation,fold(lemma),{L:ev.L,ref:ev.ref,surface,meaning});
 const multi=(lemma,p,surface,rows)=>{
  const s=p.toLowerCase(),l=fold(lemma);
  if(l==="in")return {L:/prep.?a\b|prep.*acc/.test(s)?5:/prep.?b\b|prep.*abl/.test(s)?1:null,reason:"workbook I:525 gives 1,5 without mapping; place/motion formal V; lexical occurrence from I"};
  if(l==="qui")return {L:/interrog/.test(s)?22:/relativ|relative|antecedent/.test(s)?21:21,reason:"relative XXI; interrogative adjective XXII; other use check"};
  if(l==="quis"){if(/indef/.test(s))return {L:41,reason:"indefinite XLI"};if(/interrog/.test(s))return {L:22,reason:"interrogative XXII"};return {L:null,reason:"interrogative vs indefinite sense not explicit"};}
  if(l==="cum"){if(/prep/.test(s))return {L:6,reason:"preposition VI"};if(/conj|temporal|causal|concessive/.test(s))return {L:50,reason:"cum clauses L; earlier temporal/approved preview separate"};return {L:null,reason:"preposition vs conjunction needs context"};}
  if(l==="ne"){if(/fear/.test(s))return {L:51,reason:"fear LI"};if(/indirect.command/.test(s))return {L:48,reason:"negative indirect command XLVIII"};if(/hortat|prohibit/.test(s))return {L:46,reason:"hortatory/prohibition XLVI"};if(/wish/.test(s))return {L:54,reason:"wish LIV"};if(/purpose/.test(s))return {L:44,reason:"negative purpose XLIV"};return {L:null,reason:"nē construction sense not explicit"};}
  if(l==="ut"){if(/fear/.test(s))return {L:51,reason:"negative fear LI"};if(/indirect.command/.test(s))return {L:48,reason:"indirect command XLVIII"};if(/purpose|result/.test(s))return {L:44,reason:"purpose/result XLIV"};if(/comparison/.test(s))return {L:56,reason:"as/like LVI"};return {L:null,reason:"ut sense requires clause review"};}
  if(l==="sum"&&fold(surface)==="est")return {L:1,reason:"est explicitly I"};
  return null;
 };
 const flags=(p,lemma,surface,L)=>{
  const t=p.toLowerCase(),f=[];const add=(lesson,name)=>{if(L<lesson&&!f.some(x=>x.lesson===lesson&&x.construction===name))f.push({lesson,construction:name});};
  if(/deponent|\bdep\b|semi-dep/.test(t))add(49,"deponent/semi-deponent");
  if(/gerundiv|gerund\b/.test(t))add(55,"gerund/gerundive");
  if(/abl[. -]?abs|ablative absolute/.test(t))add(29,"ablative absolute");
  if(/counterfactual|contrary.to.fact|\bwish\b|\bpotential\b/.test(t))add(54,"contrary-to-fact/wish/potential");
  if(/characteristic|qu[iī]n/.test(t)||fold(lemma)==="quin")add(56,"quīn/characteristic");
  if(/indirect.command/.test(t))add(48,"indirect command");
  if(/fear\.conj|fear clause/.test(t))add(51,"fear clause");
  if(/purpose\.conj|result\.conj|purpose clause|result clause/.test(t))add(44,"purpose/result clause");
  if(/indirect.question|deliberative/.test(t))add(43,"indirect question/deliberative");
  if(/hortator|prohibition/.test(t))add(46,"hortatory/prohibition");
  if(/subj|subjunctive/.test(t)){add(43,"subjunctive");if(/plup|perfect|perf[. ]/.test(t))add(45,"perfect/pluperfect subjunctive");}
  if(/futperf|future perfect/.test(t))add(11,"perfect system; conditional use separately review");
  if(/fap|pap|ppp|participle/.test(t)&&!/aux|perf.pass/.test(t))add(26,"participle (perfect passive auxiliaries require clause-level distinction)");
  if(/\baci\b|indirect statement/.test(t))add(39,"indirect statement");
  if(/partitive/.test(t))add(35,"partitive genitive");
  if(/comp\.|comparative|superl|superlative/.test(t))add(31,"comparison");
  if(/indecl.num|numeral/.test(t))add(34,"numerals");
  if(/reflex/.test(t))add(37,"reflexives");
  if(/relative pronoun|relative clause/.test(t)||fold(lemma)==="qui"&&!/interrog/.test(t))add(21,"relative pronoun");
  if(/interrogative pronoun|interrogative adjective/.test(t)||fold(lemma)==="quis"&&/interrog/.test(t))add(22,"interrogative pronoun/adjective");
  if(/personal pronoun/.test(t)||["ego","tu","nos","vos"].includes(fold(lemma)))add(9,"personal pronouns");
  if(/locative|loc\./.test(t))add(40,"locative (earlier glossed place expressions separate)");
  if(/future.imp|future imperative/.test(t))add(38,"future imperative — exact textbook coverage needs review");
  if(/perf.act|perf act|plup.act|plup act/.test(t)&&!/subj|inf|part/.test(t))add(11,"perfect-system active");
  if(/perfect passive|perf.pass/.test(t)&&!/inf|subj/.test(t))add(12,"perfect-system passive");
  if(/pres.pass|pres pass|impf.pass|fut.pass/.test(t)&&!/inf/.test(t))add(8,"present-system passive (conjugation threshold separate)");
  if(/perf.act.inf|perf.pass.inf|fut.act.inf|future active infinitive|pres.pass.inf/.test(t))add(38,"advanced infinitive");
  if(["volo","nolo","malo"].includes(fold(lemma)))add(46,"volō/nōlō/mālō");
  if(fold(lemma)==="fero")add(48,"ferō");
  if(fold(lemma)==="eo")add(40,"eō");
  if(fold(lemma)==="fio")add(49,"fīō");
  return f;
 };
 const rows=read("effective-token-map.csv").trimEnd().split("\n").slice(1).map(l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')));
 const expected=new Map();for(const r of corpus)for(const [i,l] of r.lines.entries())for(const [j,w] of (l.match(/\p{L}+/gu)??[]).entries())expected.set(`${r.id}:${r.L}:${i+1}:${j+1}`,w);
 const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"', out=["reading_id,unlock_lesson,line,word_position,surface,contextual_parse,lookup_lemma,formal_list_status,formal_lesson,match_kind,source_rows,sense_note,prior_annotation_status,annotation_evidence,grammar_preview_flags,pedagogical_queue"];
 const stats={},per={},seen=new Set(),exceptions={};let annotated=0,preview=0,aliases=0;
 for(const f of rows){const [id,lesson,line,pos,surface,parse]=f,L=+lesson,key=f.slice(0,4).join(":");if(seen.has(key)||expected.get(key)!==surface)throw Error("Position mismatch "+key);seen.add(key);
 let original=normalize(parse.split(":")[0]),lemma=alias[original]??original; if(/\+(que|ve)$/.test(lemma))lemma=lemma.replace(/\+(que|ve)$/,""); if(lemma!==original)aliases++;
 let candidates=index.get(lemma)??[],kind=candidates.length?"exact lemma":"";if(!candidates.length){candidates=bare.get(fold(lemma))??[];if(candidates.length)kind="quantity-insensitive candidate";}
 let n=null,note="",status;const m=multi(lemma,parse.split(":").slice(1).join(":"),surface,candidates);
 if(candidates.length){const unique=[...new Set(candidates.flatMap(x=>x.lessons))];if(m){n=m.L;note=m.reason;}else if(unique.length===1)n=unique[0];else{note="multiple numbered entries; sense/lesson adjudication needed";}if(n===null)status="sense/lesson review";else if(kind==="quantity-insensitive candidate"&&new Set(candidates.map(x=>normalize(x.entry.match(/^\p{L}+/u)?.[0]??""))).size>1)status="quantity/homograph review";else status=n<=L?"assigned by unlock lesson":"assigned later";}
 else {const notes=undated.get(fold(lemma))??[];status=notes.length?"undated workbook note only":"no numbered headword match";candidates=notes;note="not proof of unfamiliarity";}
 const ev=(annotation.get(fold(lemma))??[]).filter(x=>x.L<=L);let evStatus=ev.length?(ev.some(x=>x.L<L)?"earlier annotated evidence":"same-lesson annotated evidence; completion conditional"):"not yet checked exhaustively";if(ev.length)annotated++;
 const g=flags(parse.split(":").slice(1).join(":"),lemma,surface,L);if(g.length)preview++;
 const queue=g.length?"construction/preview review; do not auto-grade":status==="assigned by unlock lesson"?"lexically assigned; verify sense and form before pruning":ev.length?"prior encounter candidate; verify contextual transfer":"lexical/annotation review; retain support pending verification";
 stats[status]=(stats[status]??0)+1;per[id]??={};per[id][status]=(per[id][status]??0)+1;if(status!=="assigned by unlock lesson"){exceptions[lemma]??={count:0,statuses:{},earliestUnlock:L};exceptions[lemma].count++;exceptions[lemma].statuses[status]=(exceptions[lemma].statuses[status]??0)+1;exceptions[lemma].earliestUnlock=Math.min(exceptions[lemma].earliestUnlock,L);}
 out.push([id,L,line,pos,surface,parse,lemma,status,n,kind,candidates.map(x=>`${x.tab}:${x.row} [${x.entry}]`).join(" | "),note,evStatus,ev.map(x=>`L${x.L} ${x.surface}: ${x.meaning}; ${x.ref}`).join(" | "),g.map(x=>`${x.construction} (L${x.lesson})`).join(" | "),queue].map(q).join(","));
 }
 if(seen.size!==expected.size)throw Error("Missing positions");
 return {csv:out.join("\n")+"\n",summary:{positions:seen.size,formalStatus:stats,annotationEvidencePositions:annotated,explicitPreviewFlagPositions:preview,normalizedAliasOccurrences:aliases,distinctExceptionLemmas:Object.keys(exceptions).length,perReading:per,exceptions:Object.entries(exceptions).map(([lemma,x])=>({lemma,...x})).sort((a,b)=>b.count-a.count||a.lemma.localeCompare(b.lemma))}};
}
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
function reviewAudit(result){
 const parseCSV=l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"'));
 const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
 const lines=result.csv.trimEnd().split("\n"),header=lines.shift(),rows=lines.map(parseCSV);
 const formalStatus={},perReading={},exceptions={};let explicitPreviewFlagPositions=0,annotationEvidencePositions=0,corrections=0,subjectFalsePositives=0;
 const fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 const manualQuis=new Set(["rs21:5","rs22:4","rs22:6","gt24:3","gt24:13"]);
 for(const f of rows){
 const [id,Ls,line,pos,surface,parse,lemma]=f,L=+Ls,p=parse.slice(parse.indexOf(":")+1).toLowerCase(),k=fold(lemma);
 if(f.length!==16)throw Error("Invalid row");
 const prev=f.slice(7,16).join("\u0000");
 const assign=(n,note)=>{f[7]=n<=L?"assigned by unlock lesson":"assigned later";f[8]=String(n);f[11]=note;};
 if(k==="in"&&f[10].includes("Volume I:525"))assign(5,"Workbook lists I and V without allocating the senses; conservatively use V for this cross-reference; formal place/motion V.");
 if(k==="graecus"&&f[7]==="sense/lesson review")assign(11,"Substantival Greek explicitly listed XI; adjective VII; earlier exact annotated Greek in V, and adjective-as-noun grammar VII.");
 if(k==="amicus"&&f[7]==="sense/lesson review")assign(6,"Contextually reviewed noun 'friend' (VI), not adjective 'friendly' (XX).");
 if(k==="quis"&&f[7]==="sense/lesson review"&&manualQuis.has(`${id}:${line}`))assign(22,"Contextually verified direct interrogative; indefinite sense XLI distinct.");
 if(k==="ut"&&f[7]==="sense/lesson review")assign(56,"Contextually verified indicative 'as' in attributed/reported narrative; workbook's indicative as/like LVI.");
 if(k==="adeo"&&id==="rs17"&&line==="9"&&surface==="adībant")assign(40,"Verb adīre 'go to/consult', XL; not degree adverb XLIV.");
 if(k==="ubi"&&f[7]==="sense/lesson review"){
  if(/temporal/.test(p))assign(14,"Temporal conjunction 'when', XIV.");
  else if(/interrog|relative/.test(p))assign(1,"Locative adverb 'where' assigned I; interrogative/relative use revisited XXII.");
 }
 if(k==="quo"&&f[7]==="sense/lesson review")assign(22,"Same directional adverb gloss in XXII and XL; earlier assignment XXII.");
 let flags=f[14]?f[14].split(" | "):[];
 const trueSubj=/(?:\bsubj(?:unctive)?\b|subjunctive|\b(?:pres|impf|perf|plup|fut)\.?subj\b)/.test(p);
 if(!trueSubj&&flags.includes("subjunctive (L43)")){flags=flags.filter(x=>x!=="subjunctive (L43)"&&x!=="perfect/pluperfect subjunctive (L45)");subjectFalsePositives++;}
 if(trueSubj&&!/\b(?:plup|perf|pluperfect|perfect)\b/.test(p))flags=flags.filter(x=>x!=="perfect/pluperfect subjunctive (L45)");
 if(k==="quis"&&manualQuis.has(`${id}:${line}`)&&L<22&&!flags.includes("interrogative pronoun/adjective (L22)"))flags.push("interrogative pronoun/adjective (L22)");
 f[14]=flags.join(" | ");
 const ev=!!f[13];
 f[15]=flags.length?"construction/preview review; do not auto-grade":f[7]==="assigned by unlock lesson"?"lexically assigned; verify sense and form before pruning":ev?"prior encounter candidate; verify contextual transfer":"lexical/annotation review; retain support pending verification";
 if(prev!==f.slice(7,16).join("\u0000"))corrections++;
 formalStatus[f[7]]=(formalStatus[f[7]]??0)+1;perReading[id]??={};perReading[id][f[7]]=(perReading[id][f[7]]??0)+1;
 if(f[7]!=="assigned by unlock lesson"){exceptions[lemma]??={count:0,statuses:{},earliestUnlock:L};const x=exceptions[lemma];x.count++;x.statuses[f[7]]=(x.statuses[f[7]]??0)+1;x.earliestUnlock=Math.min(x.earliestUnlock,L);}
 if(flags.length)explicitPreviewFlagPositions++;if(ev)annotationEvidencePositions++;
 }
 return {csv:[header,...rows.map(f=>f.map(q).join(","))].join("\n")+"\n",summary:{...result.summary,formalStatus,annotationEvidencePositions,explicitPreviewFlagPositions,distinctExceptionLemmas:Object.keys(exceptions).length,perReading,exceptions:Object.entries(exceptions).map(([lemma,x])=>({lemma,...x})).sort((a,b)=>b.count-a.count||a.lemma.localeCompare(b.lemma)),reviewCorrections:corrections,subjectFalsePositivesRemoved:subjectFalsePositives}};
}
function finalizeGrammarFlags(result){
 const f=l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"'));
 const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
 const lines=result.csv.trimEnd().split("\n"),header=lines.shift(),rows=lines.map(f);let removed=0,flagCount=0,assignedFlagged=0;
 for(const x of rows){
   const p=x[5].slice(x[5].indexOf(":")+1).toLowerCase(),flags=x[14]?x[14].split(" | "):[];
   const mood=/subjunctive|\b(?:pres|impf|perf|plup|fut|present|imperfect|perfect|pluperfect)(?:[. -]?(?:act|pass|dep|active|passive))*[. -]?subj\b/.test(p);
   if(!mood&&flags.includes("subjunctive (L43)")){x[14]=flags.filter(z=>z!=="subjunctive (L43)"&&z!=="perfect/pluperfect subjunctive (L45)").join(" | ");removed++;}
   x[15]=x[14]?"construction/preview review; do not auto-grade":x[7]==="assigned by unlock lesson"?"lexically assigned; verify sense and form before pruning":x[13]?"prior encounter candidate; verify contextual transfer":"lexical/annotation review; retain support pending verification";
   if(x[14]){flagCount++;if(x[7]==="assigned by unlock lesson")assignedFlagged++;}
 }
 return {csv:[header,...rows.map(x=>x.map(q).join(","))].join("\n")+"\n",summary:{...result.summary,explicitPreviewFlagPositions:flagCount,assignedPreviewFlagPositions:assignedFlagged,additionalAbbreviatedSubjectFalseFlagsRemoved:removed}};
}
const result=finalizeGrammarFlags(reviewAudit(audit(read)));
if(process.argv.includes('--write')){writeFileSync(new URL('phase-d-token-vocabulary-audit.csv',import.meta.url),result.csv);writeFileSync(new URL('phase-d-vocabulary-summary.json',import.meta.url),JSON.stringify(result.summary,null,2)+'\n');}else if(read('phase-d-token-vocabulary-audit.csv')!==result.csv)throw Error('Audit map differs');
console.log(JSON.stringify({positions:result.summary.positions,formalStatus:result.summary.formalStatus},null,2));
