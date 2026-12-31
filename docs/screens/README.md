# Screens

One page per screen: what it is for, which calls it makes, and every state it needs. The calls are described in [the contract](../api/openapi.yaml). The look is in [the mock-up](../design/README.md).

| Screen | Address | Purpose | Built |
|---|---|---|---|
| [Top bar and navigation](top-bar.md) | On every page | Shows what the agent is doing, and stops it if needed. | Not yet |
| [Live Activity](live-activity.md) | `/` | The first page: what the agent is doing now, and what needs you. | Not yet |
| [Needs Attention](needs-attention.md) | `/attention` | One decision at a time: the list on the left, the full problem on the right. | Not yet |
| [Pipeline](pipeline.md) | `/pipeline` | Every application, by stage. | Not yet |
| [Application details](application-details.md) | `/pipeline/[id]`, a panel beside the board | Everything about one application, including exactly what was sent. | Not yet |
| [Results](results.md) | `/pipeline/results` | Shows whether better matches get more replies, and where everything stands. | Not yet |
| [Profile & Sources](profile.md) | `/profile` | What the agent knows, and the person's rules. | Not yet |
| [Résumé formats](resume-formats.md) | `/profile/formats`, and step 5 of onboarding | Choose the layouts the agent may write in, and add an optional photo. | Not yet |
| [Onboarding](onboarding.md) | `/welcome` | Six short steps from a résumé to a working agent. | Not yet |
| [Agent chat](agent-chat.md) | A side panel on every page | Ask the agent instead of looking for it. | Not yet |

## On every screen

- **Loading** shows the shape of what is coming, not a spinner on a blank page.
- **Failed** says what didn't load and offers Try again. The rest of the page keeps working.
- **Empty** says what will appear here and what to do next.
- **Changes** show at once. If saving fails, put the old value back and say so.
- **Undo** appears whenever the answer has `undo`, and goes away before `undo.until`.
- **Text** in `message` from an error can be shown to people as it is.
- Everything works with a keyboard, and with reduced motion.
