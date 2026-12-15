import Link from "next/link";
import { Mark, Wordmark } from "./logo";
import { ETERNA_URL } from "@/lib/base-path";

const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/#map", label: "The tongue map" },
  { href: "/assess", label: "Analyse" },
] as const;

export function Header() {
  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 border-b border-ivory-50/10 bg-ink-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-352 items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-4">
          <a
            href={ETERNA_URL}
            aria-label="ETERNA, back to the main site"
            className="flex shrink-0 items-center gap-3 text-ivory-50"
          >
            <Mark />
            <Wordmark className="hidden sm:inline" />
          </a>
          <span aria-hidden className="h-5 w-px bg-ivory-50/20" />
          <Link href="/" className="text-label truncate text-ivory-100 hover:text-ivory-50">
            Lingua Map
          </Link>
        </div>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-5 sm:gap-8">
            {nav.map((item) => (
              <li key={item.href} className={item.href === "/assess" ? "" : "hidden sm:block"}>
                <Link
                  href={item.href}
                  className="text-label text-ivory-300 transition-colors duration-300 hover:text-ivory-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
