"""Apply shared safeguards after all released reading and quiz data are assembled."""
import re
from pathlib import Path

root = Path(__file__).resolve().parent
page = root.parent / 'index.html'
source = page.read_text(encoding='utf-8')

def once(old, new):
    global source
    assert source.count(old) == 1, (old[:100], source.count(old))
    source = source.replace(old, new, 1)

# XVI–XXXI have fixed totals in the baseline. When dropping the optional
# reading, count the remaining groups just as the later lessons do.
source, count = re.subn(
    r",ladderStatus\(\d+\)\.s==='done'\];return \{done:parts\.filter\(Boolean\)\.length,total:\d+\}",
    "];return {done:parts.filter(Boolean).length,total:parts.length}", source)
if count:
    assert count == 16, count
    once(";parts.push(ladderStatus(n).s==='done');", ";")
else:
    source, count = re.subn(
        r""",lessonPartStatus\(ladderStatus\(\d+\)\.s==='done',"ladder",\["ladder"\]\)"""
        r"\];return summarizeLessonParts\(parts,\d+\)",
        "];return summarizeLessonParts(parts,parts.length)", source)
    assert count == 16, count
    once("parts.push(lessonPartStatus(ladderStatus(n).s==='done','ladder',['ladder']));", '')
# Strip the old detector while keeping the existing tab behavior.
source, count = re.subn(r",\n   progress:o\.progress\?\(function\(\)\{var inc;function test\(.*?\}\)\(\):undefined", '', source)
assert count == 1, count

once("var state=nleState;nleState=function(id){", "bibliothecaQuizRevision=revision;\n var state=nleState;nleState=function(id){")
once("function nleState(id){", "var bibliothecaQuizRevision;\nfunction nleState(id){")
once("function cleared(g){var st=nleState(g.id);", "function cleared(g){if(BibliothecaHistory?.previousPass(g.id))return true;var st=nleState(g.id);")
once("b.tr[id]=Date.now();", """BibliothecaHistory.reconcile(id);
   b.tr[id]=Date.now();(b.translationRevision ||= {})[id]=BibliothecaHistory.revision(id);""")
once("function trOK(id){var b=bs();", "function trOK(id){BibliothecaHistory?.reconcile(id);var b=bs();")
once("function readingCard(rd, options){", "function readingCard(rd, options){BibliothecaHistory?.reconcile(rd.id);")
once("function ladderDone(id){try{return !!nleState(id).done}", "function ladderDone(id){try{return !!nleState(id).done||!!S.biblio?.history?.[id]?.some(function(work){return work.revision&&work.quiz?.done})}")
once("if(!f.mon[m.id]&&monEarned(m)){", """if(m.t==='gate'&&!f.gp[m.n]&&!f.mon[m.id]&&BibliothecaHistory?.holdGateReward('gt'+m.n))return;
   if(!f.mon[m.id]&&monEarned(m)){""")
once("if(!qualified||b.paid[r.id])return;" if "if(!qualified||b.paid[r.id])return;" in source else "if(!isDone(r.id)||b.paid[r.id])return;",
     ("if(!qualified" if "if(!qualified||b.paid[r.id])return;" in source else "if(!isDone(r.id)")+
     "||b.paid[r.id]||S.biblio.history?.[r.id]?.some(function(work){return work.quiz?.done||work.submitted;}))return;")
# Both reading and Gate routes use the same card. Give learners access to the preserved work there.
anchor = "function readingCard(rd, options){BibliothecaHistory?.reconcile(rd.id);"
once(anchor, """function readingCard(rd, options){
  BibliothecaHistory?.reconcile(rd.id);
  return currentReadingCard(rd, options)+(BibliothecaHistory?.history(rd.id)||'');
}
function currentReadingCard(rd, options){""")
end = '\nrender();\n})();\n</script>'
once(end, '\n' + (root / 'bibliotheca-history.js').read_text(encoding='utf-8') + end)
once('</head>', '''<style>
.bb-options .seg{display:flex;flex-wrap:wrap;max-width:100%}
.bb-options .seg button{max-width:100%;white-space:normal}
.bb-history-text{white-space:pre-wrap;overflow-wrap:anywhere}
</style>
</head>''')
if "function pilotAssignments(){" in source and "function beginLocalPractice()" not in source:
    once("function pilotAssignments(){", """function readingAssignmentRegistry(extra){
 return Object.assign({readingTask:CP.settings.biblioteca.task,
  readingRevision:id=>BibliothecaHistory?.revision(id),
  originalReadingRevision:id=>BibliothecaHistory?.originalRevision(id)},extra);
}
function pilotAssignments(){""")
    source = source.replace("{assignments:CP.assignments,rungs:LADDER,readingTask:CP.settings.biblioteca.task}",
        "readingAssignmentRegistry({assignments:CP.assignments,rungs:LADDER})")
    source = source.replace("{readingTask:CP.settings.biblioteca.task}))", "readingAssignmentRegistry()))")
    once("targetId:r.id,title:r.title,lesson:r.L})});",
        "targetId:r.id,title:r.title,lesson:r.L,readingRevision:BibliothecaHistory.revision(r.id),readingTask:CP.settings.biblioteca.task})});")
    once("key=a.id+(audience", "key=a.id+(a.readingRevision?'_'+a.readingRevision+'_'+a.readingTask:'')+(audience")
    once("if(a.kind==='reading'){ACT['open-biblioteca']();return ACT['bb-read']({dataset:{id:a.targetId}})}",
         """if(a.kind==='reading'){
 ACT['open-biblioteca']();
 var assignedRevision=a.readingRevision||BibliothecaHistory.originalRevision(a.targetId);
 if(assignedRevision!==BibliothecaHistory.revision(a.targetId)){
  V.bibliothecaPastAssignment=a;
  return render(true);
 }
 return ACT['bb-read']({dataset:{id:a.targetId,assignment:a}})
}""")
if "function readingAssignmentRegistry(" in source:
    once("function task(){var t=BI.settings", """function task(id){
  var assignment=V.bibliothecaAssignment;
  if(assignment?.readingTask&&assignment.targetId===(id||S.ladderOpen))return assignment.readingTask;
  var t=BI.settings""")
    once("A['open-biblioteca']=function(){V.screen=", "A['open-biblioteca']=function(){V.bibliothecaAssignment=null;V.bibliothecaPastAssignment=null;V.screen=")
    once("BI.trmsg='';var b=bs();b.seen[t.dataset.id]=true;", """V.bibliothecaAssignment=t.dataset.assignment||null;
   BI.trmsg='';var b=bs();b.seen[t.dataset.id]=true;""")
    once("screenBiblioteca=function(){wrapAll();settle();", """screenBiblioteca=function(){
  var past=V.bibliothecaPastAssignment;
  if(past)return EarlierReading.screen();
  wrapAll();settle();""")
    once("catch(e){}var t=task();return t==='both'", "catch(e){}var t=task(id);return t==='both'")
    once("return a.kind==='reading'&&a.targetId===id})", """return a.kind==='reading'&&a.targetId===id&&
    (a.readingRevision||BibliothecaHistory.originalRevision(id))===BibliothecaHistory.revision(id)})""")
    # Share the current quiz presentation and scoring, with separate action handlers.
    once("function nleScore(id){var set=NLESETS[id],st=nleState(id),cats={}",
         """function nleScore(id){return scoreQuizPaper(NLESETS[id],nleState(id))}
function scoreQuizPaper(set,st){var cats={}""")
    once("""function nleView(id,np){
  var set=NLESETS[id];nleItems(set);
  var st=nleState(id),n=0,L='ABCD';""", """function nleView(id,np){
  return renderQuizPaper(id,np,NLESETS[id],nleState(id),'nle');
}
function renderQuizPaper(id,np,set,st,action){
  nleItems(set);
  var n=0,L='ABCD';""")
    once("else{var sc=nleScore(id);h+=", "else{var sc=scoreQuizPaper(set,st);h+=")
    for command in ('pick', 'check'):
        once(f'data-act="nle-{command}" data-s=', f'''data-act="'+action+'-{command}" data-s=''')
    once("""+'</tbody></table><p style="margin-top:.8em"><button class="btn ghost" data-act="nle-redo" data-s="'+id+'">Try again</button></p></div>'""",
         """+'</tbody></table>'+(action==='nle'?'<p style="margin-top:.8em"><button class="btn ghost" data-act="nle-redo" data-s="'+id+'">Try again</button></p>':'')+'</div>'""")
    once(end, '\n' + (root / 'bibliotheca-assignments.js').read_text(encoding='utf-8') + end)
page.write_text(source, encoding='utf-8')
