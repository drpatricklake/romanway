"""Compile the reviewed overlay only in a disposable test checkout."""
from pathlib import Path
import hashlib, json, subprocess, re

base = Path(__file__).resolve().parent
page = base.parents[1] / 'index.html'
def load(name):
    return json.loads((base / name).read_text())

subprocess.run(['node', str(base/'phase-h-preflight.mjs')], check=True)
manifest = load('phase-h-integration-manifest.json')
for name, pin in manifest['sourcePins'].items():
    if subprocess.check_output(['git','hash-object',name],cwd=base,text=True).strip()!=pin:
        raise ValueError(name)
corpus = {r['id']:r for r in load('phase-e-effective-corpus.json')['readings']}
intro = {r['id']:r for r in load('introduction-register.json')['records']}
edits = load('phase-i-edits.json')
targets = load('grammar-targets.json')['targets']
lessons = load('phase-d-curricular-evidence.json')['grammar']['lessons']
rows = []
for m in manifest['readings']:
    key = m['id']
    r = corpus[key]
    assert (m['title'],m['L'],m['sourceLabel']) == (r['title'],r['L'],r['sub'])
    spans = next(x for x in load(m['annotations'])['readings'] if x['id']==key)
    notes = []
    for a in spans['annotations']:
        gl = edits['gloss'].get(key,{}).pop(a['surface'],a['gloss'])
        cond = any(p['decision']=='conditional fallback' and p['line']==a['line']
                   and a['start']<=p['position']<=a['end'] for p in spans['positions'])
        start = a['start']
        # VII precedes personal pronouns. The V annotation for mē cannot
        # establish knowledge of the dative mihi in Priam's request.
        if key=='rs8' and a['surface']=='corpus fīlī meī':
            assert (a['line'],start,a['end'])==(3,10,12)
            assert re.findall(r'[^\W\d_]+',r['lines'][2])[7:12]==['Da','mihi','corpus','fīlī','meī']
            start,gl = 8,'give me the body of my son'
        notes.append([a['line'],start,a['end'],gl,cond])
    used = set()
    for line,start,end,gl,cond in notes:
        for pos in range(start,end+1):
            assert (line,pos) not in used
            used.add((line,pos))
    questions = next(x for x in load(m['assessment'])['reviewed'] if x['id']==key)
    qrows = []
    for i,q in enumerate(questions['questions']):
        change = edits['items'].pop(f'{key}:{i}',None)
        evidence = q['evidence']
        lines = [x['line'] for x in (evidence if isinstance(evidence,list) else [evidence])]
        options = q['options'].copy()
        answer = options.pop(q['correctIndex'])
        category,prompt,feedback = q['category'],q['prompt'],q['explanation']
        if change:
            line,prompt,answer,feedback,source,other,kind = (change+[None]*3)[:7]
            lines = [line]
            if source:
                feedback += ' ('+source+')'
            options = other or options
            category = kind or category
        assert lines and all(1<=n<=len(r['lines']) for n in lines)
        assert len(set([answer]+options))==4 and len(options)==3
        assert not re.search('<',re.sub('</?[uib]>','',prompt+answer+''.join(options)+feedback))
        qrows.append([category,prompt,answer,*options,feedback,lines,q['candidateId']])
    prerequisites = targets.pop(key,[])
    assert len(prerequisites)==sum(q[0]=='grammar' for q in qrows), key
    assert all(str(n) in lessons and n<=r['L']-int(m['gate']) for n in prerequisites), key
    paragraphs = intro[key]['paragraphs'] if intro[key]['status']=='author-approved assembled' else []
    row = dict(id=key,title=r['title'],L=r['L'],sub=r['sub'],lines=r['lines'],
               paragraphs=paragraphs,notes=notes,q=qrows)
    row['version'] = 'bib-'+hashlib.sha256(json.dumps(row,sort_keys=True).encode()).hexdigest()[:16]
    rows.append(row)
assert not targets and not edits['items'] and not any(edits['gloss'].values())
s = page.read_text()
def replace(anchor,value):
    global s
    assert s.count(anchor)==1, anchor
    s=s.replace(anchor,value)
replace(' GATES.forEach(function(g){byN[g.n]', ' var reviewGates=GATES; window.__bibReviewGates=reviewGates;\n GATES.forEach(function(g){byN[g.n]')
replace(' function lessonComplete(n){',' window.__bibCoreComplete=lessonComplete;\n function lessonComplete(n){')
anchor='\nrender();\n})();\n</script>\n<script type="module" src="/app-bootstrap.js"'
payload=json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
replace(anchor,'\n'+(base/'review-runtime.js').read_text().replace('/*ROWS*/',payload)+anchor)
page.write_text(s)
