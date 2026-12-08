# In-inbox reviews

A take-home prototype: a shopper rates a product inside an email, and every rating that reaches the database is provably real, correct and counted once. Built in three versions (Gmail, Apple Mail, other clients); the version labels are for planning and docs only and never appear in routes or code names.

## Rules

1. **File size cap.** No source file exceeds 300-400 lines. When a file approaches that, split the module into several files before adding more.
2. **No git writes.** Never run `git add` or `git commit`. The author stages and commits each version.
3. **Secrets** live in `.env` only. Keep `.env.example` in step with every new variable.
4. **One version at a time.** Build every feature of the current version in the order listed in `PLAN.md`, then stop and say what to check.
5. **Never write a review straight from a request.** Requests become raw events; only the resolver writes reviews.
6. **Made-up products and recipients only.**
7. **No `v1`/`v2`/`v3`** in API routes, file names or identifiers.
8. **Database access** goes through `import { prisma } from "@repo/db"`. The package exports only `prisma` and `Prisma`; row types are `Prisma.SendModel`, `Prisma.ReviewModel` and so on.
9. **Runtime validation uses zod.** Anything from outside (request bodies, form posts, environment variables) is parsed by a schema in `apps/api/src/schemas.ts` or `config.ts`, never by hand.
10. **Record decisions.** A new or changed design decision goes into `PLAN.md` in the same change.

## Other documents

| File | Read it when |
|---|---|
| `PLAN.md` | Before starting any feature: the decision record (D1 onwards), the feature list for each version with "done when" checks, and open questions. Mark a feature done there when it is finished |
| `GLOSSARY.md` | Before naming anything or writing docs: the project's terms (send, raw event, review, beacon, probe, prefetch and so on) and the words to avoid |
| `apps/web/AGENTS.md` | Before writing any Next.js code: this Next.js version differs from older ones, and its docs ship in `apps/web/node_modules/next/dist/docs/` |
| `README.md` | How to run, send and deploy, and nothing more. The write-up is the public `/docs` page of the web app (`apps/web/src/components/docs/`) and exists nowhere else: there is no `WRITEUP.md` and no `docs/` folder (D95) |

The brief itself is `../Take-home - In-inbox review collection for Apple Mail.pdf`.

## Stack

Turborepo, Bun (package manager and script runner only), Node.js 24 or later, TypeScript, Express 5, Next.js 16, Prisma 7, Postgres (Docker in development, port 5432), zod, bcrypt, jsonwebtoken, axios, Vitest.

## Project structure

```
apps/
  api/                  Express API
    src/index.ts        starts the server
    src/app.ts          builds the app: public routes first, then the password-protected /api
    src/config.ts       validates environment variables with zod at startup, fails early with the reasons
    src/schemas.ts      zod schemas for every request body the API accepts
    src/routes/         one router per file: paths, body parsers and middleware only, no logic
    src/controllers/    the request handlers, one file per router, same file names:
      beacon.ts         GET /b/<token>.gif: store the raw request, return the pixel (a confirm is redirected, then gets the "Rating saved" receipt)
      rating-page.ts    GET and POST /r/<token>: the hosted rating page
      amp.ts            POST /amp/<token>: the form of the email's AMP version (stored as a confirm)
      auth.ts           login, logout, session check
      sends.ts          products, create a send, list sends, send detail, email preview (?version=), evidence export
      stream.ts         Server-Sent Events for the dashboard
      health.ts
    src/events/         record.ts (verify token, store raw event), resolve.ts (run the
                        resolver and store the review), bus.ts (change notifications)
    src/sends/          email.ts (signed URLs for a send, review or experiment template), view.ts (shapes for the
                        dashboard), evidence.ts (a send's raw events as Markdown)
    src/abuse/          rate-limit.ts (per-send and per-address limits on the public routes)
    src/auth/           users.ts (seed user at startup, bcrypt login check), session.ts (JWT in an
                        httpOnly cookie, requireSession middleware)
    src/mail/           send.ts (Resend; SendGrid when the message has an AMP part)
    src/pages/          rating-html.ts (HTML of the hosted page)
    src/assets/         saved.png (the "Rating saved" receipt image)
  web/                  Next.js dashboard
    next.config.ts      forwards /api/* to the Express API, so the browser uses one origin
    src/app/            page.tsx renders the dashboard; globals.css holds the colour tokens
    src/app/docs/       page.tsx renders the public Docs page (no login, no API calls)
    src/components/docs/  the Docs page: prose (text blocks and tables), toc, flow (the data-flow figure),
                        story, model, answers-a, answers-b, evidence (its sections), contents (their order).
                        Written for an outside reader: no decision numbers, no repository file names as references
    src/components/     dashboard, site-header (top bar with the Dashboard and Docs tabs), brand, login-form, send-form, send-list, send-detail (Evidence and
                        Email preview tabs), event-trail (one dot per raw event), event-table,
                        email-preview (the email per mail client and screen width), select (a dropdown drawn
                        by the page, not the system menu), stars, status-badge
    PRODUCT.md, DESIGN.md   who the dashboard is for and its visual system (read before any UI change)
    src/lib/            api.ts (typed axios helpers), format.ts, verdicts.ts (label and tone of each verdict)
packages/
  db/                   Prisma schema, migrations, seed and the shared database client
    prisma/schema.prisma   User, Product, Send (template: review or experiment), RawEvent (append-only), Review
    prisma/seed.ts         three made-up products
    prisma.config.ts       loads the root .env for the Prisma CLI
    src/index.ts           exports `prisma` (the one client) and `Prisma` (types); src/generated is git-ignored
  core/                 Logic with no network or database access, unit-tested
    src/tokens.ts       sign and verify URL tokens
    src/resolver.ts     raw events -> review, verdicts and status
    src/selection.ts    stars and tags, and their "stars-mask" encoding
    src/via.ts          proxy classification from user agent and IP
    src/email.ts        the review email HTML and text: fallback links plus the interactive block
    src/email-colors.ts the colours shared by the email's three versions and the hosted rating page
    src/email-interactive.ts  the interactive block: hidden inputs, labels, CSS rules and beacons
    src/amp-email.ts    the AMP version of the review email: a real form, for Gmail
    src/experiment-email.ts  the experiment email: open pixel, star beacons, decoy, probes
    src/types.ts        shapes shared by the API and the dashboard
docker-compose.yml      Postgres only
apps/api/Dockerfile     image for the API alone; build from the repo root: docker build -f apps/api/Dockerfile .
                        (Railway settings for it are listed in PLAN.md D63)
.dockerignore           keeps node_modules, .next and .env out of the image
turbo.json              task pipeline; dev, build, typecheck and test generate the Prisma client first
.env.example            every environment variable, with development defaults
```

Internal packages are consumed as TypeScript source (`exports` points at `src/index.ts`); there is no build step for them.

## Commands

Run from the repo root.

| Command | What it does |
|---|---|
| `bun install` | Install all workspaces |
| `bun run db:up` | Start Postgres in Docker and wait until it is healthy |
| `bun run db:setup` | Apply existing migrations, generate the client and seed the products (first run) |
| `bun run db:deploy` | Apply migrations and seed the products, without generating (runs before each Railway deploy) |
| `bun dev` | Start the API (port 3001) and the web app (port 3000) |
| `bun run db:migrate` | Create and apply a Prisma migration in development, then regenerate the client |
| `bun run db:seed` | Insert the three made-up products |
| `bun run db:generate` | Regenerate the Prisma client |
| `bun run typecheck` | Type-check every workspace |
| `bun run lint` | Lint the web app |
| `bun run test` | Run unit tests (tokens and resolver) |

After any change, run `bun run typecheck` and `bun run lint`, and check the behaviour in the running app, before calling a feature done.
