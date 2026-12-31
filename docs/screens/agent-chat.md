# Agent chat

Ask the agent instead of looking for it.

**Address:** A side panel on every page  
**Built:** not yet

## What it shows

| Part | Call |
|---|---|
| Conversation | `listMessages` |

## What people can do

| Action | Call |
|---|---|
| Send | `sendMessage`, with what the person is looking at |
| Use this answer | Fills the box in Needs Attention. The person still sends it |
| Clear | `clearMessages` |

## States to build

- Welcome, with suggestions that fit the page
- Thinking
- Jobs in an answer
- Suggests an answer
- Can't answer
- Not sent, with Try again

## Rules

- The page makes room for the panel. On phones it covers the page.
