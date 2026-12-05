"""Apply the focused presentation and navigation fixes from the Forum review."""
from pathlib import Path

root = Path(__file__).resolve().parent
page = root.parent / "index.html"
source = page.read_text(encoding="utf-8")


def once(old, new):
    global source
    assert source.count(old) == 1, (old[:110], source.count(old))
    source = source.replace(old, new, 1)


# Correct authored text without rewriting learner input or graded answers.
once("{p:'vocābunt',m:'They will call.'}", "{p:'vocābunt.',m:'They will call.'}")
once(">Spectacula</h1>", ">Spectācula</h1>")
once("The Tablinum keeps your record, your worksheets, and your projects; the Atrium is where students help one another; the Lararium holds your guardian deity.",
     "The Tablīnum keeps your record, your worksheets, and your projects; the Ātrium '+(PUBLIC_PRACTICE?'introduces Roman patronage':'is where students help one another')+'; the Larārium holds your guardian deity.")
once(">The Lararium</h2>", ">The Larārium</h2>")
once("['map','Monuments']", "['map','Monumenta']")
once("latin:['Faber','Faber'],trojan:['Faber Aerārius','Faber Aerārius']",
     "latin:['Faber','Faber'],trojan:['Faber Aerārius','Artifex']")
once("'fīlius, fīlī m.','noun','son',['son'],'filial'", "'fīlius, fīlī m.','noun','son',['son'],'filial, affiliate'")
once("in your avatar’s portrait", "in your Persōna’s Effigiēs")
once("beside your avatar at a time", "beside your Persōna at a time")
once("Choose a calling for your avatar and this activity", "Choose a Persōna and this activity")
once("Choose a calling for your avatar and your faction will follow it.", "Choose a Persōna and your faction will follow it.")
once("You do not own any wearable pieces yet. Visit the Market.",
     """You do not own any wearable pieces yet. <button class="link" data-act="av-tab" data-t="market">Visit the Tabernae</button>.""")
once("'nothing yet. Visit the market.'",
     """'nothing yet. <button class="link" data-act="av-tab" data-t="market">Visit the Tabernae</button>.'""")
once("""<button class="btn" data-act="open-avatar">Open your avatar and the market</button>""",
     """<button class="btn ghost" data-act="open-avatar">Open your Persōna</button>'+
    (PUBLIC_PRACTICE?' <button class="btn ghost" data-act="open-tabernae">Visit the Tabernae</button>':'')+'""")

# Preserve the course's existing legend/historical classification.
source = source.replace("st3.tag==='legend'?'Legend':'History'", "st3.tag==='legend'?'Fābula':'Historia'")
once("""'"><title>Lesson '+rn+'</title><rect class="rl-hit" """,
     """'" aria-description="'+esc(LESSONS[L2-1])+'"><title>Lesson '+rn+' · '+esc(LESSONS[L2-1])+'</title><rect class="rl-hit" """)
# Position Volume I clear of the pin and Introduction station on the expanded map.
once("""  s=s.replace(/height="\\d+" viewBox="0 0 (\\d+) \\d+"/,'height="440" viewBox="0 -76 $1 440"');""",
     """  s=s.replace(/height="\\d+" viewBox="0 0 (\\d+) \\d+"/,'height="440" viewBox="0 -76 $1 440"');
  s=s.replace(/(<text class="rd-vol" x="\\d+" )y="22"(>Volume I<)/,'$1y="-40"$2');""")

# Use a reserved image space during loading and keep the genuine error message.
once("""alt="'+(e.state==='error'?'Persona image unavailable':'Fitting persona…')+'"'""",
     """alt="'+(e.state==='error'?'Persona image unavailable':'')+'"'""")
once("""function view(id){
  var C=V.comp,T=TSETS[id],it=T.items[C.i],h=""",
     """function view(id){
  var C=V.comp,T=TSETS[id],it=T.items[C.i],back='Back to '+esc(T.title),h=""")
source = source.replace('data-act="comp-back">Back to Exercise B</button>', """data-act="comp-back">← '+back+'</button>""")
once("""function legend(){return '<div class="lablegend c2leg" aria-label="Key"><span""",
     """function legend(){return '<div class="lablegend c2leg" aria-label="Key"><b>Key</b><span""")
once("""'<div class="c2opts" aria-label="Word bank">'+C.bank""", """'<div class="c2opts compose-bank" role="group" aria-label="Word bank">'+C.bank""")

# Preserve the original worksheet field identifiers and mark-up the authored blank inline.
once("""F6.forEach(function(q,i){it.push({qh:q[0],f:[LF('f6'+i,[q[2]],q[1],'16ch')]})});""",
     """F6.forEach(function(q,i){
  var field=LF('f6'+i,[q[2]],'','12ch');
  field.inline=q[1].split(/_{3,}/);
  field.aria=q[1].replace(/_{3,}/,'blank');
  it.push({qh:q[0],f:[field]});
 });""")
once("""  return (f.label?'<label class="wl" for="wf-'+f.id+'">'+esc(f.label)+'</label>':'')+el+fb;""",
     """  if(f.inline)return '<span class="lat ws-inline">'+esc(f.inline[0])+el+esc(f.inline[1])+'</span>'+fb;
  return (f.label?'<label class="wl" for="wf-'+f.id+'">'+esc(f.label)+'</label>':'')+el+fb;""")
once("""if(DM.sub==='ws')return h+wsList()+'</main>';""",
     """if(DM.sub==='ws')return h+'<p class="note">The Tablīnum keeps worksheet copies and printable files where available. Interactive drills such as Lesson VI’s Drill B are in the lesson.</p>'+wsList()+'</main>';""")

# The original completion rule and classroom threshold stay authoritative.
once("words. Practice with a game. Your accuracy is logged for every round.",
     "words. '+(S.settings.vocabRule?'Meet the Quiz or Type it requirement below to complete this tab.':'Finish any vocabulary game to complete this tab.')+'")
once("""</div><div class="gamegrid">'+
    [['flash'""",
     """</div><p class="note">Direction applies to Flashcards, Quiz, and Type it. Match pairs Latin with English.</p><div class="gamegrid">'+
    [['flash'""")
once("""style="display:flex;flex-direction:column;gap:4px;align-items:flex-start">';
      it.o.forEach""",
     """class="nle-answer-grid">';
      it.o.forEach""")
once("""'+(fb?'disabled value="'+esc(e.last.given)+'"':'')+' style="min-widt""",
     """'+(fb?'disabled value="'+esc(e.last.given)+'"':'data-autofocus')+' style="min-widt""")
once("""data-act="et-next">'+(e.i+1""", """data-act="et-next" data-autofocus>'+(e.i+1""")
once("""document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target&&ev.target.id==='etymIn'){var b=document.querySelector('[data-act=et-submit]');if(b)b.click()}});""",
     """document.addEventListener('keydown',function(ev){
  if(ev.key!=='Enter'||ev.repeat||ev.isComposing||!ev.target||ev.target.id!=='etymIn')return;
  var check=document.querySelector('[data-act="et-submit"]');
  if(check&&!check.disabled){ev.preventDefault();check.click()}
});""")
once("""'+tag+'</p><div id="ar-scene"></div>'""", """'+tag+'</p><div id="ar-scene" class="ar-active"></div>'""")
once("""<h1 style="font-size:2.1rem;margin-bottom:.1em">The Arena</h1>""",
     """<p class="note arena-eyebrow">The Amphitheātrum</p><h1 class="arena-title">The Arena</h1>""")

# Derive the navigation-card status from the same games and wallet shown within each venue.
once("""var DRIVERS=[{n:'Crescens'""",
     """window.__circusFactionId=function(){return myFaction().id};
 var DRIVERS=[{n:'Crescens'""")
once("""<button class="btn" data-act="open-arena">Enter the Arena</button>""",
     """'+(PUBLIC_PRACTICE?forumArenaStatus():'')+'<button class="btn" data-act="open-arena">Enter the Arena</button>""")
once("""<button class="btn" data-act="open-circus">Enter the Circus</button>""",
     """'+(PUBLIC_PRACTICE?forumCircusStatus():'')+'<button class="btn" data-act="open-circus">Enter the Circus</button>""")

# Show actual reading titles and unlock conditions while preserving all mode, reward, and unlock rules.
once("""  h+=all.map(function(r,i){var done=isDone(r.id),un=unlocked(r),sc=""",
     """  function readingRow(r,i){var done=isDone(r.id),un=unlocked(r),sc=""")
once("""(un?esc(r.title):'a scroll not yet opened')""", """(un||PUBLIC_PRACTICE?esc(r.title):'a scroll not yet opened')""")
once("""'Opens after the core work in Lesson '+ROMAN[r.L-1])+'</span>""",
     """'Opens after the core work in Lesson '+ROMAN[r.L-1])+'</span>'+
    (PUBLIC_PRACTICE&&!un&&r.sub?'<p class="note">'+esc(r.sub)+'</p>':'')+'""")
once("""+(done?'Read again':'Read this scroll')+'</button>':'')+'</div>'}).join('');
  if(BI.canEdit)""",
     """+(done?'Read again':'Read this scroll')+'</button>':'')+'</div>'}
  if(PUBLIC_PRACTICE){
   ROAD.forEach(function(era,index){
    var list=all.filter(function(r){return r.L>=era.from&&r.L<=era.to});
    if(!list.length)return;
    var open=index===0||list.some(function(r){return unlocked(r)&&!isDone(r.id)});
    h+='<details class="subm bb-era"'+(open?' open':'')+'><summary>'+esc(era.n)+' · '+list.length+' readings</summary>'+
     list.map(function(r){return readingRow(r,all.indexOf(r))}).join('')+'</details>';
   });
   h+=all.filter(function(r){return !stationOf(r.L)}).map(function(r){return readingRow(r,all.indexOf(r))}).join('');
  }else h+=all.map(readingRow).join('');
  if(BI.canEdit)""")

once("\nrender();\n})();\n</script>\n<script type=\"module\" src=\"/app-bootstrap.js\"",
     "\n" + (root / "forum-audit.js").read_text(encoding="utf-8") +
     "\nrender();\n})();\n</script>\n<script type=\"module\" src=\"/app-bootstrap.js\"")
page.write_text(source, encoding="utf-8")
