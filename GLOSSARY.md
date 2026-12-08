# In-inbox reviews

Collecting a product rating from a shopper inside an email, and proving that each rating stored is real, correct and counted once.

## Language

### People and messages

**Shopper**:
The person who received a **Send** and may rate the product.
_Avoid_: User (that is a dashboard login), customer, recipient when the person's action is meant

**Send**:
One review email to one recipient for one order and one product.
_Avoid_: Email, message, campaign

**Experiment send**:
A **Send** whose email only measures how a mail client behaves. It can never produce a **Review**.
_Avoid_: Test email

### Signals

**Beacon**:
An image address in the email whose request tells the server something happened. Each beacon is signed for one **Send** and one meaning.
_Avoid_: Pixel (unless it is the **Open pixel**), tracker

**Open pixel**:
The **Beacon** that every client loads when it shows the email's images. It is the control that other beacons are compared with.
_Avoid_: Tracking pixel

**Conditional beacon**:
A **Beacon** that a client should request only after the **Shopper** makes a particular choice.

**Decoy**:
A **Beacon** that no choice can trigger. Only something reading the email's code, not a person, requests it.
_Avoid_: Honeypot, trap

**Probe**:
A **Beacon** that reports what a mail client did, not what the **Shopper** chose.

**Capability switch**:
The part of the email that shows the **Interactive version** in clients able to run it and the **Fallback version** everywhere else.
_Avoid_: Client detection, targeting

**Interactive version**:
The form of the email in which the **Shopper** rates without leaving the inbox.

**AMP version**:
The form of the email, shown only by clients that support AMP for Email, in which the **Shopper** rates with a real form the mail client sends.

**Fallback version**:
The form of the email in which each star is a link to the **Hosted rating page**.

**Hosted rating page**:
The web page a fallback star link opens, with that rating already chosen.
_Avoid_: Landing page, form page

### Choices

**Star tap**:
The **Shopper** picking a number of stars in the **Interactive version**. Evidence only; it is not a rating until a **Confirm**.

**Confirm**:
The **Shopper** stating inside the email, in the **Interactive version** or the **AMP version**, that the chosen stars and tags are final.

**Receipt**:
The "Rating saved" image the email shows after a **Confirm**. The server sends it only when the stored **Review** is exactly what was confirmed.
_Avoid_: Tick, confirmation image

**Submit**:
The **Shopper** sending the form on the **Hosted rating page**. It counts the same as a **Confirm**.

**Prefetch**:
Any request made without the **Shopper's** action, whoever made it: a mail proxy loading images ahead of time, a link scanner, a robot.
_Avoid_: Bot hit, preload, scan

### Records

**Raw event**:
One request to a public address, kept exactly as received and never changed. It is not a rating.
_Avoid_: Hit, log line, event (alone)

**Via**:
Who delivered a **Raw event** to the server: Apple's proxy, Google's proxy, or the device directly. Evidence only.

**Resolver**:
The one step that works out a **Send's** **Review** from all of its **Raw events**.

**Verdict**:
The **Resolver's** stated reason for counting or not counting one **Raw event**.

**Review**:
The rating a **Send** ended with: stars, tags, any written words and time. At most one per **Send**, and only the **Resolver** creates it.
_Avoid_: Rating (for the stored record), response, submission
