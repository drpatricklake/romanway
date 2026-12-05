"""Connect the Forum homepage to the existing civic, academic, and persona views."""
from pathlib import Path

root = Path(__file__).resolve().parent
page = root.parent / 'index.html'
source = page.read_text(encoding='utf-8')


def once(old, new):
    global source
    assert source.count(old) == 1, old[:100]
    source = source.replace(old, new, 1)


once("else if(V.screen==='avatar')body=screenAvatar();", "else if(V.screen==='avatar'||V.screen==='tabernae')body=screenAvatar();")
once("  var a=A();\n  if(!artDiagnostics()", """  var a=A();
  if(PUBLIC_PRACTICE&&V.screen==='tabernae')return '<main class="wrap"><div class="crumb"><button class="link" data-act="home">Forum</button></div>'+
   '<div class="score fh-market"><h1>Tabernae</h1><button class="btn ghost" data-act="open-arca">Arca · '+bal()+' dēnāriī</button></div>'+
   (a.done?tabMarket(a):'<p>Choose your Persōna to shop for clothing and equipment.</p><button class="btn" data-act="open-avatar">Choose your Persōna</button>')+'</main>';
  if(!artDiagnostics()""")
once(" function compOf(a){var id=cid(a.worn.Companion||'');return a.owned[id]&&CBY[id]?CBY[id]:null}", """ function compOf(a){var id=cid(a.worn.Companion||'');return a.owned[id]&&CBY[id]?CBY[id]:null}
 window.__companionCard=function(){
  var a=S.av,c=a&&a.done&&compOf(a);
  return c?'<section class="panel fh-companion" aria-labelledby="fh-companion"><h2 id="fh-companion">Comes</h2>'+
   sp('cp_'+c.id,'','width:90px')+'<p>'+esc(c.name)+'</p></section>':'';
 };
 window.__householdArca=function(){
  var a=A(),owned=Object.keys(a.owned).filter(function(id){return a.owned[id]});
  var possessions=owned.map(function(id){
   var item=D.items.find(function(i){return i.id===id}),companion=CBY[cid(id)];
   return '<li>'+(item?sp('shop_'+id,'fh-possession-art'):companion?sp('ci_'+companion.id,'fh-possession-art'):'')+
    '<span>'+esc(item?iname(item):companion?companion.name:id)+'</span></li>';
  });
  return '<section class="panel fh-arca" aria-labelledby="arca"><div class="score"><h2 id="arca" tabindex="-1">Arca</h2>'+
   '<span class="chip acc">'+bal()+' dēnāriī</span></div>'+
   '<p>The <i>arca</i> was a Roman household strongbox. Yours holds your coins and acquired goods.</p>'+
   '<h3>Rēs</h3>'+(possessions.length?'<ul>'+possessions.join('')+'</ul>':'<p>No possessions yet.</p>')+
   '<button class="btn ghost" data-act="forum-persona-tab" data-t="wardrobe" title="Wardrobe" aria-label="Vestīmenta (Wardrobe)">Vestīmenta</button></section>';
 };""")
once("""function tabs(){var t=[['portrait','Portrait'],['path','Your path'],['wardrobe','Wardrobe'],['market','Market'],['comp','Companions'],['patron','Tutēla']].concat""",
     """function tabs(){var t=(PUBLIC_PRACTICE?
  [['portrait','Effigiēs','Portrait'],['path','Aetātēs','Stages'],['wardrobe','Vestīmenta','Wardrobe'],['market','Tabernae','Market'],['comp','Comitēs','Companions'],['patron','Tutēla','Guardian']]:
  [['portrait','Portrait'],['path','Your path'],['wardrobe','Wardrobe'],['market','Market'],['comp','Companions'],['patron','Tutēla']]).concat""")
once(""">Your avatar</h1>'+tabs()""", """>'+(PUBLIC_PRACTICE?'Persōna':'Your avatar')+'</h1>'+tabs()""")
once("""<h1 style="font-size:2.1rem;margin-bottom:.1em">Choose your calling</h1>""",
     """<h1 style="font-size:2.1rem;margin-bottom:.1em">'+(PUBLIC_PRACTICE?'Choose your Persōna':'Choose your calling')+'</h1>""")
once(""">Portrait</button><button data-act="av-view" data-v="scene" aria-pressed="'+sc+'">Scene with tutēla</button>""",
     """"'+(PUBLIC_PRACTICE?' title="Portrait" aria-label="Effigiēs (Portrait)"':'')+'>'+(PUBLIC_PRACTICE?'Effigiēs':'Portrait')+'</button><button data-act="av-view" data-v="scene" aria-pressed="'+sc+'"'+(PUBLIC_PRACTICE?' title="Scene with guardian" aria-label="Scaena cum Tutēlā (Scene with guardian)"':'')+'>'+(PUBLIC_PRACTICE?'Scaena cum Tutēlā':'Scene with tutēla')+'</button>""")
once("RANKS:RANKS,VIR:VIR};", "RANKS:RANKS,VIR:VIR,signature:sigOf};")
start = source.index("  var g=sigOf();\n  if(g){var gq=")
end = source.index("  h+='<div class=\"xpgrid\">", start)
honors = source[start:end]
source = source[:start] + "  var g=sigOf();\n  if(!PUBLIC_PRACTICE)h+=signatureHonors(m);\n" + source[end:]
once(" screenVirtutes=function(){var m=compute(),r=rankOf(m),ep=epithet(m),x=xs();", """ function signatureHonors(m){
  var x=xs(),h='';
""" + honors + """  return h;
 }
 window.__signatureHonors=function(){return signatureHonors(compute())};
 screenVirtutes=function(){var m=compute(),r=rankOf(m),ep=epithet(m),x=xs();""")
once("if(DM.room==='atrium')return h+atrium()+'</main>';", """if(PUBLIC_PRACTICE&&DM.room==='atrium'&&V.ws==='w116')return h+window.__forumDiscussion()+'</main>';
  if(DM.room==='atrium')return h+atrium()+(PUBLIC_PRACTICE?window.__forumDiscussionLink()+window.__householdArca()+window.__companionCard()+
   '<section aria-label="Honōrēs (Honors)"><h2>Honōrēs</h2>'+
   (window.__signatureHonors()||'<p>Choose your Persōna to discover its honors.</p>')+'</section>':window.__classDiscussion())+'</main>';""")
once("return h+record()+'</main>'};", "return h+(PUBLIC_PRACTICE?window.__companionCard():'')+record()+'</main>'};")
once("function roomTabs(){var R=[['tablinum','Tablinum'],['atrium','Atrium'],['lararium','Lararium']];", """function roomTabs(){var R=PUBLIC_PRACTICE?
  [['tablinum','Tablīnum','Study'],['atrium','Ātrium','Reception hall'],['lararium','Larārium','Household shrine']]:
  [['tablinum','Tablinum'],['atrium','Atrium'],['lararium','Lararium']];""")
once("""data-act="av-tab" data-t="'+x[0]+'">'+x[1]""",
     """data-act="av-tab" data-t="'+x[0]+'"'+(x[2]?' title="'+esc(x[2])+'" aria-label="'+esc(x[1]+' ('+x[2]+')')+'"':'')+'>'+x[1]""")
once("""data-act="dm-room" data-r="'+r[0]+'">'+r[1]""",
     """data-act="dm-room" data-r="'+r[0]+'"'+(r[2]?' title="'+esc(r[2])+'" aria-label="'+esc(r[1]+' ('+r[2]+')')+'"':'')+'>'+r[1]""")
once("""Buy more in the Market.""", """<button class="link" data-act="av-tab" data-t="market">Visit the Tabernae</button>.""")
once("""'+(wearing?'Take off':'Equip')+'</button>""", """'+(wearing?'Rest':'Bring along')+'</button>""")
once("""  if(card)h+='<details class="cpstory">""",
     """  if(PUBLIC_PRACTICE&&ac==='locked'){
   var lesson=reach(c,a);
   if(lesson>=1&&lesson<=57)h+='<button type="button" class="link" data-act="via-jump" data-l="'+lesson+'">Find Lesson '+ROMAN[lesson-1]+' on Via</button>';
  }
  if(card)h+='<details class="cpstory">""")
once("""'+(wear?'Take off':'Wear')+'</button>':'<button class="btn sm" data-act="av-buy" """,
     """'+(wear?'Unequip':'Equip')+'</button>':'<button class="btn sm" data-act="av-buy" """)
once("""(i.note?'<div class="note">'+esc(i.note)+'</div>':'')+'</div><div>'+(own?""",
     """(i.note?'<details class="fh-item-note"><summary>About this item</summary><p class="note">'+esc(i.note)+'</p></details>':'')+'</div><div>'+(own?""")
once("""(open?'':'opens after Lesson '+ROMAN[i.n-1]+' · ')+(own?'owned':i.p+' denarii')""",
     """(open?'':(PUBLIC_PRACTICE?'<button class="link" data-act="via-jump" data-l="'+i.n+'" aria-label="Requires Lesson '+ROMAN[i.n-1]+'">🔒 Lesson '+ROMAN[i.n-1]+'</button>':'Opens after Lesson '+ROMAN[i.n-1])+' · ')+
     (own?'Owned':'<span class="'+(open&&bal()<i.p?'fh-price-unaffordable':'')+'">'+i.p+' dēnāriī</span>'+ (open&&bal()<i.p?' <span class="note">Insufficient funds</span>':''))""")
once("""'<p style="margin:.5em 0"><b>'+bal()+'</b> denarii · '+all.filter(function(i){return a.owned[i.id]}).length+' of '+all.length+' items owned. Items are grouped by kind, each group in the order its items open. Every item has its Latin name; the picture shows what it is, and the English is beneath. Companions have their own tab.</p>'""",
     """'<p>'+all.filter(function(i){return a.owned[i.id]}).length+' of '+all.length+' items owned.</p><details class="fh-market-info"><summary>About the Tabernae</summary><p>Complete lessons to unlock goods. Spend dēnāriī to buy them. Companions are in Comitēs.</p></details>'""")
once("""CATS.forEach(function(c){var list=all.filter(function(i){return c[2].indexOf(i.slot)>=0})""",
     """CATS.forEach(function(c,index){var list=all.filter(function(i){return c[2].indexOf(i.slot)>=0})""")
once("""'<h3 class="mkcat"><span class="lat">'+c[0]+'</span> <span class="note">'+c[1]+' · '+list.filter(function(i){return a.owned[i.id]}).length+' of '+list.length+' owned</span></h3><div class="shopgrid2">'""",
     """'<details class="fh-market-category" data-market-category="'+index+'"'+((V.marketCategories||{})[index]??index===0?' open':'')+'><summary class="mkcat" title="'+esc(c[1])+'" aria-label="'+esc(c[0]+' ('+c[1]+')')+'"><span class="lat">'+c[0]+'</span> <span class="note">'+
    list.filter(function(i){return a.owned[i.id]}).length+' of '+list.length+' owned</span></summary><div class="shopgrid2">'""")
once("""   h+='</div>'});
  return h;
 }
 function patronCardArt""", """   h+='</div></details>'});
  return h;
 }
 document.addEventListener('toggle',function(event){
  var element=event.target;
  if(element.isConnected&&element.dataset&&element.dataset.marketCategory!==undefined){
   (V.marketCategories||(V.marketCategories={}))[element.dataset.marketCategory]=element.open;
  }
 },true);
 function patronCardArt""")
once(" function tabToday(){", " function tabToday(compact){")
once("""rec=f.day[k]||{},h='<div class="panel"><p class="note" style="margin:0">Today, by the Roman reckoning, is""",
     """rec=f.day[k]||{},h=compact?'':'<div class="panel"><p class="note" style="margin:0">Today, by the Roman reckoning, is""")
once("""h+='<div class="panel"><p class="note" style="margin:0 0 .3em">A saying for today</p><p class="lat" """,
     """h+='<div class="panel">'+(compact?'':'<p class="note" style="margin:0 0 .3em">A saying for today</p>')+'<p class="lat" """)
once(" screenForum=function(){\n  sync();", """ window.__civicForum={
  date:function(){return romanDate(new Date())},
  saying:function(){return {latin:proverb(new Date()).la,markup:tabToday(true)}},
  monuments:function(){
   var recorded=F().mon;
   return {earned:D.MONS.filter(function(m){return recorded[m.id]}).length,total:D.MONS.length};
  }
 };
 screenForum=function(){
  sync();""")

# A Forum learner sees a new chisel notice on the guided notes that earned it.
once(" function refresh(){var c=cx(),first=!c.init,any=false;", """ var moment=null;
 function refresh(){var c=cx(),first=!c.init,any=false;
  var inNotes=V.screen==='lesson'&&V.tab==='notes';
  if(moment&&(!inNotes||V.lesson!==moment.lesson))moment=null;""")
once("if(!first)c.fresh.push(+i)", """if(!first){
    if(!PUBLIC_PRACTICE)c.fresh.push(+i);
    else if(inNotes){moment=moment||{lesson:V.lesson,ids:[]};moment.ids.push(+i)}
   }""")
once("function freshText(){var c=cx(),f=c.fresh;", "function freshText(f){")
once("function banner(cls){var c=cx();if(!c.fresh.length)return '';", """function banner(cls){
  var f=PUBLIC_PRACTICE?(cls==='cxlesson'&&moment?moment.ids:[]):cx().fresh;
  if(!f.length)return '';""")
once("'+freshText()+'</div>", "'+freshText(f)+'</div>")
once("A['codex-dismiss']=function(){cx().fresh=[];", "A['codex-dismiss']=function(){moment=null;cx().fresh=[];")
once("A['codex-open']=function(){cx().fresh=[];", "A['codex-open']=function(){moment=null;cx().fresh=[];")

once("\nrender();\n})();\n</script>\n<script type=\"module\" src=\"/app-bootstrap.js\"",
     "\n"+(root/'forum-home.js').read_text(encoding='utf-8')+
     "\n"+(root/'classroom-discussion.js').read_text(encoding='utf-8')+
     "\n"+(root/'forum-discussion.js').read_text(encoding='utf-8')+
     "\nrender();\n})();\n</script>\n<script type=\"module\" src=\"/app-bootstrap.js\"")
page.write_text(source, encoding='utf-8')
