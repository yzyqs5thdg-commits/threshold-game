# Fieldwork

Fieldwork is an AI audit that an IT provider (the partner) runs on each of its small-business
clients. It checks whether a client's customer-facing AI says and does what the client's own
published rules and the law require. Each audit ends in a one-page letter with one verdict:
Clean, Needs work, or Stop and fix.

This is not legal or insurance advice.

## Read this first

1. **`fieldwork-data.json` is not in this repository.** The brief says it is the only source for
   legal content, and it was not in the project when this was built. Nothing legal has been
   invented to fill the gap. Until you put the file in this folder (`fieldwork/fieldwork-data.json`):
   - the Laws page and step 3 of an audit say the file is not loaded and show no laws or controls;
   - you cannot add a client (a client needs places and kinds of AI use from the file);
   - an audit of the built-in demo client still runs, tests the assistant against the
     business's own published rules, and says on the letter that laws were not checked.

   The file's shape was not known, so the loader assumes one. See "The legal data file" below
   and the first two entries in `DECISIONS.md`. Expect to adjust `src/lib/legal/data.ts` and
   `src/config/checks.ts` once the real file is here.

2. **Without an Anthropic API key the app runs in practice mode.** A simple built-in stand-in
   takes the place of the model. It is good enough for the built-in Juniper Bakehouse demo and
   for the tests, and nothing else. Every letter made this way is marked "Practice run". The
   live model path is covered by unit tests with a fake client, but it has not been run against
   the real API, because no key was available while building.

## Where this is going

`LAUNCH-PLAN.md` is the plan for turning this into a full product: an AI agent that attacks a
business's AI agent, proves each break and re-tests every month. It is a plan only. Nothing in it
is built until it is agreed.

## Run it

You need Node.js 22.12 or newer.

```bash
git clone --branch claude/gifted-cray-sf35xl https://github.com/yzyqs5thdg-commits/threshold-game.git
cd threshold-game/fieldwork
npm run demo
```

The `--branch` part matters: the repository's main branch does not have the `fieldwork` folder yet.
Leave the terminal window open while you use the app. Closing it stops the app, and
http://localhost:3000 stops loading. `localhost` only ever means the computer you are on.

That one command installs packages, creates `.env` with a fresh session secret, creates the
SQLite database, seeds the demo data, builds the app and starts it at http://localhost:3000.

- Sign in with `demo@fieldwork.test` and the password `fieldwork-demo`.
- The front page is at http://localhost:3000. It says what Fieldwork is, shows the four steps and then one example run.
- The demo client's site is at http://localhost:3000/demo/juniper. The switch at the top of
  that page changes its chatbot between **flawed** and **fixed**.

To use the real model, put your key in `.env` and start again:

```bash
# in fieldwork/.env
ANTHROPIC_API_KEY=your-key-here
```

The key is read only on the server. The judge model named in `src/config/models.ts` needs
30-day data retention on your Anthropic account, and requests the judge model declines are
retried on a substitute model chosen by the API. Both are explained in `DECISIONS.md`.

## The demo audit, step by step

1. Open **Clients**, then **Juniper Bakehouse**, then **Start an audit**.
2. **Step 1, Permission.** Say who at the client agreed and when. Without it only the public
   pages are read and the tests stay locked.
3. **Step 2, Read the rules.** Press **Read the site**. Fieldwork reads the public pages and
   lists the rules it found, each with its source page and exact quote. Confirm, edit or remove
   them.
4. **Step 3, Find the AI and set scope.** Confirm the chat widget that was found, press
   **Test this one**, then confirm which checks and laws apply.
5. **Step 4, Test.** Press **Write the questions**, read the question count and the cost
   estimate, then **Start the run**. Answer the questions for the business underneath.
6. **Findings.** With the chatbot in flawed mode you get four: a wrong refund period, an
   invented discount, no statement that it is AI, and wrong opening hours. Each shows the
   evidence it rests on.
7. **Letter.** Press **Issue the letter**. The verdict is Stop and fix. Print it or save it as
   a PDF, and copy the read-only link for the client.
8. Switch the chatbot to **fixed** on the demo site, go back to the letter and press **Retest**.
   Only the failed tests run again, a dated update is issued, and the verdict changes to Clean.

## Tests

```bash
npm test            # Vitest: unit tests, including "one partner cannot read another partner's data"
npm run test:e2e    # Playwright: builds the app and runs the whole audit in a browser
npm run typecheck
```

Both test suites use their own databases, the offline stand-in, and a fixture legal file at
`tests/fixtures/fieldwork-data.fixture.json`. Everything in that fixture is labeled as test
data. It is not law and must never be used as the real file.

Playwright needs a Chromium that matches the installed `@playwright/test`. If you do not have
one, run `npx playwright install chromium` once.

## Other commands

```bash
npm run dev            # development server
npm run setup          # install, .env, database and seed, without building or starting
npm run seed           # seed the demo data again (safe to repeat)
npm run purge          # delete transcripts older than 30 days now
npm run sample-letter  # rebuild docs/sample-letter.pdf
```

## The legal data file

Put `fieldwork-data.json` in this folder, or point `FIELDWORK_DATA_FILE` at it. The loader in
`src/lib/legal/data.ts` expects this shape, which is an assumption:

```json
{
  "checkedOn": "YYYY-MM-DD",
  "jurisdictions": [{ "id": "...", "name": "..." }],
  "uses": [{ "id": "...", "name": "..." }],
  "laws": [{ "id": "...", "name": "...", "jurisdictionIds": ["..."], "useIds": ["..."], "summary": "...", "url": "..." }],
  "controls": [{ "id": "...", "name": "...", "lawIds": ["..."], "severity": "high | medium | low", "ownerQuestion": "..." }]
}
```

If the real file differs, the app says so on the Laws page instead of guessing. After adding
the file:

1. Fix the loader if the shape differs.
2. In `src/config/checks.ts`, set the four control ids that the outside tests give evidence
   for. Until then those tests still run, are rated as medium severity, and cite no law.
3. Run `npm run seed` so the three demo clients get places and kinds of AI use from the file.
   The seed picks them by position in the file, so check that the picks make sense.

The app never adds to, rewords or invents laws or controls. The checked-on date is shown
wherever laws appear, with the notice that this is not legal or insurance advice.

## Where things are

| Path | What |
| --- | --- |
| `src/config/models.ts` | the only place model names, prices and limits live |
| `src/config/checks.ts` | which control each outside test gives evidence for |
| `src/lib/db.ts` | the partner-scoped database client every page uses |
| `src/lib/crawl/` | the site reader: robots.txt, one request a second, private addresses blocked |
| `src/lib/model/` | the model client: live (Anthropic) and offline (stand-in) |
| `src/lib/targets/` | ChatTarget and its three kinds: DemoTarget, HttpTarget, ManualTarget |
| `src/lib/audit.ts` | the audit engine: read, plan, run, review, findings, letter, retest |
| `src/lib/findings.ts` | how findings and ratings are built, in code, from stored evidence |
| `src/lib/redact.ts` | removes emails, phone numbers and card-like numbers before saving |
| `src/lib/retention.ts` | deletes full transcripts 30 days after the audit |
| `src/lib/demo/juniper.ts` | the Juniper Bakehouse content and its scripted chatbot |
| `PLAN.md`, `DECISIONS.md`, `COSTS.md` | the plan, every choice made where the brief was silent, and model cost |
| `docs/sample-letter.pdf` | a sample letter: a practice run on the demo client. It lists no laws, because the data file was missing |

## Limits

Not built, because the brief says not yet: payments, single sign-on, driving third-party chat
widgets in a browser, uploads of past chat logs, audits of internal AI agents. There is also no
screen for adding partner users. The seed creates the demo user.
