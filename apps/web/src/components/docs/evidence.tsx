import type { ReactNode } from "react";
import { C, DocTable, List, Ord, P, Section } from "./prose";

const B = ({ children }: { children: ReactNode }) => <strong className="font-medium">{children}</strong>;
const open = <span className="text-muted">Not recorded</span>;

export function TestTable() {
  return (
    <Section id="test-table" number={7} title="Test table">
      <P>
        “Tap to database” has two parts. The server part is logged for each request (<C>storeMs</C>, <C>resolveMs</C>
        ). The network part is measured by the receipt: the time from the stored confirm to the arrival of the
        second request is one full trip from the server through the proxy and back, so one trip in one direction is
        about half. A frame-accurate time from a screen recording is <B>not done yet</B>.
      </P>
      <DocTable
        caption="Clients tested: version, device, what was shown and whether a rating arrived"
        head={["Client", "Version", "Device", "Protection", "Shown", "Rating received", "Timing", "Send"]}
        minWidth="56rem"
        rows={[
          ["Apple Mail", "16.0, macOS 27.0.1", "Mac (Mac17,3)", "On", "Interactive", "Yes: 4, 5, 4 gives 4", "Confirm to receipt: 535, 706, 532 ms", <Ord key="o">ORD-264445</Ord>],
          ["Mail on iOS", open, <>iPhone, model {open}</>, "On", "Interactive", "Yes: 4, 5, 4 gives 4", "Confirm to receipt: 621, 512, 580 ms", <Ord key="o">ORD-116293</Ord>],
          ["Gmail web", "Chrome 158", "Mac", "n/a", "Fallback (email with links only, 7 Dec)", "Yes: 4 stars", "Not measured", <Ord key="o">ORD-530620</Ord>],
          ["Gmail web", "Chrome 158", "Mac", "n/a", "AMP", "Yes: 2, then 4 with a tag gives 4", "Not measured", <Ord key="o">ORD-257260</Ord>],
          ["Gmail app", open, <>Android, model {open}</>, "n/a", "Fallback. Images off, so no open", "Yes. Repeat stored as duplicate", "Not measured", open],
          ["Outlook.com", "Chrome 158", "Mac", "n/a", "Fallback", "Yes: 4 stars, 2 tags", "Not measured", <Ord key="o">ORD-636715</Ord>],
          ["iCloud Mail web", "Chrome 158", "Mac", "n/a", "Interactive", "Not tried", "n/a", <Ord key="o">ORD-535911</Ord>],
        ]}
      />
    </Section>
  );
}

export function LogExcerpts() {
  return (
    <Section id="log-excerpts" number={8} title="Log excerpts">
      <P>
        These are summaries of stored raw events. To see the full rows (time, IP, user agent, address, verdict), sign
        in to the dashboard, select the send by its order number and open “Evidence as Markdown”. All times are UTC, 8 Dec 2026, unless stated.
      </P>

      <P>
        <B>Prefetch (Q2).</B> Apple Mail on macOS, protection on.
      </P>
      <DocTable
        caption="Prefetch: what arrived before and after a tap"
        head={["Send", "What was done", "Requests that arrived"]}
        rows={[
          [<Ord key="o">ORD-534172</Ord>, "Unopened for 65 minutes", "None"],
          [<Ord key="o">ORD-534172</Ord>, "Opened, one minute without a tap", <><C>open</C>, <C>probe interactive</C>. No <C>star</C>, no <C>decoy</C></>],
          [<Ord key="o">ORD-534172</Ord>, "Tap 3, tap 5", <><C>star 3</C>, <C>star 5</C>, each <C>apple_proxy</C>, user agent <C>Mozilla/5.0</C>, IP 104.28.37.204</>],
          [<Ord key="o">ORD-535911</Ord>, "Unopened 01:11:53 to 04:33:07 (3 h 21 min)", "None through Apple’s proxy"],
          [<><Ord>ORD-112289</Ord> (iOS)</>, "Unopened for 45 minutes, then the same steps", <>None, then <C>open</C>, <C>probe interactive</C>, <C>star 3</C>, <C>star 5</C>. IP 104.28.37.207</>],
        ]}
      />

      <P>
        <B>Caching (Q4).</B>
      </P>
      <DocTable
        caption="Caching: the steps taken, the raw events stored and the review"
        head={["Send", "Steps", "Raw events", "Review"]}
        minWidth="46rem"
        rows={[
          [<Ord key="o">ORD-534172</Ord>, "Tap 3, 5, 3. Close, open, tap 3", <><C>star 3</C>, <C>star 5</C>. No third or fourth request, and no second <C>open</C></>, "n/a (experiment)"],
          [<Ord key="o">ORD-438034</Ord>, "Tap 3, 5, 3, Submit", <><C>star 3</C>, <C>star 5</C>, <C>confirm 3-4</C></>, "3, “Great quality”. Correct"],
          [<><Ord>ORD-963934</Ord> (before the fix)</>, "Submit 4, open again, 5, open again, 4", <><C>confirm 4-0</C> superseded, <C>confirm 5-0</C> counted, no third request</>, <span key="r" className="font-medium text-bad">5. Wrong</span>],
          [<Ord key="o">ORD-679207</Ord>, "Redirect A, close, open, A", <>Two requests each time (the address, then <C>?n=</C>). A 503 answer was never requested again</>, "n/a (experiment)"],
          [<><Ord>ORD-264445</Ord> (after the fix, macOS)</>, "Submit 4, open again, 5, open again, 4", <>Events 71 to 80: <C>confirm 4-0</C>, <C>confirm 5-0</C>, <C>confirm 4-0</C>, each with its <C>receipt</C></>, <span key="r" className="font-medium text-good">4, from event 79. Correct</span>],
          [<><Ord>ORD-116293</Ord> (after the fix, iOS)</>, "The same", "Events 81 to 90, the same pattern. IPs 172.225.186.11 and .21", <span key="r" className="font-medium text-good">4, from event 89. Correct</span>],
        ]}
      />

      <P>
        <B>Who the proxy is.</B> Each Apple request had the user agent exactly <C>Mozilla/5.0</C>. The addresses are in
        Apple’s published relay list (<C>mask-api.icloud.com/egress-ip-ranges.csv</C>): <C>104.28.37.204/32</C>{" "}
        (Cloudflare network) and <C>172.225.186.0/27</C> (Akamai network). Gmail’s AMP form came from 66.249.84.172
        with the user agent <C>…(KHTML, like Gecko; Gmail Actions)</C>: Google’s servers, not the shopper’s device.
      </P>
      <P>
        <B>Requests without a tap (Q3).</B> Raw event 11 (7 Dec): <C>link</C>, 172.253.234.223, user agent “Windows,
        Chrome 157”, 10 ms after the shopper’s <C>submit</C>. Verdict <C>logged</C>. Note: for raw events up to ID 11
        the stored IP is the Railway edge; the client is in <C>headers.x-real-ip</C>.
      </P>
      <P>
        <B>Flood (abuse), local run.</B> 130 requests to one send in one minute: 116 answered, 14 refused with 429, one{" "}
        <C>rate_limited</C> log line, 120 rows stored.
      </P>
    </Section>
  );
}

export function Beyond() {
  return (
    <Section id="beyond" number={9} title="Beyond the brief">
      <P>These were not asked for. I added each one because the proof needed it.</P>
      <List>
        <li>
          <B>An experiment email as a second template</B>. One send measures prefetch, the capability switch,
          caching and whether a beacon’s answer can be shown. It stays in the product, so a reviewer can run it again.
        </li>
        <li>
          <B>A decoy beacon</B> in a CSS rule that cannot match. It separates a fetcher that reads CSS from a person.
        </li>
        <li>
          <B>The receipt.</B> The email says “Rating saved” only when the stored review is that exact
          choice. The fix for Apple Mail’s cache (a 302 with a one-time value) came from my own test of three answers:
          plain image, 503 and redirect.
        </li>
        <li>
          <B>Probes.</B> “Interactive or fallback” in the test table comes from a log line, not from a look at the
          screen.
        </li>
        <li>
          <B>A verdict for each raw event</B>, shown in the dashboard: <C>counted</C>, <C>superseded</C>,{" "}
          <C>duplicate</C>, <C>ignored_decoy_burst</C>, <C>ignored_conflict</C>, <C>ignored_rejected</C>,{" "}
          <C>logged</C>.
        </li>
        <li>
          <B>AMP version for Gmail</B> with both versions of AMP’s CORS rules, a sender check and a text field.
          Resend could not carry the AMP part, so those sends go through SendGrid.
        </li>
        <li>
          <B>Outlook on Windows</B> never gets the inputs or the style sheet, through conditional comments.
        </li>
        <li>
          <B>Abuse:</B> limits for each send and each address, 30-day expiry, the same pixel for a forged token, and{" "}
          <C>TRUST_PROXY=2</C> so a forged <C>x-forwarded-for</C> is ignored.
        </li>
        <li>
          <B>Evidence export</B> from stored rows, so no log excerpt is copied by hand.
        </li>
      </List>
    </Section>
  );
}
