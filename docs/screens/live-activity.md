# Live Activity

The first page: what the agent is doing now, and what needs you.

**Address:** `/`  
**Built:** not yet

## What it shows

| Part | Call |
|---|---|
| Current application | `getAgent`, `getApplication` |
| Four counts | `getOverview` |
| Recent activity | `listActivity` |
| Up next | `listApplications` with `stage=queued&sort=next` |
| Coming up | `listApplications` with `due=true&sort=due` |
| Needs you preview | `listDecisions` |

## What people can do

| Action | Call |
|---|---|
| Remove a job from Up next | `skipApplication` |
| Click a count | Opens that list, filtered |

## States to build

- Working on one job, or several
- Idle: next run, or waiting for work
- Nothing sent today
- Brand new account
- Loading, failed

## Rules

- Counts are links: manual steps and questions open Needs Attention, submitted opens today's list.
