// Generated from docs/api/openapi.yaml by `npm run api:generate`. Do not edit.

export const apiBase = "/api/jobs";
export const contractVersion = "0.5.0";

type Operation = { method: "get" | "post" | "put" | "patch" | "delete"; path: string; success: number; status: "mock" | "built" | "live" };

const all = {
  getAgent: { method: "get", path: "/agent", success: 200, status: "mock" },
  pauseAgent: { method: "post", path: "/agent/pause", success: 200, status: "mock" },
  resumeAgent: { method: "post", path: "/agent/resume", success: 200, status: "mock" },
  runAgentOnce: { method: "post", path: "/agent/runs", success: 202, status: "mock" },
  stopAgent: { method: "post", path: "/agent/stop", success: 202, status: "mock" },
  getOverview: { method: "get", path: "/overview", success: 200, status: "mock" },
  listActivity: { method: "get", path: "/activity", success: 200, status: "mock" },
  undoChange: { method: "post", path: "/undo/{token}", success: 204, status: "mock" },
  listApplications: { method: "get", path: "/applications", success: 200, status: "mock" },
  addApplication: { method: "post", path: "/applications", success: 201, status: "mock" },
  getApplication: { method: "get", path: "/applications/{id}", success: 200, status: "mock" },
  updateApplication: { method: "patch", path: "/applications/{id}", success: 200, status: "mock" },
  skipApplication: { method: "post", path: "/applications/{id}/skip", success: 200, status: "mock" },
  markApplicationSubmitted: { method: "post", path: "/applications/{id}/mark-submitted", success: 200, status: "mock" },
  checkInApplication: { method: "post", path: "/applications/{id}/check-in", success: 200, status: "mock" },
  getFollowUpDraft: { method: "get", path: "/applications/{id}/follow-up", success: 200, status: "mock" },
  getPreparation: { method: "get", path: "/applications/{id}/preparation", success: 200, status: "mock" },
  getApplicationResume: { method: "get", path: "/applications/{id}/resume", success: 200, status: "mock" },
  getResults: { method: "get", path: "/results", success: 200, status: "mock" },
  listDecisions: { method: "get", path: "/attention", success: 200, status: "mock" },
  answerDecision: { method: "post", path: "/attention/{id}/answer", success: 200, status: "mock" },
  clearManualStep: { method: "post", path: "/attention/{id}/clear", success: 200, status: "mock" },
  approveSubmission: { method: "post", path: "/attention/{id}/approve", success: 200, status: "mock" },
  postponeDecision: { method: "post", path: "/attention/{id}/postpone", success: 200, status: "mock" },
  skipDecision: { method: "post", path: "/attention/{id}/skip", success: 200, status: "mock" },
  getProfile: { method: "get", path: "/profile", success: 200, status: "mock" },
  saveProfile: { method: "put", path: "/profile", success: 200, status: "mock" },
  completeOnboarding: { method: "post", path: "/onboarding/complete", success: 200, status: "mock" },
  findFirstMatches: { method: "post", path: "/onboarding/matches", success: 200, status: "mock" },
  listFacts: { method: "get", path: "/facts", success: 200, status: "mock" },
  addFact: { method: "post", path: "/facts", success: 201, status: "mock" },
  updateFact: { method: "patch", path: "/facts/{id}", success: 200, status: "mock" },
  deleteFact: { method: "delete", path: "/facts/{id}", success: 200, status: "mock" },
  listAnswers: { method: "get", path: "/answers", success: 200, status: "mock" },
  addAnswer: { method: "post", path: "/answers", success: 201, status: "mock" },
  updateAnswer: { method: "patch", path: "/answers/{id}", success: 200, status: "mock" },
  deleteAnswer: { method: "delete", path: "/answers/{id}", success: 200, status: "mock" },
  listLinks: { method: "get", path: "/links", success: 200, status: "mock" },
  addLink: { method: "post", path: "/links", success: 201, status: "mock" },
  updateLink: { method: "patch", path: "/links/{id}", success: 200, status: "mock" },
  deleteLink: { method: "delete", path: "/links/{id}", success: 200, status: "mock" },
  listDocuments: { method: "get", path: "/documents", success: 200, status: "mock" },
  uploadDocument: { method: "post", path: "/documents", success: 202, status: "mock" },
  updateDocument: { method: "patch", path: "/documents/{id}", success: 200, status: "mock" },
  deleteDocument: { method: "delete", path: "/documents/{id}", success: 200, status: "mock" },
  getDocumentFile: { method: "get", path: "/documents/{id}/file", success: 200, status: "mock" },
  listSources: { method: "get", path: "/sources", success: 200, status: "mock" },
  addNote: { method: "post", path: "/sources", success: 202, status: "mock" },
  getSource: { method: "get", path: "/sources/{id}", success: 200, status: "mock" },
  listFormats: { method: "get", path: "/formats", success: 200, status: "mock" },
  saveFormatPicks: { method: "put", path: "/formats", success: 200, status: "mock" },
  getFormatPreview: { method: "get", path: "/formats/{id}", success: 200, status: "mock" },
  getPhoto: { method: "get", path: "/photo", success: 200, status: "mock" },
  savePhoto: { method: "put", path: "/photo", success: 204, status: "mock" },
  deletePhoto: { method: "delete", path: "/photo", success: 204, status: "mock" },
  listMessages: { method: "get", path: "/chat/messages", success: 200, status: "mock" },
  sendMessage: { method: "post", path: "/chat/messages", success: 200, status: "mock" },
  clearMessages: { method: "delete", path: "/chat/messages", success: 200, status: "mock" },
} as const satisfies Record<string, Operation>;

export type OperationId = keyof typeof all;

/** Who answers each call today. To switch one, change its x-status in the contract. */
export const operations: Record<OperationId, Operation> = all;
