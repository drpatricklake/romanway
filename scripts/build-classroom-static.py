"""Stage the Classroom browser files separately from the server-side API."""
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public"
BROWSER_FILES = (
    "index.html", "register.html", "setup-check.html",
    "firebase-auth.js", "firebase-classroom.js", "firebase-data.js",
    "firebase-social.js", "pilot-core.js", "word-forms.js",
    "registration-ui.js", "setup-check-ui.js",
)

if OUTPUT.exists():
    shutil.rmtree(OUTPUT)
OUTPUT.mkdir()
for name in BROWSER_FILES:
    shutil.copy2(ROOT / name, OUTPUT / name)
shutil.copytree(ROOT / "assets", OUTPUT / "assets")
subprocess.run(
    [sys.executable, str(ROOT / "scripts/verify-assets.py"), "--deployment", str(OUTPUT)],
    check=True,
)
