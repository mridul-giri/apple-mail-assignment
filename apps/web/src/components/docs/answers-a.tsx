import { C, Ext, List, Note, Ord, P, Short, Sub } from "./prose";

const B = ({ children }: { children: React.ReactNode }) => <strong className="font-medium">{children}</strong>;

export function AnswersOneToFour() {
  return (
    <>
      <Sub id="q1" title="Q1. Which clients showed the interactive version, and which showed the fallback?">
        <Short>
          Apple Mail on macOS and Mail on iOS showed the interactive version. Gmail (web and the Android app) and
          Outlook.com showed the fallback, and each still stored a review.
        </Short>
        <P>
          The answer comes from logs, not from looking at the screen. The interactive part of the email holds one extra
          beacon, <C>probe interactive</C>. Only a client that really shows the interactive version asks for it.
        </P>
        <List>
          <li>
            <B>Interactive:</B> Apple Mail 16.0 on macOS 27.0.1, and Mail on iOS (iPhone). Both sent{" "}
            <C>probe interactive</C>.
          </li>
          <li>
            <B>Interactive, not planned:</B> iCloud Mail on the web in Chrome 158 also ran the interactive version (
            <Ord>ORD-535911</Ord>).
          </li>
          <li>
            <B>Fallback:</B> Gmail web in Chrome, the Gmail app on Android, and Outlook.com in Chrome. None sent{" "}
            <C>probe interactive</C>. All three stored a review through the hosted rating page.
          </li>
          <li>
            <B>AMP:</B> Gmail web showed the AMP version (<C>probe amp</C>) when the sender was on the account’s
            allow-list. This works for one account only, <C>mridulgiri2@gmail.com</C>. Gmail shows AMP to all accounts
            only after the sender is registered with Google, and that registration takes a long time, so I did not
            do it. I allow-listed the sender in the developer settings of my own account instead. All other Gmail
            accounts get the fallback, which still stores a review.
          </li>
          <li>
            <B>Not tested:</B> Outlook on Windows, the Outlook phone apps, the Gmail app on iOS, Yahoo Mail.
          </li>
        </List>
      </Sub>

      <Sub id="q2" title="Q2. Does Apple Mail Privacy Protection load the conditional images without a tap? Does Gmail’s proxy? How did you tell?">
        <Short>
          No, in every run, for both. I could tell because the open pixel arrived when the email was opened, and the
          star beacons and the decoy did not arrive until a tap.
        </Short>
        <P>
          <B>Apple: no, in every run.</B> I built a second email only for this test. It holds an open pixel (the
          control), five star beacons, a decoy and probes, and it can never produce a review. With Mail Privacy
          Protection on:
        </P>
        <List>
          <li>
            Emails stayed unopened for 45 minutes (iOS), 65 minutes and 3 hours 21 minutes (macOS). No request arrived,
            not even for the open pixel.
          </li>
          <li>
            When the email was opened, only <C>open</C> and <C>probe interactive</C> arrived. During one minute without
            a tap, no star beacon and no decoy arrived.
          </li>
          <li>
            Each tap then gave exactly one <C>star</C> request, through Apple’s proxy.
          </li>
        </List>
        <P>So Apple’s proxy fetched a conditional image only after its CSS rule matched.</P>
        <Note title="The limit of this result">
          Apple states that it “downloads remote content in the background by default” (
          <Ext href="https://www.apple.com/legal/privacy/data/en/mail-privacy-protection/">Apple</Ext>). I did not see
          that background download in up to 3 hours 21 minutes. Other sources say that it occurs only on Wi-Fi and
          power, at times that are not fixed. Thus I cannot say what a background download would fetch. The design does
          not depend on the answer: a review needs a confirm, and resolver rules 2 and 3 drop a fetch of all the CSS addresses.
        </Note>
        <P>
          <B>Gmail: no.</B> Gmail does not run <C>:checked</C>, so no conditional rule can match. Its proxy (
          <C>GoogleImageProxy</C> in the user agent) fetched the open pixel when the email was opened.
        </P>
        <P>
          <B>How I told:</B> the control. A fetcher that loads images without a person loads the open pixel. If it also
          reads CSS, it loads the decoy. The star beacons arrived only after taps, and the decoy never arrived.
        </P>
      </Sub>

      <Sub id="q3" title="Q3. Did any request reach your server without a real tap? How did you keep it out of the reviews?">
        <Short>
          Yes, three kinds. None became a review, because an open, a star tap or a link can never be one. Only a
          confirm or a sent form can.
        </Short>
        <P>The three kinds:</P>
        <List>
          <li>A robot fetched the open pixel 3 seconds after a send to Gmail, with a false 2015 Edge user agent.</li>
          <li>
            A Google robot (172.253.234.223) fetched a star link 10 ms after the shopper’s submit (raw event 11).
          </li>
          <li>
            iCloud Mail on the web rendered the newest message without a click and sent <C>open</C> and{" "}
            <C>probe interactive</C>.
          </li>
        </List>
        <P>
          None became a review, and no special case was necessary. An <C>open</C>, a <C>star</C>, a <C>link</C> GET and
          a <C>probe</C> can never be a review. Only a confirm beacon or a form POST can. The robot’s request is stored
          as <C>link</C> with the verdict <C>logged</C>.
        </P>
      </Sub>

      <Sub id="q4" title="Q4. What happens when a shopper changes their rating, or taps the same star twice?">
        <Short>
          The latest submitted choice wins, and a repeat changes nothing. Getting there took one fix, because Apple
          Mail never asks for the same address twice.
        </Short>
        <List>
          <li>
            <B>Same star twice:</B> Apple Mail does not ask for the same address again, so the server gets one{" "}
            <C>star</C> event. A repeated confirm that does arrive is a <C>duplicate</C> and changes no field.
          </li>
          <li>
            <B>3, then 5, then 3 again, then Submit:</B> the second tap on 3 sends no request, because Apple Mail keeps
            the image. This was true after the email was closed and opened again, and after Mail was quit, although the
            server sends <C>no-store</C>. The review was 3 all the same (<Ord>ORD-438034</Ord>, <Ord>ORD-364429</Ord>).
            The reason: the star taps are only evidence. Submit loads <C>confirm 3-x</C>, an address that was not
            requested before.
          </li>
          <li>
            <B>Submit 4, open again, submit 5, open again, submit 4:</B> this failed at first. The third request never
            arrived, and the review stayed 5 (<Ord>ORD-963934</Ord>). I tested two possible fixes in the experiment
            email. A 503 answer was not requested again. A 302 redirect was requested again after the email was opened
            again (<Ord>ORD-679207</Ord>). The confirm now uses the redirect. Result on macOS (<Ord>ORD-264445</Ord>)
            and iOS (<Ord>ORD-116293</Ord>): three confirms arrived and the review is 4.
          </li>
        </List>
      </Sub>
    </>
  );
}
