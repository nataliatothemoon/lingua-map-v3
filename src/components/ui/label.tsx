import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

type LabelProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
};

/** Monospaced technical label / metadata. */
export function Label({ children, as: Tag = "span", className }: LabelProps) {
  return (
    <Tag className={cn("text-label text-ivory-400", className)}>{children}</Tag>
  );
}
