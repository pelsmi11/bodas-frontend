import { cn } from "@/lib/utils";
import type { PanelProps } from "../interfaces";

/** White surface that groups the content of a section. */
export const Panel = ({ className, children }: PanelProps) => {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6", className)}>
      {children}
    </div>
  );
};
