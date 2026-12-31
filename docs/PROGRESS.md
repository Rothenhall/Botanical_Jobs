# Where the work stands

Start here if you are picking this up in a new session. Update it at the end of each piece of work.

## Built

Every screen in the approved design is built, on sample data.

| Part | Where |
|---|---|
| API contract, checks and sample data | `docs/api/`, `frontend/mocks/` |
| App frame: top bar, agent controls, navigation | `frontend/src/features/shell` |
| Live Activity, `/` | `frontend/src/features/live` |
| Needs Attention, `/attention` | `frontend/src/features/attention` |
| Pipeline, one application's details, and results, `/pipeline` | `frontend/src/features/pipeline` |
| Profile, `/profile`, and résumé formats, `/profile/formats` | `frontend/src/features/profile` |
| Onboarding, `/welcome` | `frontend/src/features/onboarding` |
| Agent chat, on every page | `frontend/src/features/chat` |

No backend is built or tested. Every call is answered by sample data.

## Next, in this order

1. **The open questions** at the end of [DECISIONS.md](DECISIONS.md). Signing in matters most: no sign-in screen is planned, and every call needs one.
2. **The backend**, from [BACKEND_HANDOVER.md](BACKEND_HANDOVER.md). Move calls over one group at a time. The screens don't change.
3. **Removing the sample data**, once every call is live. [How](SAMPLE_DATA.md#remove-it)

## How to work

- The approved design is the mock-up. Open `docs/design/mockup/index.html` in a browser. [How to use it](design/README.md)
- [FRONTEND.md](FRONTEND.md) has the steps for adding a screen, and [api/](api/README.md) the steps for changing a call.
- Finish one piece before starting the next: tests, docs and this page included.

## What the product owner has asked for

- The page never scrolls. Lists have pages. Only the Pipeline's columns scroll, and long content inside its own box, such as an application's details, the formats and the chat.
- The design follows the mock-up, movement and timings included. The chrome ring is the agent's picture. The logo and the title are "botanical."
- Sample data can be removed cleanly at any time, and every API change is written down.
- Job sites such as LinkedIn, Indeed and Naukri are parked.
