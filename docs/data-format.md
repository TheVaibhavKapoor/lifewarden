# Data format

UTF-8 CSV files in your data folder. Dates are `YYYY-MM-DD`; a time after the date is ignored.

## tasks.csv

| Column | Type | Required | Meaning | Also recognised |
|---|---|---|---|---|
| `task` | text | yes | what to do | Title, Name, Content, Subject |
| `area` | text | no | life area, for example health or money | Category, Project, List |
| `due` | date | no | due date | Due Date, Deadline |
| `done_date` | date | no | date finished, blank while open | Completed, Completed Date, Date Completed |

## habits.csv

| Column | Type | Required | Meaning | Also recognised |
|---|---|---|---|---|
| `date` | date | yes | day | Day |
| `habit` | text | yes | habit name | Name |
| `done` | choice: yes, no | yes | yes or no | Completed, Status |

Column names ignore case, spaces and punctuation. Extra columns are kept when you add or update rows.

## Importing

```bash
lifewarden import export.csv --date-format %d/%m/%Y --map task="My column"
```

Import refuses to overwrite existing rows unless you pass `--append` or `--replace`. A replaced file keeps only the columns above.
