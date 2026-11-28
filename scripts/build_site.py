"""Assemble the playground and the concept page into _site/."""
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
site = root / "_site"
shutil.rmtree(site, ignore_errors=True)
shutil.copytree(root / "playground", site)
shutil.copytree(root / "concept", site / "concept")
shutil.copytree(root / "lifewarden", site / "py" / "lifewarden", ignore=shutil.ignore_patterns("__pycache__"))
(site / ".nojekyll").touch()
print(f"Built {site}")
