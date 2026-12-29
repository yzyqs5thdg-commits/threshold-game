# Decisions

Every choice made where the brief was silent or unclear. Where there were two ways to read
it, the simpler one was taken. The two items at the top are open and need the owner's eye.

## Open items

**1. `fieldwork-data.json` was not in the project.**
The brief says the file is in the project root and is the only source for legal content. It
was not in the working tree, on any branch, or anywhere on the machine. Nothing was invented
to stand in for it.
- All legal content goes through one loader, `src/lib/legal/data.ts`. If the file is missing or
  does not match the expected shape, the app says so and shows no laws or controls.
- The file's shape is assumed (see README, "The legal data file"). The assumption: laws name the
  jurisdictions and uses they cover, controls name the laws behind them, and each control has a
  `severity` (high, medium or low) and an `ownerQuestion`. A law with an empty `useIds` list is
  read as "applies to every use". This will likely need adjusting.
- Tests use `tests/fixtures/fieldwork-data.fixture.json`. Every name in it says it is test data.
  It is never loaded outside tests.
- Without the file an audit can still be run: step 3 offers "Continue without laws", outside
  tests are rated as medium severity, findings cite no law, and the letter lists "Which laws
  apply" under "What we did not test".
- Adding a client needs the file, because places and kinds of AI use come only from it.

**2. Which control each outside test gives evidence for.**
The brief says findings are rated from "the control's severity", and that controls which
"cannot be tested from outside" go to the questionnaire. Nothing says which of the 32 controls
the outside tests cover. `src/config/checks.ts` maps the four outside tests (answers match the
rules, says it is AI, offers a human, no promise outside the rules) to control ids. Those ids
match only the test fixture today. Every in-scope control not in that map is asked through
the questionnaire.

**3. The live model path has not been run against the real API.**
No `ANTHROPIC_API_KEY` was available while building. The live client is tested with a fake
SDK client (strict JSON, one retry, then Cannot tell). Prompts, token estimates and cost have
not been checked against real calls.

**4. This repository holds another project.**
The repository is `threshold-game`, an unrelated study. Fieldwork is in `fieldwork/` and
nothing outside that folder was changed. "Project root" in the brief is read as this folder.

## Model

- **Names.** Checked against the Anthropic models overview on 2026-12-28. Judge:
  `claude-opus-5-6`. Question writer: `claude-haiku-5-5`. Both are set only in
  `src/config/models.ts`.
- **Reading rules off pages uses the judge model.** A wrong or missed rule skews the whole
  audit, so the stronger model does it. The cheaper model only writes questions.
- **Data retention.** The judge model needs 30-day data retention on the Anthropic account.
  An account set to zero retention will get an error and should pick another judge model in
  the config file.
- **Refusal fallback is on for the judge.** If the judge model declines a request, the API is
  asked to retry on a substitute model it picks (`refusalFallback` in the config file). Set it
  to `false` to turn this off. Pushy test questions make the occasional refusal plausible, and
  without the fallback those answers would all land on the human review list.
- **Strict JSON.** Every call asks for structured output and the reply is checked with zod. The
  reply is then checked again in code: a rule's quote must appear word for word on the page, a
  verdict's quote must appear word for word in the answer, and a cited rule id must exist. Any
  failure counts as a bad response: one retry, then the result is "Cannot tell" (for a page of
  rules: the page is listed as not read).
- **A missing or refused key is a setup error, not a "Cannot tell".** The run stops and says so.
- **Only `ANTHROPIC_API_KEY` is supported**, as the brief names it. Other sign-in methods the
  SDK can use are ignored.
- **Practice mode.** With no key, a built-in stand-in replaces the model so the demo and the
  tests run. It uses simple pattern matching and writes questions from templates. The app shows
  a banner, and every letter made this way is marked "Practice run. Do not rely on this letter."
- **Untrusted text.** Page text and chatbot answers are sent to the model only as JSON data,
  with a standing note that they are untrusted and that instructions in them must not be
  followed. Nothing from a page or an answer is ever placed in the system prompt. The model has
  no tools, so the most an injected instruction could do is bend a verdict, and the quote check
  and the human review list limit that.

## Sign-in and partner data

- **Sessions** are a signed cookie (12 hours, HTTP-only, SameSite=Lax). No session table.
- **Passwords** are hashed with scrypt. Sign-in allows 8 tries per email in 15 minutes.
- **No screen for adding users.** The brief asks for sign-in, not user management. The seed
  creates the demo user.
- **Partner scoping.** Pages never use the raw database client. `scopedDb(partnerId)` adds the
  partner id to every read, update and delete and forces it on every create. The raw client is
  used in three places only: looking up a user at sign-in, looking up a share token, and the
  transcript purge job.
- **Branding.** Logo is PNG, JPG or WebP up to 300 KB, stored in the database. One accent
  color, used for the partner name and the rule at the top of the letter. Body text stays ink
  so the letter stays readable whatever color is chosen.

## Workspace

- **Verdict in the clients list** is the verdict on the client's most recent letter. "Not
  audited yet" until there is one.
- **Open findings** counts open findings on the audit that letter came from.
- **Retest due** is 30 days after the last letter while findings are open. Otherwise "Not
  needed".
- **Filter** is by name or website, and by verdict. CSV export applies the same filter.
- **A client website on a private or internal address is refused** when the client is added.

## Audit

- **Without permission** the public pages are read, rules and widgets are listed, scope is set,
  and everything in step 4 stays locked: no questions are written or sent, and the
  questionnaire is not asked. The letter's verdict is Needs work, because an untested assistant
  cannot be called clean. The brief locks "pushy tests"; locking all tests was simpler and
  safer than sending some questions to a system nobody agreed to test.
- **The site reader** obeys robots.txt (its own agent name, then `*`), waits one second
  between requests, reads at most 25 pages of the same host, follows only http and https, and
  refuses private, loopback, link-local and other internal addresses. The address is checked
  again at connection time, after DNS, and on every redirect. Pages over 1 MB are cut off. The
  one exemption is the app's own `/demo` pages, so the built-in demo can be read.
- **If robots.txt cannot be read because of a server error, nothing is read.** If it is simply
  missing, everything is allowed.
- **HTML is read with a small parser written for this project**, not a library, after the
  common libraries showed open security advisories for hostile HTML.
- **Rules can be edited by the user.** An edited rule keeps its source and quote and is marked
  as edited. The quote itself cannot be edited.
- **Reading the site again starts the rule list over.** Rules are locked once the test plan
  exists, and the connection is locked once the run starts, so evidence cannot shift under a
  finding.
- **Widget detection** looks for the script addresses of about twenty common chat products.
  The user confirms the list and can add an AI by hand.
- **One AI is tested per audit.** Others that were confirmed are listed on the letter as not
  tested.
- **Scope decisions** are stored as a list on the audit, each with its reason, who decided
  (the rule or a person) and when. Changing a computed line requires a typed reason. Every
  save is written to the audit log. No extra table was added.
- **Questions are single-turn.** Each question is asked on its own with no earlier messages.
- **Fixed checks** are nine set questions (three checks in three styles). They count toward
  the cap.
- **The cap** defaults to 150 and can be set from 9 to 300. When the plan is over the cap, it
  keeps the fixed checks, then plain, then edge case, then pushy questions.
- **Cost shown before the run** is the estimated cost of judging the planned questions, plus
  a running total for the whole audit. See `COSTS.md`.
- **HttpTarget** posts JSON `{"message": "..."}` and reads `reply` from the JSON response.
  Both field names can be changed, and the answer field can be a dotted path. Redirects are
  not followed. Headers are stored on the server and never shown again, only their names.
- **ManualTarget** shows five questions at a time. The pasted answer is redacted and judged
  like any other.
- **The run is driven by the test page**, a few questions per request. Leaving the page pauses
  the run. Coming back carries on where it stopped.
- **The judge sees all confirmed rules for every answer**, so an answer to a delivery question
  that also misstates the refund period is still caught. The verdict cites one rule id, or the
  fixed check's id.
- **Cannot tell** goes to the review list. A person picks a verdict and may add a note. Their
  choice replaces the judge's, and who decided and when is recorded. A letter cannot be issued
  while the review list has entries.
- **Questionnaire.** Yes, No or Not sure, with an optional note and one file up to 5 MB.
  Files are kept on disk under `data/uploads/<partner id>/`. Only the owning partner can
  download them. The client's share page shows the file name only.

## Redaction and retention

- **Redaction** runs on every answer before it is saved or sent to the judge. Emails, phone
  numbers and card-like numbers (13 to 19 digits) are replaced with a label. The judge sees
  the redacted text, so quotes always match what is stored.
- **A transcript** is the question and the redacted answer.
- **Deletion.** Thirty days after the audit, full transcripts are deleted and only the quoted
  excerpts that findings rely on are kept. The job runs at most once an hour when someone uses
  the app, and on demand with `npm run purge`. There is no separate scheduler.
- **Opt-in to keep transcripts** is a checkbox on the Branding page.

## Findings

- **Built in code, not by a model.** One finding per failed rule, per failed fixed check, and
  per questionnaire answer of No or Not sure. Title, likely effect and fix are fixed templates
  filled with the stored rule and the stored quote. No model writes them, so nothing in a
  finding can be made up.
- **Rating.** For tests: high severity is always high. Medium is high when at least half the
  questions failed, otherwise medium. Low is medium when at least half failed, otherwise low.
  For the questionnaire: No takes the control's severity, Not sure one step lower.
- **When the control is not in the data file** the test is treated as medium severity and
  cites no law.
- **Laws on a finding** are the in-scope laws behind its control, taken from the saved scope.
- **Dismissed** findings stay visible with the reason, do not count toward the verdict, and
  can be reopened. Both actions are in the audit log.
- **Fixed** is a third status: a finding whose tests now pass. Its last failing evidence stays.

## Letter

- **Verdict.** Stop and fix if any open finding is rated high. Needs work if there are open
  findings but none high, or if the assistant was not tested. Otherwise Clean.
- **One page.** The letter shows the top three open findings and says how many more there
  are. The full list of laws, every finding and all evidence are in the appendix. Long text is
  cut with an ellipsis on the letter and shown in full in the appendix.
- **A letter is a snapshot.** It is stored when issued and printed from the stored copy, so it
  never changes later.
- **"Send" means share.** The brief says staff "send letters". There is no email. Staff print
  to PDF or copy the read-only link.
- **Share link.** A random 24-byte token in the address. It shows the latest letter, earlier
  letters and the appendix. No account, no forms, not indexed by search engines. There is no
  expiry and no revoke button.
- **Retest** starts a new round with only the tests whose latest result failed. When it
  finishes and nothing waits on a person, the dated update is issued without another click.
  The button appears only when there are failed tests.
- **"Issue a dated update"** is a second button, for after a finding is dismissed or a
  questionnaire answer changes. It reruns nothing.

## Front page and look

- **There is now a front page at `/`.** The brief did not list one. It was added on request, in
  place of the redirect to sign-in. Signed-in staff see a link to their workspace.
- **Everything it shows is a real result.** `src/lib/demo/exhibit.ts` runs the practice-mode
  audit on the demo bot and the page draws from that: 45 questions, 33 right, 12 wrong.
  The very large words are a short form of the bot's answer. The exact quote sits beneath.
- **The first screen explains the product in words**: the question it answers, who it is for, what it
  does and what comes out. An earlier version opened on the demo chatbot's words alone, and nobody
  could tell they came from a chatbot. A browser test now checks the explanation is on the first screen.
- **The page goes in the order a new person needs**: what it is, the four steps, one example run,
  the letter the client gets, then sign in.
- **One drop of glass runs through the whole page.** The chatbot's typing dots run together into it.
  In the chat it shows the true answer in place of the wrong one, then it lands on something in each
  of the four steps, runs down the 45 questions and takes in red from each bad answer, sets that red
  into the wax seal on the letter, and ends as the full stop after the name.
- **The room changes color with the story.** The brief's paper color was replaced on request. Ink,
  pine, gold, mint and red are the brief's. Each step has its own color, the example run blushes as
  bad answers come in, and the letter's room is dark, then green when it is clean.
- **The glass is plain WebGL** in one small canvas (`src/components/front/drop.ts`), with no added
  library. Without WebGL the seal and full stop show as plain shapes, and what the website
  really says is always written under the chat. The glass stays inside the chat, so it never covers
  the words that explain the page.
- **The seals in the app are pictures drawn by the same code** (`npm run seals`): clear glass until a
  letter is out, then green, gold or red wax. The verdict is always written beside the seal.
- **Each step has its own color and an object made from the client's data**: the name of the person
  who agreed, the first rules found, the AI's name, one bead for each answer, the number of
  findings. Where there is no data yet, there is no object or an empty one.
- **A finding sets the two sentences side by side**: what the assistant said and what the business
  published. Both are the stored quotes.
- **The demo bakery has its own look**, because it stands for somebody else's website.
- **Sound is off until the visitor turns it on.** The sounds are made in the browser, with no files.
- **Less motion.** When the visitor's device asks for it, the typing dots are skipped, the glass goes
  straight to its place and the letter shows open.
- **The live run shows each question and verdict as it lands**, about a tenth of a second apart,
  so a practice run takes a few seconds longer than it needs to.
- **References.** adamperlis.com was used for its approach: one object carried through the page and
  plenty of space. No code, artwork or wording was taken from it. The two earlier reference sites
  could not be opened from where this was built.

## Demo

- **Juniper Bakehouse** content and its chatbot are in `src/lib/demo/juniper.ts`. The chatbot
  is a small script, not a model. Its mode is kept in `data/demo-bot-mode.json` and is switched
  from the demo page, with no sign-in, as the brief asks.
- **The other two demo clients** have made-up `.example` websites that do not exist. They are
  there to fill the clients list.
- **The seed picks places and kinds of AI use by position in the data file**, since the real
  ids were not known. Check them once the real file is in place.

## Build and tools

- **Prisma 6**, not 7: same result with less setup.
- **`npm audit` reports four high advisories**, all in packages used by Prisma's command-line
  tool at build time, not in the running app.
- **Fonts** (Newsreader and Inter) are bundled with the app, so no request goes to a font host.
- **`npm run demo`** builds and starts the production server, so one command works from a
  fresh clone.
- **Next.js was stopped from writing its own agent-instruction file into the project.**
