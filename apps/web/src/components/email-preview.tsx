"use client";

import { useEffect, useRef, useState } from "react";
import type { SendDetail } from "@/lib/api";

type Version = "interactive" | "amp" | "fallback";

// The frame cannot measure the email inside it (it is sandboxed), so each version gets a height that fits it.
const HEIGHT: Record<Version, number> = { interactive: 600, amp: 700, fallback: 500 };

const CLIENTS: { version: Version; name: string; shows: string; why: string }[] = [
  {
    version: "interactive",
    name: "Apple Mail",
    shows: "Interactive version",
    why: "Stars, tags and the confirm step work inside the email. Each choice makes Mail request a beacon.",
  },
  {
    version: "amp",
    name: "Gmail",
    shows: "AMP version",
    why: "Gmail renders this when the sender is registered for AMP: a real form with stars, tags and optional words. Without AMP, Gmail shows the fallback version.",
  },
  {
    version: "fallback",
    name: "Outlook",
    shows: "Fallback version",
    why: "Each star is an ordinary link to the hosted rating page. Outlook on Windows never receives the interactive parts.",
  },
];

const WIDTHS = [
  { name: "Phone", px: 390 },
  { name: "Tablet", px: 768 },
  { name: "Desktop", px: 1040 },
];

function Segments<T extends string | number>(props: {
  label: string;
  options: { value: T; name: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="label-text mb-1.5">{props.label}</legend>
      <div className="flex gap-1 rounded-[6px] bg-wash p-1">
        {props.options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === props.value}
            onClick={() => props.onChange(option.value)}
            className="min-h-9 flex-1 cursor-pointer rounded-[4px] px-3 text-sm font-medium whitespace-nowrap text-muted transition-colors duration-150 hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(16_24_40/0.12)]"
          >
            {option.name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function EmailPreview({ send }: { send: SendDetail }) {
  const [version, setVersion] = useState<Version>("interactive");
  const [width, setWidth] = useState(390);
  const experiment = send.template === "experiment";
  // An experiment email has no AMP version.
  const clients = experiment ? CLIENTS.filter((client) => client.version !== "amp") : CLIENTS;
  const client = clients.find((entry) => entry.version === version) ?? clients[0]!;
  const subject = experiment ? "Experiment email" : `How was your ${send.product.name}?`;

  // The frame is always drawn at the chosen width, then scaled down to fit the stage.
  const stageRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  const scale = room > 0 ? Math.min(1, room / width) : 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <Segments
          label="Mail client"
          value={client.version}
          onChange={setVersion}
          options={clients.map((entry) => ({ value: entry.version, name: entry.name }))}
        />
        <Segments
          label="Screen width"
          value={width}
          onChange={setWidth}
          options={WIDTHS.map((entry) => ({ value: entry.px, name: entry.name }))}
        />
      </div>

      <p className="max-w-[70ch] text-sm text-muted">
        <span className="font-semibold text-ink">{experiment ? "Experiment email" : client.shows}.</span>{" "}
        {experiment ? "It only measures how a mail client behaves, so it never produces a review." : client.why}
      </p>

      {/* overflow-hidden keeps the full-size frame from widening the stage it is measured against. */}
      <div className="overflow-hidden rounded-[6px] bg-wash p-2 sm:p-5">
        <div ref={stageRef} className="overflow-hidden">
          <figure
            className="mx-auto overflow-hidden rounded-[6px] border border-line-strong bg-white"
            style={{ width, zoom: scale }}
          >
            <figcaption className="border-b border-[#e1e5ec] bg-white px-4 py-3 text-[#0b0e14]">
              <p className="truncate font-medium">{subject}</p>
              <p className="truncate text-sm text-[#4a5468]">
                {client.name} · to {send.recipientEmail}
              </p>
            </figcaption>
            <iframe
              key={`${send.id}-${client.version}`}
              title={`${client.shows} of the email, as ${client.name} shows it`}
              src={`/api/sends/${encodeURIComponent(send.id)}/email?version=${client.version}`}
              sandbox="allow-scripts allow-forms allow-popups"
              className="block w-full bg-white"
              style={{ height: experiment ? 900 : HEIGHT[client.version] }}
            />
          </figure>
        </div>
      </div>

      <p className="font-mono text-sm text-muted">
        {width} px wide{scale < 1 && `, shown at ${Math.round(scale * 100)}%`}
      </p>

      <p className="max-w-[70ch] text-sm text-muted">
        Every beacon is switched off in a preview, so taps here are not recorded. The star links are real: opening
        one is stored as a <span className="font-mono text-ink">link</span> event.
      </p>
    </div>
  );
}
