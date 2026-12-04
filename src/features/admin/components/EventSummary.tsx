import { Download } from "lucide-react";
import { useEventSummary } from "../hooks";
import type { EventSectionProps } from "../interfaces";
import { statTotals } from "../utils/functions";
import { AdminButton } from "./AdminButton";
import { LoadState } from "./LoadState";
import { Panel } from "./Panel";
import { UploadsChart } from "./UploadsChart";

export const EventSummary = ({ eventId }: EventSectionProps) => {
  const { data, error, loading, reload, busy, download } = useEventSummary(eventId);

  if (!data) return <LoadState loading={loading} error={error} onRetry={reload} />;

  return (
    <Panel className="space-y-10">
      <dl className="grid grid-cols-2 gap-y-6 sm:grid-cols-5">
        {statTotals(data.stats).map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-4xl lining-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <UploadsChart rows={data.uploads} />
      <div>
        <AdminButton disabled={busy || data.stats.approved === 0} onClick={() => void download()}>
          <Download aria-hidden="true" /> Descargar aprobadas (ZIP)
        </AdminButton>
        {data.stats.approved === 0 && (
          <p className="mt-2 text-sm text-muted-foreground">Aprueba alguna foto para poder descargarlas.</p>
        )}
      </div>
    </Panel>
  );
};
