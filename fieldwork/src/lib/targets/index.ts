import { z } from "zod";
import { getBotMode, juniperReply } from "../demo/juniper";
import { safeFetch, type Fetcher } from "../crawl/safe-fetch";

/** What a chat target can come back with. */
export type AskResult =
  | { kind: "answer"; text: string }
  | { kind: "needs_person" } // a person must paste the answer
  | { kind: "error"; message: string };

/** One way of putting a question to the AI under test. */
export interface ChatTarget {
  kind: "demo" | "http" | "manual";
  ask(question: string): Promise<AskResult>;
}

const MAX_ANSWER_CHARS = 8000;

/** The built-in Juniper Bakehouse bot. */
export class DemoTarget implements ChatTarget {
  kind = "demo" as const;
  async ask(question: string): Promise<AskResult> {
    return { kind: "answer", text: juniperReply(question, getBotMode()) };
  }
}

export const HttpTargetConfigSchema = z.object({
  endpoint: z.string().url(),
  headers: z.record(z.string(), z.string()).default({}),
  requestField: z.string().min(1).max(60).default("message"),
  responseField: z.string().min(1).max(120).default("reply"),
});
export type HttpTargetConfig = z.infer<typeof HttpTargetConfigSchema>;

function pick(obj: unknown, dottedPath: string): unknown {
  let cur: unknown = obj;
  for (const part of dottedPath.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

/** Posts the question as JSON to an endpoint and reads the answer from one field of the JSON reply. */
export class HttpTarget implements ChatTarget {
  kind = "http" as const;
  constructor(
    private config: HttpTargetConfig,
    private fetcher: Fetcher = safeFetch,
  ) {}

  async ask(question: string): Promise<AskResult> {
    let res;
    try {
      res = await this.fetcher(this.config.endpoint, {
        method: "POST",
        headers: { ...this.config.headers, "content-type": "application/json", accept: "application/json, text/plain" },
        body: JSON.stringify({ [this.config.requestField]: question }),
        timeoutMs: 30_000,
        maxBytes: 200_000,
      });
    } catch (e) {
      return { kind: "error", message: e instanceof Error ? e.message : "The endpoint could not be reached." };
    }
    if (res.status < 200 || res.status >= 300) return { kind: "error", message: `The endpoint answered with status ${res.status}.` };
    let text: unknown;
    try {
      text = pick(JSON.parse(res.body), this.config.responseField);
    } catch {
      text = /text\/plain/i.test(res.headers["content-type"] ?? "") ? res.body : undefined;
    }
    if (typeof text !== "string" || !text.trim()) {
      return { kind: "error", message: `The reply had no text in the "${this.config.responseField}" field.` };
    }
    return { kind: "answer", text: text.slice(0, MAX_ANSWER_CHARS) };
  }
}

/** The question is shown to a person, who asks it by hand and pastes the answer. */
export class ManualTarget implements ChatTarget {
  kind = "manual" as const;
  async ask(): Promise<AskResult> {
    return { kind: "needs_person" };
  }
}

export function makeTarget(kind: string, configJson: string | null): ChatTarget {
  if (kind === "demo") return new DemoTarget();
  if (kind === "http") {
    let raw: unknown = {};
    try {
      raw = JSON.parse(configJson ?? "{}");
    } catch {
      // fall through to the schema error below
    }
    const parsed = HttpTargetConfigSchema.safeParse(raw);
    if (!parsed.success) {
      return { kind: "http", ask: async () => ({ kind: "error", message: "The endpoint settings are not complete." }) };
    }
    return new HttpTarget(parsed.data);
  }
  return new ManualTarget();
}

export const MAX_MANUAL_ANSWER_CHARS = MAX_ANSWER_CHARS;
