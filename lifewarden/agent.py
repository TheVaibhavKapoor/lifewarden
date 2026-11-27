"""Watches your tasks and habits and tells you what your life needs today."""

from __future__ import annotations

from datetime import date
from pathlib import Path

from . import core
from .core import Action

NAME = "lifewarden"
FILES = ("tasks.csv", "habits.csv")
TASKS = ["task", "area", "due", "done_date"]
HABITS = ["date", "habit", "done"]


def streak(done_days: set, today: date) -> int:
    """Consecutive days ending today, or yesterday if today is not logged yet."""
    day = today.toordinal() if today.toordinal() in done_days else today.toordinal() - 1
    count = 0
    while day in done_days:
        count, day = count + 1, day - 1
    return count


def analyse(folder: Path, today: date):
    actions, areas, open_count = [], {}, 0
    for row in core.read_csv(folder / "tasks.csv", TASKS):
        area = row["area"].lower() or "general"
        areas.setdefault(area, {"open": 0, "last": None})
        if row["done_date"]:
            when = core.as_date(row, "done_date")
            if areas[area]["last"] is None or when > areas[area]["last"]:
                areas[area]["last"] = when
            continue
        open_count += 1
        areas[area]["open"] += 1
        if row["due"]:
            left = (core.as_date(row, "due") - today).days
            if left < 0:
                actions.append(Action(90 + min(-left, 9), f"Overdue: {row['task']}",
                                      f"{area}: due {-left} day(s) ago."))
            elif left <= 3:
                actions.append(Action(70 - left, f"Due soon: {row['task']}", f"{area}: due in {left} day(s)."))
    for area, info in sorted(areas.items()):
        if info["open"] and (info["last"] is None or (today - info["last"]).days > 14):
            actions.append(Action(50, f"Give {area} some attention",
                                  f"{info['open']} open task(s) and nothing finished in the last 14 days."))
    log = {}
    for row in core.read_csv(folder / "habits.csv", HABITS):
        value = row["done"].lower()
        if value not in ("yes", "no"):
            raise core.DataError(f"{row['_where']}: done must be yes or no")
        log.setdefault(row["habit"], {})[core.as_date(row, "date").toordinal()] = value == "yes"
    summary = [f"Open tasks: {open_count}"]
    for habit, entries in sorted(log.items()):
        done_days = {day for day, ok in entries.items() if ok}
        run = streak(done_days, today)
        week = sum(1 for day in done_days if 0 <= today.toordinal() - day < 7)
        summary.append(f"{habit}: {week}/7 days, streak {run}")
        if today.toordinal() not in done_days:
            if run >= 3:
                actions.append(Action(65, f"Keep the streak: {habit}", f"{run} days in a row; not logged today."))
            elif week < 4:
                actions.append(Action(45, f"Restart: {habit}", f"Done {week} of the last 7 days."))
    return summary, actions


def write_demo(folder: Path, today: date) -> None:
    d = lambda n: core.days_ago(today, n)
    core.write_csv(folder / "tasks.csv", TASKS, [
        ["File tax documents", "money", d(2), ""], ["Book dentist visit", "health", d(-2), ""],
        ["Update portfolio", "career", d(-12), ""], ["Call parents", "family", "", d(1)],
        ["Renew insurance", "money", d(-20), d(5)],
    ])
    habits = [[d(n), "reading", "yes"] for n in range(5, 0, -1)]
    habits += [[d(n), "exercise", "yes" if n in (6, 3) else "no"] for n in range(6, -1, -1)]
    core.write_csv(folder / "habits.csv", HABITS, habits)
