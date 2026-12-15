import type { ReactNode } from "react";
import { Container } from "./container";
import { Label } from "./label";
import { Reveal } from "./reveal";
import { cn } from "@/lib/cn";

type SectionProps = {
  id: string;
  /** id of the heading element labelling the section. */
  labelledBy: string;
  children: ReactNode;
  className?: string;
  /** Skip the top hairline (e.g. directly under the hero). */
  flush?: boolean;
};

export function Section({ id, labelledBy, children, className, flush }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "relative scroll-mt-16 overflow-hidden py-24 sm:py-32 lg:py-40",
        !flush && "border-t hairline",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

type SectionHeaderProps = {
  id: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
};

/** Numbered eyebrow, editorial headline and optional intro. */
export function SectionHeader({ id, index, eyebrow, title, intro, className }: SectionHeaderProps) {
  return (
    <header className={cn("max-w-4xl", className)}>
      <Reveal>
        <div className="flex items-center gap-4">
          <Label className="text-sage-400">{index}</Label>
          <span aria-hidden className="h-px w-10 bg-ivory-50/25" />
          <Label>{eyebrow}</Label>
        </div>
      </Reveal>
      <Reveal delay={90}>
        <h2
          id={id}
          className="text-display mt-8 text-[clamp(2rem,4.6vw,4rem)] text-ivory-50 text-balance"
        >
          {title}
        </h2>
      </Reveal>
      {intro ? (
        <Reveal delay={180}>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-ivory-300 sm:text-lg">
            {intro}
          </p>
        </Reveal>
      ) : null}
    </header>
  );
}
