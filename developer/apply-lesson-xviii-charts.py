"""Restore the textbook's morphology cues in the Lesson XVIII and Codex charts."""
from pathlib import Path

page = Path(__file__).resolve().parent.parent / "index.html"
html = page.read_text()


def replace_once(old, new):
    global html
    assert html.count(old) == 1, old
    html = html.replace(old, new, 1)


replace_once(
    "function conjTbl(title,head,parts,g,ps){",
    """function chartForm18(stem,vowel,infix,ending){
  return '<span class="cf lat"><span class="cs">'+stem+'</span>'+
    (vowel?'<span class="cv">'+vowel+'</span>':'')+
    (infix?'<span class="ci ce">'+infix+'</span>':'')+
    (ending?'<span class="ce">'+ending+'</span>':'')+'</span>';
}
function chartKey18(){
  return '<p class="cflegend"><span class="cs"><u>Stem</u></span> + '+
    '<span class="cv">vowel</span> + <span class="ci ce">infix</span> + '+
    '<span class="ce">ending</span></p>';
}
function chartForms18(){
  var stem='mitt',perfect='mīs',g=g3(stem,perfect);
  var presentEndings=[['ō','mus'],['s','tis'],['t','nt']];
  var presentVowels=[['','i'],['i','i'],['i','u']];
  var secondaryEndings=[['m','mus'],['s','tis'],['t','nt']];
  function presentSystem(rows,vowel,ending){
    return rows.map(function(row,i){return row.map(function(form,j){
      var v=vowel[i][j],e=ending[i][j];
      return chartForm18(stem,v,form.slice(stem.length+v.length,form.length-e.length),e);
    })});
  }
  g.pres=presentSystem(g.pres,presentVowels,presentEndings);
  g.imp=presentSystem(g.imp,[['ē','ē'],['ē','ē'],['ē','ē']],secondaryEndings);
  g.fut=presentSystem(g.fut,[['',''],['',''],['','']],secondaryEndings);
  ['perf','plup','fp'].forEach(function(tense){
    g[tense]=g[tense].map(function(row){return row.map(function(form){
      return chartForm18(perfect,'','',form.slice(perfect.length));
    })});
  });
  g.impv=[chartForm18(stem,'e','',''),chartForm18(stem,'i','','te')];
  return g;
}
function conjTbl(title,head,parts,g,ps){""",
)
replace_once("g=g3('mitt','mīs'),mp=", "g=chartForms18(),mp=")
replace_once(
    """'<div class="sec">'+conjTbl('Present active indicative',mp+""",
    """'<div class="sec">'+chartKey18()+conjTbl('Present active indicative',mp+""",
)
replace_once(
    """<td class="lat">mitte</td><td class="lat">mittite</td>""",
    """<td class="lat">'+g.impv[0]+'</td><td class="lat">'+g.impv[1]+'</td>""",
)
replace_once(
    "var g=g3('mitt','mīs');return conjTbl('Present','mittō, mittere, mīsī, missum'",
    "var g=chartForms18();return chartKey18()+conjTbl('Present','mittō, mittere, mīsī, missum'",
)
page.write_text(html)
