"""Install Expansion I in the generated page, after the edition transformations."""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
repo = here.parents[1]
page = repo / 'index.html'
html = page.read_text()
forum = "function localStatus()" in html

def replace(old, new, count=1):
    global html
    if html.count(old) != count:
        raise RuntimeError(f'Expected {count} matches for {old[:80]!r}, found {html.count(old)}')
    html = html.replace(old, new)

def data(name):
    return json.loads((here / name).read_text())

def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

market, config = data('market.json'), data('bindings.json')
# Confirm every source for a visible interaction is in the verified manifest.
assets = {a['path'] for a in json.loads((repo / 'assets/manifest.json').read_text())['tabernae']}
files = set(config['wear']) | {s['u'].removeprefix('art/') for s in config['SH'].values()}
for room in config['rooms']:
    files.add(room['background'])
    files.update(t['layer'] for t in room['items'])
for views in config['details'].values():
    files.update(v for v in views if v != 'comp.webp')
assert {'assets/tabernae/'+f for f in files} <= assets
assert len(config['rules']) == len(market['items']) == 15
assert sum(i['p'] for i in market['items']) == 462
start = html.index('var D={"callings"')
def existing(key):
    return json.JSONDecoder().raw_decode(html, html.index(key+'=', start)+len(key)+1)[0]
cwh = existing('CWH')
reserved = {i['id'] for i in existing('D')['items'] + existing('WD')['items'] +
            existing('CP')['companions'] + cwh['shop']['items'] + cwh['comp']['companions']}
assert {i['id'] for i in market['items']} == set(config['rules'])
assert not reserved.intersection(config['rules'])
assert not set(existing('LATN')).intersection(market['LATN'])
assert not set(existing('AT') | cwh['AT']).intersection(config['AT'])
assert not set(existing('SH') | cwh['SH']).intersection(config['SH'])
for sheet in config['SH'].values():
    sheet['u'] = '/assets/tabernae/' + sheet['u'].removeprefix('art/')
    assert (repo / sheet['u'][1:]).is_file()
code = (here / 'expansion.js').read_text().replace('__MARKET__',compact(market)).replace('__BINDINGS__',compact(config))
replace(' function tabWardrobe(a){',code+'\n function tabWardrobe(a){')
replace('</head>','<style>\n'+(here/'style.css').read_text()+'</style>\n</head>')
replace("  function go(){render(true)}\n  Ac['open-avatar']", "  function go(){render(true)}\n  expansion.install(Ac);\n  Ac['open-avatar']")
replace("V.avTab==='portrait'?tabPortrait(a)", "V.avTab==='arca'?expansion.inventory(a):V.avTab==='portrait'?tabPortrait(a)")
replace(".concat(phaseIdx()>=5?", ".concat([['arca','Arca','Inventory']]).concat(phaseIdx()>=5?")
replace("  CATS.forEach(function(c", "  h+=expansion.shelf()+expansion.prompt();\n  CATS.forEach(function(c")
replace('var open=done(i.n),own=!!a.owned[i.id]', 'var own=!!a.owned[i.id],extra=expansion.has(i.id),open=extra&&own||expansion.eligible(i)')
anchor = "(open?'':(PUBLIC_PRACTICE?" if forum else "(open?'':'opens after Lesson '"
replace(anchor,anchor.replace("open?'':","open?'':extra?esc(expansion.lock(i))+' · ':"))
replace("""(own?'<button class="btn sm" data-act="av-wear" """, """(own&&extra?'<button class="btn sm" data-act="te-inspect" data-id="'+i.id+'">Arca</button>':own?'<button class="btn sm" data-act="av-wear" """)
replace("""(img?sp((AT['emb_'""", """(extra?expansion.marketIcon(i.id):img?sp((AT['emb_'""")
replace("esc(i.style)+(on?' · wearing'", "esc(expansion.has(i.id)?latn(i):i.style)+(on?' · wearing'")
# Commit debit and inventory in a single persistence call. Legacy purchases keep auto-equipping.
replace("if(!i||a.owned[i.id]||!f||!f.coinsOn()||!done(i.n))return;if(f.spend(i.p)){a.owned[i.id]=1;a.worn[wkey(i)]=i.id;persist()}go()",
"""if(!a.done||!i||i.gift||i.kit||i.slot==='Companion'||!f||!f.coinsOn()||!itemsFor(a).includes(i)||a.owned[i.id]||!expansion.eligible(i))return;
   var extra=expansion.has(i.id);
   var balance=f.coins();
   if(!expansion.writable()||!Number.isSafeInteger(balance)||!Number.isSafeInteger(i.p)||i.p<0||balance<i.p)return;
   S.forum.coins=balance-i.p;
   a.owned[i.id]=1;
   if(!extra)a.worn[wkey(i)]=i.id;
   persist();
   if(extra)return expansion.inspect(i.id);
   go()""")
replace("if(!i||!a.owned[i.id])return;if(isWorn(a,i))", """if(!i||!a.owned[i.id])return;
   if(expansion.has(i.id)){if(WSLOT[i.id])expansion.move(i.id,isWorn(a,i)?'arca':'persona');return go()}
   if(isWorn(a,i))""")
# Select the cuisine puzzle by immutable ID before AND after worksheet renumbering.
replace('if(WS[i].code===code){w=WS[i];break}',"if(code==='XVIII.2'?WS[i].id==='w183':WS[i].code===code){w=WS[i];break}")
replace("function wsView(ws,embed){", """function wsView(ws,embed){
  if(ws.id==='w183')window.__tabernae.recoverDraft();""")
replace('st.sub={t:Date.now(),correct:r.c,total:r.t,res:r.res};wsFeed(ws,r.res);',"""if(ws.id==='w182'||ws.id==='w183')window.__tabernae.remember();
  if(ws.id==='w182'&&st.sub?.res?.fn2&&!st.priorCuisine)st.priorCuisine=st.sub;
  st.sub={t:Date.now(),correct:r.c,total:r.t,res:r.res};
  if(ws.id==='w183')window.__tabernae.remember();
  wsFeed(ws,r.res);""")
# Link the same Arca state to Domus and the other contextual views.
replace("['lararium','Lararium']];return", "['lararium','Lararium']];R.push(['culina','Culīna','Kitchen'],['thermae','Thermae','Baths']);return")
replace("  if(DM.room==='atrium')return h+atrium()", """  if(DM.room==='culina'||DM.room==='thermae')return h+window.__tabernae.room(DM.room)+window.__tabernae.shelf()+'</main>';
  if(DM.room==='atrium')return h+atrium()+window.__tabernae.shelf()""")
replace("if(window.__atriumView)return window.__atriumView(art);", "if(S.av?.done)art=window.__tabernae.room('atrium');if(window.__atriumView)return window.__atriumView(art);")
replace("return h+lararium()+'</main>'", "return h+window.__tabernae.room('lararium')+window.__tabernae.shelf()+lararium()+'</main>'")
replace('''h+='<div class="artban" data-cue="room-enter"><img src="'+A4('bg_tablinum')+'" alt="The tablinum, a quiet room of records and writing"></div>'+subTabs();''',"""h+=window.__tabernae.room('tablinum')+window.__tabernae.shelf()+subTabs();""")
replace("  h+=(AR.view==='match'", "  if(AR.view!=='match')h+=window.__tabernae.auxiliary('gladiator_cup');\n  h+=(AR.view==='match'")
replace('The Circus Maximus</h1>\'+(art(\'bg_circus\')?', """The Circus Maximus</h1>'+window.__tabernae.prompt()+window.__tabernae.auxiliary(S.av?.worn?.neck)+(art('bg_circus')?""")
replace("""'+bg+(AT['pc_'+pk]?""","""'+bg+(bd?.id==='C29'&&a.owned.garum_amphora&&expansion.where(a,'garum_amphora')==='merchant'?'<img class="te-setting" src="/assets/tabernae/garum.png" alt="Amphora garī">':'')+(AT['pc_'+pk]?""")
# Both wardrobe renderers share the neck and hand fits. Keep jewelry above the scarf.
replace("function wload(name){var e=WAT[name];", """function wload(name){
  if(name.startsWith('/assets/tabernae/'))return new Promise((resolve,reject)=>{
   const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=name;
  });
  var e=WAT[name];""")
fit = (here/'fit.js').read_text().replace('__NECK__',compact(data('scarf-fit.json'))).replace('__HAND__',compact(data('strigil-fit.json')))
replace('    async function render(poseId, ids, options = {}) {',fit+'\n    async function render(poseId, ids, options = {}) {',2)
replace('      for (const slot of overMantle) {','      fitExpansion(context, pose.id, outfit, art, body.canvas);\n      for (const slot of overMantle) {',2)
# The pilot source is a pinned input to the social integration. Adapt its final UI here.
if forum:
    replace('function myFaction(){if(window.__pilotFaction)', 'function myFaction(){var pick=window.__tabernae.faction();if(pick)return facOf(pick);if(window.__pilotFaction)')
    replace("var item=D.items.find(function(i){return i.id===id}),companion=CBY[cid(id)];", """var item=D.items.find(function(i){return i.id===id}),companion=CBY[cid(id)];
   if(item&&expansion.has(id))return '<li>'+expansion.marketIcon(id)+'<button class="link" data-act="te-inspect" data-id="'+id+'">'+esc(iname(item))+'</button></li>';""")
else:
    replace('override||(CLOUD.member&&CLOUD.member.faction)', 'override||window.__tabernae.faction()||(CLOUD.member&&CLOUD.member.faction)')
    replace("'Automatic factions',c.assign,[['calling','By calling'],['even','Even split']]", "'Faction enrollment',c.assign,[['calling','By calling'],['even','Even split'],['choice','Learner choice']]")
    replace('Individual overrides take priority over the automatic assignment.', 'Individual assignments take priority. Choose Automatic to allow the class setting, including learner choice.')
replace("  h+='<h3>Step 1. Plan your journey", "  h+=window.__tabernae.auxiliary('roman_multitool');\n  h+='<h3>Step 1. Plan your journey")
replace('function persist(){', 'function persist(){\n  if(window.__tabernae?.stale())return false;')
replace('next.user=identity;S=next;window.__S=S;', 'next.user=identity;S=next;window.__S=S;window.__tabernae.restore();')
replace("start:'student',uid:user.uid};window.__S=S;", "start:'student',uid:user.uid};window.__S=S;window.__tabernae.restore();")
if forum:
    replace('  S = localProgress;', '  S = localProgress;window.__tabernae.restore();')
if not forum:
    # The teacher reads a separately fetched copy. Never queue a learner save from here.
    teacher_read = 'CLOUD.student=await window.RomanWayData.student(el.dataset.uid);'
    replace(teacher_read, """CLOUD.student=JSON.parse(JSON.stringify(await window.RomanWayData.student(el.dataset.uid)));
    window.__tabernae.reconcileCuisine(CLOUD.student);""")
page.write_text(html)
