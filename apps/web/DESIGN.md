---
name: In-inbox reviews
description: A quiet evidence desk for following one send from email to raw events to review.
colors:
  page: "#f8f9fc"
  surface: "#ffffff"
  wash: "#eceff5"
  ink: "#0b0e14"
  muted: "#4a5468"
  line: "#e1e5ec"
  line-strong: "#c3c9d4"
  accent: "#f2610d"
  good: "#136c34"
  good-soft: "#e6f4ea"
  bad: "#b3111c"
  bad-soft: "#fdecec"
  info: "#1a55c0"
  info-soft: "#e7effc"
  star: "#b26a00"
  star-off: "#c3c9d4"
  email-ground: "#f6f7fa"
  email-card: "#ffffff"
  email-line: "#e3e6ec"
  email-ink: "#0b0e14"
  email-slate: "#4a5468"
  email-star: "#b7791f"
  email-star-off: "#8a92a0"
typography:
  display:
    fontFamily: "Geist, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.556
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
  label:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.538
  action:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  badge:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.455
    letterSpacing: "0.06em"
  data:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
    fontFeature: "tnum"
  email-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 500
    lineHeight: "30px"
    letterSpacing: "-0.02em"
  email-body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
rounded:
  badge: "3px"
  control: "4px"
  well: "6px"
  panel: "8px"
  dot: "9999px"
spacing:
  label-gap: "0.375rem"
  row: "0.75rem"
  field-gap: "1rem"
  panel: "1.25rem"
  stack: "1.5rem"
  section: "2rem"
  email-card: "32px"
components:
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.25rem"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-quiet:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 0.875rem"
    height: "2.5rem"
  button-quiet-hover:
    backgroundColor: "{colors.line}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
    height: "2.75rem"
  send-row-hover:
    backgroundColor: "{colors.page}"
  send-row-selected:
    backgroundColor: "{colors.wash}"
  status-badge-rated:
    backgroundColor: "{colors.good-soft}"
    textColor: "{colors.good}"
    typography: "{typography.badge}"
    rounded: "{rounded.badge}"
    padding: "0.125rem 0.375rem"
  status-badge-opened:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.info}"
  status-badge-sent:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.muted}"
  status-badge-not-sent:
    backgroundColor: "{colors.bad-soft}"
    textColor: "{colors.bad}"
  alert:
    backgroundColor: "{colors.bad-soft}"
    textColor: "{colors.bad}"
    typography: "{typography.body-small}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
  resolved-review:
    backgroundColor: "{colors.good-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.well}"
    padding: "1rem"
  segment-track:
    backgroundColor: "{colors.wash}"
    rounded: "{rounded.well}"
    padding: "0.25rem"
  segment-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "2.25rem"
  email-card:
    backgroundColor: "{colors.email-card}"
    textColor: "{colors.email-ink}"
    rounded: "{rounded.panel}"
    width: "480px"
  email-submit:
    backgroundColor: "{colors.email-ink}"
    textColor: "{colors.email-card}"
    rounded: "{rounded.control}"
    padding: "13px 0"
    width: "220px"
  email-tag:
    backgroundColor: "{colors.email-card}"
    textColor: "{colors.email-ink}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
  email-tag-selected:
    backgroundColor: "{colors.email-ink}"
    textColor: "{colors.email-card}"
---

# Design System: In-inbox reviews

## Overview

**Creative North Star: "The Quiet Evidence Desk"**

The dashboard is a place to check evidence. One send reads top to bottom as one story: who it went to, the resolved review, then every raw event with the verdict the resolver gave it. The look takes its cues from https://www.heydarwin.app/ at the author's request: a cool near-white ground, white panels drawn with one hairline and near-square corners, blue-black ink, slate secondary text. Nothing on the page is decorative; colour is spent only on state (a verdict, a status, the live marker, a star rating).

Type is Geist at regular weight with tight tracking for titles, and Geist Mono only where a value was measured (times, ids, counts, request details). Primary actions are ink blocks with small uppercase tracked labels; secondary actions are the same shape on a pale wash. Density is moderate: body text is 16px, data is 14px, and rows are separated by hairlines, not by cards.

The shopper sees a second, smaller system: the review email in its three versions (interactive version, AMP version, fallback version) and the hosted rating page. These share one seven-colour palette and repeat the dashboard's shapes (hairline card, ink action, 4px controls), but they use system fonts, tables and inline styles because mail clients require it. The dashboard follows the reader's light or dark setting; the email and the hosted rating page are light only.

**Key Characteristics:**
- Cool near-white ground, white hairline panels, no shadows at rest.
- Blue-black ink for text and for primary actions; slate for secondary text.
- Geist regular with tight tracking for titles; Geist Mono for measured data only.
- One orange dot marks a live stream; no other use of orange except the text caret.
- The event trail: one dot per raw event, oldest first, coloured by verdict.
- Send list and selected send take turns below 1024px; raw events become blocks below 640px.
- Emails are a 480px card built from tables and inline styles in system fonts.

## Colors

A cool neutral scale carries almost everything; green, red, blue and amber appear only as state, and orange appears only as the live marker.

### Primary
- **Blue-Black Ink** (`ink`, #0b0e14): body text, titles, the primary button block, the selected tab underline, focus outlines, checked form controls, and the brand mark. Text selection uses the browser's own colours. In the email it is `email-ink`, the same value: product name, the "Submit rating" block, selected tags.

### Secondary
- **Live Orange** (`accent`, #f2610d): the 8px dot beside "Live" while the event stream is open, its pulse ring, and the text caret. Nothing else.

### Tertiary
- **Counted Green** (`good`, #136c34, on `good-soft` #e6f4ea): the counted verdict dot and text, the "Rated" badge, and the wash behind the resolved review.
- **Ignored Red** (`bad`, #b3111c, on `bad-soft` #fdecec): ignored verdict dots and text, a rejected token's reason, the "Not sent" badge, and error messages.
- **Opened Blue** (`info`, #1a55c0, on `info-soft` #e7effc): the "Opened" badge only.
- **Star Amber** (`star`, #b26a00; unfilled `star-off`, #c3c9d4): drawn stars in the send list and resolved review.

### Neutral
- **Cool Page** (`page`, #f8f9fc): the ground behind everything; also the label colour on the ink button and the hover fill of a send row.
- **Panel White** (`surface`, #ffffff): panels, fields, the selected segment.
- **Pale Wash** (`wash`, #eceff5): quiet buttons, the selected send row, the segment track, the email preview stage, the "Sent" badge.
- **Slate** (`muted`, #4a5468): secondary text, labels, table headings, placeholder text, the hollow ring of a duplicate or superseded dot, and (at 55% opacity) the logged dot.
- **Hairline** (`line`, #e1e5ec): panel borders, row dividers, the hover fill of a quiet button.
- **Strong Hairline** (`line-strong`, #c3c9d4): field borders, the table head rule, the scrollbar thumb, the "Reconnecting" dot.

### Light only

The dashboard is always light, whatever the system setting: there is no dark colour set and `color-scheme` is `light`.

### Email and hosted rating page

One palette, defined once in `packages/core/src/email-colors.ts` and used by all three email versions and the hosted rating page.

- **Email Ground** (`email-ground`, #f6f7fa): the area around the card.
- **Email Card** (`email-card`, #ffffff): the card; also the label colour on ink.
- **Email Hairline** (`email-line`, #e3e6ec): the card border and the fallback star cells.
- **Email Ink** (`email-ink`, #0b0e14): product name, action blocks, selected tags, links.
- **Email Slate** (`email-slate`, #4a5468): the question line and notes.
- **Email Star** (`email-star`, #b7791f): picked stars and fallback star links.
- **Email Control Grey** (`email-star-off`, #8a92a0): unpicked stars and the borders of tags and text boxes. It is darker than the dashboard's `star-off` on purpose: it holds 3:1 against the white card so these read as controls.

### Named Rules
**The One Orange Rule.** Orange means the stream is live. It is one 8px dot and the text caret, never a button, link, badge or verdict.
**The Colour Is State Rule.** Green, red, blue and amber each name a state (counted, ignored, opened, rated stars). A coloured element that does not report a state does not belong.
**The Never Colour Alone Rule.** Every verdict is a dot plus words; the trail has a key with counts and an accessible summary. Shape also carries meaning: a hollow ring is a duplicate or superseded event.

## Typography

**Display Font:** Geist (via `next/font/google`, latin subset)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono, with tabular numerals

**Character:** One sans family at regular weight does the talking; size and tight tracking make a title, not weight. The mono face is reserved for values the server recorded, so a reader can tell data from description at a glance.

### Hierarchy
- **Display** (400, 2.5rem below 640px, 3.75rem from 640px, 4.25rem from 1024px, line-height 1, tracking -0.035em, balanced wrapping): the page title only.
- **Headline** (400, 1.5rem, line-height 1.25, tracking -0.025em): the recipient address at the top of the selected send. The sign-in title uses 1.875rem at line-height 1 and -0.03em. The resolved score ("4 of 5") uses 1.5rem at weight 500 and -0.02em.
- **Title** (500, 1.125rem, tracking -0.01em): panel and section headings ("New send", "Sends"). Sub-headings inside the selected send are 1rem at 500.
- **Body** (400, 1rem, line-height 1.5): descriptions and review details. Secondary text is 0.875rem in slate. Explanatory paragraphs are capped at 44ch (intro) or 70ch (notes).
- **Label** (500, 0.8125rem, line-height 1.25rem, slate): field labels and table headings.
- **Action** (600, 0.8125rem, tracking 0.08em, uppercase): primary button labels; 0.75rem on quiet buttons.
- **Badge** (600, 0.6875rem, line-height 1rem, tracking 0.06em, uppercase): send status.
- **Data** (Geist Mono 400, 0.875rem, tabular numerals): event ids, times, kinds, proxy classification, counts, order ids, request url, ip and user agent.

In the email and on the hosted rating page the stack is `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`. Product name: 24px/30px at 500, tracking -0.02em. Question and notes: 16px/24px and 14px/22px in slate. Tags: 14px/20px. Action label: 13px/20px at 600, tracking 0.08em, uppercase. "Thank you!": 22px/28px at 500.

### Named Rules
**The Regular Weight Rule.** Titles are weight 400 with negative tracking. Weight 500 marks a heading or a name; 600 is for action labels, badges and the counted verdict only. Nothing is bold.
**The Measured Data Rule.** Geist Mono is used only for values recorded or counted by the server. Prose, labels and headings are never mono.
**The System Font Rule.** Emails and the hosted rating page use the system stack. No web fonts are loaded there.

## Layout

The dashboard is one column of full-width bands inside a 80rem container, with gutters of 1rem, 1.5rem from 640px and 2rem from 1024px, and 1.5rem between bands. From the top: a header row (brand box left, live status and "Sign out" right); the page title beside a one-sentence explanation (the explanation sits in a 24rem column at the right from 1024px, and under the title below that); the send form in one panel; then the workspace.

The workspace is two columns from 1024px: the send list in a 22rem column that sticks to the top and scrolls inside itself, and the selected send in the remaining width. Below 1024px the two take turns: choosing a send hides the list, scrolls the selected send into view, and shows an "All sends" quiet button to go back. The send form's five controls sit in one row from 1024px (`2fr 1.4fr 1.2fr 1.8fr auto`), two columns from 640px, and one column below that with the primary button full width.

Inside the selected send, a header, a two-tab strip ("Evidence", "Email preview") and the tab's content stack in one panel. Evidence stacks the resolved review and the raw events 2rem apart. Raw events are a five-column table (#, Received, Kind, Via, Verdict) from 640px, with a 36rem minimum width and horizontal scroll if needed; below 640px each raw event is a block that leads with its verdict. Panel padding is 1rem, and 1.25rem from 640px. Labels sit 0.375rem above their field; fields are 1rem apart.

The email is a single centred card, 480px at most, 32px from the top of the ground with 12px side gutters, 32px padding above the product image and below the controls, and 20px at the sides. The hosted rating page uses the same 480px card with 32px by 24px padding; at 520px and below the card loses its border, radius and margin and fills the screen. The sign-in screen is a single 24rem column centred vertically.

## Elevation & Depth

The system is flat. Depth comes from three tonal steps (page, surface, wash) and one hairline. There is one shadow in the build, and it marks state, not height.

### Shadow Vocabulary
- **Selected segment** (`box-shadow: 0 1px 2px rgb(16 24 40 / 0.12)`): lifts the chosen option off the wash track in the email preview's "Mail client" and "Screen width" controls. Not used anywhere else.
- **Live pulse** (`box-shadow` ring from 45% `accent` at 0 spread to transparent at 0.5rem, 1.8s, `cubic-bezier(0.16, 1, 0.3, 1)`, infinite): the live dot while the stream is open. Removed under reduced motion.

### Named Rules
**The Flat Panel Rule.** Panels, fields, buttons, rows and the email card carry no shadow. A surface is separated from the ground by a 1px hairline and its own fill.

## Shapes

Corners are near-square. Panels and the email card use 8px. Controls (fields, buttons, tags, alerts, the selected segment) use 4px. Tinted wells inside a panel (the resolved review, the segment track, the email preview stage and frame, the product image, fallback star cells) use 6px. Status badges use 3px. The only full circles are dots: the live dot (8px), trail dots (8px in the send list, 16px in the selected send) and verdict dots (10px).

Borders are 1px solid throughout: `line` for panels and dividers, `line-strong` for fields. An empty state is the same panel with a dashed border. The selected tab is a 2px ink underline that overlaps the strip's bottom hairline. The duplicate or superseded dot is a 1.5px slate ring with no fill. Focus is a 2px ink outline offset 2px on every interactive element (drawn inside the row for send rows; fields also turn their border to ink).

## Components

### Buttons
- **Shape:** near-square block (4px radius), label in small uppercase tracked type, never an outline.
- **Primary:** `ink` fill with `page` text, 2.75rem tall, 1.25rem side padding. One per form ("Send email", "Sign in"). Full width on phones in the send form.
- **Hover / Focus:** hover drops opacity to 0.86 over 150ms ease-out; disabled is 0.55 with the default cursor; focus is the 2px ink outline.
- **Quiet:** the same shape on `wash` with `ink` text, 2.5rem tall, 0.875rem side padding, 0.75rem label. Hover changes the fill to `line`. Used for "Sign out", "All sends" (with a 14px drawn chevron), "Evidence as Markdown" and "Email HTML".

### Status badges
- **Style:** 3px radius, soft fill with matching text, Badge type. Not sent: red. Sent: wash and slate. Opened: blue. Rated: green. "(proxy only)" is appended in the same badge when only a mail proxy opened the email.

### Panels
- **Corner Style:** 8px.
- **Background:** `surface` on the `page` ground.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px `line`; dashed for empty states.
- **Internal Padding:** 1rem, 1.25rem from 640px. A list panel has no padding; its rows carry 1rem by 0.75rem and are divided by hairlines.

### Inputs / Fields
- **Style:** `surface` fill, 1px `line-strong` border, 4px radius, 2.75rem tall, 16px text, placeholder in slate at 85% opacity. A select hides the native arrow and draws its own 16px chevron 0.75rem from the right edge.
- **Focus:** border turns `ink` with the 2px ink outline at 0 offset. Hover turns the border slate.
- **Error:** a message block below the form in `bad-soft` with `bad` text and `role="alert"`; the field itself does not change.

### Navigation
- **Header:** the brand box (a panel 2.75rem tall holding a 22px ink square with a star cut out in `page`, and the name at weight 500), then two tabs in the same box, "Dashboard" and "Docs" (the current one on `wash` in `ink`, the other in `muted`), then on the right the live status and "Sign out" (or "Open dashboard" on the Docs page). Below 640px the name is hidden and the mark stays.
- **Docs page (`/docs`):** a reading surface. A 15rem contents column that stays in view from 1024px and marks the section being read, beside one article column at 1.0625rem with 1.7 line height; paragraphs and lists stop at 68ch, tables and the data-flow figure use the full column. Sections are numbered in mono `muted` and divided by a `line` hairline, with 2.5rem above and 3.5rem below. Inline code sits on `wash`. Tables are hairline frames that scroll sideways inside themselves on a narrow screen. The data-flow figure is eight panels in order; the resolver step alone is an `ink` block, because that is where a request becomes a review. Notes that state a limit are `wash` wells, the same treatment as the request lines in the event table.
- **Tabs:** text at weight 500, 3rem tall, 1.5rem apart, slate until hovered or selected; the selected tab is ink with a 2px ink underline.
- **Segments:** a `wash` track (6px radius, 0.25rem padding) holding equal options 2.25rem tall; the pressed option is `surface` with ink text and the one shadow in the system.

### Send row
A full-width button inside the list panel: recipient at weight 500 with the status badge at the right, then product and time in slate, an optional note, the drawn stars if a review exists, and a last line with the small event trail at the left and "N events" in mono at the right. Hover fills the row with `page`; the selected row is `wash`.

### Resolved review
A `good-soft` well (6px radius, 1rem padding) inside the Evidence tab: 24px drawn stars and the score, then a two-column list of Tags, Written (when the AMP version carried words) and Confirmed, with the source raw event id in mono. A caveat about a rating changed inside the email sits under a 1px rule in `good` at 25% opacity.

### Event trail (signature component)
One dot per raw event in arrival order, oldest first, coloured by the verdict the resolver gave it. Four tones cover the seven verdicts:

- **Counted:** solid `good`.
- **Duplicate or superseded:** hollow ring, 1.5px `muted`.
- **Logged:** solid `muted` at 55% opacity.
- **Ignored** (token rejected, arrived with the decoy, conflicting confirms): solid `bad`.

In a send row the dots are 8px with 4px gaps and no key. In the selected send they are 16px with 8px gaps, followed by a key that lists only the tones present with their counts in mono, and a line saying the dots run oldest to newest while the table starts with the newest. Each dot has its verdict as a title, and the whole trail has one accessible label with the counts. A new dot scales in from 0.2 with a fade over 420ms (`cubic-bezier(0.16, 1, 0.3, 1)`); the animation is removed under reduced motion.

### Raw event table
Hairline rows, no zebra, no cell borders. Headings in Label type over a `line-strong` rule. Id, time, kind and proxy classification in mono; the chosen stars and tags in words below the kind in slate; a rejection reason in red. The Verdict cell is a 10px dot plus the verdict sentence (green at 600 for counted, red at 500 for ignored, ink otherwise) and nothing else. Under each event, from the second column to the right edge, its request is always shown in 13px mono on a `wash` well (6px radius): url (with the method), ip and user agent, labels in slate. Nothing in the table opens or closes, and columns have fixed widths, so nothing moves. Below 640px the same content is a block per raw event with the verdict first.

### Email preview
A `wash` stage (6px radius) holding a white frame with a `line-strong` border. The frame has a caption (subject at weight 500, then client and recipient in slate) over the email in a sandboxed frame. It is drawn at the chosen width (390, 768 or 1040px) and scaled down to fit, with the width and scale stated below in mono. The frame and caption stay light in the dark setting because the email is light only.

### Review email and hosted rating page
- **Card:** white, 1px `email-line` border, 8px radius, 480px at most, on `email-ground`. Product image 176px square with a 6px radius, product name, then the question line in slate.
- **Interactive version:** five 38px star characters in 46px cells, `email-star-off` until picked, then `email-star` up to the picked star. Tags are 4px-radius outlined labels (1px `email-star-off`, 9px by 14px padding) that invert to ink with white text when picked. "Submit rating" is a 220px ink block that appears once a star is picked. The thank-you state shows "Thank you!", the "Rating saved" receipt image (280 by 44px) over a saving note, and a "Change it on the web" link in ink.
- **AMP version:** the same stars, tags and ink action as a real form, plus an optional text box (1px `email-star-off`, 4px radius, 16px text). The card has no border and sits on white.
- **Fallback version:** five 42px bordered cells (1px `email-line`, 6px radius), each a link with a 28px amber star over its number in ink at 600.
- **Hosted rating page:** the same card. Stars are five equal bordered cells showing the number and a 16px drawn star; the picked cell gets an amber border, an inset amber line, a pale amber fill and weight 700. Tags match the email. The action is a full-width ink block at least 48px tall. A saved rating shows a green status block above the form.

## Do's and Don'ts

### Do:
- **Do** put every surface in a `panel`: `surface` fill, 1px `line`, 8px radius, no shadow.
- **Do** give each form one ink-block primary button with a 0.8125rem, weight 600, 0.08em uppercase label; use the `wash` quiet button for everything else.
- **Do** set times, ids, counts, kinds and request details in Geist Mono with tabular numerals.
- **Do** draw a verdict as a dot plus its sentence, using the four tones in `src/lib/verdicts.ts`, and show ignored and rejected raw events as plainly as counted ones.
- **Do** keep titles at weight 400 with negative tracking (-0.035em display, -0.025em headline, -0.01em title).
- **Do** keep fields and primary buttons 2.75rem tall and quiet buttons 2.5rem tall.
- **Do** switch layouts at 640px and 1024px only: list and selected send take turns below 1024px; raw events are blocks below 640px.
- **Do** build email markup from tables, inline styles and the system font stack, and take its colours from `EMAIL_COLORS`.
- **Do** switch off the live pulse and the dot entrance under reduced motion.
- **Do** use the project's terms: send, raw event, review, verdict, beacon, interactive version, AMP version, fallback version, hosted rating page.

### Don't:
- **Don't** use orange for anything but the live dot and the caret.
- **Don't** add shadows to panels, buttons, fields or rows; the selected segment is the only shadow.
- **Don't** arrange the dashboard as a grid of equal rounded cards on grey; rows inside one panel are divided by hairlines.
- **Don't** round corners past 8px, and don't use pill shapes for buttons, badges or tags.
- **Don't** use bold (700) in the dashboard, and don't set prose or headings in mono.
- **Don't** signal a verdict or a status with colour alone.
- **Don't** load web fonts, scripts or external style sheets in the email, and don't use `!important` or inline colours in the AMP version.
- **Don't** change the class names, input order or selectors of the interactive version for visual reasons; they carry the beacon logic.
- **Don't** show invented customers, metrics or claims; the dashboard shows only what the database holds.
