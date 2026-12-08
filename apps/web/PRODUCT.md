# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The author of this take-home while testing, and the person assessing it. Both sit at a laptop with a real inbox open beside the dashboard (Apple Mail, Gmail or Outlook, sometimes on a phone or tablet), send a review email to a test address, rate inside the email, and then check what reached the server. Confirmed by the author on 8 Dec 2026.

The shopper who receives the email is the second audience: they see only the email and the hosted rating page, never the dashboard.

## Product Purpose

In-inbox reviews lets a shopper rate a product inside an email. The dashboard exists to prove that every rating that reaches the database is real, correct and counted once. Success is an assessor being able to follow one send from email to raw events to the resolved review without having anything explained.

## Positioning

Requests never write a review. Each request is stored as a raw event; only the resolver turns raw events into a review, and the dashboard shows the verdict the resolver gave to every event.

## Operating Context

- Send a review email (or an experiment email) to a made-up recipient for a made-up product.
- Watch raw events arrive live (Server-Sent Events).
- Read the resolved review and the verdict for each raw event; open the evidence export and the email HTML.
- The same email carries three versions: interactive CSS (Apple Mail), AMP (Gmail), and plain star links to the hosted rating page (Outlook and anything else).

## Capabilities and Constraints

- Terms come from `GLOSSARY.md` (send, raw event, review, beacon, probe, prefetch). Use them as written.
- Email markup is bound by mail clients: tables, inline styles, system fonts, no web fonts, no JavaScript; AMP allows no `!important` and no inline colours; Outlook on Windows receives only the fallback.
- The class names, input order and selectors of the interactive block carry the beacon logic and must not change.
- Made-up products and recipients only.
- The dashboard must work on phone and tablet as well as desktop.

## Brand Commitments

- Name: "In-inbox reviews".
- Visual reference made binding by the author: https://www.heydarwin.app/. Minimal, clear, a simple and elegant typeface, all data and text clearly visible.

## Evidence on Hand

Real raw events, verdicts and reviews from the local database. No logo, no photography beyond the three product images in the seed. Do not invent customers, metrics or claims.

## Product Principles

1. Evidence first: the raw events and their verdicts are the product, not decoration around it.
2. One send, one story: everything about a send reads top to bottom in one place.
3. Say what happened in plain words; never hide a rejected or ignored event.
4. The email must work everywhere before it looks good anywhere.
