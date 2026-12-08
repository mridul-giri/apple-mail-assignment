export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 font-medium whitespace-nowrap">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="shrink-0">
        <rect width="24" height="24" rx="5" className="fill-ink" />
        <polygon
          points="12,5 14.1,9.7 19.2,10.3 15.4,13.7 16.4,18.8 12,16.2 7.6,18.8 8.6,13.7 4.8,10.3 9.9,9.7"
          className="fill-page"
        />
      </svg>
      <span className="max-sm:sr-only">In-inbox reviews</span>
    </span>
  );
}
