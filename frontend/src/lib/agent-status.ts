import type { Schemas } from "@/api/client";

/** The agent's state in one word, the same everywhere */
export const statusName: Record<Schemas["Agent"]["status"], string> = { running: "Running", paused: "Paused", sleeping: "Sleeping", blocked: "Blocked", stopping: "Stopping…", stopped: "Stopped" };
