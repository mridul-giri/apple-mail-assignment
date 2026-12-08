import type { ReactNode } from "react";

export function Section(props: { id: string; number?: number; title: string; children: ReactNode }) {
  return (
    <section id={props.id} aria-labelledby={`${props.id}-title`} className="scroll-mt-6 border-t border-line pt-10 pb-14">
      <h2
        id={`${props.id}-title`}
        className="mb-6 flex items-baseline gap-3 text-[1.75rem] leading-tight font-normal tracking-[-0.03em] text-balance sm:text-4xl"
      >
        {props.number !== undefined && (
          <span className="font-mono text-base tracking-normal text-muted" aria-hidden="true">
            {props.number}
          </span>
        )}
        {props.title}
      </h2>
      <div className="flex flex-col gap-5">{props.children}</div>
    </section>
  );
}

export function Sub({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="mt-6 flex scroll-mt-6 flex-col gap-4">
      <h3 className="max-w-[56ch] text-xl leading-snug font-medium tracking-[-0.015em] text-balance">{title}</h3>
      {children}
    </div>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="max-w-[68ch]">{children}</p>;
}

/** The answer in one or two sentences, before the evidence. */
export function Short({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[68ch] border-l-2 border-ink pl-4 font-medium">
      <span className="font-normal text-muted">Short answer. </span>
      {children}
    </p>
  );
}

export function C({ children }: { children: ReactNode }) {
  return <code className="rounded-[3px] bg-wash px-1 py-0.5 font-mono text-[0.875em] break-words">{children}</code>;
}

export function Ord({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.875em] whitespace-nowrap text-muted">{children}</span>;
}

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">
      {children}
    </a>
  );
}

export function List({ ordered = false, children }: { ordered?: boolean; children: ReactNode }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`flex max-w-[68ch] flex-col gap-2.5 pl-5 marker:text-muted ${ordered ? "list-decimal" : "list-disc"}`}>
      {children}
    </Tag>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-[68ch] rounded-[6px] bg-wash px-4 py-3.5">
      <p className="font-medium">{title}</p>
      <div className="mt-1 text-[0.9375rem] leading-relaxed">{children}</div>
    </div>
  );
}

/** A hairline table. It scrolls sideways inside its own frame when the screen is narrower than `minWidth`. */
export function DocTable(props: { caption: string; head: string[]; rows: ReactNode[][]; minWidth?: string }) {
  return (
    <div tabIndex={0} role="group" aria-label={props.caption} className="overflow-x-auto rounded-[6px] border border-line bg-surface">
      <table className="w-full border-collapse text-left text-[0.9375rem] leading-normal" style={{ minWidth: props.minWidth ?? "34rem" }}>
        <caption className="sr-only">{props.caption}</caption>
        <thead>
          <tr className="border-b border-line-strong text-[0.8125rem] text-muted">
            {props.head.map((cell) => (
              <th key={cell} scope="col" className="px-3.5 py-2.5 font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row, index) => (
            <tr key={index} className="border-b border-line align-top last:border-b-0">
              {row.map((cell, column) => (
                <td key={column} className="px-3.5 py-2.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
