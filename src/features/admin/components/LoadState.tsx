import { Skeleton } from "@/components/ui/skeleton";
import type { LoadStateProps } from "../interfaces";
import { AdminButton } from "./AdminButton";
import { Panel } from "./Panel";

export const LoadState = ({ loading, error, onRetry }: LoadStateProps) => {
  if (loading) {
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">Cargando…</span>
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-24 rounded-2xl motion-reduce:animate-none" />
        ))}
      </div>
    );
  }
  if (!error) return null;
  return (
    <Panel className="py-12 text-center">
      <p role="alert" className="mb-4 text-destructive">
        {error}
      </p>
      <AdminButton variant="outline" onClick={onRetry}>
        Reintentar
      </AdminButton>
    </Panel>
  );
};
