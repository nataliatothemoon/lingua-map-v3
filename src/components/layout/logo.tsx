import { cn } from "@/lib/cn";

/** Meridian mark: a sphere drawn with a single parallel and meridian. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={cn("size-7", className)}
    >
      <circle cx="16" cy="16" r="14.5" />
      <ellipse cx="16" cy="16" rx="6" ry="14.5" />
      <path d="M1.5 16h29" />
      <circle cx="21.2" cy="10.6" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-serif text-[1.05rem] font-normal tracking-[0.36em] text-ivory-50",
        className,
      )}
    >
      ETERNA
    </span>
  );
}
