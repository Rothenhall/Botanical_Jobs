# Live Activity

The first page: what the agent is doing now, and what needs you.

**Address:** `/`  
**Built:** yes, in `src/features/live`

## What it shows

| Part | Call |
|---|---|
| Current application | `getAgent`, and `listApplications` with `stage=applying`. Those with a `decisionId` are left out, because they wait for the person |
| Four counts | `getOverview` |
| Recent activity | `listActivity` |
| Up next, and its count | `listApplications` with `stage=queued&sort=next` |
| Sent today | `listApplications` with `submitted=today` |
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

- Counts are links. **Manual steps** adds `manualSteps` and `awaitingApproval`, and opens `/attention?show=steps`. **Unanswered questions** opens `/attention?show=questions`. **Applying now** and **Submitted today** open `/pipeline?show=applying` and `/pipeline?show=today`.
- Wide screens show three lists, narrower ones two, and phones one at a time. A hidden list makes no calls.
- No one knows how long a step takes, so its bar moves without filling up.
