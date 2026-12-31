# API status

> Generated from docs/api/openapi.yaml by `npm run api:generate`. Do not edit.

Contract version **0.5.0**. 58 calls: 58 on sample data, 0 built, 0 live.

| Status | Meaning |
|---|---|
| mock | Sample data answers. The backend does not exist, or has not been checked against the contract. |
| built | The backend passes its contract tests. The frontend still uses sample data. |
| live | The frontend uses the real backend. |

To move a call along, change its `x-status` in [openapi.yaml](openapi.yaml), then run `npm run api:generate` in `frontend/`.
"Reported built" marks calls the product owner says already exist. They still need checking against the contract.

## Agent

What the agent is doing, and the controls in the top bar.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /agent`<br>getAgent | Read the agent's status | mock | all |
| `POST /agent/pause`<br>pauseAgent | Pause the agent | mock | all |
| `POST /agent/resume`<br>resumeAgent | Resume the agent | mock | all |
| `POST /agent/runs`<br>runAgentOnce | Run once now | mock | all |
| `POST /agent/stop`<br>stopAgent | Stop everything | mock | all |
| `GET /overview`<br>getOverview | Read today's counts | mock | live, all |
| `GET /activity`<br>listActivity | List what the agent did | mock | live |
| `POST /undo/{token}`<br>undoChange | Undo a change | mock | all |

## Applications

Every job, from waiting in line to its final outcome.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /applications`<br>listApplications | List applications | mock | live, pipeline |
| `POST /applications`<br>addApplication | Add a job by link | mock | pipeline, chat |
| `GET /applications/{id}`<br>getApplication | Read one application | mock | application, live |
| `PATCH /applications/{id}`<br>updateApplication | Record what happened next | mock | application, pipeline |
| `POST /applications/{id}/skip`<br>skipApplication | Skip a job | mock | live, application |
| `POST /applications/{id}/mark-submitted`<br>markApplicationSubmitted | Record that the person applied themselves | mock | attention, application |
| `POST /applications/{id}/check-in`<br>checkInApplication | Say there is no reply yet | mock | pipeline |
| `GET /applications/{id}/follow-up`<br>getFollowUpDraft | Draft a follow-up message | mock | pipeline, application |
| `GET /applications/{id}/preparation`<br>getPreparation | Prepare for an interview | mock | application |
| `GET /applications/{id}/resume`<br>getApplicationResume | Open the résumé written for this job | mock | application, attention |
| `GET /results`<br>getResults | See what the applications led to | mock | results |

## Attention

What only the person can decide or do.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /attention`<br>listDecisions | List what needs the person | mock | attention, live |
| `POST /attention/{id}/answer`<br>answerDecision | Answer a question | mock | attention |
| `POST /attention/{id}/clear`<br>clearManualStep | Say a manual step is done | mock | attention |
| `POST /attention/{id}/approve`<br>approveSubmission | Approve an application before it is sent | mock | attention |
| `POST /attention/{id}/postpone`<br>postponeDecision | Move a decision to the end | mock | attention |
| `POST /attention/{id}/skip`<br>skipDecision | Skip every job waiting on a decision | mock | attention |

## Profile

What the agent knows about the person, and their rules.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /profile`<br>getProfile | Read the person's rules and picks | mock | profile, formats, onboarding, all |
| `PUT /profile`<br>saveProfile | Save the person's rules and picks | mock<br>Reported built | profile, onboarding |
| `POST /onboarding/complete`<br>completeOnboarding | Finish setting up | mock | onboarding |
| `POST /onboarding/matches`<br>findFirstMatches | Find the first jobs that fit | mock | onboarding |
| `GET /facts`<br>listFacts | List saved facts | mock | profile, onboarding |
| `POST /facts`<br>addFact | Add a fact | mock | profile, onboarding |
| `PATCH /facts/{id}`<br>updateFact | Change a fact | mock | profile, onboarding |
| `DELETE /facts/{id}`<br>deleteFact | Delete a fact | mock | profile, onboarding |
| `GET /answers`<br>listAnswers | List projects and reusable answers | mock | profile, application |
| `POST /answers`<br>addAnswer | Add a reusable answer | mock | profile, application |
| `PATCH /answers/{id}`<br>updateAnswer | Change a reusable answer | mock | profile, application |
| `DELETE /answers/{id}`<br>deleteAnswer | Delete a reusable answer | mock | profile |
| `GET /links`<br>listLinks | List saved links | mock | profile |
| `POST /links`<br>addLink | Add a link | mock | profile |
| `PATCH /links/{id}`<br>updateLink | Change a link | mock | profile |
| `DELETE /links/{id}`<br>deleteLink | Delete a link | mock | profile |

## Files

Documents, pasted notes and what was read from them.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /documents`<br>listDocuments | List documents | mock | profile |
| `POST /documents`<br>uploadDocument | Upload a document | mock | profile, onboarding |
| `PATCH /documents/{id}`<br>updateDocument | Make a résumé the default | mock | profile |
| `DELETE /documents/{id}`<br>deleteDocument | Delete a document | mock | profile |
| `GET /documents/{id}/file`<br>getDocumentFile | Open a document | mock | profile |
| `GET /sources`<br>listSources | List what was added, and what came of it | mock | profile |
| `POST /sources`<br>addNote | Paste information | mock | profile |
| `GET /sources/{id}`<br>getSource | Read one source | mock | profile, onboarding |

## Résumé formats

The layouts the agent may write in, and the optional photo.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /formats`<br>listFormats | List the résumé formats | mock<br>Reported built | formats, onboarding |
| `PUT /formats`<br>saveFormatPicks | Save only the format picks | mock | formats |
| `GET /formats/{id}`<br>getFormatPreview | Show a format's preview picture | mock<br>Reported built | formats, onboarding |
| `GET /photo`<br>getPhoto | Show the person's photo | mock<br>Reported built | formats, onboarding |
| `PUT /photo`<br>savePhoto | Add or replace the photo | mock<br>Reported built | formats, onboarding |
| `DELETE /photo`<br>deletePhoto | Remove the photo | mock<br>Reported built | formats, onboarding |

## Chat

Asking the agent questions.

| Call | What it does | Status | Screens |
|---|---|---|---|
| `GET /chat/messages`<br>listMessages | Read the conversation | mock | chat |
| `POST /chat/messages`<br>sendMessage | Ask the agent | mock | chat |
| `DELETE /chat/messages`<br>clearMessages | Clear the conversation | mock | chat |
