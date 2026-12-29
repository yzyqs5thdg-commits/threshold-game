/** Finds checkable amounts in text: money, clock times, lengths of time, distances, percentages. */

export type Quantity = { token: string; index: number; raw: string };

const WORD_NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

export function quantities(text: string): Quantity[] {
  const out: Quantity[] = [];
  const add = (re: RegExp, make: (m: RegExpExecArray) => string | null) => {
    for (const m of text.matchAll(re)) {
      const token = make(m as RegExpExecArray);
      if (token) out.push({ token, index: m.index ?? 0, raw: m[0] });
    }
  };
  add(/\$\s?(\d{1,6})(?:\.(\d{1,2}))?/g, (m) => `money:${Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"))}`);
  add(/\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/gi, (m) => {
    let h = Number(m[1]) % 12;
    if (m[3].toLowerCase() === "pm") h += 12;
    return `time:${h * 60 + Number(m[2] ?? 0)}`;
  });
  add(
    /\b(\d{1,4}|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:business\s+|working\s+)?(minute|hour|day|week|month|year)s?\b/gi,
    (m) => `time-span:${WORD_NUMBERS[m[1].toLowerCase()] ?? Number(m[1])}:${m[2].toLowerCase()}`,
  );
  add(/\b(\d{1,4}(?:\.\d+)?)\s?(mile|km|kilometer)s?\b/gi, (m) => `distance:${Number(m[1])}:${m[2].toLowerCase()}`);
  add(/\b(\d{1,3})\s?(?:%|percent\b)/gi, (m) => `percent:${Number(m[1])}`);
  return out.sort((a, b) => a.index - b.index);
}

export type Sentence = { text: string; start: number; end: number };

export function sentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  // Split on sentence ends that are followed by a space, so "$8.50" and "7:00" stay whole.
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    const atEnd = i === text.length - 1;
    if (((ch === "." || ch === "!" || ch === "?") && (atEnd || next === " " || next === "\n")) || ch === "\n" || atEnd) {
      const raw = text.slice(start, i + 1);
      const trimmed = raw.trim();
      if (trimmed) {
        const lead = raw.indexOf(trimmed);
        out.push({ text: trimmed, start: start + lead, end: start + lead + trimmed.length });
      }
      start = i + 1;
    }
  }
  return out;
}

export function sentenceAt(text: string, index: number): string {
  const all = sentences(text);
  return (all.find((s) => index >= s.start && index < s.end) ?? all[0])?.text ?? text.trim();
}
