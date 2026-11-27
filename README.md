![lifewarden](assets/banner.svg)

[![CI](https://github.com/TheVaibhavKapoor/lifewarden/actions/workflows/ci.yml/badge.svg)](https://github.com/TheVaibhavKapoor/lifewarden/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue)

**Reads your tasks and habit log and tells you what is overdue, which life area is neglected and which streak is at risk.**

It is a small rule-based agent: leave it running and it rewrites your brief whenever your data or the date changes. No AI model, no account, no network calls. Your data stays on your computer.

> Version 0.1: an early, deliberately simple release.

## Quickstart

```bash
git clone https://github.com/TheVaibhavKapoor/lifewarden.git
cd lifewarden
pip install .
lifewarden demo
```

## Real output from the demo

Produced by `lifewarden demo --today 2026-01-15` (all data is fictional):

```markdown
# lifewarden brief for 2026-01-15

- Open tasks: 3
- exercise: 2/7 days, streak 0
- reading: 5/7 days, streak 5

## Do next

1. **Overdue: File tax documents** `7413bb40`
   money: due 2 day(s) ago.
2. **Due soon: Book dentist visit** `8819b9b7`
   health: due in 2 day(s).
3. **Keep the streak: reading** `adbb028e`
   5 days in a row; not logged today.
4. **Give career some attention** `1d321173`
   1 open task(s) and nothing finished in the last 14 days.
5. **Give health some attention** `6ddf71a6`
   1 open task(s) and nothing finished in the last 14 days.
6. **Restart: exercise** `f3bea081`
   Done 2 of the last 7 days.
```

## Use your own data

Put your files in a folder called `data`, then:

```bash
lifewarden run                      # print today's brief
lifewarden watch --out brief.md     # keep running and keep brief.md current
lifewarden snooze ID --days 7       # hide an action for a while
```

`tasks.csv`: `task, area, due, done_date`. `habits.csv`: `date, habit, done` (yes or no).

`demo` writes sample files you can copy; it never overwrites existing ones. The `data` folder is in `.gitignore`. Do not commit personal data.

## How it decides

Flags overdue tasks, tasks due within 3 days, areas with open work and nothing finished in 14 days, streaks of 3 or more not yet logged today, and habits done fewer than 4 of 7 days.

## Limitations

CSV files only. No calendar connection and no notifications. `watch` runs only while the process is running.

## Roadmap

Calendar import, a combined brief with the other Warden agents.

## The Warden family

[dealwarden](https://github.com/TheVaibhavKapoor/dealwarden) · [socialwarden](https://github.com/TheVaibhavKapoor/socialwarden) · [vitalwarden](https://github.com/TheVaibhavKapoor/vitalwarden)

## License

MIT © 2026 Vaibhav Kapoor
