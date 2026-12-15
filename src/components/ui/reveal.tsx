"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Delay in ms, useful for staggering siblings. */
  delay?: number;
  as?: ElementType;
  className?: string;
  "aria-labelledby"?: string;
};

/**
 * Fades and lifts content into view once. The hidden state is defined in
 * globals.css and only applies when scripting is enabled and the user has
 * not requested reduced motion, so content never depends on JavaScript.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className,
  "aria-labelledby": labelledBy,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      node.dataset.visible = "true";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;

  return (
    <Tag ref={ref} data-reveal className={className} style={style} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  );
}
