import type { Verdict } from "./api";

/** How a verdict is drawn: four tones cover the seven verdicts. */
export type Tone = "counted" | "repeat" | "logged" | "ignored";

export const VERDICT: Record<Verdict, { label: string; tone: Tone }> = {
  counted: { label: "Counted: this is the review", tone: "counted" },
  duplicate: { label: "Duplicate: same choice again", tone: "repeat" },
  superseded: { label: "Superseded by a later choice", tone: "repeat" },
  logged: { label: "Logged: evidence only", tone: "logged" },
  ignored_rejected: { label: "Ignored: token rejected", tone: "ignored" },
  ignored_decoy_burst: { label: "Ignored: arrived with the decoy", tone: "ignored" },
  ignored_conflict: { label: "Ignored: conflicting confirms", tone: "ignored" },
};

export const TONES: Record<Tone, { name: string; dot: string; text: string }> = {
  counted: { name: "Counted", dot: "bg-good", text: "text-good font-semibold" },
  repeat: { name: "Duplicate or superseded", dot: "border-[1.5px] border-muted", text: "text-ink" },
  logged: { name: "Logged", dot: "bg-muted/55", text: "text-ink" },
  ignored: { name: "Ignored", dot: "bg-bad", text: "text-bad font-medium" },
};

export const TONE_ORDER: Tone[] = ["counted", "repeat", "logged", "ignored"];
