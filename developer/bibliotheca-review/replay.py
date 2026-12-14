"""Run from the review checkout with an empty destination. No branch or release writes."""
from pathlib import Path
import shutil, subprocess, sys

root = Path(__file__).resolve().parents[2]
dest = Path(sys.argv[1]).resolve()
edition = sys.argv[2]
revision = {'classroom':'245f5b9f236091d0c8a82c05289c0cd8a33cd6e7',
            'forum':'7d85f1a33006d41079cfe34051e1842df1bad6b5'}[edition]
if dest.exists():
    raise SystemExit('Pass a new worktree path')
subprocess.run(['git','worktree','add','--detach',str(dest),revision],cwd=root,check=True)
dev = dest / 'developer'
tests = dev / 'tests'
def run(*args):
    subprocess.run(args,cwd=dest,check=True)
for directory in [dest,tests]:
    (directory/'node_modules').symlink_to(root/directory.relative_to(dest)/'node_modules',target_is_directory=True)
shutil.copytree(root/'developer/bibliotheca-review',dev/'bibliotheca-review')
for name in ['nle.test.mjs','bibliotheca-review.test.mjs','bibliotheca-browser.test.mjs']:
    shutil.copy(root/'developer/tests'/name,tests/name)
run(sys.executable,'developer/build.py')
run('git','diff','--exit-code','--stat','--','index.html')
shutil.copy(dest/'index.html',dest/'baseline.html')
build = dev/'build.py'
if edition=='classroom':
    # main predates the shared exercise selector. Keep the instructor setting
    # authoritative and expose no Forum actions.
    with build.open('a') as out:
        out.write("""
import runpy
s=(repo/'index.html').read_text()
replace_once("readingCard(readingById(open))+'</div>'+trPanel(r)", "readingCard(readingById(open),{translation:task()!=='mc'})+'</div>'+trPanel(r)")
(repo/'index.html').write_text(s)
""")
    adapter=dev/'bibliotheca-review/build-review.py'
    adapter.write_text(adapter.read_text().replace('/app-bootstrap.js','/firebase-auth.js'))
with build.open('a') as out:
    out.write("\nimport runpy\nrunpy.run_path(str(root/'bibliotheca-review/build-review.py'),run_name='__main__')\n")
run(sys.executable,'developer/build.py')
run('node','developer/tests/nle.test.mjs','index.html')
run('node','developer/tests/bibliotheca-review.test.mjs','baseline.html',edition)
if edition=='forum':
    run('node','scripts/build-public-practice.mjs')
    for name in ['bibliotheca-options','public-isolation','bibliotheca-browser','public-browser']:
        run('node','developer/tests/'+name+'.test.mjs')
else:
    run('npm','run','test:browser','--prefix','developer/tests')
