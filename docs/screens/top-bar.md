# Top bar and navigation

Shows what the agent is doing, and stops it if needed.

**Address:** On every page  
**Built:** yes, in `src/features/shell`. The agent's ring opens the chat once the chat is built

## What it shows

| Part | Call |
|---|---|
| Status, current job, daily count | `getAgent`, every few seconds |
| Badge on Needs Attention | `getOverview` |

## What people can do

| Action | Call |
|---|---|
| Pause / Resume | `pauseAgent`, `resumeAgent` |
| Run once | `runAgentOnce` |
| Stop all | `stopAgent` |
| Undo, in any message | `undoChange` |

## States to build

- Running, paused, sleeping (with the next run), blocked (with the reason), stopping, stopped
- Daily limit reached
- Status can't be loaded: keep the last one and say it is old

## Rules

- Stop all looks different from the other controls and never asks first.
- Stop wins. It is sent at once, and once more if an earlier command was still on its way.
- Show **Stopping…** until the backend says `stopped`.
- The status changes as soon as a button is pressed. If the call fails, it goes back and says why.
