import { modelMode } from "../env";
import { createLiveClient } from "./live";
import { createOfflineClient } from "./offline";
import type { ModelClient } from "./types";

export function getModelClient(): ModelClient {
  return modelMode() === "live" ? createLiveClient() : createOfflineClient();
}

export * from "./types";
