// Generated from docs/api/openapi.yaml by `npm run api:generate`. Do not edit.

export interface paths {
    "/agent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the agent's status
         * @description Feeds the top bar on every screen. The frontend asks again every few seconds while the page is open.
         */
        get: operations["getAgent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/agent/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause the agent
         * @description Holds the agent after the step it is on. Applications in progress keep their place. Pausing a paused agent changes nothing.
         */
        post: operations["pauseAgent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/agent/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Resume the agent
         * @description Releases a paused agent and restarts a stopped one. Applications held by a stop continue from the step they were on.
         */
        post: operations["resumeAgent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/agent/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Run once now
         * @description Looks for jobs and works through the line once. If the agent was paused, it goes back to `paused` afterwards.
         */
        post: operations["runAgentOnce"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/agent/stop": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Stop everything
         * @description Emergency halt. Answers straight away with `stopping`. The status becomes `stopped` only once nothing is still running.
         *     Applications in progress are marked `held`, never cancelled. Nothing may be submitted after this call has answered.
         */
        post: operations["stopAgent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read today's counts
         * @description The four numbers on Live Activity, and the badge beside Needs Attention.
         */
        get: operations["getOverview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List what the agent did
         * @description Newest first.
         */
        get: operations["listActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/undo/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Undo a change
         * @description Puts back whatever the change that returned this token did, on every record it touched.
         *     The backend must not act on an undoable change in the outside world, such as sending an application, until `undo.until` has passed.
         */
        post: operations["undoChange"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List applications
         * @description One call for every list of jobs. Filters combine.
         *     - A Pipeline column: `stage=applied`. Its count is `total`.
         *     - Up next on Live Activity: `stage=queued&sort=next`
         *     - Coming up: `due=true&sort=due`
         *     - Submitted today: `submitted=today`
         *     - Finished: `stage=finished`
         *     - The Pipeline as one list: `stage=applying&stage=applied&stage=reply&stage=interview`
         *     - "Heard back?": `checkIn=true`
         */
        get: operations["listApplications"];
        put?: never;
        /**
         * Add a job by link
         * @description Puts one posting in line. Answers as soon as the link is accepted; the agent reads the posting afterwards,
         *     so company and role may be a best guess at first.
         */
        post: operations["addApplication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        /**
         * Read one application
         * @description Everything in the details panel, including what was sent.
         */
        get: operations["getApplication"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Record what happened next
         * @description No email is connected, so the person records replies, interviews, offers and rejections. Send only what changed.
         *     Changing `stage` clears `dueAt` and `note` unless they are sent too, because the old date belonged to the old stage.
         */
        patch: operations["updateApplication"];
        trace?: never;
    };
    "/applications/{id}/skip": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Skip a job
         * @description Closes a job that has not been submitted. It stays in the Pipeline under Finished.
         */
        post: operations["skipApplication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}/mark-submitted": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record that the person applied themselves
         * @description Closes anything the job was waiting for, counts toward today's limit, and sets `submittedBy` to `you`. The agent must not submit this job again.
         */
        post: operations["markApplicationSubmitted"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}/check-in": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Say there is no reply yet
         * @description Answers "Heard back?" without changing the stage. The question comes back five days later.
         */
        post: operations["checkInApplication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}/follow-up": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        /**
         * Draft a follow-up message
         * @description A short message for the person to copy and send themselves. Nothing is sent.
         */
        get: operations["getFollowUpDraft"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}/preparation": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        /**
         * Prepare for an interview
         * @description Questions this employer will probably ask, each matched to a saved answer when there is one.
         */
        get: operations["getPreparation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/applications/{id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        /**
         * Open the résumé written for this job
         * @description The exact file that was sent, or will be. Kept unchanged after submission. Answers 404 before one has been written.
         */
        get: operations["getApplicationResume"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/results": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * See what the applications led to
         * @description The Results tab. Counts submitted applications, and how many of them got a reply.
         */
        get: operations["getResults"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List what needs the person
         * @description One entry per decision, not per job. If three jobs wait on the same missing fact, that is one decision with three applications.
         *     Postings closing today or tomorrow come first, then decisions that free the most jobs, then the newest. Postponed ones come last.
         */
        get: operations["listDecisions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention/{id}/answer": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Answer a question
         * @description Uses the answer on every job waiting for it. Jobs with nothing else open continue, or continue when the agent is resumed.
         */
        post: operations["answerDecision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention/{id}/clear": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Say a manual step is done
         * @description For a CAPTCHA, sign-in, email code or failed upload: the agent continues from where it stopped.
         *     For `unconfirmed`: the person checked. If it arrived, it is recorded as submitted. If it did not, the agent submits it once more after `undo.until`.
         */
        post: operations["clearManualStep"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve an application before it is sent
         * @description The agent submits once `undo.until` has passed.
         */
        post: operations["approveSubmission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention/{id}/postpone": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Move a decision to the end
         * @description Changes the order only. Nothing continues.
         */
        post: operations["postponeDecision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attention/{id}/skip": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Skip every job waiting on a decision
         * @description Same as skipping each of its applications.
         */
        post: operations["skipDecision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the person's rules and picks
         * @description Facts, answers, links and documents have their own calls.
         */
        get: operations["getProfile"];
        /**
         * Save the person's rules and picks
         * @description Replaces all three parts, so read the profile first and send everything back.
         *     The request shape was given by the product owner. What is inside `profile` is unconfirmed.
         */
        put: operations["saveProfile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/onboarding/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish setting up
         * @description Sets `onboardedAt` and starts the agent. Until then the frontend shows onboarding. Calling it again changes nothing.
         *     `skip` lists the first matches the person turned down. They are skipped before the agent starts.
         */
        post: operations["completeOnboarding"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/onboarding/matches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Find the first jobs that fit
         * @description Looks for jobs with the rules just saved, and answers with the best three or fewer. They wait in the queue: nothing is opened, filled in or sent before `completeOnboarding`.
         *     It may take a while, so answer within 30 seconds with what there is. An empty list is a normal answer.
         *     Calling it again before setup is finished replaces the earlier matches. After that it changes nothing.
         */
        post: operations["findFirstMatches"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/facts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List saved facts
         * @description Short facts such as "Notice period, 30 days". All of them, because there are rarely more than fifty.
         */
        get: operations["listFacts"];
        put?: never;
        /**
         * Add a fact
         * @description Also answers any open question that was waiting for it.
         */
        post: operations["addFact"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/facts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a fact
         * @description The agent stops using it. Applications already sent do not change.
         */
        delete: operations["deleteFact"];
        options?: never;
        head?: never;
        /**
         * Change a fact
         * @description Setting `value` also settles a conflict, clears `unsure` even when the value stays the same, and answers any open question that was waiting on it.
         */
        patch: operations["updateFact"];
        trace?: never;
    };
    "/answers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List projects and reusable answers
         * @description Longer text the agent can draw on.
         */
        get: operations["listAnswers"];
        put?: never;
        /**
         * Add a reusable answer
         * @description Written by the person, so its source is `you`.
         */
        post: operations["addAnswer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/answers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a reusable answer
         * @description The agent stops using it. Applications already sent do not change.
         */
        delete: operations["deleteAnswer"];
        options?: never;
        head?: never;
        /**
         * Change a reusable answer
         * @description Applications already sent do not change.
         */
        patch: operations["updateAnswer"];
        trace?: never;
    };
    "/links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List saved links
         * @description Portfolio, GitHub, LinkedIn and so on.
         */
        get: operations["listLinks"];
        put?: never;
        /**
         * Add a link
         * @description With no label, the backend names it from the address.
         */
        post: operations["addLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/links/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a link
         * @description The agent stops using it on forms.
         */
        delete: operations["deleteLink"];
        options?: never;
        head?: never;
        /**
         * Change a link
         * @description Send only what changed.
         */
        patch: operations["updateLink"];
        trace?: never;
    };
    "/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List documents
         * @description Résumés first, then the newest.
         */
        get: operations["listDocuments"];
        put?: never;
        /**
         * Upload a document
         * @description Answers once the file is stored, with the source still `processing`. Read `GET /sources/{id}` until it is `ready` or `failed`.
         *     The first résumé becomes the default one. If `profile.name` is still empty, the name on it is saved there.
         */
        post: operations["uploadDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a document
         * @description Facts already read from it stay. Deleting the default résumé blocks the agent until another is chosen.
         */
        delete: operations["deleteDocument"];
        options?: never;
        head?: never;
        /**
         * Make a résumé the default
         * @description The default résumé is what the agent starts from when it writes a new one. Only one can be the default, so the old one stops being it.
         */
        patch: operations["updateDocument"];
        trace?: never;
    };
    "/documents/{id}/file": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        /**
         * Open a document
         * @description The original file, unchanged.
         */
        get: operations["getDocumentFile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List what was added, and what came of it
         * @description The upload log. Newest first.
         */
        get: operations["listSources"];
        put?: never;
        /**
         * Paste information
         * @description Reads facts and answers out of pasted text. The original text is kept.
         */
        post: operations["addNote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sources/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        /**
         * Read one source
         * @description Used while something is being read, and to show where a fact came from.
         */
        get: operations["getSource"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/formats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the résumé formats
         * @description All 25, in the order to show them. Field names are unconfirmed.
         */
        get: operations["listFormats"];
        /**
         * Save only the format picks
         * @description Proposed, not built yet. The Résumé formats screen saves on every tick. Sending the whole profile each time
         *     could overwrite something the agent saved a moment earlier, so this saves the picks alone.
         */
        put: operations["saveFormatPicks"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/formats/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The format's `id`. */
                id: string;
            };
            cookie?: never;
        };
        /**
         * Show a format's preview picture
         * @description Page 1 only, 476 x 674 px. A sharper one of 952 x 1348 px has been asked for. Loaded as the person scrolls, so let browsers cache it.
         */
        get: operations["getFormatPreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/photo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Show the person's photo
         * @description Answers 404 with `not_found` when there is none. That is normal, not a failure.
         */
        get: operations["getPhoto"];
        /**
         * Add or replace the photo
         * @description The frontend first shrinks any picture to a JPEG of at most 600 px on its longest side.
         */
        put: operations["savePhoto"];
        post?: never;
        /**
         * Remove the photo
         * @description Deletes it for good. Résumés already sent do not change.
         */
        delete: operations["deletePhoto"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/chat/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the conversation
         * @description Oldest first. The last 100 messages.
         */
        get: operations["listMessages"];
        put?: never;
        /**
         * Ask the agent
         * @description Answers with both messages once the reply is complete. The agent may add a job, save a fact, pause or resume when
         *     asked to; it never submits, skips or approves an application from the chat. Saves neither message when it fails, so
         *     the person can send the same text again.
         */
        post: operations["sendMessage"];
        /**
         * Clear the conversation
         * @description Anything the agent saved because of the chat stays.
         */
        delete: operations["clearMessages"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Error: {
            /**
             * @description What went wrong, for the frontend to act on.
             * @enum {string}
             */
            code: "unauthorized" | "not_found" | "validation_failed" | "invalid_link" | "duplicate_application" | "duplicate_label" | "daily_limit_reached" | "already_submitted" | "already_running" | "agent_stopped" | "agent_blocked" | "decision_closed" | "undo_expired" | "file_too_large" | "unsupported_file" | "rate_limited" | "server_error";
            /** @description One plain sentence for the person. */
            message: string;
            /** @description For `validation_failed`: each wrong field and what is wrong with it. */
            fields: {
                [key: string]: string;
            } | null;
            /** @description For `duplicate_application`: the one already tracked. */
            applicationId: string | null;
        };
        /** @description How to take a change back. */
        Undo: {
            token: string;
            /**
             * Format: date-time
             * @description After this, it is too late.
             */
            until: string;
        };
        Agent: {
            /**
             * @description - `running`: working.
             *     - `paused`: the person paused it.
             *     - `sleeping`: waiting for `nextRunAt`.
             *     - `blocked`: the agent itself cannot work. One stuck application never causes this.
             *     - `stopping`: a stop was asked for and something is still finishing.
             *     - `stopped`: confirmed that nothing is running.
             * @enum {string}
             */
            status: "running" | "paused" | "sleeping" | "blocked" | "stopping" | "stopped";
            /** Format: date-time */
            since: string;
            /** @description What it is working on now. With several, the one that moved last. */
            task: {
                applicationId: string;
                company: string;
                step: components["schemas"]["Step"];
            } | null;
            /**
             * Format: date-time
             * @description Set while `sleeping`.
             */
            nextRunAt: string | null;
            /** @description Set while `blocked`. */
            blockedReason: {
                /** @enum {string} */
                code: "no_default_resume" | "other";
                message: string;
            } | null;
            today: {
                submitted: number;
                /** @description `preferences.dailyLimit`. */
                limit: number;
            };
        };
        Overview: {
            /** @description Applications moving right now. */
            applyingNow: number;
            /** @description Open manual steps. */
            manualSteps: number;
            /** @description Open questions. */
            unansweredQuestions: number;
            /** @description Filled in and waiting for the person's OK. */
            awaitingApproval: number;
            submittedToday: number;
            /** @description The badge beside Needs Attention. The three open kinds added up. */
            openDecisions: number;
        };
        ActivityEvent: {
            id: string;
            /** Format: date-time */
            at: string;
            /**
             * @description `agent` is a change of status. `you` is something the person did.
             * @enum {string}
             */
            kind: "found" | "started" | "submitted" | "question" | "stopped" | "agent" | "you";
            /** @example Submitted Product Engineer application at Northwind */
            text: string;
            applicationId: string | null;
            /** @description Set when it links to a decision that is still open. */
            decisionId: string | null;
        };
        /**
         * @description - `queued`: in line. Shown as Up next, not as a Pipeline column.
         *     - `applying`: started and not submitted. Stays here while it waits for the person.
         *     - `applied`: submitted.
         *     - `reply`: a reply or an assessment.
         *     - `interview`: at the interview stage.
         *     - `finished`: over. `outcome` says how.
         * @enum {string}
         */
        Stage: "queued" | "applying" | "applied" | "reply" | "interview" | "finished";
        /**
         * @description The six steps of filling in an application, in order.
         * @enum {string}
         */
        Step: "posting" | "contact" | "resume" | "history" | "questions" | "submit";
        Pay: {
            /** @example 3800000 */
            min: number | null;
            /** @example 5000000 */
            max: number | null;
            /**
             * @description ISO 4217.
             * @example INR
             */
            currency: string;
            /** @enum {string} */
            period: "year" | "month" | "day" | "hour";
        };
        Application: {
            id: string;
            company: string;
            role: string;
            /** @example Remote, India */
            place: string;
            /** @description The original posting. */
            url: string;
            /**
             * @description Found by the agent, or added by the person.
             * @enum {string}
             */
            origin: "agent" | "link";
            /** @description `null` when the posting does not say. */
            pay: components["schemas"]["Pay"] | null;
            /** @description How well it matches. `null` until the posting has been read. */
            score: number | null;
            stage: components["schemas"]["Stage"];
            /**
             * @description Set only when `finished`.
             * @enum {string|null}
             */
            outcome: "offer" | "rejected" | "skipped" | "posting_closed" | null;
            /** @description Set only while `applying`. */
            step: components["schemas"]["Step"] | null;
            /** @description `true` when a stop interrupted it. Resuming the agent releases it. */
            held: boolean;
            /** @description The open decision it waits for. Shown as "Needs attention". */
            decisionId: string | null;
            /**
             * Format: date-time
             * @description When the posting stops taking applications.
             */
            closesAt: string | null;
            /** Format: date-time */
            submittedAt: string | null;
            /** @enum {string|null} */
            submittedBy: "agent" | "you" | null;
            /**
             * Format: date-time
             * @description The next interview, test or reply.
             */
            dueAt: string | null;
            /** @description What is next. Empty when there is nothing. */
            note: string;
            /** @description `true` when it is time to ask "Heard back?". */
            checkIn: boolean;
            /** Format: date-time */
            updatedAt: string;
        };
        ApplicationDetail: components["schemas"]["Application"] & {
            /** @description The posting as it was when the agent read it, one entry per paragraph. */
            description: string[];
            /** @description Why the agent picked it, and what might not fit. `null` until the posting has been read. */
            fit: {
                reasons: string[];
                concerns: string[];
            } | null;
            /** @description Oldest first. */
            timeline: {
                /** Format: date-time */
                at: string;
                text: string;
                /** @enum {string} */
                kind: "normal" | "stopped" | "submitted";
            }[];
            /** @description What was written on the form. */
            answers: components["schemas"]["FormAnswer"][];
            /** @description The résumé written for this job. `null` until it has been written. */
            resume: {
                formatId: string;
                formatName: string;
                photoIncluded: boolean;
            } | null;
            /** @description Proof that it arrived. `null` when none was captured, or when the person applied themselves. */
            evidence: {
                /** @description The employer's reference number. */
                reference: string | null;
                /** Format: date-time */
                capturedAt: string;
            } | null;
        };
        FormAnswer: {
            question: string;
            answer: string;
            source: components["schemas"]["SourceRef"];
        };
        ApplicationChange: {
            application: components["schemas"]["Application"];
            undo: components["schemas"]["Undo"];
        };
        Results: {
            sent: number;
            /** @description Got a reply, an interview or an offer. */
            replied: number;
            /** @description Lowest score first, or oldest day first. Empty groups are included. */
            groups: {
                minScore: number | null;
                maxScore: number | null;
                /** Format: date */
                day: string | null;
                sent: number;
                replied: number;
            }[];
            /** @description Where every submitted application stands. */
            stages: {
                /** @enum {string} */
                key: "applied" | "reply" | "interview" | "offer" | "rejected";
                count: number;
            }[];
        };
        DecisionBase: {
            id: string;
            /** @example What is your notice period? */
            title: string;
            /** @description Why the agent stopped and what happens next. */
            detail: string;
            /** @description Every job this one decision frees. */
            applications: components["schemas"]["Application"][];
            /** Format: date-time */
            stoppedAt: string;
            /**
             * Format: date-time
             * @description The soonest closing date among its jobs.
             */
            closesAt: string | null;
            postponed: boolean;
        };
        /** @description Look at `kind` to know which one it is. */
        Decision: components["schemas"]["QuestionDecision"] | components["schemas"]["ManualDecision"] | components["schemas"]["ReviewDecision"];
        /** @description The agent does not know the answer, or found two different ones. Settle it with `answerDecision`. */
        QuestionDecision: components["schemas"]["DecisionBase"] & {
            /** @constant */
            kind: "question";
            /** @description The fact it would be saved as. `null` when it would be saved as a longer answer. */
            factLabel: string | null;
            /** @description A suggestion to edit. */
            draft: string | null;
            /** @description Quick replies. May be empty. */
            options: string[];
            /** @description The different values found, with where each came from. */
            conflict: {
                value: string;
                source: components["schemas"]["SourceRef"];
            }[] | null;
            maxWords: number | null;
        } & {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "question";
        };
        /** @description Only a person can do this step. Settle it with `clearManualStep`. */
        ManualDecision: components["schemas"]["DecisionBase"] & {
            /** @constant */
            kind: "manual";
            /**
             * @description `unconfirmed`: the agent pressed Submit and saw no confirmation. It must not press it again.
             * @enum {string}
             */
            step: "captcha" | "login" | "email_code" | "upload" | "unconfirmed";
            /** @description Where to do it. */
            openUrl: string;
            /** @description For `upload`: the file the agent meant to attach. */
            fileName: string | null;
        } & {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "manual";
        };
        /** @description Everything is filled in and `autoSubmit` is off. Settle it with `approveSubmission`. */
        ReviewDecision: components["schemas"]["DecisionBase"] & {
            /** @constant */
            kind: "review";
            answers: components["schemas"]["FormAnswer"][];
        } & {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "review";
        };
        DecisionChange: {
            /** @description The jobs it touched, as they are now. */
            applications: components["schemas"]["Application"][];
            undo: components["schemas"]["Undo"];
        };
        /** @description `true`: send without asking, and stop only when unsure. `false`: show the person each application first. New accounts start with `false`. */
        AutoSubmit: boolean;
        /** @description The `id` of each picked format. New accounts start with Classic and Engineering one-page. */
        FormatPicks: string[];
        Profile: {
            name: string;
            /**
             * @description IANA name. Decides when "today" starts.
             * @example Asia/Kolkata
             */
            timeZone: string;
            preferences: {
                targetRoles: string[];
                locations: string[];
                minimumPay: {
                    amount: number;
                    currency: string;
                    /** @enum {string} */
                    period: "year" | "month" | "day" | "hour";
                } | null;
                excludedCompanies: string[];
                /** @default 25 */
                dailyLimit: number;
                /**
                 * @description `when_needed`: as soon as a job stops. `daily`: one evening summary.
                 * @enum {string}
                 */
                contactMe: "when_needed" | "daily" | "never";
            };
        };
        ProfileResponse: {
            profile: components["schemas"]["Profile"];
            autoSubmit: components["schemas"]["AutoSubmit"];
            formats: components["schemas"]["FormatPicks"];
            /**
             * Format: date-time
             * @description `null` until setup is finished.
             */
            onboardedAt: string | null;
            /**
             * @description Facts employers often ask for that are not saved yet.
             * @example [
             *       "On-call",
             *       "Current salary"
             *     ]
             */
            missingFacts: string[];
        };
        /** @description Where a value came from. */
        SourceRef: {
            /**
             * @description `source`: a file or note. `you`: typed by the person. The rest: a saved entry.
             * @enum {string}
             */
            kind: "source" | "you" | "fact" | "answer" | "link";
            /** @description For `source`: its `id`. */
            sourceId: string | null;
            /**
             * @example resume_2026.pdf
             * @example Entered by you
             */
            name: string;
        };
        Fact: {
            id: string;
            /** @example Notice period */
            label: string;
            /** @example 30 days */
            value: string;
            source: components["schemas"]["SourceRef"];
            /** @description `true` when the agent may have read it wrongly. The screens ask the person to check it. Always `false` for something the person typed. */
            unsure: boolean;
            /** @description A different value found somewhere else. The agent uses neither until the person settles it. */
            conflict: {
                value: string;
                source: components["schemas"]["SourceRef"];
            } | null;
        };
        Answer: {
            id: string;
            title: string;
            text: string;
            source: components["schemas"]["SourceRef"];
        };
        Link: {
            id: string;
            label: string;
            url: string;
        };
        Document: {
            id: string;
            name: string;
            /** @enum {string} */
            type: "resume" | "cover_letter" | "case_study" | "certificate" | "other";
            /** @description Bytes. */
            size: number;
            isDefault: boolean;
            /** @description What was read from it. */
            sourceId: string;
            /** Format: date-time */
            addedAt: string;
        };
        Source: {
            id: string;
            name: string;
            /** @enum {string} */
            kind: "file" | "note";
            /** @enum {string} */
            status: "processing" | "ready" | "failed";
            addedFacts: number;
            addedAnswers: number;
            /** @description Values that disagree with something already saved. */
            conflicts: number;
            /** @description For `failed`: one plain sentence. */
            error: string | null;
            /** @description The original text of a note. `null` for files. */
            text: string | null;
            /** Format: date-time */
            addedAt: string;
        };
        Deleted: {
            undo: components["schemas"]["Undo"];
        };
        Format: {
            /** @example engineering-one-page */
            id: string;
            /** @example Engineering one-page */
            name: string;
            /** @enum {integer} */
            pages: 1 | 2;
            /** @enum {integer} */
            columns: 1 | 2;
            /** @description `true` when the layout has a place for a photo. */
            photo: boolean;
            /** @description One line. */
            description: string;
        };
        /**
         * @description One message. The parts under the text are shown in this order: `comparison`, `facts`, `quote`, `suggestedAnswer`,
         *     `decisions`, `applications`, `screen`, `suggestions`. Messages from the person only have text.
         */
        ChatMessage: {
            id: string;
            /** @enum {string} */
            from: "you" | "agent";
            /** @description Plain text. Paragraphs are separated by a blank line. */
            text: string;
            /** @description A few numbers side by side, drawn as bars. */
            comparison: {
                /** @example Average match score */
                title: string;
                bars: {
                    /** @example Interviews and offers */
                    label: string;
                    percent: number;
                }[];
            } | null;
            /** @description Things to read as a small table, such as what is saved or what was sent. May be empty. */
            facts: {
                label: string;
                value: string;
            }[];
            /** @description Something the person wrote earlier, such as a saved answer. */
            quote: string | null;
            /** @description Jobs to show under the text. May be empty. */
            applications: components["schemas"]["Application"][];
            /** @description Open decisions to show under the text. May be empty. */
            decisions: components["schemas"]["Decision"][];
            /**
             * @description A screen worth opening next. Shown as a button.
             * @enum {string|null}
             */
            screen: "attention" | "pipeline" | "results" | "profile" | "preferences" | "formats" | null;
            /** @description Questions that follow from this answer. Pressing one sends it. May be empty. */
            suggestions: string[];
            /** @description An answer the person can use on an open question with one click. */
            suggestedAnswer: {
                decisionId: string;
                text: string;
            } | null;
            /** Format: date-time */
            at: string;
        };
    };
    responses: {
        /** @description Any other failure: 401 not signed in, 404 not found, 429 too many calls, 500 and above a fault on the server. */
        Problem: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: {
        /** @description Starts at 1. */
        Page: number;
        /** @description How many on a page. */
        PageSize: number;
        /** @description The application's `id`. */
        ApplicationId: string;
        /** @description The decision's `id`. */
        DecisionId: string;
        /** @description The entry's `id`. */
        RecordId: string;
    };
    requestBodies: {
        Skip: {
            content: {
                "application/json": {
                    /**
                     * @description `posting_closed` sets the outcome to `posting_closed`. Everything else sets `skipped`.
                     * @enum {string|null}
                     */
                    reason: "wrong_role" | "pay_too_low" | "posting_closed" | "other" | null;
                    /** @description `true` also adds the company to `excludedCompanies`. */
                    neverApplyToCompany: boolean;
                };
            };
        };
    };
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getAgent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The agent now */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agent"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    pauseAgent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The agent, now `paused` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agent"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    resumeAgent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The agent, now `running` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agent"];
                };
            };
            /** @description `agent_blocked`. The reason in `blockedReason` has to be cleared first. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    runAgentOnce: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The run has started */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agent"];
                };
            };
            /** @description `already_running`, `agent_stopped` or `agent_blocked`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    stopAgent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The agent, now `stopping` or already `stopped` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Agent"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getOverview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The counts now */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Overview"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listActivity: {
        parameters: {
            query?: {
                /** @description Starts at 1. */
                page?: components["parameters"]["Page"];
                /** @description How many on a page. */
                pageSize?: components["parameters"]["PageSize"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of events */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ActivityEvent"][];
                        page: number;
                        pageSize: number;
                        /** @description Events on all pages. */
                        total: number;
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    undoChange: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description `undo.token` from the change. */
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Undone */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description `undo_expired`. The time to undo has passed, or it was already undone. */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listApplications: {
        parameters: {
            query?: {
                /** @description Only these stages. Repeat it for more than one: `stage=reply&stage=interview`. */
                stage?: components["schemas"]["Stage"][];
                /** @description Company or role contains this text, ignoring case. */
                q?: string;
                /** @description `true` for only the ones waiting on the person. */
                needsAttention?: boolean;
                /** @description Only those submitted today. */
                submitted?: "today";
                /** @description `true` for only the ones with a date coming up. */
                due?: boolean;
                /** @description `true` for only the ones submitted, or last asked about, more than five days ago with no reply recorded. */
                checkIn?: boolean;
                /** @description `updated`, `submitted` and `match` put the highest first. `due` puts the soonest first. `next` is the order the agent will apply in. */
                sort?: "updated" | "submitted" | "match" | "company" | "due" | "next";
                /** @description Starts at 1. */
                page?: components["parameters"]["Page"];
                /** @description How many on a page. */
                pageSize?: components["parameters"]["PageSize"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of applications */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Application"][];
                        page: number;
                        pageSize: number;
                        /** @description Applications on all pages. */
                        total: number;
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    addApplication: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /**
                     * @description Link to one posting.
                     * @example https://northwind.example/careers/product-engineer
                     */
                    url: string;
                    /**
                     * @description `true` once the person has agreed to go over the daily limit for this one.
                     * @default false
                     */
                    overLimit?: boolean;
                };
            };
        };
        responses: {
            /** @description Added, with stage `queued` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Application"];
                };
            };
            /**
             * @description `duplicate_application`: already tracked, and `applicationId` says which one.
             *     `daily_limit_reached`: ask the person, then send again with `overLimit: true`.
             */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `invalid_link`. `message` says what is wrong with it. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getApplication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The application */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationDetail"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateApplication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /**
                     * @description `finished` also needs `outcome`.
                     * @enum {string}
                     */
                    stage?: "applied" | "reply" | "interview" | "finished";
                    /** @enum {string} */
                    outcome?: "offer" | "rejected";
                    /**
                     * Format: date-time
                     * @description When the reply, test or interview is due.
                     */
                    dueAt?: string | null;
                    /** @description What is next, such as "Second round". */
                    note?: string;
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationChange"];
                };
            };
            /** @description `validation_failed`. Also used for a job that has not been submitted yet. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    skipApplication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody: components["requestBodies"]["Skip"];
        responses: {
            /** @description Skipped */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationChange"];
                };
            };
            /** @description `already_submitted`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    markApplicationSubmitted: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Recorded */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationChange"];
                };
            };
            /** @description `already_submitted`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    checkInApplication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    result: "no_reply" | "followed_up";
                };
            };
        };
        responses: {
            /** @description Noted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationChange"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getFollowUpDraft: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The draft */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        text: string;
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getPreparation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Likely questions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        questions: {
                            question: string;
                            /** @description The saved answer that fits. */
                            answerId: string | null;
                            answerText: string | null;
                        }[];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getApplicationResume: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The application's `id`. */
                id: components["parameters"]["ApplicationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": string;
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getResults: {
        parameters: {
            query: {
                /** @description `match` groups by match score, `day` by the day submitted. */
                groupBy: "match" | "day";
                /** @description How many days to show. Used with `day`. */
                days?: 14 | 30;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Results"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listDecisions: {
        parameters: {
            query?: {
                /** @description Only this kind. */
                kind?: "question" | "manual" | "review";
                /** @description Starts at 1. */
                page?: components["parameters"]["Page"];
                /** @description How many on a page. */
                pageSize?: components["parameters"]["PageSize"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of open decisions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Decision"][];
                        page: number;
                        pageSize: number;
                        /** @description Open decisions on all pages. */
                        total: number;
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    answerDecision: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    answer: string;
                    /** @description `false` keeps the answer to these jobs only. `true` also saves it to the profile, and settles the conflict if there was one. */
                    saveForReuse: boolean;
                };
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecisionChange"];
                };
            };
            /** @description `decision_closed`. Someone or something already settled it. Refresh the list. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `validation_failed`. This decision does not take that action, or a value is missing or wrong. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    clearManualStep: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The code from the email. Needed for `email_code`, otherwise `null`. */
                    code: string | null;
                    /** @description Whether the employer has the application. Needed for `unconfirmed`, otherwise `null`. */
                    arrived: boolean | null;
                };
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecisionChange"];
                };
            };
            /** @description `decision_closed`. Someone or something already settled it. Refresh the list. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `validation_failed`. This decision does not take that action, or a value is missing or wrong. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    approveSubmission: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description `true` also turns on `autoSubmit` and approves everything else waiting for approval. */
                    alwaysSend: boolean;
                };
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecisionChange"];
                };
            };
            /** @description `decision_closed`. Someone or something already settled it. Refresh the list. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `validation_failed`. This decision does not take that action, or a value is missing or wrong. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    postponeDecision: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecisionChange"];
                };
            };
            /** @description `decision_closed`. Someone or something already settled it. Refresh the list. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `validation_failed`. This decision does not take that action, or a value is missing or wrong. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    skipDecision: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The decision's `id`. */
                id: components["parameters"]["DecisionId"];
            };
            cookie?: never;
        };
        requestBody: components["requestBodies"]["Skip"];
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecisionChange"];
                };
            };
            /** @description `decision_closed`. Someone or something already settled it. Refresh the list. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `validation_failed`. This decision does not take that action, or a value is missing or wrong. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The profile */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    saveProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    profile: components["schemas"]["Profile"];
                    autoSubmit: components["schemas"]["AutoSubmit"];
                    formats: components["schemas"]["FormatPicks"];
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            /** @description `validation_failed`. `fields` says which ones. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    completeOnboarding: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    /** @description Application ids from `findFirstMatches`. */
                    skip?: string[];
                };
            };
        };
        responses: {
            /** @description The profile, with `onboardedAt` set */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    findFirstMatches: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Up to three applications, all `queued`, best match first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Application"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listFacts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every fact */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Fact"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    addFact: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    label: string;
                    value: string;
                };
            };
        };
        responses: {
            /** @description Added */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Fact"];
                };
            };
            /** @description `duplicate_label`. Change the existing fact instead. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    deleteFact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Deleted"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateFact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    label?: string;
                    value?: string;
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Fact"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listAnswers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every answer */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Answer"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    addAnswer: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    title: string;
                    text: string;
                };
            };
        };
        responses: {
            /** @description Added */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Answer"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    deleteAnswer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Deleted"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateAnswer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    title?: string;
                    text?: string;
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Answer"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listLinks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every link */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Link"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    addLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    url: string;
                    label?: string;
                };
            };
        };
        responses: {
            /** @description Added */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Link"];
                };
            };
            /** @description `invalid_link`. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    deleteLink: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Deleted"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateLink: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    url?: string;
                    label?: string;
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Link"];
                };
            };
            /** @description `invalid_link`. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listDocuments: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every document */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Document"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    uploadDocument: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description PDF, Word or text. Up to 10 MB.
                     */
                    file: string;
                };
            };
        };
        responses: {
            /** @description Stored, and being read */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        document: components["schemas"]["Document"];
                        source: components["schemas"]["Source"];
                    };
                };
            };
            /** @description `file_too_large`. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `unsupported_file`. */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    deleteDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Deleted"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @constant */
                    isDefault: true;
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Document"];
                };
            };
            /** @description `validation_failed`. Only a résumé can be the default. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getDocumentFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file, in its own type */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listSources: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every source */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Source"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    addNote: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    text: string;
                };
            };
        };
        responses: {
            /** @description Being read */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Source"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getSource: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The entry's `id`. */
                id: components["parameters"]["RecordId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The source, with its original text when there is any */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Source"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listFormats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every format */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Format"][];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    saveFormatPicks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    formats: components["schemas"]["FormatPicks"];
                };
            };
        };
        responses: {
            /** @description Saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        formats: components["schemas"]["FormatPicks"];
                    };
                };
            };
            /** @description `validation_failed`. No format was sent, or one is unknown. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getFormatPreview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The format's `id`. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The picture */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/png": string;
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getPhoto: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The photo */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": string;
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    savePhoto: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "image/jpeg": string;
            };
        };
        responses: {
            /** @description Saved */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description `file_too_large`. Over 1 MB. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description `unsupported_file`. Not a JPEG. */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    deletePhoto: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Removed */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            default: components["responses"]["Problem"];
        };
    };
    listMessages: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The messages */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ChatMessage"][];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    sendMessage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    text: string;
                    /** @description What the person is looking at, so "this one" makes sense. */
                    context: {
                        /** @enum {string} */
                        screen: "live" | "attention" | "pipeline" | "profile";
                        applicationId: string | null;
                        decisionId: string | null;
                    };
                };
            };
        };
        responses: {
            /** @description The question and the reply */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        question: components["schemas"]["ChatMessage"];
                        reply: components["schemas"]["ChatMessage"];
                    };
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    clearMessages: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cleared */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Deleted"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
}
