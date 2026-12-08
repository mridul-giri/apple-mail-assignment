# In-inbox reviews

A shopper rates a product inside an email, without a web page. The server stores each request as a raw event. A resolver then writes one review for each send. Each stored review is real, correct and counted once.

## Deployed

| What                    | Where                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Web UI                  | https://mail.mridulgiri.com                                                                                                       |
| API and beacon endpoint | https://rating.mridulgiri.com (a beacon is `https://rating.mridulgiri.com/b/<token>.gif`)                                         |
| Docs (the write-up)     | https://mail.mridulgiri.com/docs (no login)                                                                                       |
| Walkthrough video       | https://www.loom.com/share/32c7e61d50684b57ab656aa814f09085 (Gmail, Apple Mail and Outlook on a Mac, then the Docs page)          |
| Login                   | `admin@example.com` / `local-dev-password` (the login form already contains them: press **Sign in**)                              |
| Raw events of one send  | Sign in, select the send, open **Evidence as Markdown**. Example: https://mail.mridulgiri.com/api/sends/1_YBLd5C1jTFM16I/evidence |

## Walkthrough video

[Inbox Review Prototype Dashboard Across Email Clients - Watch Video](https://www.loom.com/share/32c7e61d50684b57ab656aa814f09085)

<a href="https://www.loom.com/share/32c7e61d50684b57ab656aa814f09085">
  <img width="300" alt="Walkthrough video: the review email in Gmail, Apple Mail and Outlook" src="https://www.loom.com/v1/videos/32c7e61d50684b57ab656aa814f09085/thumbnail.gif">
</a>

This file tells you how to run, send and deploy. The write-up is the **Docs** tab of the web UI: the data flow, the event model, the resolver rules, the answers to the eight questions, the test table and the log excerpts, in that order. It needs no login. Locally it is at http://localhost:3000/docs.

## Run it locally

You need Node.js 24 or later, Bun, and Docker.

Run these commands from the repo root:

```sh
cp .env.example .env    # the defaults work for local use
bun install             # install all workspaces
bun run db:up           # start Postgres in Docker (port 5432)
bun run db:setup        # apply the migrations, generate the client, add three products
bun dev                 # start the API and the web app
```

- The web app is at http://localhost:3000.
- The API is at http://localhost:3001.
- The default login is `admin@example.com` with the password `local-dev-password`.
- The login form already contains these values. Press **Sign in**.

You do not need a mail account. If `RESEND_API_KEY` is empty, the API still creates the send. The dashboard shows the status "Not sent". Select the send, then open the **Email preview** tab to see the email and use its links.

A mail client on another device cannot load images from `localhost`. For a real send, `PUBLIC_API_URL` must be a public address of the API.

## Send a review email

In the web UI:

1. Sign in.
2. Type the address of the recipient.
3. Select a product.
4. Select the template: **Review email** or **Experiment email**.
5. Optional: type a test note, for example the mail client that you use.
6. Press **Send**.

A review email can produce a review. An experiment email only measures how a mail client behaves. It never produces a review.

In Apple Mail (macOS or iOS):

1. Open the email.
2. Tap a star.
3. Optional: tap one or more tags.
4. Tap **Submit rating**.
5. Make sure that the "Rating saved" receipt appears.

The email shows the receipt only when the stored review is the same as the confirmed choice.

The dashboard shows each change live:

- The status of the send: Sent, Opened or Rated.
- Each raw event of the send, with its via and its verdict.
- The resolved review: stars, tags and time.
- The **Evidence as Markdown** link, which lists the raw events of the send, oldest first.

Other mail clients:

- A client that cannot run the interactive version shows the fallback version.
- In the fallback version, each star is a link to the hosted rating page.
- The hosted rating page opens with that rating already chosen. Press **Submit rating** there.
- Gmail shows the AMP version when `MAIL_AMP` is `true` and `SENDGRID_API_KEY` is set.
- The Gmail account must also allow-list the `MAIL_FROM` address. The setting is under Settings > General > Dynamic email > Developer settings.

**The AMP version works for one Gmail account only.** Gmail shows AMP to all accounts only after the sender is registered with Google, and that registration takes a long time. I did not register the sender. Instead, I allow-listed the sender in my own account, `mridulgiri2@gmail.com`, so the AMP version shows there and nowhere else. All other Gmail accounts get the fallback version, which still stores a review. To see the AMP version in your account, add the sender address to the allow-list with the setting above.

## Environment variables

All variables are in `.env` at the repo root. `.env.example` lists each one with a default for development. The API checks them at startup and stops with the reasons if a value is wrong.

| Variable             | Purpose                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`       | The Postgres connection string. The default agrees with `docker-compose.yml`.                    |
| `API_PORT`           | The port of the Express API (3001). If it is not set, the API uses `PORT`.                       |
| `API_URL`            | The address to which the web app forwards `/api/*`.                                              |
| `PUBLIC_API_URL`     | The public base address of the API. Each beacon and link in an email starts with it.             |
| `TOKEN_SECRET`       | The secret that signs the tokens in beacon and link addresses. Minimum 16 characters.            |
| `JWT_SECRET`         | The secret that signs the dashboard login token. Minimum 16 characters.                          |
| `SEED_USER_EMAIL`    | The email of the demo admin user. The API creates this user at each start.                       |
| `SEED_USER_PASSWORD` | The password of the demo admin user (8 to 72 characters). The database keeps only a bcrypt hash. |
| `RESEND_API_KEY`     | The Resend API key. If it is empty, the API creates sends but sends no email.                    |
| `MAIL_FROM`          | The sender address. Its domain must be verified in Resend.                                       |
| `MAIL_AMP`           | `true` adds the AMP version to review emails and sends them through SendGrid.                    |
| `SENDGRID_API_KEY`   | The SendGrid API key. Necessary only when `MAIL_AMP` is `true`.                                  |
| `TRUST_PROXY`        | The number of reverse proxies in front of the API. 0 locally, 2 on Railway.                      |

Make the two secrets with `openssl rand -base64 32`.

## Deploy

The deployment has four parts: the API, the web app, the database and the mail provider.

**Database: Neon.** Create a Postgres database. Use its connection string as `DATABASE_URL` on the API host.

**API: Railway.** The API deploys as a Docker image from `apps/api/Dockerfile`. The image contains the API only. To build it locally, run `docker build -f apps/api/Dockerfile .` from the repo root.

Set these items in the Railway UI:

| Setting                            | Value                                                                |
| ---------------------------------- | -------------------------------------------------------------------- |
| Variable `RAILWAY_DOCKERFILE_PATH` | `apps/api/Dockerfile`                                                |
| Pre-deploy command                 | `bun run db:deploy` (applies the migrations, then adds the products) |
| Health check path                  | `/api/health`                                                        |
| Watch paths                        | `apps/api/**`, `packages/**`, `package.json`, `bun.lock`             |
| Variable `TRUST_PROXY`             | `2`                                                                  |

Also set `DATABASE_URL`, `PUBLIC_API_URL`, `TOKEN_SECRET`, `JWT_SECRET`, `SEED_USER_EMAIL`, `SEED_USER_PASSWORD`, `RESEND_API_KEY` and `MAIL_FROM`. Do not set `API_PORT`. Railway supplies `PORT`.

`PUBLIC_API_URL` must be the public address of the API. The images in each email load from this address. If it is wrong, no beacon reaches the server.

`TRUST_PROXY` is 2 because Railway puts two proxies in front of the API. With this value, each raw event stores the IP of the client. On a different host, examine the headers of one stored raw event, then set the correct number.

**Web app: Vercel.** Set the root directory to `apps/web`. Set these variables:

| Variable             | Value                              |
| -------------------- | ---------------------------------- |
| `API_URL`            | The public address of the API.     |
| `SEED_USER_EMAIL`    | The same value as on the API host. |
| `SEED_USER_PASSWORD` | The same value as on the API host. |

The web build writes the two login values into the login form. Thus, a person who has the web address can sign in.

**Mail: Resend.** Verify a domain in Resend. Set `RESEND_API_KEY`, and set `MAIL_FROM` to an address on that domain. Without a verified domain, Resend does not deliver to all recipients.

**Mail for the AMP version: SendGrid (optional).** Resend cannot carry the AMP part. Only a review email with an AMP part goes through SendGrid. To use it, authenticate the domain of `MAIL_FROM` in SendGrid. Then set `MAIL_AMP` to `true` and set `SENDGRID_API_KEY`.

## Checks

Run these commands from the repo root:

```sh
bun run typecheck   # check the types in each workspace
bun run lint        # lint the web app
bun run test        # run the unit tests
```

The unit tests are in `packages/core` and use Vitest. They cover two modules:

- **Tokens.** A token contains only the send id, the kind, the value and the signature. The tests reject an edited rating, a token moved to a different send, a wrong secret and a token older than 30 days.
- **Resolver.** Only a confirm or a page submit makes a review. The last confirmed choice wins (3, then 5, then 3 again). A repeated request changes nothing. The order of the events changes nothing. A burst that includes the decoy does not count.

## Project layout

```
apps/
  api/        Express API: beacon endpoint, hosted rating page, AMP form, dashboard API, mail
  web/        Next.js web UI: the dashboard (login, send form, send list, raw events, resolved review) and the public Docs page
packages/
  core/       Logic with no network or database access: tokens, resolver, email HTML (unit-tested)
  db/         Prisma schema, migrations, seed and the one database client
docker-compose.yml    Postgres for development
.env.example          each environment variable, with a default for development
```

The main rule: the API stores each request as a raw event, and only the resolver writes a review.

`CLAUDE.md` lists each file and its purpose.
