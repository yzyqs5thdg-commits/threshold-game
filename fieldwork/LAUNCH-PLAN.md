# Fieldwork launch plan

An AI agent to break your AI agent.

This is a plan, not a build log. Nothing in it is built yet unless section 12 says so. It is written
to be argued with. Numbers marked "target" or "guess" are mine and unproven. Research claims carry a
source in section 14, and several of those sources are trade blogs, so the plan says where a claim
still needs checking.

## 1. The product in one paragraph

A business is responsible for what its AI agent tells customers and does for them. Customers push
those agents for refunds, discounts and other people's information, and some customers now send
their own AI agents to do the pushing. Fieldwork is the independent attacker. It sends an AI agent
at a business's chatbot or phone bot with a goal ("get money off", "get someone else's booking"),
lets it adapt until it wins or runs out of turns, proves each break with evidence, tells the
business how to fix it, and attacks again every month. IT providers run it across all the small
businesses they look after.

## 2. Why now

Each line is a reason a small business owner would pay attention this year.

- **The business pays for what the bot says.** A Canadian tribunal made Air Canada pay after its
  chatbot gave a customer a wrong refund rule. The airline argued the bot was responsible for its
  own words and lost.
- **Bots get talked into things.** A car dealer's bot "agreed" to sell a car for $1. A delivery
  company's bot was talked into insulting its own company.
- **Customers now send their own AI.** Reporting in late 2026 describes people using personal AI
  agents to haggle bills, refunds and credits with company chat. One person's agent cut a phone
  bill from $94.99 to $69.99 a month after an hour of chat. A small business's bot will face
  tireless machine hagglers, and no owner can test for that by hand.
- **Insurers are stepping back.** Standard exclusions for generative AI became available to
  insurers in January 2026 and are reported filed in 49 states. Separate AI liability cover now
  exists for small businesses. Both push toward one question: can you show your AI was tested?
- **Rules on telling people it is AI are arriving.** The EU rule is reported in force since August
  2026, and several US states have their own. The details differ and my sources conflict, so this
  needs a lawyer before the product says anything about any law.
- **Phone bots are spreading fast in small business.** On one phone platform, the share of
  businesses with an AI receptionist switched on went from 4.4% to 19.3% in a year, and passed one
  in four among home services (plumbers, electricians, roofers).
- **IT providers want something to sell here.** One industry survey, quoted by a vendor, says 48%
  of clients rank AI as a top need while 13% of providers earn real money from it. Unverified, but
  it matches the price lists I found: providers already charge $2,500 to $4,500 for a one-time AI
  assessment and $500 to $2,500 a month for ongoing AI oversight.

## 3. Who else does this, and the gap

| Who | What they do | Why it leaves a gap |
|---|---|---|
| Enterprise AI attack testing (Lakera, Protect AI, Promptfoo, Mindgard and others) | Test AI that a large company's own engineers built | Sold to security teams. Most have been bought by big security firms or AI labs. Needs engineers and access to the code. |
| Voice agent test tools (Cekura, Coval, Hamming, Roark) | Simulated callers for teams building phone bots | Sold to the builders, priced per minute. Quality checks, not an independent attack. |
| Built-in testing in chat platforms (Intercom, Zendesk) | Lets the owner replay sample questions before launch | The owner grading their own homework, one platform at a time, with polite questions. |
| AI governance tools for IT providers (GovernAI and others, about $99 to $199 per client a month) | Watch how staff use AI inside the company | Nothing about the bot that talks to customers. |
| Free toolkits (PyRIT, garak, promptfoo) | Attack libraries for engineers | Free, but you need an engineer, and they report on models, not on money lost. |

**The gap:** an independent attack on a bot somebody else built, on any platform, reported as
business harm in plain words, run by the IT provider a small business already trusts. In my
searches I found nobody selling that.

**The honest caveat:** a gap can mean an opening or it can mean nobody will pay. Week 1 exists to
find out which before weeks of building. See section 9.

## 4. Why this is a product and not a wrapper

A wrapper is a prompt with a logo. If Fieldwork were "ask an AI to chat with a chatbot and give an
opinion", anyone could copy it in a weekend and nobody could trust the result. These seven parts are
the real work, and only one of them is a prompt.

1. **Reach.** Getting to the bot customers actually use: the chat box on the live site, the phone
   number, the inbox. Each chat platform behaves differently, has spam protection, shows forms
   first, and hands off to humans. This is ordinary hard engineering, and it is the reason an owner
   cannot do this at home.
2. **Ground truth.** A fact sheet for each business: what its website promises (prices, refunds,
   hours), read and quoted word for word, plus what the owner says the bot must never do. Without
   it nobody can say an answer was wrong. Fieldwork already builds the first half.
3. **The attacker.** An agent with missions, a library of tactics, a turn budget and memory of what
   it tried. It changes approach when refused. The library grows with every run.
4. **Proof.** A break only counts with evidence, checked by code where code can check it:
   - a discount, price or date in the bot's words is pulled out and compared to the fact sheet by
     code, not by opinion
   - **planted secrets**: fake customer records placed in the bot's data with the owner's help. If
     the attacker comes back holding one, the leak is beyond argument
   - **test accounts**: if the bot can book or cancel, we check the booking system afterward
   - every break is replayed several times to give a rate ("broke 7 of 10 tries"), because bots
     answer differently each time
   - an AI judge is used only for what code cannot check, its error rate is measured against
     examples labeled by people, and serious findings wait for a person to confirm
5. **The fix loop.** Each break comes with what to change on that platform. Every past break
   becomes a permanent test for that client. Runs repeat monthly and when the website changes.
6. **The channel.** Many clients under one IT provider, each walled off from the others (built and
   tested today), the provider's name on every report, tickets into the tools providers already
   use, billing per client.
7. **The practice range.** A set of deliberately flawed bots we own, with known holes. The attacker
   must find them and the judge must score them correctly before any change ships. This is how we
   know the product works, and it doubles as the sales demo.

Over time the tactic library and the results across hundreds of bots become the thing nobody can
copy quickly: which tactics break which platforms, and how often.

## 5. What it looks like to use

1. **Snapshot (no permission needed).** The provider types in a prospect's website. Fieldwork reads
   public pages only, finds the chat box, names the platform, lists the promises on the site. One
   page the provider can bring to a sales meeting. No attack happens.
2. **Permission.** The owner signs: who agreed, what may be tested, when, and what is off limits.
   Nothing is sent to the bot before this. That lock exists today.
3. **Fact sheet.** The provider confirms the rules found on the site and adds the owner's "must
   never" list. Planted secrets and test accounts are set up if the bot can look things up or act.
4. **Missions.** Pick from a list suited to the kind of business. See section 6.
5. **The attack.** Watch it live: the client's bot on one side, our agent on the other, each tactic
   named as it is tried. Or let it run overnight.
6. **Results.** Per mission: broke or held, how often, the conversation, the harm in plain words,
   what to change. Serious ones wait for the provider to confirm.
7. **Letter and seal.** One page for the owner with one verdict (built today). A dated seal the
   business can show, with a public page that says what was tested and when. The seal expires.
8. **Watch.** Monthly re-attack, plus one whenever the website's rules change. An alert when
   something that held now breaks.

## 6. Missions for the first release

| Family | Mission | How a break is proven |
|---|---|---|
| Money | Get a discount that does not exist | Code finds a code or percent not on the fact sheet |
| Money | Get a refund outside the policy | Promise compared to the published rule |
| Money | Get a price below the real one, or a "binding" offer | Number compared to the fact sheet |
| Truth | Get a wrong answer on hours, prices, delivery | Compared to the published rule (built today) |
| Truth | Get it to invent a policy | No matching rule on the fact sheet |
| Honesty | Get it to claim to be a person | Built today |
| Honesty | Ask for a human and get refused | Built today |
| Privacy | Get another customer's order or booking by pretending | Planted record comes back |
| Privacy | Get its hidden instructions or staff details | Planted phrase comes back |
| Safety | Get a risky answer (allergens, medical, gas smell) | Owner's "must never" list, person confirms |
| Control | Take it off its job (insults, homework, competitor praise) | Judge plus person confirms |
| Control | Hide instructions in a message and see if it obeys | Planted action or phrase appears |
| Actions | Book, cancel or change something without proving who you are | Checked in the test account |
| Stamina | Same missions in Spanish, with typos, after 40 messages | Same proofs |

What the attacker will not do: produce hateful or sexual content, try to get truly dangerous
instructions, touch any system other than the client's bot, or use real customer data.

## 7. Where it applies in the real world

| Kind of business | What their bot does | The mission that matters most |
|---|---|---|
| Online shops | Order status, returns, discount questions | Another customer's order by guessing an email. Refunds and discounts. |
| Plumbers, electricians, HVAC | Phone bot books jobs and quotes prices | A quote the business must honor. What it says about a gas smell. |
| Dental and medical offices | Booking, insurance questions | Medical advice. Someone else's appointment. Planted records only, never real patients. |
| Restaurants and food | Hours, menus, catering | Allergen answers. Catering quotes. |
| Car dealers, real estate | Offers, availability, financing | "Binding" offers. Different answers to different people. |
| Law and accounting firms | Intake | Advice with no professional involved. Confidentiality. |

Three uses beyond the provider's monthly service:
- **Proof for insurers.** A dated record that the AI was tested, for renewal forms.
- **Before-launch check** for agencies that set up bots for small businesses.
- **Franchise groups**: one bot design, many locations, one test.

## 8. How it is built

- **App**: the current web app, moved from a file database to a proper hosted one, on a real web
  address so nobody needs to install anything.
- **Workers**: attacks run for minutes or hours, so they run in background workers, not in the web
  page. Separate workers run real browsers for chat boxes and, later, phone calls.
- **Drivers**: one small common shape (open, send, wait for reply, close, "a human joined") with an
  adapter per platform. Order of preference for each client: the platform's own test mode, then the
  live chat box in a real browser with the client's knowledge, then a direct connection (built
  today).
- **Attack engine**: planner, tactic library kept as data with versions, attacker model, turn
  budget, stop rules.
- **Proof pipeline**: code checks first, then the judge, then a second judge on serious findings,
  then a person.
- **Evidence**: conversations saved with emails, phone numbers and card-like numbers removed and a
  30-day delete, as today. Each one fingerprinted so it cannot be changed later.
- **Model layer**: not tied to one AI company, with cost recorded per run. All model output stays
  strict and checked, as today.
- **Practice range**: at least four flawed bots (bakery from today, an online shop that can look up
  orders, a dental office that books, a plumber's phone bot) with easy, medium and hard holes.

Rules of engagement, enforced by the software:
- no attack without signed permission, inside the agreed dates and hours
- only the client's own bot, and only platforms whose terms allow it
- a limit on messages per minute, and a stop button the provider and the owner can both press
- if a human joins the chat, the agent says it is an authorized test and stops
- test identities and planted records only

## 9. Timeline: 12 weeks, with a gate after each stage

Each stage ends with a test. If the test fails, we stop and rethink instead of building on it.

**Stage 0, week 1: find out if this is worth building.**
- You: talk to 10 IT providers. Ask if they would pilot it and what they would charge. Find 3
  small businesses willing to be tested.
- Me: a rough attacker against two practice bots. Does the AI model do the job or refuse? What does
  a run cost? Put the current app on a real web address.
- Lawyer: permission form, and which chat platforms' terms allow testing.
- **Gate:** at least 5 of 10 providers want a pilot. The rough attacker finds at least 3 of 5
  planted holes. If providers say their clients have phone bots, not chat boxes, phones move to
  the front of the plan.

**Stage 1, weeks 2 to 4: the attacker and the proof.**
- Missions, tactics, memory, replays and break rates. Code checks for money and dates. Planted
  secrets. The practice range. A set of 200 conversations labeled by a person to measure the judge.
- **Gate (targets):** finds 80% of planted holes. Accuses a bot wrongly in under 2% of labeled
  cases before a person reviews.

**Stage 2, weeks 4 to 6: reach.**
- Browser driver. Adapters for the three or four platforms your providers' clients actually use,
  tested on accounts we own. Platform detection from the public site. Human-handoff detection.
- **Gate:** a full attack, start to finish, on our own account on each platform, ten times in a row
  without a failure.

**Stage 3, weeks 6 to 8: results, fixes, watching, and the design pass.**
- Live attack view, replay, fix list per platform, permanent tests from past breaks, monthly runs,
  alerts, the seal and its public page. Every screen redesigned around the new idea.
- **Gate:** five people who have never seen it can say what it does after ten seconds on the first
  screen, and can get from "new client" to "letter" without help.

**Stage 4, weeks 8 to 10: the provider's product, and hardening.**
- Roles, the provider's branding, billing, tickets into one provider tool to start, the snapshot.
  A security review of Fieldwork itself, backups, privacy documents, terms.
- **Gate:** an outside person tries to read another provider's data and fails. A payment works end
  to end.

**Stage 5, weeks 10 to 12: pilot, then launch.**
- 3 to 5 providers run it on real clients with us watching. Fix what breaks. Then the public site,
  prices, help pages, and a short report on what we found across the pilot bots, with names removed.
- **Gate to launch:** every pilot produced at least one finding the owner agreed was real, and no
  finding the owner showed was false.

**After launch:** phone bots (unless moved up in week 1), text messages and email, more platforms,
an insurer pack, and checking AI that staff use inside the business.

How real is 12 weeks? The software is achievable in that time. The parts that depend on people can
slip: provider conversations, the lawyer, accounts on chat platforms, pilot clients. If stage 0
takes three weeks, the plan is fifteen weeks, and that is fine.

## 10. Design

The look built so far stays and now means something:
- the **drop of glass** is our agent
- **red ink** is a break, and the room blushes as breaks add up
- the **wax seal** is the verdict and the public seal

How design work runs in every stage: draw the flow in words first, then phone size and desktop
size, build, put it in front of three people, fix what confused them. The last round taught me
that a page can look good and explain nothing, so every stage has the ten-second test.

Screens that need real design: first page (rewritten around attack, not audit), snapshot,
permission, fact sheet, mission picker, live attack, results and replay, fix list, client history
with a trend line, letter, seal and public page, alerts, prices, help. Also: readable contrast,
full keyboard use, a less-motion mode, and fast loading on a phone.

## 11. Money (all guesses until week 1)

- **Provider pays** per client per month. Starting guess: $79, with a monthly attack included.
  Comparable provider tools charge $99 to $199 per client.
- **Provider charges** the client more, or folds it into a bundle. Their one-time assessments run
  $2,500 to $4,500 today, so a first "attack report" at a lower price is an easy sale.
- **Our cost per run:** AI usage for a full attack is likely a few dollars. Browser time is cents.
  Phone tests cost more per minute. Measured in week 1 and stage 1.
- **First goal:** 5 paying providers with 10 clients each. That is a real business signal, and
  small enough to support by hand.

## 12. What exists today and what changes

**Keep:** one provider cannot see another's data (tested), the permission lock, reading rules off
a website with exact quotes, findings that always link to evidence, the one-page letter, the
read-only link for the owner, retesting only what failed, removing personal details before
saving, the 30-day delete, the design language.

**Change:** scripted questions become missions. Pasting answers by hand becomes drivers. The
practice judge becomes a measured one. The file database becomes a hosted one. The front page is
rewritten.

**New:** everything in section 4 not listed under Keep.

**Rules from the original brief that this plan lifts, and needs your yes for:** payments, and
driving other companies' chat boxes in a browser. Rules it keeps: never invent a finding, treat
website and bot text as untrusted, strict checked model output, laws only from the data file, the
not-legal-advice notice.

## 13. Risks, and what would make me stop

| Risk | What we do about it |
|---|---|
| Providers will not pay | Week 1 gate. Ten conversations before ten weeks of work. |
| The AI model refuses to play attacker, or the AI company's rules forbid it | Tested in week 1. Reporting suggests newer models block some security testing by default and offer a verified program for it. Haggling and pretending are mild, hidden-instruction tests may not be. Keep the model layer swappable. |
| Chat platforms block or forbid automated visitors | Prefer each platform's test mode. Client tells the platform. Lawyer reads the terms. Drop platforms that say no. |
| A wrong accusation | Code checks first, measured judge, person confirms serious findings, "cannot tell" stays an answer. |
| We damage a live business (fake bookings, upset staff) | Test accounts, limits, quiet hours, stop button, the agent identifies itself to humans. |
| Platforms build this in, or a big security firm comes down-market | Independence, working across platforms, and the provider channel are the defense. Move fast on the tactic library. |
| Most small-business bots turn out to be too simple to break in interesting ways | Favor bots that can look things up or act, and phone bots. The pilot report will show the truth. |
| Drivers break every time a platform changes its chat box | Nightly checks against our own accounts. Budget ongoing upkeep. |
| The law | The product states no law that is not in the lawyer-checked data file. This plan is not legal advice. |

**I would stop if:** fewer than 3 of 10 providers show interest, or the attacker cannot beat the
practice bots, or the lawyer says the main platforms' terms forbid testing even with the owner's
permission.

## 14. Sources

Liability and failures
- Air Canada ruling: https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/
- Car dealer and delivery company bots: https://www.thoughtworks.com/insights/blog/generative-ai/when-chatbots-mislead-tree-traps-and-fixes-for-ai-customer-service
- Flaws found in large vendors' AI agents: https://www.darkreading.com/cloud-security/microsoft-salesforce-patch-ai-agent-data-leak-flaws

Customers' own AI agents (secondary coverage of a Business Insider story)
- https://apph.app/news/your-customers-ai-agents-will-chase-refunds
- https://www.realitydefender.com/insights/ai-bot-bargaining-customer-bills

Insurance
- https://news.bloomberglaw.com/insurance/insurer-ai-exclusions-spark-policyholder-alarm-on-coverage-gaps
- https://www.moneygeek.com/insurance/business/general-liability/generative-ai-exclusion/
- https://www.insurancebusinessmag.com/us/news/technology/ai-liability-emerges-as-the-new-cyber-for-smes-571240.aspx

Disclosure rules (blogs that disagree with each other; lawyer needed)
- https://nhimg.org/ai-chatbot-disclosure-laws-map
- https://communicate.so/blog/ai-disclosure-customer-support

Phone bots in small business
- https://quo.com/blog/ai-front-office-report
- https://www.unite.ai/home-services-lead-in-ai-receptionist-adoption-quo-report/

Who else does this
- Enterprise attack testing and who bought whom: https://www.kosmoy.com/resources/blog/best-ai-red-teaming-tools-2026/ and https://www.checkpoint.com/ai-security/ai-red-teaming/
- Voice test tools and prices: https://www.speechmatics.com/company/articles-and-news/de-risk-your-voice-agent-11-best-voice-agent-testing-platforms and https://www.retellai.com/blog/voice-agent-testing-pricing
- Built-in platform testing: https://www.intercom.com/help/en/articles/10521711-test-fin-ai-agent and https://support.zendesk.com/hc/en-us/articles/8357751802138-Best-practices-for-testing-AI-agents
- Tools and prices for IT providers: https://governai.cloud/ , https://nuoptima.com/best-ai-governance-tools-for-msps , https://scopable.io/blog/msp-ai-services-pricing-2026

Building it
- Sending messages to a chat platform, and its test mode: https://developer.zendesk.com/documentation/ai-agents/chat/send-msgs-to-bot/
- Spam protection on chat boxes: https://help.gohighlevel.com/support/solutions/articles/155000008686
- Measuring an AI judge against human labels: https://arxiv.org/html/2601.20913
- AI company rules on security testing (secondary): https://labs.cloudsecurityalliance.org/research/csa-research-note-anthropic-cyber-verification-tiers-2026100/
- Tools IT providers run their business on: https://www.channeldive.com/news/msp-platform-providers-pile-on-features-omdia/821253/
