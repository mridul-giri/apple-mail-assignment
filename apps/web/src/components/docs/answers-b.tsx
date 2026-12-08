import type { ReactNode } from "react";
import { C, DocTable, Ext, List, Note, Ord, P, Short, Sub } from "./prose";

const B = ({ children }: { children: ReactNode }) => <strong className="font-medium">{children}</strong>;

const BREAKS: [string, string][] = [
  [
    "Sending. One HTTP request sends one email and waits for the provider. No queue, no retry",
    "Sends become rows with the status queued. A worker sends batches of 100 with an idempotency key and a limit below the provider’s",
  ],
  [
    "Delivery. No bounce or complaint handling, no unsubscribe header, a new domain. One of my sends was refused by Gmail as likely spam",
    "Provider webhooks into a suppression list. List-Unsubscribe. Warm the domain up over weeks",
  ],
  [
    "Access. The login form is filled in on the deployed site, for the reviewers",
    "Remove it. Real users and a sending cap for each user",
  ],
  [
    "The dashboard. Each raw event makes each open dashboard read 100 sends with all events",
    "Store the status on the send. Page the list. Send at most one update a second",
  ],
  [
    "The resolver runs in the request for all events, also for open and star. If the database pool is full, the error is logged and not tried again",
    "Resolve only on confirm, submit and decoy. Move it to a worker with an outbox, and resolve again any send with newer events",
  ],
  [
    "Rate limits are in memory, and an excess request is not stored. Apple and Google send many shoppers from few addresses",
    "Check the signature first. Never drop a valid confirm: store it and mark it. Counters in Redis",
  ],
  [
    "Raw events keep all headers for all time. Requests with forged tokens are stored too",
    "Keep a list of permitted headers. Partition by month and archive after 90 days",
  ],
  [
    "A second API instance: limits double, and dashboards miss changes from the other instance",
    "Shared counters and a shared event bus. The advisory lock already works across instances",
  ],
  [
    "One signing secret with no key ID. A change of the secret breaks all emails in inboxes",
    "Put a key ID in the token and keep old keys until the 30-day expiry",
  ],
];

export function AnswersFiveToEight() {
  return (
    <>
      <Sub id="q5" title="Q5. How could we collect a written review without the shopper leaving the inbox? What did you try in Apple Mail, and what happened?">
        <Short>
          In Gmail, with an AMP form. In Apple Mail I could not: CSS can tell that text was typed but cannot read the
          words, and sending the form opens the browser.
        </Short>
        <List>
          <li>
            <B>Gmail:</B> the AMP version has a text field (up to 500 characters). AMP sends a real form, so the words
            reach the server and the resolver copies them to the review. Stars and tags through AMP worked in
            Gmail web (<Ord>ORD-257260</Ord>). The text field is covered by unit tests; I did not record a real Gmail
            run of it.
          </li>
          <li>
            <B>Apple Mail, what I tried:</B> a text field in a form, with three probes (<Ord>ORD-458474</Ord>, macOS). A
            tap on the field sent <C>probe focus</C>. Typing sent <C>probe typed</C>. So the field can be edited, and
            CSS can see <em>that</em> it has text. CSS cannot see <em>what</em> the text is. “Send text” opened Chrome,
            and the form request came directly from the device, not through Apple’s proxy.
          </li>
          <li>
            <B>Conclusion:</B> in Apple Mail, typed words cannot reach the server without the browser. The honest
            design is: collect stars and tags in the email (the tags are the structured part of a written review), then
            offer one link to the hosted rating page for the words. Not run on iOS.
          </li>
        </List>
      </Sub>

      <Sub id="q6" title="Q6. How do you think Zaymo or Mailmodo record responses in Apple Mail?">
        <Short>
          Most likely the same way as this prototype: a CSS state loads an image from their server, and the image that
          comes back is the confirmation. This is from their public documents, not from the HTML of an email.
        </Short>
        <List>
          <li>
            <B>Zaymo, stated by Zaymo:</B> one email holds three versions, “AMP, interactive HTML/CSS, and classic
            HTML/CSS” (<Ext href="https://help.zaymo.com/articles/4361434816">help</Ext>). The Apple Mail version is
            “CSS-driven, no JavaScript”. Its actions “make API calls” and “can receive responses to calls to change
            content in the email” (<Ext href="https://help.zaymo.com/articles/4373342783">help</Ext>). The Apple Mail
            confirmation “is generated on every single success instead of being cached” (
            <Ext href="https://help.zaymo.com/articles/6289877789">help</Ext>). Their public QA rules say Apple Mail
            does not load a CSS <C>background-image</C> that it has not cached when the privacy proxy is unavailable (
            <Ext href="https://github.com/getzaymo/zaymo-claude-plugin">repo</Ext>).
          </li>
          <li>
            <B>Zaymo, my inference:</B> no JavaScript, a server call, a response that changes the email, and a
            confirmation made again for each success. The simplest mechanism that fits is the one in this prototype: a
            CSS state loads an image from the server, and the image that comes back is the confirmation. Their “not
            cached” sentence describes the problem that my 302 redirect solves. Other clients get a “magic link” to a
            hosted page with a two-click confirm, which is the same as my fallback.
          </li>
          <li>
            <B>Mailmodo, seen in HTML:</B> a public sample of their hosted AMP page posts a form to{" "}
            <C>tracker.mailmodo.email/submissions/&lt;campaign&gt;/&lt;recipient&gt;</C>. The IDs are plain path parts.
            No signature and no expiry are visible. It uses hidden inputs in labels and <C>:checked ~ span</C> for the
            look of the rating.
          </li>
          <li>
            <B>Mailmodo, stated by Mailmodo:</B> “On Apple Mail -&gt; Form filling will happen inside the email, but
            submission will happen outside the email” (
            <Ext href="https://support.mailmodo.com/articles/432465-understanding-simple-and-advanced-forms">help</Ext>
            ). This agrees with my result in Q5: a form sent from Apple Mail opens the browser.
          </li>
          <li>
            <B>Not explained anywhere:</B> Zaymo says that a text review is captured “without leaving the inbox” in
            Apple Mail. I could not find how, and my experiment says a form cannot do it. To settle it, I would read
            the raw source of one Zaymo email in Apple Mail.
          </li>
        </List>
      </Sub>

      <Sub id="q7" title="Q7. What would break when sending 100,000 of these emails, and what would you change?">
        <Short>Sending breaks first, long before the beacon endpoint. Nine things break in all, listed in order.</Short>
        <P>
          The numbers: one email is 22 KB and holds 53 signed addresses.
          One rating in Apple Mail is 5 to 7 requests. With an assumed 35% open rate and 5% rating rate, 100,000 sends
          give about 150,000 to 300,000 raw events.
        </P>
        <DocTable
          caption="What breaks at 100,000 emails, in order, and the change for each"
          head={["Order", "What breaks", "Change"]}
          minWidth="40rem"
          rows={BREAKS.map(([breaks, change], index) => [
            <span key="n" className="font-mono text-muted">
              {index + 1}
            </span>,
            breaks,
            change,
          ])}
        />
        <P>
          Not a problem: the 16-byte signature (128 bits, the minimum RFC 2104 recommends for SHA-256), the email size,
          and the second request of the receipt.
        </P>
      </Sub>

      <Sub id="q8" title="Q8. How would this work as a template in Klaviyo, with the signed tokens made per recipient?">
        <Short>
          My server signs the tokens for each recipient and gives them to Klaviyo as properties of an event. The
          Klaviyo template only prints them. I have not run this in Klaviyo.
        </Short>
        <P>
          <B>Klaviyo cannot sign.</B> Its template language has <C>sha_256</C> and <C>md5_hash</C> filters but no keyed
          hash. A secret in a template is visible to each user of the account. So the server signs, and the template
          only prints.
        </P>
        <List ordered>
          <li>The order reaches my server (Shopify webhook, or a webhook step in a Klaviyo flow).</li>
          <li>The server creates the send and signs all tokens, as it does now.</li>
          <li>
            The server posts a custom event, “Review Requested”, for that profile with Klaviyo’s Create Event API. The
            event holds a <C>tokens</C> object with keys such as <C>open</C>, <C>s4</C>, <C>c4_5</C>, <C>l4</C>.{" "}
            <C>unique_id</C> is the send ID, so a retry adds nothing.
          </li>
          <li>A flow that this metric triggers sends an imported HTML template.</li>
          <li>
            The template prints the tokens: <C>{'url("https://r.example.com/b/{{ event.tokens.c4_5 }}.gif")'}</C>.
          </li>
          <li>
            Beacons and forms go to my server, not to Klaviyo. Raw events, the resolver and the review do not change.
          </li>
          <li>
            After the resolver writes a review, the server posts “Submitted Review” to Klaviyo for segments and flows.
          </li>
        </List>
        <P>
          This is the pattern that Okendo documents: the vendor builds the URLs and sends them as event properties.
          The 53 tokens are about 3 KB, far below Klaviyo’s limits (400 properties, 5 MB). At 100,000 sends, the bulk
          endpoint takes 1,000 events in one request.
        </P>
        <P>
          Why not one signed token for the send, with the choice unsigned after it? Because any one leaked URL, such as
          the open pixel in a proxy log, could then be changed into a confirm.
        </P>
        <Note title="Risks that only a real import can settle">
          I did not run this in Klaviyo. Its importer “removes unsupported attributes” and “converts unrecognized tags
          to <C>&lt;span&gt;</C>”; the documents do not say whether hidden inputs and <C>:checked ~</C> rules stay.
          Klaviyo changes <C>&lt;a href&gt;</C> links for click tracking, which is safe because the token is in the
          path; I must check that it leaves image and CSS addresses alone. A test send uses the tokens of a real event,
          so a tester could rate for a real shopper. A CSS sequence such as <C>{"{#"}</C> collides with the template
          syntax.
        </Note>
      </Sub>
    </>
  );
}
