import { X } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { AdminButton, EmptyState, LoadState, PageTitle, Pager, Panel } from "../components";
import { useActivityPage } from "../hooks";
import { ACTION_LABEL } from "../utils/constants";
import { actionIcon, formatDate, listItem, readableTarget } from "../utils/functions";

export const ActivityPage = () => {
  const activity = useActivityPage();
  const { data, error, loading, reload, setPage } = activity;

  return (
    <>
      <PageTitle>Actividad del equipo</PageTitle>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <label htmlFor="activity-event" className="sr-only">
          Boda
        </label>
        <select
          id="activity-event"
          value={activity.eventId ?? ""}
          onChange={(event) => activity.setEventId(event.target.value)}
          className="h-11 max-w-full rounded-full border border-input bg-card px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <option value="">Todas las bodas</option>
          {activity.events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.name} ({event.token})
            </option>
          ))}
        </select>
        {activity.admin && (
          <AdminButton
            variant="secondary"
            aria-label={`Quitar el filtro: solo ${activity.admin.label}`}
            onClick={activity.clearAdmin}
          >
            Solo {activity.admin.label} <X aria-hidden="true" />
          </AdminButton>
        )}
      </div>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data?.content.length === 0 && (
        <EmptyState title="Sin actividad">
          {activity.filtered
            ? "Nadie del equipo hizo nada con estos filtros."
            : "Cada acción del equipo quedará anotada aquí."}
        </EmptyState>
      )}
      {data && data.content.length > 0 && (
        <>
          <Panel className="py-2 sm:py-2">
            <ul className="divide-y divide-border">
              {data.content.map((entry, index) => {
                const Icon = actionIcon(entry.action);
                const target = readableTarget(entry);
                return (
                  <motion.li key={entry.id} {...listItem(index)} className="flex items-start gap-4 py-4">
                    <span className="rounded-full bg-secondary p-2.5 text-secondary-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="break-words">
                        <button
                          type="button"
                          title="Ver solo sus acciones"
                          onClick={() => activity.showOnly(entry)}
                          className="font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {entry.adminEmail ?? entry.adminSub}
                        </button>{" "}
                        {ACTION_LABEL[entry.action] ?? entry.action}
                        {entry.eventId !== null && (
                          <>
                            {" en "}
                            <Link className="text-primary underline" to={`/admin/events/${entry.eventId}`}>
                              {entry.eventName ?? entry.target}
                            </Link>
                          </>
                        )}
                        {target && `: ${target}`}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{formatDate(entry.createdAt)}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </Panel>
          <Pager page={data} onPage={setPage} />
        </>
      )}
    </>
  );
};
