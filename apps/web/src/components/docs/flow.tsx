const STEPS = [
  { title: "Signed email sent", detail: "53 signed addresses, one for each thing that can happen" },
  { title: "Shopper taps", detail: "A star, tags, then Submit" },
  { title: "CSS rule matches", detail: "The mail client asks for the image" },
  { title: "Image proxy", detail: "Apple or Google" },
  { title: "Beacon endpoint", detail: "GET /b/token.gif: checks the signature, limits floods" },
  { title: "Raw event", detail: "An append-only row" },
  { title: "Resolver", detail: "Four rules, one lock for each send" },
  { title: "Review", detail: "One row for each send, shown live in the dashboard" },
];

const SIDE_PATHS = [
  {
    name: "Fallback link",
    detail: "A star link opens a web page with the rating chosen. Its form (POST) joins at step 6 as a raw event.",
  },
  {
    name: "AMP form in Gmail",
    detail: "Gmail sends POST /amp/token. It also joins at step 6 as a raw event.",
  },
  {
    name: "The way back",
    detail:
      "At step 5 the confirm is answered with a 302, then with the “Rating saved” image, and only if the stored review is exactly this choice.",
  },
];

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-line-strong">
      <path d="M2 8h11m-4-4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Flow() {
  return (
    <figure className="flex flex-col gap-4">
      <ol className="grid gap-x-7 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const decides = index === 6;
          return (
            <li key={step.title} className="relative flex">
              <div className={`panel flex-1 px-3.5 py-3 ${decides ? "border-ink bg-ink text-page" : ""}`}>
                <p className={`font-mono text-[0.8125rem] ${decides ? "opacity-70" : "text-muted"}`}>{index + 1}</p>
                <p className="mt-1 font-medium">{step.title}</p>
                <p className={`mt-0.5 text-sm leading-snug ${decides ? "opacity-80" : "text-muted"}`}>{step.detail}</p>
              </div>
              {index % 4 !== 3 && (
                <span
                  className={`absolute top-1/2 -right-[1.375rem] -translate-y-1/2 ${index % 2 === 0 ? "hidden sm:block" : "hidden lg:block"}`}
                >
                  <Arrow />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <dl className="grid gap-x-8 gap-y-3 text-[0.9375rem] leading-normal sm:grid-cols-3">
        {SIDE_PATHS.map((path) => (
          <div key={path.name} className="border-t border-line-strong pt-2.5">
            <dt className="font-medium">{path.name}</dt>
            <dd className="mt-0.5 text-muted">{path.detail}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="text-sm text-muted">
        A request becomes a review only at step 7. Everything before it is stored as received.
      </figcaption>
    </figure>
  );
}
