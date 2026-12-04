import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { EmptyState, LoadState, PageTitle, Pager, Panel } from "../components";
import { useActivityPage } from "../hooks";
import { ACTION_LABEL } from "../utils/constants";
import { actionIcon, formatDate, listItem, readableTarget } from "../utils/functions";

export const ActivityPage = () => {
  const { data, error, loading, reload, setPage } = useActivityPage();

  return (
    <>
      <PageTitle>Actividad del equipo</PageTitle>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data?.content.length === 0 && (
        <EmptyState title="Sin actividad">Cada acción del equipo quedará anotada aquí.</EmptyState>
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
                        <span className="font-medium">{entry.adminEmail ?? entry.adminSub}</span>{" "}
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
