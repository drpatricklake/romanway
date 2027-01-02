from pathlib import Path
import subprocess
root=Path(__file__).resolve().parent
repo=root.parent
s=subprocess.check_output(['git','show','931e0d76deb9711b70af455b3c3dbd0ce1d0a00e:index.html'],cwd=repo).decode()
def replace_once(old,new):
 global s
 assert s.count(old)==1,(old[:90],s.count(old))
 s=s.replace(old,new,1)
replace_once("<script>\n(function(){\n'use strict';", '<script src="/pilot-core.js"></script>\n<script src="/word-forms.js"></script>\n<script>\n(function(){\n\'use strict\';')
# Make legacy module controls consume the verified Firebase class settings.
for module in ['CI','BI','DM']:
 replace_once(f'function load(){{if({module}.busy)return;',f'function load(){{if(window.__pilotApply){{window.__pilotApply();return}}if({module}.busy)return;')
replace_once("function unlocked(r){if(isDone(r.id))","function unlocked(r){if(window.__pilotReadingAssigned&&window.__pilotReadingAssigned(r.id))return true;if(isDone(r.id))")
replace_once("function myFaction(){var call=", "function myFaction(){if(window.__pilotFaction){var own=window.__pilotFaction();if(own)return own}var call=")
replace_once("CI.race={ev:ev,drv:d,stake:stake,items:items", "CI.race={ev:ev,drv:d,stake:stake,ids:pick,items:items")
replace_once('R.log.push({ok:ok,ms:ms})', 'R.log.push({ok:ok,ms:ms,choice:k})')
replace_once('R.res=res;R.net=net;persist();render(true)', 'R.res=res;R.net=net;persist();if(window.__pilotTrainerFinished)window.__pilotTrainerFinished(R);render(true)')
replace_once("L:Math.max(v.lesson,x.L||0),t:x.t","L:Math.max(v.lesson,x.L||0,p[1]==='ac'?(parseAdj(v)&&parseAdj(v).t==='12'?7:20):0),t:x.t")
replace_once("screenCircus=function(){wrapAll();", "window.__circusAPI={pool:pool,trainedSet:trainedSet,drillTabs:drillTabs,EVENTS:EVENTS};\n screenCircus=function(){wrapAll();")
replace_once('memo={v:v,total:total,per:per,streak:streak,days:ds.length};memoT=now;return memo', 'memo={v:v,total:total,per:per,streak:streak,days:ds.length};memoT=now;if(window.__pilotReward)window.__pilotReward(memo);return memo')
replace_once("[wsSubmissionsHtml,notesWritesHtml,readingsInstructorHtml,setsInstructorHtml,pronInstructorHtml,labInstructorHtml]", "[wsSubmissionsHtml,notesWritesHtml,readingsInstructorHtml,setsInstructorHtml,pronInstructorHtml]")
# Authored syntax is the answer key. A dictionary candidate must not override it.
replace_once("for(var i=0;i<n;i++)if(B[i]==='V'||B[i]==='INF')A.verbs.push(i);", "var tags=(window.__LABCL||{})[id];\n  for(var i=0;i<n;i++)if(B[i]==='V'||B[i]==='INF'||tags&&tags.L>=26&&(tags.p||[]).indexOf(i)>=0)A.verbs.push(i);")
replace_once(" You may also tap other participles.", " Include the other participles identified in this sentence’s answer key.")
replace_once('\nrender();\n})();\n</script>\n<script type="module" src="/firebase-auth.js"', '\n'+(root/'pilot-ui.js').read_text()+'\nrender();\n})();\n</script>\n<script type="module" src="/firebase-auth.js"')
(repo/'index.html').write_text(s)

# Apply the Firebase social integration to the rebuilt pilot baseline.
import runpy
runpy.run_path(str(root/"apply-social.py"),run_name="__main__")

# Apply the audited NLE catalogue after the shared integrations.
runpy.run_path(str(root/"apply-nle.py"),run_name="__main__")

# Atrium rewards are computed and stored by the server; the screen only asks it to settle named items.
runpy.run_path(str(root/"apply-atrium-rewards.py"),run_name="__main__")

# Add score-driven Circus presentation after the shared and NLE integrations.
s= (repo/'index.html').read_text()
end='\nrender();\n})();\n</script>\n<script type="module" src="/firebase-auth.js"'
assert s.count(end)==1
(repo/'index.html').write_text(s.replace(end,'\n'+(root/'circus-motion.js').read_text()+end,1))

# Refine generated practice wording and English input normalization.
s=(repo/'index.html').read_text()
end='\nrender();\n})();\n</script>\n<script type="module" src="/firebase-auth.js"'
assert s.count(end)==1
(repo/'index.html').write_text(s.replace(end,'\n'+(root/'practice-clarity.js').read_text()+end,1))

# Match English calling labels to the selected origin without changing the art or Latin.
runpy.run_path(str(root/'apply-avatar-labels.py'),run_name='__main__')

# Offer the parallel, server-gated registration page without replacing existing sign-in.
s=(repo/'index.html').read_text()
s=s.replace('<h2>Welcome</h2><p>Sign in with your Google account', '<h2>Welcome</h2><p><a href="/register.html">New classroom and account options</a></p><p>Sign in with your Google account',1)
s=s.replace('<h1>Account</h1><section class="panel"><h2>Google sign-in</h2>', '<h1>Account</h1><p><a href="/register.html">Manage classrooms and account options</a></p><section class="panel"><h2>Google sign-in</h2>',1)
(repo/'index.html').write_text(s)

# Select a shared-code edition and add account-free browser saving.
runpy.run_path(str(root/'apply-public-practice.py'),run_name='__main__')

# Hide shared features and close public cloud actions after the common integrations.
runpy.run_path(str(root/'apply-public-isolation.py'),run_name='__main__')

# Retain verified asset and avatar fixes in regenerated output.
runpy.run_path(str(repo/'scripts/apply-assets.py'),run_name='__main__')
runpy.run_path(str(root/'apply-avatar-ux.py'),run_name='__main__')
runpy.run_path(str(root/'apply-persona-continuity.py'),run_name='__main__')

# Fit shoes to native legs and normalize the musician's head proportions.
runpy.run_path(str(root/'apply-avatar-fitting.py'),run_name='__main__')

# Frame the original deity art as busts in the chooser and show the current persona at promotion.
runpy.run_path(str(root/'apply-avatar-card-preview.py'),run_name='__main__')

# Add the checklist using the original completion and reward rules.
runpy.run_path(str(root/'apply-lesson-checklist.py'),run_name='__main__')

# Render Bibliothēca activities according to the edition and selected work.
runpy.run_path(str(root/'apply-bibliotheca-options.py'),run_name='__main__')

# Keep worksheet and interactive projects together in the Tablīnum.
runpy.run_path(str(root/'apply-tablinum-projects.py'),run_name='__main__')

# Give Public Practice its Forum homepage and direct marketplace.
runpy.run_path(str(root/'apply-forum-home.py'),run_name='__main__')

# Apply the focused fixes from the owner’s Forum preview review.
runpy.run_path(str(root/"apply-forum-audit.py"),run_name="__main__")

# Retain the textbook’s morphology cues in Lesson XVIII and its Codex charts.
runpy.run_path(str(root/"apply-lesson-xviii-charts.py"),run_name="__main__")

# Restore color distinctions for the textbook forms verified during the chart audit.
s = (repo / "index.html").read_text()
chart_source = (root / "morphology-chart-colors.js").read_text()
chart_data = (root / "morphology-chart-colors.json").read_text().strip()
chart_end = "\nrender();\n})();\n</script>"
assert s.count(chart_end) == 1
(repo / "index.html").write_text(
    s.replace(chart_end, "\n" + chart_source.replace("__MORPHOLOGY_CHART_COLORS__", chart_data) + chart_end, 1)
)


# Restore the irregular adverb table at its textbook position in Lesson XXXIII.
import json
s = (repo / "index.html").read_text()
lesson_prefix = 'defineLesson({"n": 33,'
lines = s.splitlines(keepends=True)
matches = [i for i, line in enumerate(lines) if line.startswith(lesson_prefix)]
assert len(matches) == 1
line_number = matches[0]
lesson = json.loads(lines[line_number].strip().removeprefix("defineLesson(").removesuffix(");"))
anchor = '<p style="margin:.35em 0 .35em 0px">The ablative without a preposition'
assert lesson["textHtml"].count(anchor) == 1
adverb_table = (root / "lesson-xxxiii-irregular-adverbs.html").read_text().strip()
lesson["textHtml"] = lesson["textHtml"].replace(anchor, adverb_table + anchor, 1)
lines[line_number] = "defineLesson(" + json.dumps(lesson, ensure_ascii=False) + ");\n"
(repo / "index.html").write_text("".join(lines))

# Apply the author's historical accuracy review to both editions.
runpy.run_path(str(root / 'apply-history-audit.py'), run_name='__main__')

# Register the approved market entries after edition-specific transforms.
runpy.run_path(str(root / "tabernae/apply.py"), run_name="__main__")

# Preserve Bibliothēca work and keep optional readings out of core lesson progress.
runpy.run_path(str(root / 'apply-bibliotheca-safeguards.py'), run_name='__main__')
runpy.run_path(str(root / "bibliotheca/apply.py"), run_name="__main__")

# Connect the full Codex to existing Circus training tabs in both editions.
s = (repo / "index.html").read_text()
practice = (root / "codex-practice.js").read_text().replace(
    "CODEX_DRILLS", (root / "codex-practice.json").read_text().strip()
)
replace_once(" function gramHtml(ts,open){", practice + "\n function gramHtml(ts,open){")
replace_once(
    """</summary><div class="apx-gb">'+hl(s.html,ts)""",
    """</summary>'+codexPractice(s._i)+'<div class="apx-gb">'+hl(s.html,ts)""",
)
replace_once(
    "CI.train={n:n,tab:tab,t0:null};",
    "CI.train={n:n,tab:tab,t0:null,codexOrigin:t.codexOrigin};",
)
replace_once(
    """data-act="cir-menu">The Circus</button></div><h1 style="font-size:1.8rem""",
    """data-act="cir-menu">The Circus</button>'+(CI.train.codexOrigin?' · <button class="link" data-act="codex-return">Back to the Codex</button>':'')+'</div><h1 style="font-size:1.8rem""",
)

# Third conjugation. Limit the macron fixes to verb prompts, preserving ducēs (leaders).
replace_once("What does ducēs mean?", "What does dūcēs mean?")
replace_once("That is delēs, from the second conjugation. Ducēs is third conjugation.",
             "That is dēlēs, from the second conjugation. Dūcēs is third conjugation.")
replace_once("future: ducēs = “you will lead.”", "future: dūcēs = “you will lead.”")
replace_once("Compare delēs, “you destroy.”", "Compare dēlēs, “you destroy.”")
for key in ("he fell", "no passive", "cecidērunt"):
    replace_once("{p:'cecīdit',m:['" + key + "'", "{p:'cecidit',m:['" + key + "'")
replace_once("['reddita est','reddit est']", "['reddita est','redditum est']")
replace_once("['Future passive',['conicietur']]", "['Future passive',['coniciētur']]")

# syn() expands even strict keys to unmarked aliases. Let gradeLatin handle leniency here.
end_of_synopsis = "['Future perfect passive',pp('coniect','erit')]])]};"
replace_once(end_of_synopsis, end_of_synopsis + "\n GRIDS.l25A.items[2].rows[2].ans=['coniciētur'];")

# Neither passive table uses the active ending -erint. Preserve the later note numbers.
exception = ('With the exception of the third person plural where <span class="lat">erint</span> '
             'is used rather than <span class="lat">erunt</span>.')
replace_once('<sup>37</sup> I will have been sent', ' I will have been sent')
replace_once('<p class="note"><sup>37</sup> ' + exception + '</p>', '')
replace_once('<sup>49</sup> I will have been taken', ' I will have been taken')
replace_once("+fn(49,'" + exception + "')", "")

# Optional Codex exercises never enter the Circus tab or lesson registries.
forms = root / "circus-practice"
review = json.loads((forms / "review.json").read_text())
assert review["status"] == "approved" and review["optional"]
sets = [{key: group[key] for key in ("id", "lesson", "section", "title", "task", "items")}
        for group in review["sets"]]
def inline_json(value):
    return json.dumps(value, ensure_ascii=False).replace("<", r"\u003c")

module = (forms / "practice.js").read_text()
module = module.replace("OPTIONAL_CODEX_SETS", inline_json(sets))
module = module.replace("ADVERB_REFERENCE", inline_json(adverb_table))
replace_once("var APX=", module + "\nvar APX=")
# Discard transient input even when the student leaves through the global header.
replace_once("function render(nav){", "function render(nav){\n  if(V.screen!=='codex-forms' && V.codexForms)delete V.codexForms;")
anchor = "else if(V.screen==='appendix')body=screenAppendix();"
replace_once(anchor, "else if(V.screen==='codex-forms')body=codexForms.screen();" + anchor)
replace_once("as we shall learn in the next lesson when the  so-called",
             "as we shall learn in Lesson XXXIX when the  so-called")
(repo / "index.html").write_text(s)
