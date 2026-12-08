import type { ReactNode } from "react";
import { TONES } from "@/lib/verdicts";
import { C, DocTable, List, Ord, P, Section } from "./prose";

const B = ({ children }: { children: ReactNode }) => <strong className="font-medium">{children}</strong>;

const KINDS: [string, string, string][] = [
  ["open", "The email’s images were loaded. This is the control: every image loader asks for it", "No"],
  ["star", "One star was tapped in Apple Mail", "No. It is evidence only"],
  ["confirm", "Submit was pressed inside the email. The value is the stars and the tags together", "Yes"],
  ["submit", "The form on the web page was sent", "Yes"],
  ["receipt", "The second request after a confirm. It is answered with the “Rating saved” image", "No"],
  ["link", "A star link in the fallback email was opened", "No. Link scanners open these"],
  ["decoy", "An address in a CSS rule that no tap can match. Only a program reading the code asks for it", "No. It marks a scanner"],
  ["probe", "A report of what the mail client did, for example “this client ran the interactive version”", "No"],
];

export function EventModel() {
  return (
    <Section id="event-model" number={3} title="What is stored">
      <P>Three things carry the data: the signed address, the raw event and the review.</P>
      <P>
        <B>The signed address.</B> Each address ends in a token with four parts: <C>sendId.kind.value.signature</C>,
        for example <C>k3J…9a.confirm.4-5.Qm…</C>. The send ID is a random string. The recipient, the order and the
        product are looked up from it in the database, so no personal data is in the address. The signature is
        HMAC-SHA256 over the first three parts, cut to 16 bytes. Change the send, the kind or the value, and the
        signature no longer matches: a 3 cannot be edited into a 5, and a token cannot be moved to another shopper. A
        token is refused after 30 days. Code: <C>packages/core/src/tokens.ts</C>.
      </P>
      <P>
        <B>The raw event.</B> One row for each request to a public address, kept as received: time, method, address,
        user agent, IP, all headers, the kind and value from the token, and the reason if it was rejected. It also
        records who delivered the request: Apple’s proxy, Google’s proxy or the device directly. That label is for
        reading the logs only. No rule depends on it, so a wrong guess about a proxy cannot create or remove a review.
      </P>
      <P>The kind says what the request means. Only two kinds can ever become a review:</P>
      <DocTable
        caption="The kinds of raw event"
        head={["Kind", "What happened", "Can become a review"]}
        rows={KINDS.map(([kind, meaning, counts]) => [
          <C key={kind}>{kind}</C>,
          meaning,
          <span key="counts" className={counts === "Yes" ? "font-semibold text-good" : ""}>
            {counts}
          </span>,
        ])}
      />
      <P>
        <B>The review.</B> At most one row for each send: stars, tags, any written words, where it came from, the time,
        and the ID of the raw event that decided it. So every review points back to the exact request that made it.
      </P>
    </Section>
  );
}

const RULES: { tone: keyof typeof TONES; verdict: string; rule: string; why: string }[] = [
  {
    tone: "ignored",
    verdict: "ignored_rejected",
    rule: "A request with a bad, unknown or expired token never counts.",
    why: "This removes forged and edited addresses.",
  },
  {
    tone: "ignored",
    verdict: "ignored_decoy_burst",
    rule: "A star or confirm that arrives within 2 seconds of the decoy does not count.",
    why: "No tap can load the decoy, so whatever loaded it was reading the code and loading everything.",
  },
  {
    tone: "ignored",
    verdict: "ignored_conflict",
    rule: "Confirms with different values within 2 seconds are all dropped.",
    why: "One person cannot submit two different ratings that fast. A program fetching every address can.",
  },
  {
    tone: "counted",
    verdict: "counted",
    rule: "Of what remains, the latest confirmed choice wins.",
    why: "Earlier choices are marked superseded. A repeat of the winning choice is marked duplicate and changes nothing.",
  },
];

export function Resolver() {
  return (
    <Section id="resolver" number={4} title="How the review is decided">
      <P>
        The resolver is one small function with no database or network access (<C>packages/core/src/resolver.ts</C>,
        141 lines, unit-tested). It takes all raw events of one send and returns two things: the review, and a verdict
        for each raw event that says why it counted or did not. It applies four rules in order:
      </P>
      <ol className="flex max-w-[68ch] flex-col">
        {RULES.map((entry, index) => (
          <li key={entry.verdict} className="flex gap-4 border-t border-line py-3.5 last:border-b">
            <span className="font-mono text-[0.8125rem] leading-7 text-muted" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <p className="font-medium">{entry.rule}</p>
              <p className="mt-0.5">{entry.why}</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${TONES[entry.tone].dot}`} />
                Verdict <C>{entry.verdict}</C>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <P>
        So the answer to “which rating wins” is: <B>the confirmed choice, and of those, the latest one.</B> A star tap
        alone is never a review, however many arrive. Every other raw event gets the verdict <C>logged</C>: kept as
        evidence, never counted.
      </P>
      <P>
        <B>Why a repeated request changes nothing.</B> The resolver does not add to a total. It works the review out
        again from all raw events each time, so the same events always give the same review. It runs inside a database
        transaction that holds a lock for that send, so two requests arriving together cannot both write. And it
        writes the row only when the winning raw event is a different one.
      </P>
      <P>
        <B>Why the email can be trusted.</B> After a confirm is stored and resolved, the server answers with a redirect
        to the same address plus a one-time value. Apple Mail follows it, and that second request gets the “Rating
        saved” image only if the stored review is exactly that choice.
      </P>
    </Section>
  );
}

const POINTS: [string, ReactNode, ReactNode][] = [
  [
    "Identity",
    "Every address is signed with an HMAC for one send and one meaning. The send ID is random and no personal data is in the address.",
    <>Unit tests reject an edited rating, a token moved to another send, a wrong secret and an old token.</>,
  ],
  [
    "Raw events and the review",
    "Requests go to one table and are never changed. Reviews are in another table, and only the resolver writes there.",
    <>Each review stores the ID of the raw event that decided it.</>,
  ],
  [
    "Prefetching",
    "I measured it with an open pixel as the control and a decoy as the test. Neither Apple’s nor Google’s proxy loaded a conditional image without a tap. If one did, it still could not make a review.",
    <>
      <Ord>ORD-534172</Ord>, <Ord>ORD-535911</Ord>, <Ord>ORD-112289</Ord>. Question 2 below.
    </>,
  ],
  [
    "Caching",
    "Apple Mail never asks for the same address twice. Star taps are therefore evidence only, and the confirm answers with a redirect to a one-time address so that a repeated choice still arrives.",
    <>
      Wrong before the fix (<Ord>ORD-963934</Ord>), correct after (<Ord>ORD-264445</Ord>, <Ord>ORD-116293</Ord>).
      Question 4 below.
    </>,
  ],
  [
    "Final state",
    "The latest confirmed choice wins. The review is worked out again from all raw events each time, under a lock for the send.",
    <>Unit tests: 3, then 5, then 3 gives 3; a repeat changes nothing; the order of arrival changes nothing.</>,
  ],
  [
    "Abuse",
    "A replayed address is a duplicate and changes nothing. A guessed address fails the signature and gets the same image as a valid one. A flood meets limits for each send and each IP address.",
    <>Local flood: 130 requests in a minute, 14 refused with status 429.</>,
  ],
  [
    "Timing",
    "The server logs how long storing and resolving took for each request. The trip through Apple’s proxy is measured from the stored confirm to the arrival of its second request.",
    <>512 to 706 ms through Apple’s proxy. A time from a screen recording is not done.</>,
  ],
];

export function Requirements() {
  return (
    <Section id="requirements" number={5} title="The seven data-flow points">
      <P>
        The brief lists seven points that the design must cover. This is where each one is handled and what proves it.
      </P>
      <DocTable
        caption="The seven data-flow points of the brief: how each is handled and the evidence"
        head={["Point", "How it is handled", "Evidence"]}
        minWidth="44rem"
        rows={POINTS.map(([point, how, proof]) => [
          <span key="p" className="font-medium">
            {point}
          </span>,
          how,
          proof,
        ])}
      />
      <List>
        <li>
          <B>What I am sure of:</B> identity, the split between raw events and reviews, the final state and caching.
          Each has code, tests and logged requests from real clients.
        </li>
        <li>
          <B>What is weaker:</B> prefetching was never seen, so I proved that it could not hurt, not what it looks
          like. Timing is measured at the server, not at the finger.
        </li>
      </List>
    </Section>
  );
}
