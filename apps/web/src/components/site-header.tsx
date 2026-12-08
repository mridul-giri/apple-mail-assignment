import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "./brand";

const TABS = [
  { id: "dashboard", name: "Dashboard", href: "/" },
  { id: "docs", name: "Docs", href: "/docs" },
] as const;

export function SiteHeader({ current, children }: { current: "dashboard" | "docs"; children?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-2">
      <div className="panel flex h-11 items-center gap-1 pr-1 pl-3">
        <Brand />
        <nav aria-label="Main" className="ml-2 flex items-center sm:ml-3">
          {TABS.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={tab.id === current ? "page" : undefined}
              className="rounded-[3px] px-2.5 py-1.5 text-sm font-medium text-muted transition-colors duration-150 hover:text-ink aria-[current=page]:bg-wash aria-[current=page]:text-ink sm:px-3"
            >
              {tab.name}
            </Link>
          ))}
        </nav>
      </div>
      {children && <div className="flex items-center gap-2 sm:gap-4">{children}</div>}
    </header>
  );
}
