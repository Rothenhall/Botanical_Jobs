# Agent chat

Ask the agent instead of looking for it.

**Address:** A side panel on every page  
**Built:** yes, in `src/features/chat`

## What it shows

| Part | Call |
|---|---|
| Conversation | `listMessages`, once the chat is opened |
| What the person is looking at | The address, with `getApplication` or `listDecisions` |

## What people can do

| Action | Call |
|---|---|
| Send | `sendMessage`, with what the person is looking at |
| Use this answer | Fills the box in Needs Attention. The person still sends it |
| Clear | `clearMessages`, with Undo |
| Ask from another screen | **Ask the agent** on a question, and **Practise with the agent** in an application's Prepare tab |

## States to build

- Welcome, with suggestions that fit the page
- Thinking
- Jobs in an answer
- Suggests an answer
- Can't answer
- Not sent, with Try again
- The conversation didn't load

## Rules

- The agent's ring opens and closes it on every page. On a phone the ring sits in the middle of the tabs.
- The page makes room for the panel. Where there is no room, up to 1000 px wide, it lies over the page. On phones it covers the page, and pulling its top edge down closes it.
- An answer shows its parts in this order: text, comparison, facts, quote, suggested answer, decisions, applications, a link to a screen, suggestions. Every part but the text may be missing.
- A new answer arrives word by word, once. Older ones are simply there.
- The conversation goes on while the chat is closed. A half-written message is kept.
- Escape closes it and gives the focus back to the ring. Enter sends, Shift and Enter starts a new line.
