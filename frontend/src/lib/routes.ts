/** Every address in the app. Screens link through these, so an address changes in one place. */
export const routes = {
  live: "/",
  attention: "/attention",
  /** Questions only, or everything that is not a question */
  attentionFor: (show: "questions" | "steps") => `/attention?show=${show}`,
  decision: (id: string) => `/attention?decision=${encodeURIComponent(id)}`,
  pipeline: "/pipeline",
  pipelineFor: (show: "applying" | "today") => `/pipeline?show=${show}`,
  application: (id: string) => `/pipeline/${encodeURIComponent(id)}`,
  results: "/pipeline/results",
  profile: "/profile",
  preferences: "/profile?know=preferences",
  formats: "/profile/formats",
  /** Profile, with one fact open to change or settle */
  fact: (id: string) => `/profile?fact=${encodeURIComponent(id)}`,
  welcome: "/welcome",
  /** One step of setting up */
  setup: (step: number) => `/welcome?step=${step}`,
};
