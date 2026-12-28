/** A small robots.txt reader: user-agent groups, Allow, Disallow, * and $ patterns. */

type RobotsRule = { allow: boolean; pattern: string };
type Group = { agents: string[]; rules: RobotsRule[] };

export type Robots = { isAllowed(pathAndQuery: string): boolean };

export const ALLOW_ALL: Robots = { isAllowed: () => true };
export const DISALLOW_ALL: Robots = { isAllowed: () => false };

function parseGroups(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/).slice(0, 5000)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (field === "allow" || field === "disallow") {
      lastWasAgent = false;
      if (!current) continue;
      if (value === "") continue; // "Disallow:" with nothing means allow everything
      current.rules.push({ allow: field === "allow", pattern: value });
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

function matchLength(pattern: string, path: string): number {
  // Translate the robots pattern to a regular expression: * is any run, $ anchors the end.
  // Long or wildcard-heavy patterns come from an untrusted file: cut them down so matching stays fast.
  let safe = pattern.slice(0, 300);
  if (safe.split("*").length > 9) safe = safe.slice(0, safe.indexOf("*"));
  const anchored = safe.endsWith("$");
  const body = anchored ? safe.slice(0, -1) : safe;
  const source = body.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  const re = new RegExp(`^${source}${anchored ? "$" : ""}`);
  return re.test(path) ? pattern.length : -1;
}

export function parseRobots(text: string, agentToken = "stuntdoublebot"): Robots {
  const groups = parseGroups(text);
  const own = groups.filter((g) => g.agents.some((a) => a !== "*" && agentToken.includes(a)));
  const chosen = own.length > 0 ? own : groups.filter((g) => g.agents.includes("*"));
  const rules = chosen.flatMap((g) => g.rules);
  return {
    isAllowed(path: string) {
      let best: { len: number; allow: boolean } | null = null;
      for (const rule of rules) {
        const len = matchLength(rule.pattern, path);
        if (len < 0) continue;
        if (!best || len > best.len || (len === best.len && rule.allow)) best = { len, allow: rule.allow };
      }
      return best ? best.allow : true;
    },
  };
}
