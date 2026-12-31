# Pipeline

Every application, by stage.

**Address:** `/pipeline`  
**Built:** yes, in `src/features/pipeline`

## What it shows

| Part | Call |
|---|---|
| Each column and its count | `listApplications` with `stage`, once per column, 30 at a time. More load as the column scrolls |
| List | `listApplications` with all four stages at once, a page at a time |
| Finished list | `listApplications` with `stage=finished` |
| The numbers on the filters | `listApplications` with `pageSize=1`, for its `total` |
| Heard back? | `listApplications` with `checkIn=true` |

## What people can do

| Action | Call |
|---|---|
| Drag a card, or say what came back | `updateApplication` |
| Not yet, or I followed up | `checkInApplication` |
| Follow up | `getFollowUpDraft` |
| Add a job | `addApplication` |

## States to build

- Board, list, and list only on phones
- Search and filters, with no results
- Empty board
- Adding a job: bad link, already tracked (link to it), over the daily limit (ask, then `overLimit`)
- Loading, failed

## Rules

- The address holds the view, so a link or a reload shows the same thing: `view` (`list` or `finished`), `show` (`attention` or `today`), `q`, `sort` and `stage`.
- A narrow page shows one stage at a time. Swiping moves between them.
- A card that is dragged goes to its new column at once, and back if saving fails. On a touch screen it needs a short hold first. The same change can be made without dragging, in the application's details.
- The cards wait until it is known whether the page asks **Heard back?**, so they never move under the mouse.
- **Follow up** appears more than a week after sending.
- Four columns: Applying, Applied, Reply / Assessment, Interview. Queued jobs are on Live Activity.
- Each column scrolls on its own.
- The agent moves cards to Applying and Applied. The person moves the rest, because no email is connected.
- Live Activity links here with `?show=applying` or `?show=today`.
