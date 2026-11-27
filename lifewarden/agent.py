"""Watches your tasks and habits and tells you what your life needs today."""

from __future__ import annotations

from datetime import date
from pathlib import Path

from . import core
from .core import Action, Field, Table

NAME = "lifewarden"
COLOUR = "#f59e0b"
TABLES = (
    Table("tasks.csv", (
        Field("task", "what to do", required=True, aliases=("Title", "Name", "Content", "Subject")),
        Field("area", "life area, for example health or money", aliases=("Category", "Project", "List")),
        Field("due", "due date", "date", aliases=("Due Date", "Deadline")),
        Field("done_date", "date finished, blank while open", "date",
              aliases=("Completed", "Completed Date", "Date Completed")),
    )),
    Table("habits.csv", (
        Field("date", "day", "date", True, ("Day",)),
        Field("habit", "habit name", required=True, aliases=("Name",)),
        Field("done", "yes or no", "choice", True, ("Completed", "Status"), ("yes", "no"),
              (("y", "yes"), ("true", "yes"), ("1", "yes"), ("done", "yes"),
               ("n", "no"), ("false", "no"), ("0", "no"))),
    )),
)
DEFAULTS = {"due_soon_days": 3, "area_quiet_days": 14, "streak_min": 3, "weekly_target": 4}


def streak(done_days: set, today: date) -> int:
    """Consecutive days ending today, or yesterday if today is not logged yet."""
    day = today.toordinal() if today.toordinal() in done_days else today.toordinal() - 1
    count = 0
    while day in done_days:
        count, day = count + 1, day - 1
    return count


def habit_days(folder: Path) -> dict:
    """{habit: set of ordinal days on which it was done}. A later row replaces an earlier one."""
    log = {}
    for row in core.read_table(folder, TABLES[1]):
        entries = log.setdefault(row["habit"], {})
        entries[date.fromisoformat(row["date"]).toordinal()] = row["done"] == "yes"
    return {habit: {d for d, ok in entries.items() if ok} for habit, entries in sorted(log.items())}


def analyse(folder: Path, today: date, settings: dict):
    actions, areas, open_count = [], {}, 0
    for row in core.read_table(folder, TABLES[0]):
        area = row["area"].lower() or "general"
        info = areas.setdefault(area, {"open": 0, "last": None})
        if row["done_date"]:
            ago = core.age(today, row["done_date"])
            if ago >= 0 and (info["last"] is None or ago < info["last"]):
                info["last"] = ago
            continue
        open_count += 1
        info["open"] += 1
        if row["due"]:
            left = -core.age(today, row["due"])
            if left < 0:
                actions.append(Action(90 + min(-left, 9), f"Overdue: {row['task']}",
                                      f"{area}: due {-left} day(s) ago."))
            elif left <= settings["due_soon_days"]:
                actions.append(Action(70 - min(left, 10), f"Due soon: {row['task']}",
                                      f"{area}: due in {left} day(s)."))
    limit = settings["area_quiet_days"]
    for area, info in sorted(areas.items()):
        if info["open"] and (info["last"] is None or info["last"] > limit):
            actions.append(Action(50, f"Give {area} some attention",
                                  f"{info['open']} open task(s) and nothing finished in the last {limit:g} days."))
    summary = [f"Open tasks: {open_count}"]
    for habit, done_days in habit_days(folder).items():
        run = streak(done_days, today)
        week = sum(1 for day in done_days if 0 <= today.toordinal() - day < 7)
        summary.append(f"{habit}: {week}/7 days, streak {run}")
        if today.toordinal() not in done_days:
            if run >= settings["streak_min"] and run > 0:
                actions.append(Action(65, f"Keep the streak: {habit}", f"{run} days in a row; not logged today."))
            elif week < settings["weekly_target"]:
                actions.append(Action(45, f"Restart: {habit}", f"Done {week} of the last 7 days."))
    return summary, actions


def charts(folder: Path, today: date):
    week = [(habit, float(sum(1 for d in days if 0 <= today.toordinal() - d < 7)))
            for habit, days in habit_days(folder).items()]
    counts = {}
    for row in core.read_table(folder, TABLES[0]):
        if not row["done_date"]:
            area = row["area"].lower() or "general"
            counts[area] = counts.get(area, 0.0) + 1
    return [("Habit days this week", week), ("Open tasks by area", sorted(counts.items()))]


def write_demo(folder: Path, today: date) -> None:
    d = lambda n: core.days_ago(today, n)
    core.write_csv(folder / "tasks.csv", TABLES[0].names, [
        ["File tax documents", "money", d(2), ""], ["Book dentist visit", "health", d(-2), ""],
        ["Update portfolio", "career", d(-12), ""], ["Call parents", "family", "", d(1)],
        ["Renew insurance", "money", d(-20), d(5)],
    ])
    habits = [[d(n), "reading", "yes"] for n in range(5, 0, -1)]
    habits += [[d(n), "exercise", "yes" if n in (6, 3) else "no"] for n in range(6, -1, -1)]
    core.write_csv(folder / "habits.csv", TABLES[1].names, habits)
