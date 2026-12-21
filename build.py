#!/usr/bin/env python3
"""Build index.html from src/: shell.html + vendor.js (React, prebuilt) + app.js (the app) + care.js (log & guides).

Usage:  python3 build.py
After building, bump CACHE in sw.js so installed phones pick up the new version.
"""
from pathlib import Path

root = Path(__file__).parent
src = root / "src"
vendor = (src / "vendor.js").read_text(encoding="utf-8")
app = (src / "app.js").read_text(encoding="utf-8")
care = (src / "care.js").read_text(encoding="utf-8") + "\n" + (src / "insights.js").read_text(encoding="utf-8")
MARK = "// @extensions (src/care.js is inserted here by build.py)"
if app.count(MARK) != 1:
    raise SystemExit("app.js must contain the @extensions marker exactly once")
app = app.replace(MARK, care)
licenses = (src / "licenses.js").read_text(encoding="utf-8")
shell = (src / "shell.html").read_text(encoding="utf-8")

if "</script" in (app).lower():
    raise SystemExit("app.js must not contain a literal </script> tag")

bundle = vendor + "\n" + app + "\n})();" + licenses
out = shell.replace("/*@BUNDLE@*/", bundle)
(root / "index.html").write_text(out, encoding="utf-8")
print(f"index.html written ({len(out) // 1024} KB)")
