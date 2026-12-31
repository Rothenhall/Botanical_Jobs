# Where the work stands

Start here if you are picking this up in a new session. Update it at the end of each piece of work.

## Built

| Part | Where |
|---|---|
| API contract, checks and sample data | `docs/api/`, `frontend/mocks/` |
| App frame: top bar, agent controls, navigation | `frontend/src/features/shell` |
| Live Activity, `/` | `frontend/src/features/live` |
| Needs Attention, `/attention` | `frontend/src/features/attention` |

No backend is built or tested. Every call is answered by sample data.

## Next, in this order

1. **Pipeline**, `/pipeline`, with one application's details at `/pipeline/<id>` and the results. [Its page](screens/pipeline.md)
2. **Profile**, `/profile`, with the résumé formats
3. **Onboarding**
4. **Agent chat**, opened by the ring in the navigation. It narrows the page beside it

Pages for the first two exist and say "not built yet". The ring does nothing yet.

## How to work

- The approved design is the mock-up. Open `docs/design/mockup/index.html` in a browser. [How to use it](design/README.md)
- [FRONTEND.md](FRONTEND.md) has the steps for adding a screen, and [api/](api/README.md) the steps for changing a call.
- Finish a screen before starting the next: tests, docs and this page included.

## What the product owner has asked for

- The page never scrolls. Lists have pages. Only the Pipeline's columns scroll, each by itself.
- The design follows the mock-up. The chrome ring is the agent's picture. The logo and the title are "botanical."
- Sample data can be removed cleanly at any time, and every API change is written down.
- Job sites such as LinkedIn, Indeed and Naukri are parked.

Questions still open are at the end of [DECISIONS.md](DECISIONS.md).
