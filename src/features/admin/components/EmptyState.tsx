import { Flower2 } from "lucide-react";
import type { EmptyStateProps } from "../interfaces";
import { Panel } from "./Panel";

export const EmptyState = ({ title, children }: EmptyStateProps) => {
  return (
    <Panel className="py-12 text-center">
      <Flower2 className="mx-auto mb-3 size-8 text-accent" aria-hidden="true" />
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </Panel>
  );
};
