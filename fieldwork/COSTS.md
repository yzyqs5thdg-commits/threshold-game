# Model cost of one audit

These are estimates worked out from token counts and list prices. They have not been measured
against real calls, because no API key was available while building. Treat them as a starting
point and check them against your first real audit.

## Prices used

From the Anthropic models overview, checked 2026-12-28. Set in `src/config/models.ts`.

| Role | Model | Input, per million tokens | Output, per million tokens |
| --- | --- | --- | --- |
| Judge (also reads rules off pages) | `claude-opus-5-6` | $4.00 | $20.00 |
| Question writer | `claude-haiku-5-5` | $0.10 | $0.50 |

## Tokens assumed per call

Also in `src/config/models.ts`, as `TOKEN_ESTIMATES`. The app uses the same numbers for the
estimate it shows before a run.

| Call | Model | Input tokens | Output tokens | Cost per call |
| --- | --- | --- | --- | --- |
| Read one page for rules | judge | 3,500 | 900 | $0.032 |
| Write three questions for one rule | writer | 700 | 450 | $0.0003 |
| Judge one answer | judge | 2,600 | 500 | $0.0204 |

## One audit

| Audit | Pages | Rules | Questions | Reading | Writing | Judging | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Largest allowed by default (25 pages, cap of 150) | 25 | 47 | 150 | $0.80 | $0.01 | $3.06 | **$3.87** |
| Typical small business | 12 | 20 | 69 | $0.38 | $0.01 | $1.41 | **$1.80** |
| Juniper Bakehouse demo | 6 | 12 | 45 | $0.19 | under $0.01 | $0.92 | **$1.11** |

A retest reruns only the failed tests. Rerunning 12 questions, as in the demo, is about $0.24.

In practice mode (no API key) the cost is zero, because no model is called.

## What could move these numbers

- **Thinking.** The judge model thinks before it answers, and thinking is billed as output.
  500 output tokens per verdict may be low. At 1,500 output tokens per verdict, judging 150
  answers costs about $6.06 instead of $3.06, and the largest audit about $6.90.
- **Retries.** A bad response is retried once. If one call in ten is retried, add about 10%.
- **Prompt caching.** The judge's instructions and the list of rules are the same for every
  answer in a run and are marked for caching. When the cache is hit, that part of the input is
  billed at a fraction of the normal price. The estimates above assume no cache hits, so real
  input cost should be lower.
- **Long pages.** A page is cut at 20,000 characters before it is sent, about 5,000 tokens.
  Sites with many long pages cost more to read than the 3,500 tokens assumed.
- **A higher cap.** The cap can be raised to 300 questions. Judging 300 answers is about $6.12
  at the assumed token counts.
- **Fallback model.** If the judge model declines a request, the API retries on a substitute
  model, billed at that model's price.

## How to check

After the first real audit, compare the usage shown in the Anthropic Console for that day with
the estimate the app showed before the run, then adjust `TOKEN_ESTIMATES`.
