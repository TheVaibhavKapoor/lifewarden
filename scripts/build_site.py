"""Assemble the concept page (site root) and the playground into _site/."""
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
site = root / "_site"
shutil.rmtree(site, ignore_errors=True)
shutil.copytree(root / "concept", site)
shutil.copytree(root / "playground", site / "playground")
shutil.copytree(root / "lifewarden", site / "py" / "lifewarden", ignore=shutil.ignore_patterns("__pycache__"))
redirect = site / "concept" / "index.html"
redirect.parent.mkdir()
redirect.write_text(
    "<!doctype html>\n"
    '<html lang="en">\n'
    "<head>\n"
    '<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    '<meta http-equiv="refresh" content="0; url=../">\n'
    '<link rel="canonical" href="../">\n'
    "<title>Lifewarden</title>\n"
    "</head>\n"
    "<body>\n"
    '<p>The concept page now lives at <a href="../">the site root</a>.</p>\n'
    "</body>\n"
    "</html>\n",
    encoding="utf-8",
)
(site / ".nojekyll").touch()
print(f"Built {site}")
