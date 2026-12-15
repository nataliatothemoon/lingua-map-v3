import type { ReactNode } from "react";

export default function ResultsLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">{children}</div>;
}
