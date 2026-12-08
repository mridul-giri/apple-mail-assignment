"use client";

import { useEffect, useState } from "react";
import { CONTENTS, QUESTIONS } from "./contents";

export function Toc() {
  const [current, setCurrent] = useState<string>(CONTENTS[0].id);

  useEffect(() => {
    const sections = CONTENTS.map(({ id }) => document.getElementById(id)).filter((node) => node !== null);
    let frame = 0;
    // The current section is the last one whose heading has reached the top of the screen.
    const update = () => {
      frame = 0;
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= 120);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setCurrent(((atEnd ? sections.at(-1) : passed.at(-1)) ?? sections[0])?.id ?? CONTENTS[0].id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav aria-label="On this page" className="text-[0.9375rem]">
      <p className="mb-3 font-medium">On this page</p>
      <ol className="flex flex-col">
        {CONTENTS.map((entry, index) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              aria-current={entry.id === current ? "location" : undefined}
              className="flex gap-3 rounded-[4px] py-1.5 text-muted transition-colors duration-150 hover:text-ink aria-[current=location]:font-medium aria-[current=location]:text-ink"
            >
              <span className="w-4 shrink-0 font-mono text-[0.8125rem] leading-6" aria-hidden="true">
                {index + 1}
              </span>
              {entry.title}
            </a>
            {entry.id === "answers" && (
              <ol className="mb-1 ml-6 hidden flex-col border-l border-line pl-3 lg:flex">
                {QUESTIONS.map((question, number) => (
                  <li key={question.id}>
                    <a href={`#${question.id}`} className="block py-1 text-sm text-muted transition-colors duration-150 hover:text-ink">
                      <span className="font-mono text-[0.8125rem]">Q{number + 1}</span> {question.short}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
