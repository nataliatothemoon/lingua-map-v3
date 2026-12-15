import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  className?: string;
};

export function ButtonLink({ href, children, variant = "outline", className }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "text-label group inline-flex items-center justify-between gap-6 border px-5 py-3.5 transition-colors duration-500",
        variant === "solid"
          ? "border-ivory-50 bg-ivory-50 text-ink-950 hover:border-sage-300 hover:bg-sage-300"
          : "border-ivory-50/25 text-ivory-100 hover:border-ivory-50/60 hover:bg-ivory-50/5",
        className,
      )}
    >
      <span>{children}</span>
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform duration-500 group-hover:translate-x-1"
        strokeWidth={1.5}
      />
    </Link>
  );
}
