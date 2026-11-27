# Configuration

Create `config.json` in your data folder to change any threshold:

```json
{"thresholds": {"due_soon_days": 3, "area_quiet_days": 14}}
```

| Threshold | Default |
|---|---|
| `due_soon_days` | 3 |
| `area_quiet_days` | 14 |
| `streak_min` | 3 |
| `weekly_target` | 4 |

Unknown names and negative values are rejected.
