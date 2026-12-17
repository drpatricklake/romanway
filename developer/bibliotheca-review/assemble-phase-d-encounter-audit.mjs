// Phase D second pass: source-linked encounter and provisional class/precondition evidence; no runtime writes.
import {readFileSync,writeFileSync} from 'node:fs';
function assembleEncounterAudit(read){
 const j=n=>JSON.parse(read(n)),fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim(),norm=s=>s.normalize("NFC").toLowerCase().trim();
 const parse=l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"'));
 const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"',source=j("phase-d-vocabulary-source.json"),old=j("phase-d-curricular-evidence.json"),extra=j("phase-d-additional-annotation-evidence.json"),corpus=j("effective-corpus.json").readings;
 const rows=read("phase-d-token-vocabulary-audit.csv").trimEnd().split("\n").slice(1).map(parse),rank=new Map(corpus.map((r,i)=>[r.id,i+1])),expected=new Map();
 for(const r of corpus)for(const [i,l] of r.lines.entries())for(const [k,w] of l.match(/\p{L}+/gu).entries())expected.set(`${r.id}:${r.L}:${i+1}:${k+1}`,w);
 const add=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
 const core=new Map(),lex=new Map();
 for(const g of [...old.evidence,...extra.entries])for(const [lemma,form,sense] of g.entries)add(core,fold(lemma),{L:g.L,ref:g.ref,form,sense});
 for(const s of source.rows){if(!s.lessons.length)continue;const m=s.entry.trim().match(/^(\p{L}+)(.*)$/u);if(m&&(!m[2].trim()||/^[,(]/.test(m[2].trim())))add(lex,norm(m[1]),s);}
 // Manual class inventory for non-workbook or ambiguous high-priority early lexemes.
 // These are grammatical classifications, not claims about textbook vocabulary assignment.
 const manual=new Map();
 const register=(cls,words)=>{for(const w of words.split(" "))if(w)manual.set(norm(w),cls);};
 register("n3mf","Hector Achillēs Ulixēs Iuppiter Dīdō pāstor Tiberis ovis mulier sacerdōs anus? victrīx sors Coclēs famēs honor dictātor rūpēs lanx rēx urbs pater māter frāter soror mīles hostis dux cīvis mōns amor clāmor virtūs arx senex prīnceps");
 register("n3n","fulmen corpus agmen ancīle nōmen tempus pondus opus flūmen");
 register("n4","genū manus domus exercitus senātus impetus cāsus");
 register("n5","diēs spēs rēs");
 register("irregular-noun","vās bōs vīs");
 register("n1","Trōia Troia Andromacha galea rēgia Lāvīnia fūria lupa Acca Lārentia Numa nympha Ēgeria pestilentia sponsa pugna statua toga dictātūra āla angustiae Cloelia Rācilia");
 register("n2","Priamus marītus saccus Aeolus Zephyrus Iarbās? Gaetūlī Trōiānus Mercurius Nīsus Euryalus Rutulī Latium Latīnus Turnus Faustulus Rōmulus Remus Līvius Pompilius Sabīnī Iānus scūtum Mamurius faber Saliī Tarquinius fātum pretium Capitōlium cōnsultum Horātiī Tullus Mettius Fufētius Cūriātiī Horātius Cūriātius sponsus spolium dolus Gabī Gabīnus papāver? baculum respōnsum mandātum Brūtus Iāniculum Porsenna? Etrūscus Mūcius Aequī Lūcius Quīnctius Cincinnātus Mānlius sonus somnus Camillus");
 register("adj12","Graecus Rōmānus Trōiānus Latīnus Albānus Gabīnus Etrūscus īrātus ligneus aureus cavus plēnus ūnicus togātus tacitus sacer meus tuus noster vester suus");
 register("adj3","memor imprūdēns commūnis mortālis agrestis");
 register("v1","lacrimō reportō illūstrō lactō nārrō creō cessō sēparō rēgnō aegrōtō trānō celebrō abdicō excitō");
 register("v2","stupeō retineō");
 register("v3","condō distinguō comburō dēcutiō dīmittō redūcō colō intendō induō expōnō remittō dēiciō?");
 register("v3io","sufficiō dēiciō");
 register("v4","dēsiliō");
 register("v3","ēducō? prōferō?");manual.delete("ēducō?");manual.delete("prōferō?");register("v1","ēducō");
 register("dep","ōsculor complector");
 register("irregular-verb","absum prōferō eō ferō volō nōlō mālō fīō sum possum inquam");
 // Remove uncertain entries rather than assigning a guessed declension.
 for(const k of [...manual.keys()])if(k.endsWith("?"))manual.delete(k);
 const classFromRow=s=>{
 const e=s.entry.trim(),m=e.match(/^(\p{L}+)/u);if(!m)return null;const h=m[1],parts=e.split(",").map(x=>x.trim());
 if(/\(1\)/.test(e))return "v1";if(/\(4\)/.test(e))return "v4";
 if(parts.length>=3&&!/\b[fm n]\.(?:\s|$)/.test(e)){
  const inf=parts[1].match(/^\p{L}+/u)?.[0]??"";
  if(/(?:ārī|ērī|īrī)$/.test(inf)||/(?:or|ior)$/.test(h)&&/ī$/.test(inf))return "dep";
  if(/āre$/.test(inf)||h==="dō"&&inf==="dare")return "v1";
  if(/ēre$/.test(inf))return "v2";
  if(/īre$/.test(inf))return "v4";
  if(/ere$/.test(inf))return /iō$/.test(h)?"v3io":"v3";
 }
 if(/\b[fm n]\.(?:\s|$)/.test(e)&&parts.length>=2){
 const gen=parts[1].replace(/\(gen\.\)\s*/i,"").split(/\s+/)[0];
 if(/(?:ae|ārum)$/.test(gen))return "n1";
 if(/(?:ī|ōrum)$/.test(gen))return "n2";
 if(/(?:ūs|uum)$/.test(gen))return "n4";
 if(/(?:eī|ēī|ērum)$/.test(gen))return "n5";
 if(/(?:is|ium|um)$/.test(gen))return /\bn\.(?:\s|$)/.test(e)?"n3n":"n3mf";
 }
 if(parts.length>=2&&/^(?:-a|-er|.*a)$/.test(parts[1])&&parts.length>=3&&/um$/.test(parts[2]))return "adj12";
 return null;
 };
 const isVerb=p=>/(?:pres|impf|fut|perf|plup|present|imperfect|perfect|pluperfect|infinitive|gerundiv|\bPPP\b|\bPAP\b|\bFAP\b|\bimpv\b|\bimp\.)/i.test(p)&&!/(?:^|\s)(?:nom|acc|gen|dat|abl)\b.*(?:subject|object|modifier)/i.test(p);
 const classesFor=(lemma,p)=>{
 const v=isVerb(p);const a=lex.get(norm(lemma))??[];const choices=[...new Set(a.map(classFromRow).filter(Boolean))].filter(c=>v?c.startsWith("v")||c==="dep":!c.startsWith("v")&&c!=="dep");
 if(choices.length===1)return {class:choices[0],basis:a.filter(x=>classFromRow(x)===choices[0]).map(x=>`${x.tab}:${x.row}`).join("|")};
 const c=manual.get(norm(lemma));if(c)return {class:c,basis:"editorial grammatical class inventory; verify quantities/forms in E"};
 return {class:"",basis:choices.length?"multiple class candidates":"class not determined"};
 };
 const optionalGloss=new Map();
 const b1=read("contextual-review-batch-01.md");
 const b2=j("contextual-review-batch-02.json");
 for(const [i,id] of ["rs7","rs8","rs6"].entries()){
 const start=b1.indexOf("## "+id+" "),end=b1.indexOf("\n## ",start+1),section=b1.slice(start,end<0?undefined:end);
 const m=section.match(/Provisional surface gloss map[^\n]*:\n([^\n]+)/);
 if(!m)continue;const removed=new Set((b2.earlierApproved[id]?.removeGloss??[]).map(fold));
 for(const item of m[1].split("; ")){const z=item.split(" → ");if(z.length!==2||removed.has(fold(z[0]))||!/^\p{L}+$/u.test(z[0]))continue;add(optionalGloss,`${id}:${fold(z[0])}`,{source:"contextual-review-batch-01.md (provisional)",meaning:z[1]});}
 }
 for(const [id,r] of Object.entries(b2.records))for(const [surface,v] of Object.entries(r.gloss??{}))if(/^\p{L}+$/u.test(surface))add(optionalGloss,`${id}:${fold(surface)}`,{source:"contextual-review-batch-02.json (staged gloss)",meaning:Array.isArray(v)?v[2]:String(v)});
 const prior=new Map(),seen=new Set(),out=["reading_id,unlock_lesson,line,word_position,surface,contextual_parse,formal_lemma,formal_status,annotation_evidence_state,earliest_annotation_lesson,exact_annotated_surface,core_annotation_candidates,earlier_supplementary_occurrence,earlier_staged_gloss_evidence,morphology_class,class_evidence,prerequisite_review_flags,review_queue"];
 const stats={positions:0,coreEarlier:0,coreSame:0,coreNotRecovered:0,coreExactSurface:0,nonassignedWithCore:0,priorOptionalOccurrence:0,priorStagedGloss:0,grammarFlagged:0,newGrammarFlagged:0,grammarClassResolved:0,grammarClassUnresolvedEarly:0,perReading:{}};
 for(const x of rows){
 const [id,Ls,line,pos,surface,raw,lemma,formal]=x,L=+Ls,k=x.slice(0,4).join(":"),p=raw.slice(raw.indexOf(":")+1),lo=p.toLowerCase(),rk=rank.get(id);
 if(seen.has(k)||expected.get(k)!==surface)throw Error(k);seen.add(k);
 const evidence=(core.get(fold(lemma))??[]).filter(e=>e.L<=L).sort((a,b)=>a.L-b.L),exact=evidence.some(e=>fold(e.form)===fold(surface)),earlier=evidence.some(e=>e.L<L),state=earlier?"earlier core annotation candidate":evidence.length?"same-lesson annotation candidate; completion conditional":"no recovered annotation; exhaustive absence not established";
 if(earlier)stats.coreEarlier++;else if(evidence.length)stats.coreSame++;else stats.coreNotRecovered++;if(exact)stats.coreExactSurface++;if(evidence.length&&formal!=="assigned by unlock lesson")stats.nonassignedWithCore++;
 const preceding=(prior.get(norm(lemma))??[]).filter(v=>v.rk<rk&&v.L<=L);
 const first=preceding[0],glossed=preceding.filter(v=>optionalGloss.has(`${v.id}:${fold(v.surface)}`)).slice(0,3);
 if(first)stats.priorOptionalOccurrence++;if(glossed.length)stats.priorStagedGloss++;
 let flags=x[14]?x[14].split(" | "):[];const before=flags.length>0;
 // Earlier heuristic called locative adverbs locative case; distinguish.
 if(/locative adverb|interrogative adverb|relative adverb/i.test(p)||/^(ibi|ubi|hīc|quō)$/.test(lemma))flags=flags.filter(z=>!z.startsWith("locative ("));
 if(flags.some(z=>z.startsWith("future imperative")))flags=flags.map(z=>z.startsWith("future imperative")?"future imperative: exact formal coverage not established":z);
 const flag=(threshold,label)=>{if(L<threshold&&!flags.includes(label+` (L${threshold})`))flags.push(label+` (L${threshold})`);};
 const cl=classesFor(lemma,p);
 if(cl.class)stats.grammarClassResolved++;
 const nominal=/^(?:[NAGDBV][sp][mfn]|[NAGDBV][sp](?:\s|$)|nom\b|acc\b|gen\b|dat\b|abl\b|voc\b|loc\b)/i.test(p)&&!isVerb(p);
 if(!cl.class&&L<29&&(nominal||isVerb(p)))stats.grammarClassUnresolvedEarly++;
 if(nominal){
 if(cl.class==="n1")flag(3,"first declension");
 if(cl.class==="n2")flag(6,"second declension");
 if(cl.class==="n3mf")flag(15,"third declension masculine/feminine");
 if(cl.class==="n3n")flag(16,"third declension neuter");
 if(cl.class==="n4"||cl.class==="n5")flag(28,"fourth/fifth declension");
 if(cl.class==="adj12")flag(7,"first/second declension adjective");
 if(cl.class==="adj3")flag(20,"third declension adjective");
 if(cl.class==="irregular-noun"&&L<28)flags.push("irregular nominal form: targeted review");
 if(["is","hic","ille"].includes(lemma))flag(13,"demonstrative/pronoun declension");
 if(["īdem","ipse","iste"].includes(lemma))flag(14,"demonstrative/intensive pronoun");
 if(["alter","alius","ūnus","nūllus","sōlus","tōtus","uterque","ūllus"].includes(lemma))flag(27,"irregular -ius adjective/pronoun");
 }
 if(isVerb(p)){
 const perfect=/\b(?:perf|plup|perfect|pluperfect|futperf|future perfect)/i.test(p),pass=/pass(?:ive)?|(?:pres|impf|fut)P\d/i.test(p);
 // Perfect-system forms share endings; don't assert that a present-system chapter is prerequisite for every perfect.
 if(!perfect){if(cl.class==="v3")flag(pass?19:18,pass?"third conjugation passive":"third conjugation active");if(cl.class==="v3io")flag(25,"third conjugation -iō");if(cl.class==="v4")flag(23,"fourth conjugation");}
 if(cl.class==="dep")flag(49,"deponent verb");
 if(lemma==="fīō")flag(49,"fīō");
 if(["absum","supersum","praesum","adsum"].includes(lemma))flag(23,"compound verb (sum)");
 if(["eō","adeō","exeō","redeō","ineō","transeō","pereō","abeō"].includes(lemma))flag(40,"eō/compound");
 if(["ferō","referō","conferō","praeferō"].includes(lemma))flag(48,"ferō/compound");
 }
 // Earlier explicitly documented clause-level previews, kept even if no tag recognizes them.
 if(id==="rs6"&&line==="4"&&["novem","diēs","decimō","diē"].includes(surface))flag(11,"time expressions (duration/time when)");
 if(id==="rs6"&&line==="5"&&surface==="diēs")flag(11,"accusative duration");
 if(id==="rs6"&&line==="6"&&surface==="nōbīs")flag(9,"dative of possessor");
 if(id==="rs8"&&["memor","estō"].includes(surface))flags.push("memor + genitive / future imperative: phrase-level help, not formal assessment");
 if(id==="rs13"&&line==="10"&&/appellātam|esse|dīcunt|Lārentiam/.test(surface))flag(39,"indirect statement phrase");
 if(id==="rs32"&&surface==="bibant")flag(46,"hortatory/jussive subjunctive preview");
 flags=[...new Set(flags)];
 if(flags.length){stats.grammarFlagged++;if(!before)stats.newGrammarFlagged++;}
 const queue=flags.length?"construction help / manual review before grading":formal==="assigned by unlock lesson"?"assigned lemma; sense and form review before pruning":evidence.length?"core encounter candidate; verify sense/form transfer and access":glossed.length?"optional prior staged gloss; retain fallback if skipped":"lexical support review; no evidence of mastery";
 const ev=evidence.map(e=>`L${e.L} ${e.form} — ${e.sense}; ${e.ref}`).join(" | "),optional=first?`${first.id}:${first.line}:${first.pos} ${first.surface} (earlier optional occurrence only)`:"",og=glossed.map(v=>`${v.id}:${v.line}:${v.pos} ${v.surface} — ${optionalGloss.get(`${v.id}:${fold(v.surface)}`)[0].meaning}; ${optionalGloss.get(`${v.id}:${fold(v.surface)}`)[0].source}`).join(" | ");
 out.push([id,L,line,pos,surface,raw,lemma,formal,state,evidence[0]?.L??"",exact?"yes (quantity-insensitive form candidate)":"",ev,optional,og,cl.class,cl.basis,flags.join(" | "),queue].map(q).join(","));
 add(prior,norm(lemma),{id,L,rk,line,pos,surface});stats.positions++;stats.perReading[id]??={positions:0,coreEvidence:0,flags:0};stats.perReading[id].positions++;if(evidence.length)stats.perReading[id].coreEvidence++;if(flags.length)stats.perReading[id].flags++;
 }
 if(seen.size!==expected.size||seen.size!==5147)throw Error("coverage");return {csv:out.join("\n")+"\n",summary:stats};
}
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
function adjudicateEarlyClasses(result){
 const parse=l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')),q=s=>'"'+String(s??"").replace(/"/g,'""')+'"';
 const lines=result.csv.trimEnd().split("\n"),header=lines.shift(),rows=lines.map(parse),stats={...result.summary};
 const verified=new Map();
 const reg=(cls,s)=>{for(const w of s.split(" "))verified.set(w,cls);};
 reg("pronoun","tū ego nōs vōs is ille hic īdem ipse iste alius uterque quis quī quīdam");
 reg("numeral","duo trēs");
 reg("greek-name","aenēās iarbās allectō");
 reg("adj12","saevus pius");
 reg("adj3","sapiēns similis omnis incolumis fortis prīmōrēs");
 reg("n1","alba porsenna");
 reg("n2","tēctum amīcus gabiī ōsculum ager tēlum brennus forum curtius");
 reg("n3mf","iūnō iuvenis apollō obsidiō virgō custōs ānser haruspex");
 reg("n3n","papāver");
 reg("n4","anus hiātus lacus");
 reg("n5","diēs spēs rēs fidēs aciēs");
 reg("v1","vāstō armō");
 reg("v2","dēbeō faveō flēō");
 reg("v4","saliō");
 reg("irregular-noun","iuppiter");
 reg("irregular-pronoun","nēmō");
 reg("irregular-verb","adsum");
 reg("indeclinable","nihil");
 const isVerb=p=>/(?:pres|impf|fut|perf|plup|present|imperfect|perfect|pluperfect|infinitive|gerundiv|\bPPP\b|\bPAP\b|\bFAP\b|\bimpv\b|\bimp\.)/i.test(p)&&!/(?:^|\s)(?:nom|acc|gen|dat|abl)\b.*(?:subject|object|modifier)/i.test(p);
 let changed=0,corrected=0,additionalEarly=0,remaining=0;stats.grammarClassResolved=0;stats.grammarClassUnresolvedEarly=0;stats.grammarFlagged=0;stats.newGrammarFlagged=0;
 for(const x of rows){
  const L=+x[1],lemma=x[6],p=x[5].slice(x[5].indexOf(":")+1),v=isVerb(p),nom=/^(?:[NAGDBV][sp][mfn]|[NAGDBV][sp](?:\s|$)|nom\b|acc\b|gen\b|dat\b|abl\b|voc\b|loc\b)/i.test(p)&&!v;
  const flags=x[16]?x[16].split(" | "):[],originalClass=x[14],priorFlag=flags.length>0;
  let cls=verified.get(lemma);
  // amīcus and ethnics may also be adjectives; preserve prior resolved adjective classifications.
  if(lemma==="amīcus"&&originalClass)cls=undefined;
  if(lemma==="amīcus"&&!originalClass&&/adj\b|modifier/i.test(p))cls="adj12";
  if(lemma==="senex"&&/adjectival modifier/.test(p))cls="adj3";
  // Retain established non-ambiguous source classifications except targeted corrected classes and unresolved early forms.
  if(cls&&(!originalClass&&L<29&&(v||nom)||["diēs","spēs","rēs","fidēs","aciēs","dēbeō","faveō","iuppiter","senex"].includes(lemma)&&cls!==originalClass)){
    x[14]=cls;x[15]="editorial grammatical class adjudication; source row / contextual form reviewed; quantity certification remains E";
    changed++;if(originalClass)corrected++;else additionalEarly++;
    if((lemma==="dēbeō"||lemma==="faveō")&&originalClass==="v3"){
      for(let i=flags.length-1;i>=0;i--)if(flags[i].startsWith("third conjugation "))flags.splice(i,1);
    }
    if(lemma==="iuppiter"){
      for(let i=flags.length-1;i>=0;i--)if(flags[i].startsWith("third declension "))flags.splice(i,1);
    }
    if(lemma==="senex"){
      for(let i=flags.length-1;i>=0;i--)if(flags[i].startsWith("third declension masculine/feminine"))flags.splice(i,1);
    }
  }
  const add=(threshold,label)=>{if(L<threshold&&!flags.includes(`${label} (L${threshold})`))flags.push(`${label} (L${threshold})`);};
  const c=x[14];
  if(nom){
    if(c==="n1")add(3,"first declension");
    if(c==="n2")add(6,"second declension");
    if(c==="n3mf")add(15,"third declension masculine/feminine");
    if(c==="n3n")add(16,"third declension neuter");
    if(c==="n4"||c==="n5")add(28,"fourth/fifth declension");
    if(c==="adj12")add(7,"first/second declension adjective");
    if(c==="adj3")add(20,"third declension adjective");
    if(c==="numeral")add(34,"numerals");
    if(c==="greek-name"&&L<28&&lemma!=="aenēās")flags.push("Greek proper-name form: targeted support, not automatic grammar item");
    if(c==="irregular-noun"&&L<28)flags.push("irregular nominal form: targeted review");
    if(c==="irregular-pronoun"&&L<33)flags.push("irregular pronoun: targeted review");
    if(["ego","tū","nōs","vōs"].includes(lemma))add(9,"personal pronouns");
    if(["is","hic","ille"].includes(lemma))add(13,"demonstrative/pronoun declension");
    if(["īdem","ipse","iste"].includes(lemma))add(14,"demonstrative/intensive pronoun");
    if(["alius","uterque"].includes(lemma))add(27,"irregular -ius adjective/pronoun");
    if(lemma==="quī")add(21,"relative pronoun");
    if(lemma==="quis"&&/interrog/.test(p))add(22,"interrogative pronoun/adjective");
  }
  if(v&&c==="v4"&&!/\b(?:perf|plup|perfect|pluperfect|futperf|future perfect)/i.test(p))add(23,"fourth conjugation");
  if(v&&lemma==="adsum")add(23,"compound verb (sum)");
  x[16]=[...new Set(flags)].join(" | ");
  x[17]=x[16]?"construction help / manual review before grading":x[7]==="assigned by unlock lesson"?"assigned lemma; sense and form review before pruning":x[11]?"core encounter candidate; verify sense/form transfer and access":x[13]?"optional prior staged gloss; retain fallback if skipped":"lexical support review; no evidence of mastery";
  if(x[14])stats.grammarClassResolved++;
  if(L<29&&(nom||v)&&!x[14])remaining++;
  if(x[16])stats.grammarFlagged++;
 }
 stats.grammarClassUnresolvedEarly=remaining;stats.earlyClassRecordsAdded=additionalEarly;stats.morphologyClassCorrections=corrected;stats.classAdjudications=changed;
 for(const id of Object.keys(stats.perReading))stats.perReading[id]={...stats.perReading[id],flags:rows.filter(x=>x[0]===id&&x[16]).length};
 // Compare against the initial grammar flags separately in checkout if desired.
 delete stats.newGrammarFlagged;
 return {csv:[header,...rows.map(x=>x.map(q).join(","))].join("\n")+"\n",summary:stats};
}
const r=adjudicateEarlyClasses(assembleEncounterAudit(read));
if(process.argv.includes('--write')){writeFileSync(new URL('phase-d-encounter-morphology-audit.csv',import.meta.url),r.csv);writeFileSync(new URL('phase-d-encounter-morphology-summary.json',import.meta.url),JSON.stringify(r.summary,null,2)+'\n');}else if(read('phase-d-encounter-morphology-audit.csv')!==r.csv)throw Error('Encounter map differs');
console.log(JSON.stringify(r.summary,null,2));
