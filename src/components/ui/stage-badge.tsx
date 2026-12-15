import { cn } from "@/lib/cn";

/** Marks the maturity of the project, as on the ETERNA site. */
export function StageBadge({ children = "Prototype", className }: { children?: string; className?: string }) {
  return (
    <span
      className={cn(
        "text-label inline-flex items-center gap-2 border border-brass-400/40 px-2.5 py-1 text-brass-400",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-brass-400" />
      {children}
    </span>
  );
}
