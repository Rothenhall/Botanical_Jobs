# Profile & Sources

What the agent knows, and the person's rules.

**Address:** `/profile`  
**Built:** yes, in `src/features/profile`

## What it shows

| Part | Call |
|---|---|
| Rules and picks | `getProfile` |
| Facts, answers, links | `listFacts`, `listAnswers`, `listLinks` |
| Documents and the upload log | `listDocuments`, `listSources` |
| Original of a document or note | `getDocumentFile`, `getSource` |

## What people can do

| Action | Call |
|---|---|
| Drop a file | `uploadDocument`, then `getSource` until it is read |
| Paste text | `addNote`, then `getSource` |
| Add a link | `addLink` |
| Edit or delete an entry | `updateFact`, `updateAnswer`, `updateLink`, `deleteFact`, `deleteAnswer`, `deleteLink`, `deleteDocument` |
| Fill the gaps | `addFact` |
| Set as default | `updateDocument` |
| Change a rule | `saveProfile` |

## States to build

- Reading, ready, couldn't read
- Two values that disagree
- A value the agent may have read wrongly (`unsure`): **Check this**, until it is saved
- No default résumé
- Nothing saved yet
- Loading, failed

## Rules

- What needs the person comes first: values that disagree, then ones to check.
- `?know=preferences` opens the rules. Each rule has its own window.
- One card takes files, text and links. The upload log sits behind its info icon.
- Each entry shows where it came from.
- Read the profile just before saving a rule, because `saveProfile` replaces all of it.
