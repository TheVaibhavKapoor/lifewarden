<div align="center">

![lifewarden](assets/banner.svg)

[![CI](https://github.com/TheVaibhavKapoor/lifewarden/actions/workflows/ci.yml/badge.svg)](https://github.com/TheVaibhavKapoor/lifewarden/actions/workflows/ci.yml)
[![Playground](https://img.shields.io/badge/playground-try_it_free-brightgreen)](https://thevaibhavkapoor.github.io/lifewarden/playground/)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue)

### [**Try it in your browser, free, no sign-up →**](https://thevaibhavkapoor.github.io/lifewarden/playground/)

[Read the concept page →](https://thevaibhavkapoor.github.io/lifewarden/)

</div>

**Turns your tasks and habit log into what is overdue, what is neglected and which streak is at risk.** Built for anyone juggling work, money, health, family and habits.

![Dashboard from the sample data](assets/dashboard.png)

## Why use it

- **Free and private.** No account, no API key, no dependencies. The command line makes no network calls, and the playground processes your data in your browser tab.
- **Answers, not charts only.** A prioritised list of what to do next, each with the reason.
- **Your files.** Plain CSV in, Markdown, JSON or an HTML dashboard out.
- **Works with AI assistants.** An [MCP server](docs/mcp.md), a [skill](skills/lifewarden/SKILL.md) and a [Claude Code agent](.claude/agents/lifewarden.md) are included.

The checks are fixed rules, not an AI model, so the same data gives the same answer.

## Three ways to use it

| Way | How |
|---|---|
| Browser | [Open the playground](https://thevaibhavkapoor.github.io/lifewarden/playground/) |
| Command line | Install below |
| AI assistant | [Connect the MCP server](docs/mcp.md) |

## Install

```bash
git clone https://github.com/TheVaibhavKapoor/lifewarden.git
cd lifewarden
pip install .
lifewarden demo
```

## Everyday commands

```bash
lifewarden init                          # empty files in ./data
lifewarden import export.csv            # bring in a CSV export
lifewarden add task="Plan the week" area=career due=2026-01-18
lifewarden update --where task="Plan the week" done_date=2026-01-17
lifewarden run                           # today's brief
lifewarden run --format html --out brief.html
lifewarden watch                         # keep brief.md current
lifewarden snooze ID --days 7
lifewarden check                         # find mistakes in your data
```

`add`, `update` and `import` validate the whole file before saving and keep a `.bak` copy of the previous version.

## Sample output

All sample data is fictional. This is the real output for 15 January 2026:

```markdown
# lifewarden brief for 2026-01-15

- Open tasks: 3
- exercise: 2/7 days, streak 0
- reading: 5/7 days, streak 5

## Do next

1. **Overdue: File tax documents** `7413bb40` (high)
   money: due 2 day(s) ago.
2. **Due soon: Book dentist visit** `8819b9b7` (medium)
   health: due in 2 day(s).
3. **Keep the streak: reading** `adbb028e` (medium)
   5 days in a row; not logged today.
4. **Give career some attention** `1d321173` (low)
   1 open task(s) and nothing finished in the last 14 days.
5. **Give health some attention** `6ddf71a6` (low)
   1 open task(s) and nothing finished in the last 14 days.
6. **Restart: exercise** `f3bea081` (low)
   Done 2 of the last 7 days.
```

## Your data

- `tasks.csv`: `task`, `area`, `due`, `done_date`
- `habits.csv`: `date`, `habit`, `done`

See [data format](docs/data-format.md), including recognised column names.

## How it decides

- Overdue tasks come first, then tasks due within 3 days.
- An area with open work and nothing finished in 14 days is flagged.
- A streak of 3 or more that is not logged today, or a habit done under 4 of 7 days, is flagged.

Change the numbers in [configuration](docs/configuration.md).

## Documentation

[Getting started](docs/getting-started.md) · [Data format](docs/data-format.md) · [Configuration](docs/configuration.md) · [Daily automation](docs/automation.md) · [AI assistants](docs/mcp.md) · [Privacy](docs/privacy.md)

## Limitations

CSV files only. No calendar connection and no notifications. This is an early release (0.2.0) without real-world usage reports yet: [tell us what breaks](https://github.com/TheVaibhavKapoor/lifewarden/issues).

## Contributing

Ideas and fixes are welcome. Read [CONTRIBUTING](CONTRIBUTING.md). If this helps you, a star helps others find it.

## The Warden family

| Agent | What it does | Try |
|---|---|---|
| [dealwarden](https://github.com/TheVaibhavKapoor/dealwarden) | Turns a CRM export into a short list of deals to follow up, fix or close. | [Playground](https://thevaibhavkapoor.github.io/dealwarden/) |
| [socialwarden](https://github.com/TheVaibhavKapoor/socialwarden) | Turns your post statistics into a short list of where to publish, what dropped and what to try. | [Playground](https://thevaibhavkapoor.github.io/socialwarden/) |
| [vitalwarden](https://github.com/TheVaibhavKapoor/vitalwarden) | Compares your last week with your own earlier baseline in sleep, steps, resting heart rate, water and mood. | [Playground](https://thevaibhavkapoor.github.io/vitalwarden/) |

## License

MIT © 2026 Vaibhav Kapoor
