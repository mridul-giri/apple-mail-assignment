import type { ReactNode } from "react";
import { Flow } from "./flow";
import { C, DocTable, List, Ord, P, Section } from "./prose";

const B = ({ children }: { children: ReactNode }) => <strong className="font-medium">{children}</strong>;

export function Problem() {
  return (
    <Section id="problem" number={1} title="The problem">
      <P>
        Apple Mail cannot run JavaScript or AMP, so an email cannot send a form from inside it. It can do one thing: load
        an image when a CSS rule matches. If the rule matches only after the shopper taps star 4, that image request
        tells the server “star 4 was tapped”. The whole feature is built on that one trick.
      </P>
      <P>
        The trick is easy. Trusting the data is the hard part, because the request does not come from the shopper. It
        comes from Apple’s image proxy, and three things can go wrong on the way:
      </P>
      <List>
        <li>
          <B>A request with no tap.</B> A proxy, a link scanner or a robot can load an address that no person chose.
        </li>
        <li>
          <B>A tap with no request.</B> Mail clients and proxies keep images. The second time an address is needed, they
          may not ask for it again.
        </li>
        <li>
          <B>A request that lies.</B> The choice is in the address, so anyone can type a different address.
        </li>
      </List>
      <P>
        So I built the prototype around one rule: <B>a request is never a rating.</B> Every request is first stored
        exactly as it arrived. A separate step then reads all the stored requests for that email and decides what the
        rating is. Everything below follows from that rule.
      </P>
      <P>
        What exists: a review email with three versions (interactive for Apple Mail, a real form for Gmail, plain links
        for every other client), a public endpoint that receives the image requests, a database with the stored
        requests and the reviews in separate tables, and a dashboard that sends the email and shows both tables live.
      </P>
    </Section>
  );
}

const STORY: { title: string; body: ReactNode }[] = [
  {
    title: "The email is built and signed",
    body: (
      <>
        I type an address in the dashboard, pick a product and press Send. The server creates one row, a{" "}
        <B>send</B>: one email, to one recipient, for one order and one product. It then builds the email. The email
        cannot run code, so it cannot make an address when the shopper taps. Every address it might ever ask for
        must be in it from the start. There are 53 of them: 1 for “the email was opened”, 5 for a tap on each star,
        40 for each final choice that can be submitted (5 stars times 8 combinations of the three tags), 5 star links
        for clients that show links, 1 that reports the interactive version is running, and 1 decoy that no tap can
        load. Each one is signed, so it cannot be edited.
      </>
    ),
  },
  {
    title: "The shopper taps a star, some tags, then Submit",
    body: (
      <>
        In Apple Mail the stars and tags are hidden radio buttons and checkboxes with labels. A tap checks one. CSS
        colours the stars, with no script. Nothing has reached the server that matters yet.
      </>
    ),
  },
  {
    title: "A CSS rule matches, and Apple Mail asks for an image",
    body: (
      <>
        Each address sits in a CSS rule as a background image, and Apple Mail loads it only when the rule matches. An
        image address used as a signal is a <B>beacon</B>. A star tap loads a <C>star</C> beacon. Submit loads a{" "}
        <C>confirm</C> beacon, and its rule matches only one exact combination, for example “4 stars, tag 1 and tag 3,
        Submit pressed”. That is why there are 40 confirm addresses.
      </>
    ),
  },
  {
    title: "The request goes through Apple’s proxy",
    body: (
      <>
        With Mail Privacy Protection on, the shopper’s device never talks to my server. Apple’s proxy does, from
        Apple’s addresses, with the user agent <C>Mozilla/5.0</C>. This is the step the brief warns about: the proxy
        could ask early, and it could decide not to ask at all.
      </>
    ),
  },
  {
    title: "The beacon endpoint checks the signature",
    body: (
      <>
        The request arrives at <C>GET /b/&lt;token&gt;.gif</C>. The endpoint checks the signature and the age of the
        token, and applies rate limits. A forged address gets the same image as a valid one, so an attacker learns
        nothing from the answer.
      </>
    ),
  },
  {
    title: "The request is stored as a raw event",
    body: (
      <>
        Before anything is decided, the request is written to the database as a <B>raw event</B>: time, address, user
        agent, IP, all headers, and whether it came through Apple’s proxy, Google’s proxy or directly. A raw event is
        never changed and never deleted. A rejected request is stored too, with the reason.
      </>
    ),
  },
  {
    title: "The resolver decides",
    body: (
      <>
        The <B>resolver</B> reads every raw event of this send and works out the rating from the start, each time. It
        throws out forged requests and scanner bursts, then takes the latest confirmed choice. It is the only code
        that can write a review.
      </>
    ),
  },
  {
    title: "The review is saved, and the email is told",
    body: (
      <>
        A <B>review</B> is one row for each send: stars, tags and time. The dashboard shows it at once, with the raw
        events that led to it. The server then answers the shopper: the email shows “Rating saved” only if the stored
        review is exactly what the shopper submitted. If it is not, the email keeps showing “Saving your rating…” and a
        link to a web page. The email never claims a rating that the database does not hold.
      </>
    ),
  },
];

export function Journey() {
  return (
    <Section id="data-flow" number={2} title="One rating, from tap to review">
      <P>
        This is the full path of one rating in Apple Mail. The picture shows the eight steps; the text below it tells
        what happens at each one.
      </P>
      <Flow />
      <ol className="flex max-w-[68ch] flex-col">
        {STORY.map((step, index) => (
          <li key={step.title} className="flex gap-4 border-t border-line py-4 last:border-b">
            <span className="w-4 shrink-0 font-mono text-[0.8125rem] leading-7 text-muted" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <p className="font-medium">{step.title}</p>
              <p className="mt-1">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <P>
        <B>Clients that cannot do this.</B> Gmail and Outlook do not run the CSS states, so they never show the stars
        as buttons. They show the same email with each star as a link. The link opens a small web page, the <B>hosted rating page</B>, with that
        rating already chosen, and the shopper presses Submit there. Gmail can also show a third version, a real AMP
        form. All three paths join at step 6: each one writes a raw event, and the same resolver decides.
      </P>
      <DocTable
        caption="The three paths a choice can take"
        head={["Version of the email", "Shown by", "The request that can become a review"]}
        rows={[
          [
            "Interactive",
            "Apple Mail, Mail on iOS",
            <>
              <C>GET /b/&lt;confirm token&gt;.gif</C>, loaded by a CSS rule after Submit
            </>,
          ],
          [
            "Fallback (links)",
            "Gmail, Outlook, all others",
            <>
              <C>POST /r/&lt;token&gt;</C>, the form on the web page
            </>,
          ],
          [
            "AMP",
            "Gmail, when the sender is permitted",
            <>
              <C>POST /amp/&lt;token&gt;</C>, sent by Gmail’s servers
            </>,
          ],
        ]}
      />
      <P>
        One real example to follow in the dashboard: <Ord>ORD-264445</Ord>, sent to Apple Mail on a Mac. Every order
        number on this page is a real test send, and its raw events can be opened there.
      </P>
    </Section>
  );
}
