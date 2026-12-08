import type { Verdict } from "@/lib/api";
import { TONE_ORDER, TONES, VERDICT } from "@/lib/verdicts";

/** One dot per raw event, oldest first, coloured by verdict. */
export function EventTrail({ verdicts, withKey = false }: { verdicts: Verdict[]; withKey?: boolean }) {
  if (verdicts.length === 0) return null;
  const counts = TONE_ORDER.map((tone) => ({
    tone,
    count: verdicts.filter((verdict) => VERDICT[verdict].tone === tone).length,
  })).filter(({ count }) => count > 0);
  const summary = counts.map(({ tone, count }) => `${count} ${TONES[tone].name.toLowerCase()}`).join(", ");

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <span role="img" aria-label={`Raw events, oldest first: ${summary}`} className={`flex flex-wrap ${withKey ? "gap-2" : "gap-1"}`}>
        {verdicts.map((verdict, index) => (
          <span
            key={index}
            title={VERDICT[verdict].label}
            className={`dot-in rounded-full ${withKey ? "size-4" : "size-2"} ${TONES[VERDICT[verdict].tone].dot}`}
          />
        ))}
      </span>
      {withKey && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {counts.map(({ tone, count }) => (
            <li key={tone} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-2.5 rounded-full ${TONES[tone].dot}`} />
              {TONES[tone].name} <span className="font-mono text-ink">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
