# In-inbox review collection for Apple Mail: plan and decisions

Source brief: `../Take-home - In-inbox review collection for Apple Mail.pdf` (dated Dec 4, 2026, due within 7 days, ~8 hours budgeted).

Status: **version 1 deployed and tested in Gmail web and the Gmail app.** Version 2: the experiment email (2.1) is deployed and round 1 of its runs started 8 Dec 2026 (D67); the interactive email (2.2 to 2.4) is built and checked locally, not yet in Apple Mail. Still owed from version 1: `TRUST_PROXY=2` on Railway and the saved log excerpts (1.11).

## Rules

1. **File size cap.** No source file exceeds 300-400 lines. When a file approaches that, split the module into several files before adding more.
2. Secrets live in environment variables only, never in the repo.
3. Made-up products and recipients only.

## What is being judged

| Area | Weight |
|---|---|
| Data flow and evidence (signed URLs, raw events apart from reviews, prefetches excluded, caching handled, real logs) | 35% |
| Works in Apple Mail end to end (macOS and iOS) | 25% |
| Code quality (small, readable, easy to run) | 15% |
| Write-up (clear, honest about what failed) | 15% |
| Fallbacks (links for every other client) | 10% |

## Features

1. **The email.** Product card, 1-5 stars, 2-3 quick tags, confirm step, thank-you state. HTML and CSS only: hidden radio/checkbox inputs, labels, `:checked` selectors.
2. **Beacons.** A CSS rule that only matches after a tap loads a background image. That image request is the data channel; the choice is encoded in a signed URL.
3. **Fallbacks.** Clients without CSS states see stars as plain links to a hosted page with the rating pre-filled.
4. **Beacon endpoint.** Verifies the signature, stores the raw request, returns a 1x1 transparent image with cache headers.
5. **Storage.** Raw events and resolved reviews in separate tables. A resolver derives the review from events; a request never writes a review directly.
6. **Web UI.** Password-protected. Send an email to any address, list sends with status (sent, opened, rated), show raw events and the resolved review live.
7. **Real sends** through a provider, tested on Apple Mail macOS, Mail iOS, Gmail web and app, Outlook.

## Data-flow requirements to prove

- **Identity:** signed URLs (HMAC), no personal data in the URL.
- **Raw vs. review:** every request stored as received (time, URL, user agent, IP, proxy classification).
- **Prefetching:** experiment with Apple MPP and Gmail proxy; open pixel as a control; a prefetch never becomes a rating.
- **Caching:** each real choice reaches the server; explain 3 stars, then 5, then 3 again.
- **Final state:** a defined winner rule; idempotent recording.
- **Abuse:** replays, guessed links, floods.
- **Timing:** tap-to-row latency per client.

## Settled decisions

| # | Decision | Notes |
|---|---|---|
| D1 | Stack: Turborepo, TypeScript, Node.js, Express, Postgres, Prisma, Next.js | Chosen by the author |
| D2 | File size cap of 300-400 lines | Rule 1 |
| D3 | Build order: (1) pipeline with a plain link-based email, deployed publicly; (2) interactive CSS version for Apple Mail; (3) fallback targeting and testing for Gmail and Outlook; (4) write-up and evidence | The phase 1 email becomes the fallback |
| D4 | Winner rule: only a confirmed choice becomes a review; the latest confirm wins | Confirm beacon carries the full state (stars + tags) in one signed URL: 5 x 8 = 40 CSS rules. Star taps are logged as evidence only. Solves 3 -> 5 -> 3 because "confirm 3" is a URL not requested before |
| D5 | Prefetch defence in three layers: review requires a confirm event; a decoy beacon in a CSS rule that can never match flags CSS-scanning fetchers; the resolver rejects impossible patterns (several confirm variants within a second) | Open pixel is the control. Decoy + pixel + conditional beacons give the three-way comparison for the experiment |
| D6 | Token: opaque random send ID + event kind + value + HMAC-SHA256 signature. Recipient, order and product are looked up in the database | No personal data in the URL |
| D7 | Resolver runs in-process after each raw event is stored: a pure function that recomputes the review from all of the send's events, then upserts | Idempotent by construction. A queue is a write-up answer, not built |
| D8 | Live updates through Server-Sent Events from Express | |
| D9 | Layout: `apps/api` (Express), `apps/web` (Next.js), `packages/db` (Prisma), `packages/core` (tokens, email template, resolver) | No further packages without a reason |
| D10 | Hosting: API on Railway or Fly.io (must not sleep), web on Vercel, Postgres on Neon | |
| D11 | Sending through Resend from a verified domain | Domain name still to be supplied (round 2) |
| D12 | Tests on Apple Mail macOS, Mail iOS, Gmail web and app, Outlook, with Mail Privacy Protection both on and off | Assumes the devices and accounts are available |
| D13 | AMP for Gmail is last and optional. Written reviews: a short documented experiment, not a feature | |
| D14 | API on a subdomain of the sending domain (for example `r.<domain>`) | **Domain name not yet supplied** |
| D15 | Client targeting by capability: fallback shown by default; a hidden pre-checked checkbox with a `:checked ~` rule swaps in the interactive block | Whether this separates Apple Mail from Gmail and Outlook is confirmed on real devices in phase 3 |
| D16 | Fallback link: GET logs a raw "link opened" event and shows the pre-filled page; only the Submit POST creates a confirm event | Link scanners follow links automatically |
| D17 | Thank-you state hides the stars and offers a "Change your rating" link to the hosted page. All confirms ordered by time, latest wins | Known gap, to be documented: confirm 4, then 5, then 4 again in-email may hit a cached URL and leave 5 |
| D18 | Beacon response: 43-byte transparent GIF, `Cache-Control: no-store, private, max-age=0` | The design does not depend on proxies honouring it; logs show whether they do |
| D19 | Raw events keep the untouched user agent, IP and headers, plus a derived `via` field: `apple_proxy`, `google_proxy`, `direct`, `unknown` | Apple rule written from observed logs, kept in one small function |
| D20 | Endpoint always returns the same pixel; invalid-signature requests stored as rejected raw events with no send; rate limit per IP and per send; tokens expire after 30 days | Replays need no special handling |
| D21 | Status derived from events: sent, opened, rated. "Opened" marked proxy-reported when the only evidence came through Apple's proxy | |
| D22 | Tables: `Product` (three seeded), `Send` (recipient, product, generated order ID, test note), `RawEvent` (append-only), `Review` (one per send, written only by the resolver) | |
| D23 | Optional test note on each send (for example "iOS Mail, MPP on") | Maps log excerpts to test-table rows |
| D24 | Tap-to-database time measured by screen recording with the dashboard beside the mail client, plus server receive-to-commit time in logs | Accurate to about a frame; say so in the write-up |
| D25 | Next.js rewrites proxy `/api/*` to Express; one password from an environment variable; one signed httpOnly cookie. Beacon and fallback routes stay public | Check on first deploy that Server-Sent Events are not buffered through the rewrite; connect directly to the API if they are |
| D26 | Unit tests for token signing and the resolver only, with Vitest | |
| D27 | Package manager: Bun (not pnpm) | Runtime question open (round 4) |
| D28 | Development database: Postgres in Docker. Production: Neon (D10) | |
| D29 | Git: the author stages and commits after each feature. The assistant never runs `git add` or `git commit` | |
| D30 | Three versions, replacing the phase order in D3: **Version 1** Gmail, **Version 2** Apple Mail, **Version 3** other email providers plus remaining functionality | Labels are for planning and docs only. No `v1`/`v2`/`v3` in API routes or code names. Scope of each version open (round 4) |
| D31 | Bun is the package manager and script runner only. Node.js 24 or later runs Express and Next.js. Tests use Vitest | Built and checked on Node.js 26.13 (the installed version); `engines` requires >=24 |
| D32 | `docker-compose.yml` with only Postgres. Setup: `bun install`, `bun run db:up`, `bun dev` | Postgres is published on host port 5432 |
| D33 | Version 2 starts with a bare test email (open pixel, one conditional beacon per star, decoy) under each condition: Mail Privacy Protection on and off, macOS and iOS, left unopened for an hour | |
| D34 | Each star tap fires its own beacon. Tags travel only in the confirm URL | CSS cannot report an un-tick |
| D35 | The thank-you tick is the image returned by the confirm request, layered over a "Not saved? Submit here" link to the hosted page | Departs from "tiny transparent image" for the confirm only; say so in the write-up. Built after the basic Apple Mail flow works |
| D36 | Resolver rules, in order: (1) drop invalid or expired signatures; (2) drop every event in a burst that includes the decoy; (3) drop confirms when two or more different confirm values arrive within 2 seconds; (4) the latest remaining confirm wins, and a hosted-page POST counts as a confirm. Every raw event gets a verdict, computed on read and shown in the UI | The 2-second window is a starting value, tuned from experiment logs |
| D37 | Email built by plain TypeScript functions returning HTML strings; multipart plain text + HTML. No React Email or MJML | |
| D38 | The author creates the Resend, Neon, Railway, Vercel and GitHub accounts. Keys live in a local `.env`; the repo ships `.env.example` | |
| D39 | The author requests a Zaymo or Mailmodo sample email for write-up question 6. If none arrives: "didn't get to it" plus a guess labelled as a guess | |
| D40 | The 100,000-email and Klaviyo questions are answered in the write-up only | Klaviyo outline to be checked against its current documentation |
| D41 | Final documents: `README.md`, `WRITEUP.md`, `PLAN.md`, `GLOSSARY.md` (D75) | |
| D42 | The author commits a whole version at a time, so each version is built completely before stopping | Replaces "commit after each feature" in D29; the assistant still never runs git commands |
| D43 | The hosted rating page is served by the Express API (`GET` and `POST /r/<token>`), not by the Next.js app | Changes D9. The raw event then holds the shopper's real IP and user agent, not those of a web server in between |
| D44 | URLs: beacon `GET /b/<token>.gif`, rating page `/r/<token>`. Token is `sendId.kind.value.signature`; the signature is the first 16 bytes of the HMAC-SHA256, base64url | Expiry is checked against the send's creation time in the database, so it is not in the token |
| D45 | Event kinds: `open`, `star`, `confirm`, `decoy`, `link`, `submit`. Confirm and submit values are `stars-tagMask` (for example `4-5`) | `submit` is a form POST and never appears in a URL |
| D46 | Resolver detail: rules 2 and 3 apply to beacons only, not to page submits (a form POST is not a prefetch). When the same choice repeats at the end, the first of that run is the review, so a replay changes no stored field | Refines D36 |
| D47 | The resolver runs inside a transaction holding a per-send advisory lock, and writes the review row only when the winning event changed | Two simultaneous requests cannot leave a stale review |
| D48 | Without `RESEND_API_KEY` a send is still created, marked "Not sent", and its email can be opened from the dashboard preview | Lets a reviewer run everything locally without a mail account. The preview disables the open pixel so viewing it is not logged as an open |
| D49 | Product images come from the public placeholder service placehold.co | Made-up products need images that mail proxies can fetch; swap the URLs in the seed to self-host |
| D50 | Apple proxy detection is provisional: a request whose user agent is exactly `Mozilla/5.0` | To be replaced by a rule written from our own logs in version 2 (D19) |
| D51 | Token expiry (30 days) is built in version 1 rather than 3.2 | Rate limiting stays in 3.2 |
| D52 | Dashboard login uses a JSON Web Token (HS256, 7 days, `jsonwebtoken`), signed with `JWT_SECRET` and carried in an httpOnly cookie | Changes D25's hand-signed cookie. A cookie rather than an `Authorization` header because the live event stream (EventSource) and the email preview tab cannot send headers |
| D53 | `@repo/db` exports only `prisma` (one client, created at import) and `Prisma` (types), following the author's `perpex` project | Replaces `getDb()` and the re-export of the whole generated client |
| D54 | Ports: web 3000, API 3001 | |
| D55 | Development Postgres uses user and password `postgres` | Matches the author's `.env`; `docker-compose.yml` and `.env.example` agree |
| D56 | The dashboard password is stored only as a bcrypt hash in `UI_PASSWORD_HASH` (cost 10) and checked with `bcrypt.compare`. `bun run hash-password "…"` creates the hash | Replaces the plain `UI_PASSWORD`. `.env.example` ships the hash of the development password `local-dev-password`; a deploy must use its own |
| D57 | Runtime validation uses zod: environment variables in `config.ts`, and the login, create-send and rating-form bodies in `schemas.ts` | Replaces hand-written checks |
| D58 | The JWT stays in an httpOnly cookie, not local storage | Discussed and kept: EventSource and the preview tab cannot send headers, and page scripts cannot read the cookie |
| D59 | Outgoing HTTP uses axios, not `fetch`: the Resend call in the API and the dashboard's request helpers. The live stream stays on EventSource | Chosen by the author. Axios errors are turned into plain errors (`ApiError` in the dashboard, `Error` for mail) so callers do not change and the Resend key in the request config never reaches the logs |
| D60 | API code is split into routes and controllers: `src/routes/<name>.ts` maps paths to handlers and holds body parsers and middleware; `src/controllers/<name>.ts` holds the handlers and their helpers, one controller file per router | Chosen by the author. Route files stay a readable list of endpoints; behaviour is unchanged |
| D61 | Dashboard login is email + password against a `User` table. The API creates the seed user at every start from `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` (updating the hash when the password changed); the database keeps only a bcrypt hash. The JWT subject is the user id, with audience `dashboard-user`. Under `next dev` the login form is pre-filled from the same two variables through `next.config.ts` `env`; `next build` never includes them | Replaces D56's `UI_PASSWORD_HASH` and the `hash-password` script. Requested by the author to stop typing the password. The plain password now sits in `.env`, like the other secrets. An unknown email is checked against a dummy hash so it takes as long as a wrong password |
| D62 | The login form is pre-filled with the seed admin user everywhere, also on the deployed site, not only under `next dev`. The web build reads `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` and writes them into the page | Chosen by the author so reviewers can test with one click. Changes the pre-fill part of D61. Known cost, to state in the write-up: anyone with the web URL can sign in and send email through the Resend domain, which the brief's "so strangers can't send email" asks to prevent. Rate limiting (3.2) and a sending cap reduce the damage |
| D63 | The API deploys to Railway alone, from the monorepo, as a Docker image (`apps/api/Dockerfile`, built from the repo root). Railway settings, set in its UI: variable `RAILWAY_DOCKERFILE_PATH=apps/api/Dockerfile`, pre-deploy `bun run db:deploy` (migrate deploy, then the idempotent product seed), health check `/api/health`, watch paths `apps/api/**`, `packages/**`, `package.json`, `bun.lock`. The web app is not in the image | A Dockerfile pins Node 24 and Bun 1.4.5 exactly, and builds only the API, not the Next.js app. Copying only the API and the packages it imports does what `turbo prune` would. The server still runs TypeScript through tsx, with no build step. No `railway.json`: Railway deprecated config-as-code, and new services cannot opt in |
| D64 | The turbo `build` task declares `env: API_URL, SEED_USER_EMAIL, SEED_USER_PASSWORD` | Turborepo 2 runs tasks in strict env mode: a variable not declared there never reaches `next build` on a host without a `.env` file. Without it the deployed login form was empty and `/api` was forwarded to localhost. Declaring them also puts them in the cache hash, so a changed value causes a fresh build |
| D65 | On Railway `TRUST_PROXY=2` | Observed 7 Dec 2026: `x-forwarded-for` is `client, CDN77 edge` and `x-real-ip` is the client. With 1, every stored IP was the edge server (152.233.x / 89.222.x, CDN77/Datacamp). With 2, Express takes the entry before the edge; a client-forged `x-forwarded-for` lands further left and is ignored (tested). Rows stored before the change keep the edge IP (raw events are never edited); their true client is in `headers.x-real-ip` |
| D66 | The experiment email (2.1) answers four things in one send: prefetching (open pixel, five star beacons, decoy), the capability switch of D15 (a visible "interactive" or "fallback" marker), caching (tap 3, 5, 3, reopen, tap 3) and whether a beacon's response can be shown as a visible image (D35). It is a second template on the send form, kept in the repo so reviewers can rerun it | Extends D33. Turns three assumptions (D15, D17, D35) into log lines before the 40 confirm rules are written |
| D67 | Experiment protocol. Mailbox A is only in Apple Mail on the Mac, mailbox B only in Mail on iOS. Round 1, Mail Privacy Protection on: two sends per device, test note set; one is left unopened for an hour, the other overnight. Round 2, protection off: one fresh send per device. On opening: wait a minute without tapping, tap 3, 5, 3, close, reopen, tap 3, then tap "Load the image". A protection-on run is conclusive only when Apple's proxy fetched the open pixel before the email was opened and the star beacons and decoy were not fetched; nothing fetched at all is inconclusive, which is what the overnight send is for | Both devices prefetch through the same proxy with the same user agent, so a send must be reachable by one device in one setting. Six sends in total |
| D68 | For version 2 only: feature 2.1 is built, committed and deployed alone, and its experiment is run, before 2.2 to 2.5 are built as one block | Amends D42 and rule 4. The interactive email depends on what the experiment finds, and the experiment needs the deployed API with `TRUST_PROXY=2` (D65) so the logs hold the real proxy IPs |
| D69 | New event kind `probe`, value `interactive` (the capability switch revealed the interactive block) or `tick` (the visible-image beacon was fetched). Evidence only: the resolver never counts it. `Send.template` is `review` or `experiment`; the experiment email has no confirm beacons, so an experiment send cannot produce a review. A valid, stored `probe:tick` request is answered with a 1x1 opaque green GIF, not the transparent pixel. The real review email keeps `probe:interactive` (built in 2.2) | Adds to D45. The test table's "interactive or fallback" column then comes from logs, not from what was seen on screen. The dashboard preview points every beacon at `about:blank`, not only the open pixel (D48) |
| D70 | If the experiment shows Apple fetching star beacons or the decoy without a tap, building stops and the confirm step is redesigned. Candidate: the Confirm button becomes 40 CSS-switched links to the hosted page with stars and tags pre-filled | Not built unless the logs force it: it breaks "without leaving the inbox". The hole it would close: a proxy that prefetched all 40 confirm URLs could answer the real confirm from its cache |
| D71 (caching branch confirmed 8 Dec 2026; mark built) | If the experiment shows a repeated beacon URL answered from cache after reopening the email, the gap in D17 (confirm 4, reopen, 5, reopen, 4 leaves 5) is accepted and documented with its log excerpt, and the dashboard marks a review whose send has an earlier confirm with the same value. If the repeat reaches the server, the gap note in D17 is deleted | CSS cannot make a URL unique per tap. The "Change your rating" link to the hosted page always works |
| D72 | The Apple `via` rule stays based on the user agent, confirmed against the experiment logs; the owner of the observed IPs (whois) is quoted in the write-up. Apple's published relay IP list is not loaded into the app | Refines D19 and D50. `via` is evidence only: no resolver rule decides on it, so a wrong label cannot create or drop a review |
| D73 (replaced by D82) | Log evidence is exported, not hand-copied: `bun run evidence <sendId>` prints a send's raw events with verdicts as a markdown table; the output is kept in `docs/evidence/`, one file per test condition | Built in 2.5; also finishes 1.11 for the Gmail sends |
| D74 | The author records the screen during the round 2 taps on both devices, dashboard beside the mail client | The Apple Mail timings for 3.4 (D24) then need no second device session |
| D75 | `GLOSSARY.md` holds the project's terms. "Prefetch" means any request made without the shopper's action, whoever made it; `via` says who. The clients are "Apple Mail" (macOS) and "Mail on iOS" | |
| D76 | The interactive email (2.2 to 2.4) is built while round 1 of the experiment runs, on the expected behaviour; the experiment logs then confirm it or trigger D70 or D71 | Changes the order in D68, at the author's request: without the interactive email nothing can be tested end to end, and the deadline is 11 Dec |
| D77 | The confirm beacon is answered with a "Rating saved" image (560x88 PNG, `apps/api/src/assets/saved.png`) only after the resolver ran and the stored review is exactly that choice; in every other case it gets the transparent pixel. In the thank-you state the image covers the text "Saving your rating... If this message stays, use the link below", and a "Change it on the web" link to the hosted page sits under it | Builds D35. A confirm that a resolver rule drops, a forged one, or one whose request never arrives leaves the "Saving" text visible. Known limits: the image is a CSS background, so a screen reader reads only the text under it; and a cached answer would show "saved" without a request (D71) |
| D78 | The review email carries both versions: the fallback links are visible by default and the interactive block is hidden by an inline style; only the style sheet's capability-switch rule swaps them. The style sheet is about 11,600 characters (the 40 confirm rules) | A client that drops the style sheet shows the links. Gmail is reported to drop a style block over 8,192 characters, which would keep Gmail on the links; to be confirmed in the Gmail retest, not relied on |
| D79 | The review email starts with a hidden preview line ("How was your <product>? Tap a star to rate it.") and declares `color-scheme: light` | Seen 8 Dec 2026: Apple Mail's message list shows the first text in the HTML, which was the fallback block's |
| D80 | Outlook on Windows (the Word engine) never receives the interactive parts: the style sheet, the hidden inputs and the interactive block sit between `<!--[if !mso]><!-->` and `<!--<![endif]-->`, and an `[if mso]` wrapper table fixes the card at 420 px. Both emails do this. Other Outlook clients (Outlook.com, new Outlook, the mobile apps) get whatever the capability switch gives them, to be found by test | Word ignores `display:none` on some elements and draws inputs as text boxes, so hiding by style is not enough there. Not yet tested in any Outlook client. Outlook link scanning needs nothing new: a GET of a star link is a `link` event and never counts (D16) |
| D81 | Flood protection on `/b` and `/r`: at most 120 requests a minute for one send and 600 a minute from one address, in fixed one-minute windows held in memory. A request over the limit gets 429 and is not stored; the first one over in each minute is logged as `rate_limited` | Builds the rate limit of D20. The address limit is loose because Apple's and Google's proxies send many shoppers from the same few addresses; the send limit is the one that bites. Not storing the excess is a deliberate exception to "store every request": a flood must not fill the raw event table. A throttled confirm gets no receipt image, so the shopper sees "Saving your rating" and the web link. One API instance only; several would share counters in Redis |
| D82 | Log evidence comes from `GET /api/sends/<id>/evidence` (Markdown, behind the login), linked from the send detail as "Evidence (Markdown)". It lists the send's raw events oldest first with verdicts and leaves the recipient's address out | Replaces the script of D73: the evidence is in the production database, and an endpoint reads it without database credentials on a laptop. Files still go in `docs/evidence/` |
| D83 | The experiment email has two more rows, each with buttons A and B: "Redirect" (the server answers 302 to the same address plus a one-time `?n=`) and "Error" (the server answers 503 with no image). New probe values `redirect-1`, `redirect-2`, `error-1`, `error-2` | Apple Mail never requests the same address twice (see open questions), which loses "submit, change, go back". These rows test two ways to be asked again. If either works on macOS and iOS, the confirm beacon adopts it; if neither does, D71 stands |
| D84 (confirmed on macOS and iOS, 8 Dec 2026) | A confirm is answered in two steps. The first request is stored as `confirm`, resolved, and redirected (302) to the same address plus a one-time `?n=`. The second request is stored as a new event kind `receipt` (evidence only) and gets the "Rating saved" image when the stored review is exactly that choice, otherwise the transparent pixel | Changes D77 and closes the gap of D17 and D71, pending a real-device check. Reason: experiment send ORD-679207 (macOS, Mail Privacy Protection on) showed Apple Mail requesting a redirected address again after the email was reopened, while a plain image and a 503 were never requested again. A shopper can only confirm once per opening of the email (the form is hidden afterwards), so "again after reopening" is all the confirm needs. Checked locally 8 Dec 2026 with confirm 4, 5, 4: the review ends at 4. Zaymo's help page describes the same idea ("generated on every single success instead of being cached"). The `changedInEmail` dashboard note stays until the real-device check passes, then goes |
| D85 | Written-review experiment (3.3): the experiment email gains a text field inside a form. Three new probe values: `focus` (the field was tapped) and `typed` (the field is no longer empty), both CSS beacons, and `form`, the address the form is sent to with GET; the typed text arrives in that request's query and is stored only as part of the raw event's URL. The server answers `form` with a short page and never echoes the text. No review can come from it | CSS can see that a field has text, not what the text is, so a written review can only travel by a form. The test shows whether Apple Mail lets a shopper type, and where a sent form goes (stays in Mail, opens the browser, or nothing). Testers type made-up words only (rule 6) |
| D86 | The API logs `resolved` with `resolveMs` after each resolver run, next to `raw_event` with `storeMs` | The server half of the timing measurement in D24: receive to stored, and stored to review written |

## Versions

Labels for planning and docs only (D30).

### Version 1: Gmail

The whole pipeline with the link-based email, deployed publicly, tested in Gmail web and the Gmail app.

| # | Feature | Done when |
|---|---|---|
| 1.1 ✅ | Monorepo skeleton: Turborepo, Bun workspaces, `apps/api`, `apps/web`, `packages/db`, `packages/core`, Docker Postgres, `.env.example` | `bun dev` starts both apps against the local database |
| 1.2 ✅ | Schema and seed: `Product`, `Send`, `RawEvent`, `Review`; three made-up products | Migration applies; seed lists three products |
| 1.3 ✅ | Token signing and verification in `packages/core`, with unit tests | Tampered, expired and malformed tokens are rejected in tests |
| 1.4 ✅ | Beacon endpoint: verify, store raw event with `via` classification, return the GIF with cache headers; open pixel | A curl request produces a raw event row and a 43-byte GIF |
| 1.5 ✅ | Resolver with all four rules and per-event verdicts, with unit tests | Tests cover replay, conflicting confirms, decoy burst, latest-wins |
| 1.6 ✅ | Link-based email template and sending through Resend | An email with five signed star links arrives in Gmail. Checked 7 Dec 2026: delivered (first to Spam) |
| 1.7 ✅ | Hosted rating page: GET logs "link opened", Submit POST creates the confirm event | Opening a link alone creates no review; Submit does |
| 1.8 ✅ | Password login and the send form (address, product, test note) | Unauthenticated requests to send are refused |
| 1.9 ✅ | Sends list with status, raw events, verdicts and resolved review, live through Server-Sent Events | A new event appears without a refresh |
| 1.10 ✅ | Deploy: API, web, Neon; domain and DNS for Resend | A send from the public UI to Gmail is rated and shows in the UI. Checked 7 Dec 2026: API on Railway (D63), web on Vercel, Neon; send ORD-530620 rated 4 stars live |
| 1.11 (both tests passed; excerpts to save) | Gmail evidence: web and app tests, Google image proxy log lines | Test-table rows and log excerpts saved. Passed 7 Dec 2026: Gmail web, Chrome on macOS (google_proxy open, bot open, link, counted submit); Gmail app, Android (link, superseded, counted, duplicate submit; no open: images not shown). Remaining: set `TRUST_PROXY=2` on Railway (D65), then save the excerpts |

### Version 2: Apple Mail

| # | Feature | Done when |
|---|---|---|
| 2.1 ✅ (protection-off runs still open) | Experiment email and the test matrix (D33, D66, D67, D69) | Logs answer whether Apple fetches conditional images without a tap, whether the capability switch works, whether a repeated URL reaches the server, and whether a beacon's image can be shown |
| 2.2 ✅ (macOS and iOS, 8 Dec 2026; Gmail retest open) | Interactive email: stars, tags, confirm, thank-you, capability switch between interactive and fallback (D15) | Works in Apple Mail on macOS and iOS; Gmail still shows links |
| 2.3 ✅ | Per-star beacons, 40 confirm rules, decoy | Each tap and the confirm appear as raw events. Checked locally in Chromium 8 Dec 2026: open, probe, star 3, star 4, confirm 4-5 counted; replay is a duplicate; a forged confirm gets the transparent pixel |
| 2.4 (receipt shown on macOS and iOS; images-blocked case not yet tried) | Receipt-proving thank-you (D35, D77) | With remote images blocked, the shopper sees the link, not the tick |
| 2.5 (runs done, fix in D84; excerpts to save) | Caching evidence: 3, then 5, then 3 again; same star twice; confirm, reopen, change | Log excerpts saved; `via` rule for Apple written from observed requests |

### Version 3: other clients and remaining functionality

| # | Feature | Done when |
|---|---|---|
| 3.1 (Outlook markup built, D80; tests pending) | Outlook and any other clients tested; fallback fixes | Test-table rows for each |
| 3.2 ✅ | Rate limiting per IP and per send (D81); token expiry (D51) | A flood is throttled and logged. Checked locally 8 Dec 2026: 130 requests to one send in a minute gave 116 answered, 14 refused with 429, one `rate_limited` log line, 120 rows stored |
| 3.3 (built, D85; Apple Mail run pending) | Written-review experiment in Apple Mail | Result documented, whatever it is |
| 3.4 (server times logged, D86; screen recording pending) | Timing measurements per client (D24) | Test table complete |
| 3.5 | `WRITEUP.md`, `README.md`, screen recording | Deliverables checklist complete |
| 3.6 | Optional: AMP part for Gmail | Only if time remains |

## Open questions

- Stored IPs before D65 (raw events up to id 11) are the Railway edge server; the client is in `headers.x-real-ip`. Say so next to any log excerpt from that period.
- A Google robot (real IP 172.253.234.223, user agent "Windows, Chrome 157") fetched a star link 10 ms after the shopper's submit (raw event 11). It is logged as `link`, evidence only, which shows why a GET never counts. `via` says `direct`; with real IPs since D65, Google ranges could be classified later.
- A bot fetched the open pixel 3 s after send (fake 2015 Edge user agent). `via` classifies it as `direct`; consider an `unknown`/scanner class when the Apple rule is written (2.5).
- Experiment result, macOS Apple Mail, Mail Privacy Protection on, send ORD-534172 (8 Dec 2026, raw events 16 to 20). Unopened for 65 minutes: no request at all, so prefetching is not yet shown either way (the overnight sends decide). On opening: `open` and `probe interactive` only; no star or decoy during a minute without taps. Tap 3, 5: both arrived. Tap 3 again: no request. Close, reopen, tap 3: no request, and no second `open` either, so Apple Mail reused every image after a reopen despite `no-store`. `probe tick` arrived and the box turned green (D35 works). Every request came through Apple's proxy (user agent exactly `Mozilla/5.0`, IP 104.28.37.204). Consequence: D71's caching branch applies; the dashboard mark is still to build. Still to check: the same after quitting Mail, and with protection off.
- iCloud Mail on the web in Chrome rendered the newest message without a click (send ORD-535911, raw events 14 and 15, `direct`, Chrome user agent) and ran the interactive version.
- Review email, macOS Apple Mail, Mail Privacy Protection on (8 Dec 2026). ORD-438034: taps 3, 5, 3, then Submit gave `star 3`, `star 5`, `confirm 3-4`, review 3 with "Great quality": correct although the second 3 never arrived. ORD-364429: the same with Mail quit and reopened before the last tap, `confirm 3-0`, review 3: correct. "Rating saved" was shown both times. ORD-963934: submit 4, reopen, submit 5, reopen, submit 4 gave `confirm 4-0` (superseded) and `confirm 5-0` (counted) and no third request; the review stays 5 while the shopper meant 4. This is the limit of D71, now proven; the dashboard marks such sends (`changedInEmail`).
- Outlook.com in Chrome on macOS, send ORD-636715 (8 Dec 2026, raw events 50 to 52): `open` (direct, no proxy), no `probe interactive`, so the fallback links were shown; `link 4`, then `submit 4-6` counted, review 4 with two tags. Fallback works there. Outlook on Windows and the phone app are not tested.
- Research for write-up question 6 (8 Dec 2026, from public pages only; no raw email HTML of either product found, so the mechanism is still a guess; quotes to be rechecked when the write-up is written).
  - Zaymo: three versions per email (AMP, interactive HTML/CSS for Apple Mail, classic HTML) (help.zaymo.com/articles/4361434816); "CSS-driven, no JavaScript"; Apple Mail actions "make API calls" and "receive responses" (help.zaymo.com/articles/4373342783); the Apple Mail confirmation "is generated on every single success instead of being cached" (help.zaymo.com/articles/6289877789), which matches our receipt image (D77); partial responses are captured; interactive content is forced to light mode; fallback is a "magic link" to a hosted page with a two-click confirm. Their QA notes say Apple Mail loads `<img src>` but not uncached CSS `background-image` URLs when the privacy proxy is unavailable (github.com/getzaymo/zaymo-claude-plugin, skills/email-qa-preflight). How a typed review leaves Apple Mail without a page load is not documented.
  - Mailmodo: Apple Mail gets custom HTML/CSS, not AMP; "Form filling will happen inside the email, but submission will happen outside the email" (support.mailmodo.com/articles/432465). Their hosted AMP page uses `:checked` only for styling and posts the form to `tn.ddtrkr.com/submissions/<campaign>/<recipient>`; no conditional background images seen.
  - To settle it: subscribe to a brand that sends Zaymo emails (their site names Dirty Labs, MOSH, Heights) and read the HTML source in Apple Mail.
- Apple's own Mail Privacy Protection page states that Protect Mail Activity "downloads remote content in the background by default, regardless of whether you engage with the email" and routes it through two relays. Cite it next to our 65-minute result (address of the page to be supplied by the author).
- Experiment result, Mail on iOS (iPhone), Mail Privacy Protection on, send ORD-112289 (8 Dec 2026, raw events 53 to 57). Unopened for 45 minutes: no request. On opening: `open` and `probe interactive`, so the interactive version runs on iOS. Tap 3, 5: both arrived; the second 3: no request. `probe tick` arrived. All through Apple's proxy (`Mozilla/5.0`, 104.28.37.207). Same behaviour as macOS. Still to confirm with the tester: whether the box turned green and whether the reopen step was done. The review email is not yet tested on iOS.
- Experiment result, macOS Apple Mail, Mail Privacy Protection on, send ORD-679207 (8 Dec 2026, raw events 58 to 70), Redirect and Error rows. Redirect: A gave two requests (the address, then the same with `?n=`), B likewise, A again in the same view gave nothing; after closing and reopening the email, A gave both requests again (events 69, 70). Error: A and B each gave one request; A again gave nothing, also after reopening. So a redirect is requested again after a reopen, an error is not. The order of taps is as reported by the tester.
- D84 confirmed on macOS Apple Mail, Mail Privacy Protection on, send ORD-264445 (8 Dec 2026, raw events 71 to 80): submit 4, reopen, submit 5, reopen, submit 4 gave `confirm 4-0`, `confirm 5-0`, `confirm 4-0`, each followed by its `receipt`; the review is 4, from event 79. Time from confirm stored to receipt requested: 535 ms, 706 ms, 532 ms. Not yet checked on iOS. The dashboard note now shows only for sends with a superseded confirm and no receipt, which is every affected send from before D84.
- D84 confirmed on Mail on iOS (iPhone), Mail Privacy Protection on, send ORD-116293 (8 Dec 2026, raw events 81 to 90): submit 4, reopen, submit 5, reopen, submit 4 gave `confirm 4-0`, `confirm 5-0`, `confirm 4-0`, each with its `receipt`; the review is 4, from event 89. Confirm to receipt: 621 ms, 512 ms, 580 ms. These requests came from 172.225.186.11 and .21, a different Apple proxy range from the Mac's 104.28.37.x, with the same bare `Mozilla/5.0`, so the user-agent rule for `via` (D72) holds across both.
- Prefetch, longest wait so far: send ORD-535911 sat unopened in Apple Mail on macOS (protection on) from 01:11:53 to 04:33:07, 3 h 21 min. Nothing arrived through Apple's proxy in that time (events 14 and 15 at 02:04 are the tester's Chrome on iCloud.com). On opening: `open` and `probe interactive`, then `star 3`, `star 5`, `probe tick` on taps (events 91 to 95). The experiment send of 02:31:21 (note "second 1 hour", never opened) still had no events after 2 h. Across every protection-on send, Apple fetched nothing before the email was opened. Apple documents that it does prefetch; we did not observe it in up to 3 h 21 min, and say exactly that.

## Deliverables checklist

- [ ] GitHub repo with README (run, send, deploy)
- [ ] Deployed web UI URL with password, and beacon endpoint URL
- [ ] Data-flow write-up, 1-2 pages: diagram, event model, resolver logic, answers to the 8 questions
- [ ] Test table: client, version, device, interactive or fallback, rating received, tap-to-DB time
- [ ] Screen recording, 5 minutes or less
- [ ] Raw log excerpts backing the prefetching and caching claims
