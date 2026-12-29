# Stunt Double

Your business gets robbed every night, so it never happens for real.

You answer a few questions and Stunt Double builds a working copy of your business: the phone, the inbox, the website chatbot, the bank, and stand-ins for your staff. Software thieves then spend the night trying to rob the copy. In the morning you read how they got in, see which changes would have stopped them, and see which of those changes they found a way around.

## Start it

You need Node 22.12 or newer.

```
npm start
```

The first run installs packages, creates `.env` (with two secret keys) and the database, builds, and starts the website and the night worker at http://localhost:3000. No API key is needed.

You can build a double and rob it without an account. Making an account saves it and runs a night at about 2 am, by the server's clock.

`npm run hosted` makes `dist/hosted`: the website and the tool as one page with its films next to it. Opened with a double click it shows still pictures; from any web host the films play.

## What is real and what is simulated

- Nothing outside the simulation is ever contacted. The thieves cannot send an email, place a call or touch a real account.
- The staff are a scored model, not real people and not a language model. The numbers behind them are in `src/engine/assumptions.ts`. They are judgment calls and are labeled that way.
- Rates and amounts describe the double. They are not a forecast for the real business.
- The website reader opens up to seven public pages of the address you type. It obeys `robots.txt`, only searches the text, and shows the page and the words behind anything it reports.
- This is not legal or insurance advice.

## How a night works

1. **Learn.** Tricks that worked on other doubles are tried first.
2. **Attack.** The thieves search over short plans: who to contact, how, posing as whom, asking for what, and when. Plans that get somewhere are changed and tried again.
3. **Measure.** The best plans are repeated on fresh copies to see how often they really work.
4. **Fix.** Each possible change is made on a copy and the thieves go back in to look for a way around it. A change that looks good gets a second round before it is called safe.
5. **Plan.** The smallest set of changes that stops the most.

The same seed and the same answers always give the same night.

## Shared tricks

When something works on one double, every other nightly double is tested against it straight away, and its owner is told if it works there too. A shared trick is built only from fixed word lists (`src/engine/share.ts`). It cannot hold a name, an amount or any typed text, and a test checks that. Owners can turn off passing theirs on.

## What is saved, and how it is locked

A report is a list of ways to rob a business, so nothing in it is saved in a readable form. The answers, reports, amounts, alerts, changes and shared tricks are locked with AES-256-GCM before they reach the database (`src/lib/lock.ts`). Each account has its own key, made from `DATA_KEY` in `.env`. A test reads the raw database file and checks that no name, amount or trick can be found in it.

- **Keep a copy of `DATA_KEY` somewhere safe, away from the database and its backups.** If it is lost, saved doubles cannot be read by anyone. The app will not start with the wrong key.
- Doubles saved before this existed are locked the next time the app starts. Backups made before then are still readable, so delete them.
- Not locked: sign-in emails, dates, how many tries a night took and whether a double runs nightly. Passwords are stored as salted hashes.
- Someone who takes over the running server can get the key as well as the data. On a real host, keep `DATA_KEY` in the host's secret store and not in a file next to the database.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/engine` | The simulation. Plain TypeScript with no database, network or browser code |
| `src/ui` | The screens |
| `src/app` | Pages and server actions |
| `src/lib` | Database, sessions, night queue, website reader |
| `src/worker` | The process that runs nights |
| `src/data/front.json` | Every quote and number on the website, from one real run. Remake it with `npx tsx scripts/bake.ts` |
| `public/films` | The films on the website |
| `films` | The Blender scenes behind them |

Each person's request goes through `scopedDb` in `src/lib/db.ts`, which adds the owner's filter to every read and write.

## Tests

```
npm test        # engine, data separation, worker, website reader
npm run e2e     # full flows in a browser, on a production build (run "npx playwright install chromium" once first)
```

## Before putting it on the internet

- Serve it over HTTPS and set `APP_ORIGIN` to that address, so the session cookie is marked secure.
- Sign-in limits are kept in memory, which suits one server. Several servers need a shared store.
- Set `DATA_KEY` and `SESSION_SECRET` from the host's secret store, and back up `DATA_KEY` separately from the data.
- The database is SQLite. Back up the `data` folder, or move to another database that Prisma supports.
- There is no password reset yet, because the app does not send email.

## A copy that needs no server

`npm run hosted` writes `dist/hosted/index.html`: the website and the tool as one page to host anywhere, with its films in `dist/hosted/films`. Nights run in the visitor's browser and nothing is sent anywhere. It has no accounts, nightly runs, shared tricks or website reader.
