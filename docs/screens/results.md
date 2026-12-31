# Results

Shows whether better matches get more replies, and where everything stands.

**Address:** `/pipeline/results`  
**Built:** yes, in `src/features/pipeline/results`

## What it shows

| Part | Call |
|---|---|
| All charts | `getResults` |
| The daily limit, as a line on the chart by day | `getAgent` |

## What people can do

| Action | Call |
|---|---|
| Match or day, 14 or 30 days | `getResults` again |
| Bars, line or table | No call |

## States to build

- Nothing sent yet
- Loading, failed

## Rules

- Every chart is also available as a table, and the arrow keys move along it.
- Two of its colours differ from the mock-up. [DECISIONS.md](../DECISIONS.md) says why.
