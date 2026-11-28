# Getting started

You need Python 3.10 or newer and git.

```bash
git clone https://github.com/TheVaibhavKapoor/lifewarden.git
cd lifewarden
pip install .
lifewarden demo
```

Then use your own data:

```bash
lifewarden init
lifewarden add task="Plan the week" area=career due=2026-01-18
lifewarden run
```

If the `lifewarden` command is not found, use `python -m lifewarden` instead.

No install? [Use the playground](https://thevaibhavkapoor.github.io/lifewarden/playground/).
