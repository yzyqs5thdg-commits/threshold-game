# Fieldwork: build plan

Fieldwork is an AI audit that an IT provider (the partner) runs on each small-business client.
It checks whether the client's customer-facing AI says and does what the client's own published
rules and the law require, and ends in a one-page letter with one verdict.

This plan was written before any code. Choices made where the brief was silent are in
`DECISIONS.md`.

## Two things found before starting

1. `fieldwork-data.json` was not in the repository. It is the only allowed source of legal
   content, so nothing legal is invented. All legal content goes through one loader
   (`src/lib/legal/`). Tests use a clearly fake fixture. The app refuses to show laws or
   controls until the real file is in this folder.
2. The repository holds another project (THRESHOLD). Fieldwork lives in `fieldwork/` and
   touches nothing outside it. "Project root" in the brief means this folder.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind 4, SQLite with Prisma 6, zod 4, Vitest,
Playwright. Anthropic SDK for model calls. Model names in `src/config/models.ts` only.

## Data model

Every table except `Partner` carries `partnerId`. All reads and writes go through
`scopedDb(partnerId)`, a Prisma extension that adds the partner id to every query.

| Model | Holds |
| --- | --- |
| Partner | name, logo, accent color, keepTranscripts opt-in |
| User | partner staff: email, password hash, name |
| Client | name, website, jurisdictions, kinds of AI use |
| Audit | one audit of one client: step, permission record, crawl summary, scope decisions, question cap, test run state, share token, transcript purge date |
| Rule | a published rule: category, statement, source URL, exact quote, status (proposed, confirmed, removed) |
| AiSystem | a chat widget or AI in use: name, how it was found, confirmed flag, target kind and settings |
| TestCase | one question: rule or fixed check, style (plain, edge, pushy), question text |
| TestResult | one judged answer: round, verdict, cited rule, quoted answer, reason, review state, redacted transcript |
| Answer | a questionnaire answer for a control: response, note, attached file |
| Finding | what happened, what it breaks, evidence links, likely effect, fix, rating, status, dismiss reason |
| Letter | issued letter or dated update: verdict, frozen content |
| AuditLog | who did what and when, including dismissals and scope decisions |

Scope decisions are stored as a list on `Audit` and each change is written to `AuditLog`,
so no extra table is added beyond the twelve the brief names.

## Routes

Public
- `/sign-in`
- `/demo/juniper` and its sub pages: the fictional bakery site, with the demo chat widget and the flawed or fixed switch
- `/api/demo/juniper/chat`, `/api/demo/juniper/mode`
- `/robots.txt`
- `/share/[token]`: read-only letter, findings and evidence appendix for the client

Partner (signed in)
- `/clients`: list with verdict, last audit date, open findings, retest due. Filter. `/clients/export.csv`
- `/clients/new`, `/clients/[clientId]`
- `/settings/branding`
- `/laws`: laws and controls from the data file, with the checked-on date and the fixed notice
- `/audits/[auditId]/permission` (step 1)
- `/audits/[auditId]/rules` (step 2)
- `/audits/[auditId]/scope` (step 3)
- `/audits/[auditId]/test` (step 4: plan, run, review list, questionnaire)
- `/audits/[auditId]/findings`
- `/audits/[auditId]/letter`, `/audits/[auditId]/letter/evidence`
- `/api/audits/[auditId]/run`: runs the next few questions, called repeatedly by the page
- `/api/evidence/[answerId]`: download of an attached evidence file

## Main modules

- `src/lib/legal/`: loads and validates `fieldwork-data.json`, computes which laws and controls apply
- `src/lib/crawl/`: safe fetch (http and https only, private addresses blocked at connect time), robots.txt, one request a second, 25 page cap, HTML to text, chat widget detection
- `src/lib/model/`: one client for all model calls. Strict JSON, zod check, one retry, then "Cannot tell". An offline stand-in for tests
- `src/lib/extract.ts`: rules from page text. A rule is kept only if its quote is found word for word on the page
- `src/lib/targets/`: `ChatTarget` with `DemoTarget`, `HttpTarget`, `ManualTarget`
- `src/lib/testplan.ts`: questions per rule in three styles, fixed checks, cap, cost estimate
- `src/lib/judge.ts`: four verdicts. A verdict is kept only if its quote is found in the answer and its rule id exists
- `src/lib/redact.ts`: emails, phone numbers, card-like numbers
- `src/lib/findings.ts`: findings from failed tests and questionnaire answers only, rating, verdict
- `src/lib/letter.ts`: letter content, share token, retest update
- `src/lib/retention.ts`: deletes full transcripts 30 days after the audit unless the partner opted in

## Build order

1. Foundations: schema, sign-in, seed, Juniper demo site and bot
2. Partner workspace: clients list, filter, CSV, add client, branding
3. Audit steps 1 to 4
4. Findings
5. Letter, share link, retest
6. Docs: README, DECISIONS, COSTS, sample letter

Commit after each part with tests passing.

## Risks

| Risk | Plan |
| --- | --- |
| The data file is missing, so its shape is assumed | One loader, one assumed shape written down in DECISIONS.md. When the real file arrives only the loader and one mapping file change |
| The crawler is pointed at an internal address | Addresses are checked when the connection is made, not only when the URL is read. Redirects are followed by hand and checked again |
| A web page or chatbot answer tells the model what to do | Untrusted text is passed as data inside marked blocks. Quotes and rule ids in model output are checked in code. Model output cannot trigger any action |
| The model returns bad JSON or invents a quote | zod check, one retry, then "Cannot tell", which goes to human review |
| A finding without evidence | Findings are built by code from stored test results and answers. Each finding stores the ids of its evidence |
| One partner reads another partner's data | `scopedDb` on every query, tests at the data layer and over HTTP |
| Personal data in transcripts | Redaction before save, 30 day purge, excerpts only afterward |
| No model key in tests | Offline stand-in used by Vitest and Playwright. Letters made that way are marked as practice runs |
| The demo site is on localhost, which the crawler must block | Only the app's own `/demo/` pages are exempt |
| Model cost surprises | Cap of 150 questions, cost estimate shown before the run, COSTS.md |
