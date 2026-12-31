"""Install the reviewed ladder after the original papers have been captured."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent
page = root.parents[1] / 'index.html'
source = page.read_text()
installed = '/* START SCROLLS */' in source
corpus = (root / 'phase-i-editorial.json').read_bytes()
assert hashlib.sha256(corpus).hexdigest() == 'a7d1c0e116c19dfed794b5785472dbf3a24e5288286c461443f96941e8eed534'
rows = json.loads(corpus)['readings']
manifest = json.loads((root / 'phase-h-integration-manifest.json').read_text())['readings']
register = {r['id']: r for r in json.loads((root / 'introduction-register.json').read_text())['records']}
catalogue = json.loads((root / 'catalogue-decisions.json').read_text())
titles = {entry['id']: entry for entry in catalogue['catalogue']}
assert len(titles) == len(catalogue['catalogue']) == 55
drafts = (root / 'proposed-introductions-16-54.md').read_text().split('\n### ')[1:]
assert len(rows) == len(register) == len(manifest) == 55
for row, spec in zip(rows, manifest):
    key = row['id']
    assert all(row[k] == spec[k] for k in ('id', 'gate', 'L')), key
    assert len(row['questions']) == spec['questionCount']
    assert sorted(row['questionOrder']) == sorted(q['candidateId'] for q in row['questions'])
    record = register[key]
    entry = titles[key]
    assert (entry['step'], entry['previousTitle']) == (row['step'], row['title']), key
    assert record['ordinal'] == row['step'] and record['title'] == spec['title'] == entry['title'], key
    assert entry['teaser'] and entry['latinTitle']
    # Keep the published paper titles until the final edition is installed.
    if key == 'ld56':
        gloss, = [a for a in row['annotations'] if a['surface'] == 'siti dēfessī']
        gloss['surface'] = 'sitī dēfessī'
    assert record['status'] == spec['introStatus'], key
    paragraphs = record.get('paragraphs')
    if not paragraphs:
        draft, = [d for d in drafts if '(' + key + ' ·' in d.splitlines()[0]]
        # The closing rule separates the last draft from the editorial footer.
        body = draft.partition('\n---\n')[0].strip()
        header, _, prose = body.partition('\n\n')
        assert '\n*Source:' in header, key
        paragraphs = [p.strip() for p in prose.split('\n\n') if p.strip()]
    assert paragraphs, key
    for paragraph in paragraphs:
        assert not paragraph.startswith(('*Source:', '**End of revision copy', '**Editorial note')), key
    row['intro'] = paragraphs
    row['introStatus'] = record['status']
    row['source'] = spec['sourceLabel']

def once(old, new):
    global source
    assert source.count(old) == 1, old
    source = source.replace(old, new)

if "scrollTeaser(r):'<br>'" not in source:
    visible = 'un||PUBLIC_PRACTICE' if 'function beginLocalPractice()' in source else 'un'
    once(visible + "?esc(r.title):'a scroll not yet opened')+'</b> '+chip+'<br><span",
         visible + "?scrollHeading(r):'a scroll not yet opened')+'</b> '+chip+(" + visible + "?scrollTeaser(r):'<br>')+'<span")
    once("""<h2 style="margin-top:0">'+g.title+'</h2>""",
         """<h2 style="margin-top:0">'+scrollHeading(g)+'</h2>""")
    # The legacy ladder also has an English heading. Scope this to the library.
    start = source.index('screenBiblioteca=function(){')
    heading = "<h2>'+esc(r.title)+'</h2>"
    assert source[start:].count(heading) == 1
    source = source[:start] + source[start:].replace(heading, "<h2>'+scrollHeading(r)+'</h2>")

if not installed:
    once(' GATES.forEach(function(g){byN', ' bibliographyGates=GATES;\n GATES.forEach(function(g){byN')
    once('readingCard(readingById(g.id))+nleView(g.id,true)', 'readingCard(readingById(g.id),{quiz:true,translation:false})+nleView(g.id,true)')
    if 'function beginLocalPractice()' in source:
        once('readingCard(readingById(open),{translation:needsTranslation(t)})',
             'readingCard(readingById(open),{quiz:needsQuestions(t),translation:needsTranslation(t)})')
    else:
        once("readingCard(readingById(open),{translation:task()!=='mc'})",
             "readingCard(readingById(open),{quiz:task()!=='tr',translation:task()!=='mc'})")
        once('a.readingRevision||BibliothecaHistory.originalRevision(a.targetId)',
             'a.readingRevision||BibliothecaHistory.originalRevision(a.targetId)||BibliothecaHistory.revision(a.targetId)')
        once('a.readingRevision||BibliothecaHistory.originalRevision(id)',
             'a.readingRevision||BibliothecaHistory.originalRevision(id)||BibliothecaHistory.revision(id)')
    once('function readingCard(rd, options){', '''function readingCard(rd, options){
  if(rd.scroll)return scrollCard(rd.scroll, options || {});''')
end = '\nrender();\n})();\n</script>'
data = json.dumps(rows, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
reader = (root / 'reader.js').read_text()
for name in ('dictionary', 'context'):
    marker = '/* SCROLL ' + name.upper() + ' */ null'
    assert reader.count(marker) == 1
    payload = json.loads((root / (name + '.json')).read_text())
    reader = reader.replace(marker, json.dumps(payload, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c'))
updates = json.loads((root / 'assessment-revisions.json').read_text())
if not installed:
    quiz_start = source.index('  NLESETS[r.id]={title:')
    quiz_end = source.index('\n  nleItems', quiz_start)
    quiz_expr = source[quiz_start:quiz_end].removeprefix('  NLESETS[r.id]=')
    once(source[quiz_start:quiz_end], '  NLESETS[r.id]=ladderQuiz(r);')
    once('function bankAdd(rows){', 'function ladderQuiz(r){\n  return ' + quiz_expr + '\n}\nfunction bankAdd(rows){')
review = json.loads((root / 'question-review.json').read_text())
orders = review['questionOrder']
by_id = {row['id']: row for row in rows}
assert orders.keys() <= review['revisions'].keys()
for key, order in orders.items():
    assert sorted(order) == sorted(by_id[key]['questionOrder']), key
for key, changes in review['revisions'].items():
    row = by_id[key]
    originals = {q['candidateId']: q for q in row['questions']}
    assert len({q['candidateId'] for q in changes}) == len(changes), key
    for q in changes:
        assert q['reviewNumber'] == originals[q['candidateId']]['reviewNumber'], key
        assert q['lines'] and all(1 <= n <= len(row['lines']) for n in q['lines']), key
        assert len(q['options']) == len(set(q['options'])) == 4 and 0 <= q['correctIndex'] < 4, key

gates = json.loads((root / 'gate-opening-revisions.json').read_text())
assert sorted(gates['revisions']) == ['gt17','gt30','gt36','gt42','gt52','gt57']
decisions = json.loads((root / 'decisions-28-december.json').read_text())
assert len(decisions['introductionEdits']) == 27
assert sum(map(len, decisions['revisions'].values())) == 55
assert len(decisions['questionOrder']) == 30
for key, order in decisions['questionOrder'].items():
    assert sorted(order) == sorted(by_id[key]['questionOrder']), key
    for question in decisions['revisions'].get(key, []):
        assert question['reviewNumber'] == order.index(question['candidateId']) + 1, key

# Additional direct answers in inline help, hidden only until Check.
for key, number, spans in [('gt10', 1, [[1,6,7]]), ('rs41', 9, [[4,7,9],[5,1,1]]),
                           ('ld56', 7, [[6,1,1]])]:
    item, = [q for q in catalogue['revisions'][key] if q['reviewNumber'] == number]
    item['withhold'].extend(spans)
for key, changes in catalogue['revisions'].items():
    order = decisions['questionOrder'].get(key, by_id[key]['questionOrder'])
    for item in changes:
        assert order[item['reviewNumber']-1] == item['candidateId'], key

def payload_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')

# Install each published edition in sequence for historical assignments.
installation = ('\nvar bibliographyGates;\n'+reader+'\n/* START SCROLLS */\ninstallScrolls('+data+');\n'
     'reviseScrollAssessments('+payload_json(updates)+');\n'
     'reviseScrollAssessments('+payload_json(review['revisions'])+','+payload_json(orders)+');\n'
     'reviseScrollAssessments('+payload_json(gates['revisions'])+','+payload_json(gates['questionOrder'])+');\n'
     'reviseScrollPassages('+payload_json(gates['passages'])+','+payload_json(gates['context'])+');\n'
     'reviseScrollAssessments('+payload_json(decisions['revisions'])+','+payload_json(decisions['questionOrder'])+');\n'
     'publishCatalogue('+payload_json(catalogue)+');\n'
     '/* END SCROLLS */')
if installed:
    start = source.index('\nvar bibliographyGates;\n')
    stop = source.index('/* END SCROLLS */', start) + len('/* END SCROLLS */')
    source = source[:start] + installation + source[stop:]
else:
    once(end, installation+end)
    once('</head>', '<style>'+ (root / 'reader.css').read_text()+'</style>\n</head>')
page.write_text(source)
