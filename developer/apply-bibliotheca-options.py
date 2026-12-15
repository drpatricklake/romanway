"""Render the teacher-selected Bibliothēca activities in Classroom."""
from pathlib import Path

page = Path(__file__).resolve().parents[1] / 'index.html'
source = page.read_text(encoding='utf-8')


def once(old, new):
    global source
    assert source.count(old) == 1, old[:90]
    source = source.replace(old, new, 1)


once('function readingCard(rd){', 'function readingCard(rd, options){')
once(
    "+lookedList(rd)+translateBox(rd)+'</section>'",
    "+lookedList(rd)+(options&&options.translation===false?'':translateBox(rd))+'</section>'",
)
once(
    """</p></div><div class="bbtask-'+((BI.settings&&BI.settings.task)?task():'open')+'">'+readingCard(readingById(open))+'</div>'""",
    "</p></div>'+readingCard(readingById(open),{translation:task()!=='mc'})",
)
once("sc=done?nleScore(r.id):null", "sc=task()!=='tr'&&nleState(r.id).done?nleScore(r.id):null")
once("f.add(PAY);b.days[t]=n+1;b.paid[r.id]=2", "b.days[t]=n+1;b.paid[r.id]=2;f.add(PAY)")
once(
    "  A['bb-trdone']=function(t){var id=t.dataset.id,need=+t.dataset.need,",
    """  A['bb-trdone']=function(t){
   var id=t.dataset.id,r=LADDER.find(function(r){return r.id===id});
   if(!S.user||task()==='mc'||S.ladderOpen!==id||!r||!unlocked(r))return;
   var need=Math.max(8,Math.round(r.lines.join(' ').split(/\\\\s+/).length*0.4)),""",
)
once(
    "  A['bb-read']=function(t){var b=bs();",
    """  A['bb-read']=function(t){
   var r=LADDER.find(function(r){return r.id===t.dataset.id});
   if(!S.user||!r||!unlocked(r))return;
   BI.trmsg='';var b=bs();""",
)
once("['mc','Questions'],['tr','Translation'],['both','Both']", "['mc','Multiple choice'],['tr','Translation'],['both','Translation and multiple choice']")
page.write_text(source, encoding='utf-8')
